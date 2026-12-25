const STUDENTS = [
  ['1001', 'Asha Raman', '10-A', 'asha@example.com', 96, 94, 91],
  ['1002', 'Ravi Kumar', '10-A', 'ravi@example.com', 88, 78, 72],
  ['1003', 'Meena Joseph', '10-A', 'meena@example.com', 64, 42, 35],
  ['1004', 'Imran Sheikh', '10-A', 'imran@example.com', 91, 60, 52],
  ['1005', 'Divya Nair', '10-A', 'divya@example.com', 98, 90, 95],
  ['1006', 'Karthik Rao', '10-A', 'karthik@example.com', 82, 71, 75],
  ['1007', 'Sara Thomas', '10-B', 'sara@example.com', 93, 85, 80],
  ['1008', 'Arjun Mehta', '10-B', 'arjun@example.com', 71, 55, 61],
  ['1009', 'Priya Das', '10-B', 'priya@example.com', 97, 92, 89],
  ['1010', 'Vikram Singh', '10-B', 'vikram@example.com', 58, 30, 28],
  ['1011', 'Nila Suresh', '10-B', 'nila@example.com', 90, 76, 83],
  ['1012', 'Joel Mathew', '10-B', 'joel@example.com', 85, 66, 58]
];

// Creates the tables and sample data. Runs on every start.
function seed(db, hashPassword) {
  db.serialize(() => {
    db.run('CREATE TABLE users (id INTEGER PRIMARY KEY, username TEXT, password TEXT, name TEXT)');
    db.run(`CREATE TABLE students (id INTEGER PRIMARY KEY, roll TEXT, name TEXT, class TEXT,
      email TEXT, attendance INTEGER, internal INTEGER, exam INTEGER)`);

    const addUser = 'INSERT INTO users (username, password, name) VALUES (?, ?, ?)';
    db.run(addUser, ['admin', hashPassword('admin123'), 'Office Admin']);
    db.run(addUser, ['teacher', hashPassword('teacher123'), 'Class Teacher']);

    for (const student of STUDENTS) {
      db.run(
        'INSERT INTO students (roll, name, class, email, attendance, internal, exam) VALUES (?, ?, ?, ?, ?, ?, ?)',
        student
      );
    }
  });
}

module.exports = { seed };
