function getGrade(marks) {
  if (marks >= 90) {
    return 'A';
  } else if (marks >= 70) {
    return 'B';
  } else if (marks >= 40) {
    return 'C';
  } else {
    return 'F';
  }
}

function isValidMarks(marks) {
  return marks >= 0 && marks <= 100;
}

function getAverage(students) {
  let total = 0;
  for (const student of students) {
    total += student.marks;
  }
  return Math.round(total / students.length);
  // ISSUE 1 (Reliability): code after return never runs
  console.log('Average calculated');
}

module.exports = { getGrade, isValidMarks, getAverage };
