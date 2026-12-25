const test = require('node:test');
const assert = require('node:assert');
const { getGrade, isValidMarks, getAverage } = require('../src/grades');

test('95 marks is grade A', () => {
  assert.strictEqual(getGrade(95), 'A');
});

test('75 marks is grade B', () => {
  assert.strictEqual(getGrade(75), 'B');
});

// Fails until the bug in getGrade is fixed.
test('55 marks is grade C', () => {
  assert.strictEqual(getGrade(55), 'C');
});

test('20 marks is grade F', () => {
  assert.strictEqual(getGrade(20), 'F');
});

test('80 marks is accepted', () => {
  assert.strictEqual(isValidMarks(80), true);
});

test('-5 marks is rejected', () => {
  assert.strictEqual(isValidMarks(-5), false);
});

// Fails until the bug in isValidMarks is fixed.
test('500 marks is rejected', () => {
  assert.strictEqual(isValidMarks(500), false);
});

test('average of 60 and 80 is 70', () => {
  assert.strictEqual(getAverage([{ marks: 60 }, { marks: 80 }]), 70);
});
