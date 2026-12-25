# CampusDesk: a SonarQube teaching demo

A small school management system that works, but contains mistakes on purpose.
**Run it on your own computer only. Never deploy it.**

## 1. Run the app

```powershell
npm install
npm start
```

Open http://localhost:3000 and sign in as `admin` / `admin123` or `teacher` / `teacher123`.
Restarting the app brings back the sample data.

| Page | Do this | What it shows |
|---|---|---|
| Sign in | Username `admin' --` and any password | SQL injection: signed in without the password |
| Students | Search `x' UNION SELECT id, username, name, 'staff', password, 0, 0, 0 FROM users --` | SQL injection: staff password hashes appear |
| Students | Add a student named `<img src=x onerror="alert('Your system is hacked')">`, then reopen the page | Stored XSS: the saved name runs as code for everyone who views it |
| Results | Change the formula to `process.version` | `eval` runs code on the server |
| Reports | Open the Holiday notice, then change the end of the address to `file=../src/db.js` | Path traversal: the server hands over its own source code, including the starting passwords |
| Students | Add a student with marks of `500` | The marks check is broken |
| Dashboard, Results | Look at Imran: 55 marks, grade F | Nobody can get a C |
| Forgot password | Request a code, then look in the terminal | The code comes from `Math.random`, which is predictable |

## 2. Scan it

1. In SonarQube, create a local project with the key `my-project`.
2. Generate a token for it.
3. In a second PowerShell window, from this folder (change the URL if yours differs):

```powershell
$env:SONAR_TOKEN = "paste-your-token-here"
npx @sonar/scan "-Dsonar.host.url=http://localhost:9000"
```

4. Open the project in SonarQube and look at Issues, Security Hotspots and Duplications.

Do not write the token into any file in this project.

### Test coverage

Run this before the scan to create `lcov.info`, which SonarQube reads:

```powershell
npm run coverage
```

Two tests fail on purpose: `55 marks is grade C` and `500 marks is rejected`. They pass once
the bugs in `grades.js` are fixed. The report is still created when tests fail.
Use Node 22 or newer.

## 3. What to look for

### Security

| Where | Problem | Fix |
|---|---|---|
| `app.js:47` | Login SQL built from user input | Use `?` placeholders and pass the values separately |
| `app.js:124` | Search SQL built from user input | Use `LIKE ?` and pass the search text separately |
| `app.js:164` | `eval` on user input | Remove `eval`; accept two percentages instead of a formula |
| `public/app.js:57` | Student details put in the page with `innerHTML` | Use `textContent`. SonarQube may not flag this one, so review it by hand |
| `app.js:192` | File path built from user input | Use `path.basename(req.query.file)`, or allow only known file names |
| `app.js:24` | MD5 used for passwords | Use `crypto.scrypt` with a random salt |
| `app.js:65` | `Math.random` for a reset code | Use `crypto.randomInt` |
| `app.js:10` | Express reveals itself in a response header | `app.disable('x-powered-by')` |

### Bugs

| Where | Problem | Fix |
|---|---|---|
| `grades.js:7` | Same condition twice, so nobody can get a C | Change it to `marks >= 40` |
| `grades.js:19` | Same check on both sides of `&&`, so 500 marks is accepted | Change the second to `marks <= 100` |
| `grades.js:35` | Code after `return` never runs | Delete it |

### Code smells

| Where | Problem | Fix |
|---|---|---|
| `grades.js:29` | Unused variable `highest` | Delete it |
| `grades.js:28-30` | Old `var` keyword | Use `let` |
| `grades.js:19` | Long way to return true or false | Return the condition directly |
| `reports.js` | Two almost identical functions | Use one function that takes the class name |

### A finding to discuss

`public/app.js:152`: SonarQube says the promise from `openPage()` is not handled. But `openPage`
already catches loading errors itself, so the real risk is low. A person still has to review the results.

## 4. What SonarQube found and missed

From a scan with the free Community Build on 25 December 2026. Other versions may differ.
The quality gate **passed**, with 8 issues, 22.3% coverage and 5.8% duplication.

### Found

| Where | Problem | Impact |
|---|---|---|
| `app.js:24` | MD5 used for passwords | Security: High |
| `app.js:164` | `eval` on user input | Security: High |
| `app.js:65` | `Math.random` for a reset code | Security: Medium |
| `app.js:10` | Express reveals itself | Security: Low |
| `grades.js:7` | Same condition twice | Reliability: Medium |
| `grades.js:19` | Same check on both sides of `&&` | Reliability: Medium |
| `grades.js:35` | Unreachable code | Reliability: Medium |
| `public/app.js:152` | Promise not handled | Reliability: Medium |

### Missed

| Where | Problem |
|---|---|
| `app.js:47` | SQL injection in login |
| `app.js:124` | SQL injection in search |
| `public/app.js:57` | Stored XSS |
| `app.js:192` | Path traversal |
| `app.js`, delete student | Any signed-in user can delete students |
| `app.js`, reset password | Reset codes never expire and can be guessed without limit |

Community Build does not scan for injection problems. The last two depend on the school's
own rules, so they need code review.
