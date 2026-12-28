'use strict';
const assert = require('node:assert/strict');
const calculate = require('./model.js');
const snapshot = require('./quick.js');
const quickExamples = require('./quick-examples.json');
const examples = require('./examples.json');

// The published examples fit in the safe integer range. Keep larger inputs as BigInt.
function smallInteger(key, value) {
  if (typeof value !== 'bigint') return value;
  assert.ok(Number.isSafeInteger(Number(value)), key);
  return Number(value);
}

for (const {name, input, expected} of quickExamples) {
  const output = JSON.parse(JSON.stringify(snapshot(input), smallInteger));
  assert.deepStrictEqual(output, expected, name);
  console.log('Quick:', name, JSON.stringify(output));
}

for (const {name, input, expected} of examples) {
  const result = calculate(input);
  const output = JSON.parse(JSON.stringify(result, smallInteger));
  if (output.kind !== 'stop') {
    // Compare the entire decision, including absence of thresholds and recheck time.
    for (const key of ['paid', 'contributions', 'rate']) delete output[key];
  }
  assert.deepStrictEqual(output, expected, name);
  console.log('Detailed:', name, JSON.stringify(output));
}

// Only compare groups with equal net receipts and a known fixed future rate.
for (const name of ['exact coverage', 'one cent short']) {
  const {input} = examples.find(item => item.name === name);
  const detailed = calculate(input);
  const quick = snapshot({spend: input.spend, paid: input.plans[0].paid, net: input.rate});
  assert.equal(quick.cost, detailed.own.cost);
  assert.equal(quick.kept, detailed.upper);
  assert.equal(quick.gap, -detailed.own.balance);
  if (quick.gap > 0n) assert.equal(quick.more, detailed.own.cover);
  else assert.equal(quick.more, null);
}
console.log('Passed', quickExamples.length, 'quick examples and', examples.length, 'detailed examples');
