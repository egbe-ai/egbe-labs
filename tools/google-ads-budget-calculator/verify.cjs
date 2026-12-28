// Run from any directory. Reads only the bundled synthetic fixtures.
const assert = require('node:assert/strict');
const {calculate} = require('./calculate.cjs');
const ceiling = require('./quick.js');
const quick = require('./quick-examples.json');
const inputs = require('./examples.json');
const expected = require('./expected.json');
const amounts = ['cap', 'ad', 'fee', 'spend', 'slack', 'next'];

assert.equal(inputs.version, '1.1');
assert.equal(inputs.synthetic, true);
assert.equal(inputs.cases.length, 17);
assert.equal(new Set(inputs.cases.map(c => c.id)).size, inputs.cases.length);
assert.equal(expected.moneyUnit, 'USD cents');
assert.deepEqual(expected.columns, ['id','status',...amounts,'errorFields']);
assert.equal(expected.rows.length, inputs.cases.length);

function cents(value) {
  if (value === undefined) return null;
  assert.equal(typeof value, 'bigint');
  const n = Number(value);
  assert.ok(Number.isSafeInteger(n));
  return n;
}
assert.equal(quick.version, '2');
assert.equal(quick.synthetic, true);
assert.equal(quick.rows.length, 12);
assert.equal(new Set(quick.rows.map(row => row[0])).size, quick.rows.length);
for (const [name, risk, net, target, state, covered, cap, binding, error] of quick.rows) {
  const result = ceiling({risk, net, target});
  assert.equal(result.state, state, name);
  assert.equal(cents(result.covered), covered, name);
  assert.equal(cents(result.cap), cap, name);
  assert.equal(result.binding ?? null, binding, name);
  assert.deepEqual(Object.keys(result.errors || {}), error ? [error] : [], name);
  assert.equal(result.ad, undefined, name);
}
console.log('PASS 12 quick examples');

for (const [i, {id, change}] of inputs.cases.entries()) {
  const result = calculate({...inputs.defaults, ...change});
  const actual = [id, result.status, ...amounts.map(k => cents(result[k])),
                  Object.keys(result.errors).sort()];
  assert.deepEqual(actual, expected.rows[i], 'Unexpected result for ' + id);
  if (['draft','hold'].includes(result.status)) {
    assert.equal(result.ad + result.fee + result.setup + result.slack, result.cap);
    assert.ok(result.spend <= result.cap && result.next > result.cap);
  } else {
    assert.equal(result.ad, undefined);
  }
}
console.log('PASS 17 detailed examples');

// With an exact cent contribution, both methods should give the same total
// ceiling. Five buyers share $0.50 in costs and a $0.10 reserve per sale.
let compared = 0;
const usd = cents => (cents / 100).toFixed(2);
for (let loss = 0; loss <= 48; loss++) {
  for (let unit = 0; unit <= 25; unit++) {
    for (let count = 1; count <= 9; count++) {
      const risk = usd(loss), target = String(count);
      const short = ceiling({risk, net: usd(unit), target});
      const full = calculate({...inputs.defaults, risk, target, buyers: '5',
        sales: usd(5 * unit + 100), costs: '0.50', reserve: '0.10', setup: '0', rate: '0'});
      assert.equal(short.cap, BigInt(Math.min(loss, unit * count)));
      assert.equal(short.cap, full.cap);
      assert.equal(short.covered, full.covered);
      assert.equal(short.binding, loss === unit * count ? 'both' : loss < unit * count ? 'risk' : 'sales');
      compared++;
    }
  }
}
console.log('PASS', compared, 'comparisons of the two ceilings');
require('./test.cjs');
