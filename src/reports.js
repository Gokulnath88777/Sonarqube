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

function getRemark(marks) {
  if (marks >= 90) return 'Excellent';
  if (marks >= 70) return 'Good';
  if (marks >= 40) return 'Pass';
  return 'Needs help';
}

// ISSUE 3 (Maintainability): too many nested ifs, so the function is too complex
function getAttendanceNote(attendance) {
  let note = '';
  if (attendance >= 0) {
    if (attendance < 75) {
      if (attendance < 60) {
        if (attendance < 50) {
          note = 'Call parents';
        } else {
          note = 'Send letter';
        }
      } else {
        note = 'Warn student';
      }
    } else {
      if (attendance >= 95) {
        note = 'Very good';
      } else {
        note = 'OK';
      }
    }
  }
  return note;
}

function getReportTitle(className) {
  return 'CLASS SUMMARY ' + className;
}

function getHighestMarks(list) {
  const marks = Array.from(list, (student) => Number(student.marks));
  marks.sort((a, b) => a - b);
  return marks[marks.length - 1];
}

// DUPLICATE CODE: two copies of the same function, only the class differs
function buildClassAAttendance(students) {
  const list = students.filter((student) => student.class === '10-A');
  let report = '\nCLASS 10-A ATTENDANCE REPORT\n\n';
  let total = 0;
  let regular = 0;
  let low = 0;
  for (const student of list) {
    total += student.attendance;
    if (student.attendance >= 75) {
      regular += 1;
      report += student.roll + '  ' + student.name + ' - ' + student.attendance + '% - REGULAR\n';
    } else {
      low += 1;
      report += student.roll + '  ' + student.name + ' - ' + student.attendance + '% - LOW\n';
    }
  }
  report += '\nTotal students: ' + list.length + '\n';
  report += 'Regular: ' + regular + '\n';
  report += 'Low: ' + low + '\n';
  report += 'Average attendance: ' + Math.round(total / list.length) + '%\n';
  return report;
}

function buildClassBAttendance(students) {
  const list = students.filter((student) => student.class === '10-B');
  let report = '\nCLASS 10-B ATTENDANCE REPORT\n\n';
  let total = 0;
  let regular = 0;
  let low = 0;
  for (const student of list) {
    total += student.attendance;
    if (student.attendance >= 75) {
      regular += 1;
      report += student.roll + '  ' + student.name + ' - ' + student.attendance + '% - REGULAR\n';
    } else {
      low += 1;
      report += student.roll + '  ' + student.name + ' - ' + student.attendance + '% - LOW\n';
    }
  }
  report += '\nTotal students: ' + list.length + '\n';
  report += 'Regular: ' + regular + '\n';
  report += 'Low: ' + low + '\n';
  report += 'Average attendance: ' + Math.round(total / list.length) + '%\n';
  return report;
}

function buildSummary(students, className) {
  const list = students.filter((student) => student.class === className);
  let summary = '\n' + getReportTitle(className) + '\n\n';
  for (const student of list) {
    summary += student.name + ' - ' + getRemark(student.marks) + ' - Attendance: ' + getAttendanceNote(student.attendance) + '\n';
  }
  const attendance = className === '10-A' ? buildClassAAttendance(students) : buildClassBAttendance(students);
  return summary + '\nHighest marks: ' + getHighestMarks(list) + '\n' + attendance;
}

module.exports = { buildClassAReport, buildClassBReport, buildSummary };
