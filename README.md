# CampusDesk: a SonarQube teaching demo

A small school management system with four code issues left in on purpose.
**Run it on your own computer only. Never deploy it.**

## 1. Run the app

```powershell
npm install
npm start
```

Open http://localhost:3000 and sign in as `admin` / `admin123` or `teacher` / `teacher123`.
Restarting the app brings back the sample data.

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

Run this before the scan to create `lcov.info`, which SonarQube reads. Use Node 22 or newer.

```powershell
npm run coverage
```

## 3. Issues left in on purpose

| No. | Where | Problem | Area | Fix |
|---|---|---|---|---|
| 1 | `src/grades.js:23` | Code after `return` never runs | Reliability | Delete it |
| 2 | `public/index.html:108` | Table without header cells | Reliability | Use `th` in the first row |
| 3 | `src/reports.js:31` | Function too complex | Maintainability | Return early instead of nesting `if`s |
| 4 | `public/index.html:132` | Old `align` attribute | Maintainability | Use CSS `text-align` |
