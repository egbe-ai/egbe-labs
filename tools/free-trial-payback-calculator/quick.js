'use strict';
// Amounts stay in cents. A negative net is possible after refunds and retained fees.
function snapshot({spend, paid, net}) {
  const dollars = /^(?:\d{1,12}(?:[.,]\d{1,2})?|[.,]\d{1,2})$/;
  const count = /^\d{1,9}$/;
  const cents = text => {
    const [whole, fraction=''] = text.replace(/^-/,'').split(/[.,]/);
    return (text.startsWith('-') ? -1n : 1n) * (BigInt(whole || '0')*100n + BigInt(fraction.padEnd(2,'0')));
  };
  const clean = (s,re) => typeof s === 'string' && !/\s/.test(s) && re.test(s);
  const errors = {};
  if (spend !== '' && !clean(spend,dollars)) errors.spend = 'Enter a nonnegative USD amount, up to 12 digits and 2 decimals. No symbols or grouping.';
  if (paid !== '' && !clean(paid,count)) errors.paid = 'Enter a whole count from 0 to 999,999,999 without commas.';
  if (net !== '' && !(typeof net === 'string' && clean(net.replace(/^-/,''),dollars)))
    errors.net = 'Enter USD per payment, up to 12 digits and 2 decimals. For mixed amounts use details.';
  if (Object.keys(errors).length) return {state:'invalid',errors};
  if (!spend || !paid || (BigInt(paid) && !net)) return {state:'missing'};
  const cost = cents(spend), rate = net ? cents(net) : null;
  const kept = BigInt(paid) === 0n ? 0n : BigInt(paid)*rate;
  const gap = cost-kept;
  const more = gap>0n && rate!==null && rate>0n ? (gap+rate-1n)/rate : null;
  // Floor to tenths so an uncovered cent can never display as 100%.
  const tenths = cost>0n && kept>=0n ? kept*1000n/cost : null;
  return {state:'ready',cost,paid:BigInt(paid),rate,kept,gap,more,tenths};
}
if (typeof module !== 'undefined') module.exports = snapshot;
