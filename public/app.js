const $ = (id) => document.getElementById(id);
let resetUsername = '';

async function api(path, method = 'GET', body = undefined) {
  const res = await fetch('/api' + path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body)
  });
  const data = await res.json().catch(() => ({ error: 'The server could not handle that request' }));
  if (!res.ok) throw new Error(data.error);
  return data;
}

function toast(message) {
  $('toast').textContent = message;
  $('toast').hidden = false;
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => { $('toast').hidden = true; }, 3500);
}

// Runs the handler with the form's values and shows any error inside the form.
function onSubmit(id, handler) {
  const form = $(id);
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const error = form.querySelector('.error');
    if (error) error.textContent = '';
    try {
      await handler(Object.fromEntries(new FormData(form)), form);
    } catch (err) {
      if (error) error.textContent = err.message;
      else toast(err.message);
    }
  });
}

const percent = (value) => value + '%';
const number = (value) => ({ text: typeof value === 'number' ? Math.round(value * 10) / 10 : String(value), num: true });
const attendance = (value) => ({ text: percent(value), num: true });

function gradeBadge(grade) {
  const badge = document.createElement('span');
  badge.className = 'grade ' + grade;
  badge.textContent = grade;
  return badge;
}

function fillTable(id, students, toCells) {
  $(id).replaceChildren();
  for (const student of students) {
    const row = $(id).insertRow();
    for (const value of toCells(student)) {
      const cell = row.insertCell();
      if (value instanceof Node) cell.append(value);
      // PROBLEM 11: stored XSS
      // else cell.innerHTML = value?.num ? value.text : value;
      // FIXED 11:
      else cell.textContent = value?.num ? value.text : value;
      if (value?.num) cell.className = 'num';
    }
  }
}

// ---------- Pages ----------

const pages = {
  async dashboard() {
    const d = await api('/dashboard');
    $('statTotal').textContent = d.total;
    $('statAverage').textContent = d.average;
    $('statPassed').textContent = d.passed + ' of ' + d.total;
    $('statLow').textContent = d.lowAttendance;
    fillTable('topRows', d.top, (s) => [s.name, s.class, number(s.marks), gradeBadge(s.grade)]);
    fillTable('attentionRows', d.attention, (s) => [s.name, s.class, number(s.marks), attendance(s.attendance)]);
  },

  async students() {
    const search = $('searchForm').elements.search.value;
    const students = await api('/students?search=' + encodeURIComponent(search));
    $('studentCount').textContent = students.length === 1 ? '1 student' : students.length + ' students';
    fillTable('studentRows', students, (s) => [
      s.roll, s.name, s.class, s.email, attendance(s.attendance), number(s.marks), gradeBadge(s.grade), removeButton(s)
    ]);
  },

  async results() {
    const formula = $('formulaForm').elements.formula.value;
    $('formulaError').textContent = '';
    let students;
    try {
      students = await api('/results', 'POST', { formula });
    } catch (err) {
      $('formulaError').textContent = err.message;
      return;
    }
    fillTable('resultRows', students, (s) => [
      s.roll, s.name, s.class, number(s.internal), number(s.exam), number(s.final), gradeBadge(s.grade)
    ]);
  },

  async reports() {
    const className = $('reportForm').elements.className.value;
    $('reportText').textContent = (await api('/reports/' + className)).text;
  }
};

function removeButton(student) {
  const button = document.createElement('button');
  button.className = 'link';
  button.textContent = 'Remove';
  button.setAttribute('aria-label', 'Remove ' + student.name);
  button.addEventListener('click', async () => {
    if (!confirm('Remove ' + student.name + '?')) return;
    try {
      toast((await api('/students/' + student.id, 'DELETE')).message);
      await pages.students();
    } catch (err) {
      toast(err.message);
    }
  });
  return button;
}

async function openPage() {
  const name = pages[location.hash.slice(1)] ? location.hash.slice(1) : 'dashboard';
  for (const page of Object.keys(pages)) $(page).hidden = page !== name;
  for (const link of document.querySelectorAll('nav a')) {
    link.toggleAttribute('aria-current', link.hash === '#' + name);
  }
  try {
    await pages[name]();
  } catch (err) {
    toast(err.message);
  }
}

// ---------- Sign in ----------

function showAuth(formId) {
  $('shell').hidden = true;
  $('auth').hidden = false;
  for (const form of $('auth').querySelectorAll('form')) form.hidden = form.id !== formId;
  $(formId).querySelector('input').focus();
}

function showApp(name) {
  $('auth').hidden = true;
  $('shell').hidden = false;
  // PROBLEM 12: promise not handled
  // $('userName').textContent = name;
  // openPage();
  // FIXED 12:
  $('userName').textContent = name;
  openPage().catch((err) => toast(err.message));
}

for (const button of document.querySelectorAll('[data-auth]')) {
  button.addEventListener('click', () => showAuth(button.dataset.auth));
}

onSubmit('loginForm', async (values, form) => {
  const user = await api('/login', 'POST', values);
  form.reset();
  showApp(user.name);
});

onSubmit('forgotForm', async (values, form) => {
  toast((await api('/forgot-password', 'POST', values)).message);
  resetUsername = values.username;
  form.reset();
  showAuth('resetForm');
});

onSubmit('resetForm', async (values, form) => {
  toast((await api('/reset-password', 'POST', { ...values, username: resetUsername })).message);
  form.reset();
  showAuth('loginForm');
});

$('logout').addEventListener('click', async () => {
  await api('/logout', 'POST').catch(() => {});
  showAuth('loginForm');
});

// ---------- Forms ----------

onSubmit('searchForm', pages.students);
onSubmit('reportForm', pages.reports);
onSubmit('formulaForm', pages.results);
$('printReport').addEventListener('click', () => window.print());
$('openAdd').addEventListener('click', () => $('addDialog').showModal());
$('closeAdd').addEventListener('click', () => $('addDialog').close());

onSubmit('addForm', async (values, form) => {
  for (const field of ['attendance', 'internal', 'exam']) values[field] = Number(values[field]);
  toast((await api('/students', 'POST', values)).message);
  form.reset();
  $('addDialog').close();
  await pages.students();
});

window.addEventListener('hashchange', openPage);
api('/me').then((user) => showApp(user.name)).catch(() => showAuth('loginForm'));
