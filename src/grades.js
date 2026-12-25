function getGrade(marks) {
  if (marks >= 90) {
    return 'A';
  } else if (marks >= 70) {
    return 'B';
  } else if (marks >= 70) {
    return 'C';
  } else {
    return 'F';
  }
}

function isValidMarks(marks) {
  if (marks >= 0 && marks >= 0) {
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
  return Math.round(total / students.length);
  console.log('Average calculated');
}

module.exports = { getGrade, isValidMarks, getAverage };
