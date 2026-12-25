const test = require('node:test');
const assert = require('node:assert');
const { buildClassReport } = require('../src/reports');

test('class 10-A report counts passes and fails', () => {
  const report = buildClassReport([
    { roll: '1', name: 'Asha', class: '10-A', marks: 90 },
    { roll: '2', name: 'Meena', class: '10-A', marks: 30 },
    { roll: '3', name: 'Sara', class: '10-B', marks: 80 }
  ], '10-A');
  assert.match(report, /Total students: 2/);
  assert.match(report, /Passed: 1/);
  assert.match(report, /Failed: 1/);
  assert.match(report, /Average: 60/);
});
