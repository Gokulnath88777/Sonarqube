function buildClassAReport(students) {
  const list = students.filter((student) => student.class === '10-A');
  let report = 'CLASS 10-A RESULT REPORT\n\n';
  let total = 0;
  let passed = 0;
  let failed = 0;
  for (const student of list) {
    total += student.marks;
    if (student.marks >= 40) {
      passed += 1;
      report += student.roll + '  ' + student.name + ' - ' + student.marks + ' - PASS\n';
    } else {
      failed += 1;
      report += student.roll + '  ' + student.name + ' - ' + student.marks + ' - FAIL\n';
    }
  }
  report += '\nTotal students: ' + list.length + '\n';
  report += 'Passed: ' + passed + '\n';
  report += 'Failed: ' + failed + '\n';
  report += 'Average: ' + Math.round(total / list.length) + '\n';
  return report;
}

function buildClassBReport(students) {
  const list = students.filter((student) => student.class === '10-B');
  let report = 'CLASS 10-B RESULT REPORT\n\n';
  let total = 0;
  let passed = 0;
  let failed = 0;
  for (const student of list) {
    total += student.marks;
    if (student.marks >= 40) {
      passed += 1;
      report += student.roll + '  ' + student.name + ' - ' + student.marks + ' - PASS\n';
    } else {
      failed += 1;
      report += student.roll + '  ' + student.name + ' - ' + student.marks + ' - FAIL\n';
    }
  }
  report += '\nTotal students: ' + list.length + '\n';
  report += 'Passed: ' + passed + '\n';
  report += 'Failed: ' + failed + '\n';
  report += 'Average: ' + Math.round(total / list.length) + '\n';
  return report;
}

module.exports = { buildClassAReport, buildClassBReport };
