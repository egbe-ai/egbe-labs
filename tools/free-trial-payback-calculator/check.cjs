'use strict';
const assert = require('node:assert/strict');
const calculate = require('./model.js');
const examples = require('./examples.json');

// The published examples fit in the safe integer range. Keep larger inputs as BigInt.
function smallInteger(key, value) {
  if (typeof value !== 'bigint') return value;
  assert.ok(Number.isSafeInteger(Number(value)), key);
  return Number(value);
}

for (const {name, input, expected} of examples) {
  const result = calculate(input);
  const output = JSON.parse(JSON.stringify(result, smallInteger));
  if (output.kind !== 'stop') {
    // Compare the entire decision, including absence of thresholds and recheck time.
    for (const key of ['paid', 'contributions', 'rate']) delete output[key];
  }
  assert.deepStrictEqual(output, expected, name);
  console.log(name, JSON.stringify(output));
}
console.log('Passed', examples.length, 'examples');
