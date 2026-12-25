const test = require('node:test');
const assert = require('node:assert');
const { buildClassAReport } = require('../src/reports');

// There is no test for buildClassBReport, so it shows as not covered.
test('class 10-A report counts passes and fails', () => {
  const report = buildClassAReport([
    { roll: '1', name: 'Asha', class: '10-A', marks: 90 },
    { roll: '2', name: 'Meena', class: '10-A', marks: 30 },
    { roll: '3', name: 'Sara', class: '10-B', marks: 80 }
  ]);
  assert.match(report, /Total students: 2/);
  assert.match(report, /Passed: 1/);
  assert.match(report, /Failed: 1/);
  assert.match(report, /Average: 60/);
});
