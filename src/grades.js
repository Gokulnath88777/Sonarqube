function getGrade(marks) {
  if (marks >= 90) {
    return 'A';
  } else if (marks >= 70) {
    return 'B';
  // PROBLEM 8: same condition as above, so nobody gets a C
  // } else if (marks >= 70) {
  //   return 'C';
  // FIXED 8:
  } else if (marks >= 40) {
    return 'C';
  } else {
    return 'F';
  }
}

function isValidMarks(marks) {
  // PROBLEM 9: same check twice, so 500 is accepted
  // if (marks >= 0 && marks >= 0) {
  // FIXED 9:
  if (marks >= 0 && marks <= 100) {
    return true;
  }
  return false;
}

function getAverage(students) {
  var total = 0;
  var highest = 0;
  for (var i = 0; i < students.length; i++) {
    total = total + students[i].marks;
  }
  // PROBLEM 10: code after return never runs
  // return Math.round(total / students.length);
  // console.log('Average calculated');
  // FIXED 10:
  return Math.round(total / students.length);
}

module.exports = { getGrade, isValidMarks, getAverage };
