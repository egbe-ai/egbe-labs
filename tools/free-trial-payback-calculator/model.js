'use strict';
// T007 v2. All money stays in hundredths. Empty fields never turn into zero.
function calculate(data) {
  const issues = [];
  const fail = () => ({kind:'stop', issues});
  if (data.source !== 'one') issues.push('Match all trial starts and first charges to the same ad group. Exclude app-wide totals and other sources.');
  if (!['USD','EUR','GBP'].includes(data.unit)) issues.push('Reconcile every amount in one supported currency. No exchange rate is assumed.');
  if (issues.length) {
    if (data.source !== 'one' && (data.appPaid || data.linked)) {
      const app = read(data.appPaid, 'All app first charges');
      const linked = read(data.linked, 'Verified ad links');
      if (app !== null && linked !== null) {
        if (linked > app) issues.push('Verified links exceed all app first charges.');
        else issues.push('Verified ad links: ' + linked + '. Other first charges outside this verified set: ' + (app - linked) + '. The campaign trial count is still unknown.');
      }
    }
    return fail();
  }

  function read(value, label, money = false, optional = false) {
    if (value === '' && optional) return null;
    const pattern = money ? /^\d{1,12}([.,]\d{1,2})?$/ : /^\d{1,9}$/;
    if (typeof value !== 'string' || !pattern.test(value) || /\s/.test(value)) {
      issues.push(label + (money ? ' needs a nonnegative amount (up to 12 digits and 2 decimals, no grouping).' : ' needs a whole count (0 to 999999999).'));
      return null;
    }
    if (!money) return Number(value);
    const [whole, fraction=''] = value.split(/[.,]/);
    return 100n * BigInt(whole) + BigInt(fraction.padEnd(2,'0'));
  }
  const amount = (v, name, optional) => read(v, name, true, optional);
  const spend = amount(data.spend, 'Full ad cost');
  const credit = amount(data.credit, 'Promo credit');
  const rate = amount(data.rate, 'Future net amount', true);
  const total = read(data.total,'Trial starts');
  const open = read(data.open,'Still in trial');
  const pending = read(data.pending,'Pending');
  const unpaid = read(data.unpaid,'Ended unpaid');
  const unknown = read(data.unknown,'Unverified');
  if (total === 0) issues.push('Include at least one free trial.');
  if (credit !== null && spend !== null && credit > spend) issues.push('Applied credit exceeds the full ad cost.');
  if (!Array.isArray(data.plans) || !data.plans.length) issues.push('Add a plan, even if it has no first payments.');
  if (issues.length) return fail();

  let paid = 0, upper = 0n;
  const missing = [], contributions = [];
  for (const [i,row] of data.plans.entries()) {
    const name = 'Plan ' + (i + 1);
    const count = read(row.paid,name + ' charges');
    const gross = amount(row.gross,name + ' receipts');
    const refund = amount(row.refund,name + ' refunds',true);
    const costs = amount(row.costs,name + ' deductions',true);
    if (gross === null || count === null) continue;
    if (count === 0 && (gross || refund || costs)) issues.push(name + ' has money but no first charges.');
    if (BigInt(count) > gross) issues.push(name + ' needs at least one cent per first charge before refunds.');
    if (refund !== null && refund > gross) issues.push(name + ' refunds exceed receipts.');
    if (refund === null) missing.push(name + ' refunds');
    if (costs === null) missing.push(name + ' deductions');
    // Subtract only known deductions to get a ceiling, never impute a net amount.
    let ceiling = gross;
    if (refund !== null) ceiling -= refund;
    if (costs !== null) ceiling -= costs;
    contributions.push({ceiling, exact:refund !== null && costs !== null});
    upper += ceiling;
    paid += count;
  }
  if (issues.length) return fail();
  const sum = paid + open + pending + unpaid + unknown;
  if (sum !== total) issues.push('Statuses add up to ' + sum + ' for ' + total + ' starts. Count each trial once, including refunded payers.');

  const {first,last,end,asof} = data;
  for (const [name,val] of [['First start',first],['Last start',last],['Latest end',end],['Snapshot',asof]]) {
    if (val === '') continue;
    if (!/^[1-9]\d{3}-\d\d-\d\dT\d\d:\d\d$/.test(val) ||
        !Number.isFinite(Date.parse(val+'Z')) || new Date(val+'Z').toISOString().slice(0,16) !== val)
      issues.push('Check the UTC date and minute for ' + name + '.');
  }
  if (issues.length) return fail();
  if (first && last && (first > last || (total === 1 && first !== last))) issues.push('Check the first and last starts against the group size.');
  if (end && (end < first || end < last)) issues.push('The latest end precedes a trial start.');
  if (asof && (asof < first || asof < last)) issues.push('The snapshot precedes a trial start.');
  if (asof && end && asof >= end && open) issues.push('Open trials conflict with the latest end. Check extensions and the snapshot.');
  if (asof && end && asof < end && !open && !unknown) issues.push('A future end needs an open or unverified trial. Update actual early endings.');
  if (issues.length) return fail();

  const next = [];
  if (!first || !last) next.push('Verify the first and last trial starts.');
  if (!asof) next.push('Supply the UTC snapshot time.');
  if (!end) next.push('Find the latest trial end including extensions.');
  const recheckAt = end && (open || (asof && asof < end)) ? end : null;
  if (recheckAt) next.push('Recheck on or after ' + recheckAt.replace('T',' ') + ' UTC.');
  else if (open) next.push('Recheck when all trials end.');
  if (pending) next.push('Resolve pending charges.');
  if (unknown) next.push('Reconcile unverified statuses.');
  if (missing.length) next.push('Verify ' + missing.join(', ') + '.');
  const exact = !missing.length;
  const capacity = open + pending;
  function basis(cost) {
    const balance = upper - cost;
    const result = {cost, balance};
    if (!exact || rate === null || unknown || !first || !last || !asof || !end) return result;
    result.cover = balance >= 0n ? 0n : rate ? (-balance + rate - 1n) / rate : null;
    result.surplus = balance > 0n ? 0n : rate ? (-balance / rate) + 1n : null;
    return result;
  }
  return {kind:next.length ? 'snapshot' : 'settled', exact, next, recheckAt, paid, contributions,
    upper, own:basis(spend - credit), full:basis(spend), capacity, rate};
}
if (typeof module !== 'undefined') module.exports = calculate;
