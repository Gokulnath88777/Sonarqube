const express = require('express');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const sqlite3 = require('sqlite3');
const { seed } = require('./db');
const { getGrade, isValidMarks, getAverage } = require('./grades');
const { buildClassAReport, buildClassBReport } = require('./reports');

const app = express();
// PROBLEM 1: without the next line, Express reveals itself in every response
// FIXED 1:
app.disable('x-powered-by');
app.use(express.json());
app.use(express.static(`${__dirname}/../public`));

// In-memory database: every restart brings back the sample data.
const db = new sqlite3.Database(':memory:');
const sessions = new Map();
const resetCodes = new Map();

// PROBLEM 2: MD5 is a weak hash for passwords
// function hashPassword(password) {
//   return crypto.createHash('md5').update(password).digest('hex');
// }
// FIXED 2:
function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  return salt + ':' + crypto.scryptSync(String(password), salt, 64).toString('hex');
}

seed(db, hashPassword);

function withResult(student) {
  const marks = Math.round(student.internal * 0.4 + student.exam * 0.6);
  return { ...student, marks, grade: getGrade(marks) };
}

function sendError(res, err) {
  res.status(500).json({ error: err.message });
}

// ---------- Login ----------

app.post('/api/login', (req, res) => {
  const { username, password } = req.body;
  // PROBLEM 3: SQL injection in login (swap together with number 2)
  // db.get("SELECT * FROM users WHERE username = '" + username + "' AND password = '" + hashPassword(password) + "'", (err, user) => {
  //   if (err) return sendError(res, err);
  //   if (!user) return res.status(401).json({ error: 'Wrong username or password' });
  // FIXED 3:
  db.get('SELECT * FROM users WHERE username = ?', [username], (err, user) => {
    if (err) return sendError(res, err);
    const isCorrect = user && user.password === hashPassword(password, user.password.split(':')[0]);
    if (!isCorrect) return res.status(401).json({ error: 'Wrong username or password' });
    const sessionId = crypto.randomUUID();
    sessions.set(sessionId, user);
    res.cookie('sid', sessionId, { httpOnly: true, sameSite: 'strict' });
    res.json({ name: user.name });
  });
});

app.post('/api/forgot-password', (req, res) => {
  const { username } = req.body;
  // PROBLEM 4: Math.random is predictable
  // const code = String(Math.floor(100000 + Math.random() * 900000));
  // FIXED 4:
  const code = String(crypto.randomInt(100000, 1000000));
  resetCodes.set(username, code);
  // Stands in for sending an email.
  console.log(`[email to ${username}] Your password reset code is ${code}`);
  res.json({ message: 'If the account exists, a code has been sent.' });
});

app.post('/api/reset-password', (req, res) => {
  const { username, code, password } = req.body;
  if (!code || resetCodes.get(username) !== code) {
    return res.status(400).json({ error: 'Wrong reset code' });
  }
  resetCodes.delete(username);
  db.run('UPDATE users SET password = ? WHERE username = ?', [hashPassword(password), username], (err) => {
    if (err) return sendError(res, err);
    res.json({ message: 'Password changed. Please sign in.' });
  });
});

// Everything below needs a signed-in user.
app.use('/api', (req, res, next) => {
  const sessionId = (req.headers.cookie || '').split('sid=')[1];
  req.user = sessions.get(sessionId);
  if (!req.user) return res.status(401).json({ error: 'Please sign in' });
  req.sessionId = sessionId;
  next();
});

app.get('/api/me', (req, res) => res.json({ name: req.user.name }));

app.post('/api/logout', (req, res) => {
  sessions.delete(req.sessionId);
  res.json({ message: 'Signed out' });
});

// ---------- Dashboard ----------

app.get('/api/dashboard', (req, res) => {
  db.all('SELECT * FROM students', (err, rows) => {
    if (err) return sendError(res, err);
    const students = rows.map(withResult);
    res.json({
      total: students.length,
      average: getAverage(students),
      passed: students.filter((s) => s.marks >= 40).length,
      lowAttendance: students.filter((s) => s.attendance < 75).length,
      top: [...students].sort((a, b) => b.marks - a.marks).slice(0, 5),
      attention: students.filter((s) => s.marks < 40 || s.attendance < 75)
    });
  });
});

// ---------- Students ----------

app.get('/api/students', (req, res) => {
  const search = req.query.search || '';
  // PROBLEM 5: SQL injection in search
  // db.all("SELECT * FROM students WHERE name LIKE '%" + search + "%'", (err, rows) => {
  // FIXED 5:
  db.all('SELECT * FROM students WHERE name LIKE ?', ['%' + search + '%'], (err, rows) => {
    if (err) return sendError(res, err);
    res.json(rows.map(withResult));
  });
});

app.post('/api/students', (req, res) => {
  const { roll, name, className, email, attendance, internal, exam } = req.body;
  if (!isValidMarks(internal) || !isValidMarks(exam)) {
    return res.status(400).json({ error: 'Marks must be between 0 and 100' });
  }
  db.run(
    'INSERT INTO students (roll, name, class, email, attendance, internal, exam) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [roll, name, className, email, attendance, internal, exam],
    (err) => {
      if (err) return sendError(res, err);
      res.status(201).json({ message: `${name} was added` });
    }
  );
});

app.delete('/api/students/:id', (req, res) => {
  db.run('DELETE FROM students WHERE id = ?', [req.params.id], (err) => {
    if (err) return sendError(res, err);
    res.json({ message: 'Student removed' });
  });
});

// ---------- Results ----------

// The school can change its formula, e.g. internal * 0.4 + exam * 0.6
app.post('/api/results', (req, res) => {
  db.all('SELECT * FROM students', (err, rows) => {
    if (err) return sendError(res, err);
    try {
      res.json(rows.map((student) => {
        const { internal, exam } = student;
        // PROBLEM 6: eval runs any code the user types
        // const final = eval(req.body.formula);
        // FIXED 6:
        const match = /^internal \* (\d+(?:\.\d+)?) \+ exam \* (\d+(?:\.\d+)?)$/.exec(req.body.formula);
        if (!match) throw new Error('Use this format: internal * 0.4 + exam * 0.6');
        const final = internal * Number(match[1]) + exam * Number(match[2]);
        return { ...student, final, grade: getGrade(final) };
      }));
    } catch (error) {
      res.status(400).json({ error: `Formula problem: ${error.message}` });
    }
  });
});

// ---------- Reports ----------

app.get('/api/reports/:className', (req, res) => {
  db.all('SELECT * FROM students', (err, rows) => {
    if (err) return sendError(res, err);
    const students = rows.map(withResult);
    const isClassA = req.params.className === '10-A';
    res.json({ text: isClassA ? buildClassAReport(students) : buildClassBReport(students) });
  });
});

// ---------- Notices ----------

app.get('/api/notices', (req, res) => {
  // PROBLEM 7: path traversal in notices
  // fs.readFile(__dirname + '/../notices/' + req.query.file, 'utf8', (err, text) => {
  // FIXED 7:
  fs.readFile(__dirname + '/../notices/' + path.basename(String(req.query.file)), 'utf8', (err, text) => {
    if (err) return sendError(res, err);
    res.type('text/plain').send(text);
  });
});

// Listens on this computer only, because the app is unsafe on purpose.
const PORT = process.env.PORT || 3000;
app.listen(PORT, '127.0.0.1', () => {
  console.log(`CampusDesk is running at http://localhost:${PORT}`);
});
