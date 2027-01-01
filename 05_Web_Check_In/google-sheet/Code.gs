/* Lab door check-in — paste this whole file into Code.gs
   1. Run "setup" once. It makes the tabs in your Google Sheet.
   2. Deploy > New deployment > Web app (Execute as: Me).      */

// ---------- The rules of the lab (no Google services in this part) ----------
const MIN = 60000;
const clean = (v, n) => String(v == null ? '' : v).trim().slice(0, n || 200);
const netid = v => clean(v, 60).toLowerCase().replace(/@.*$/, '').replace(/[^a-z0-9._-]/g, '');
const fail = m => { throw new Error(m); };
const short = n => { const w = clean(n).split(/\s+/); return w.length > 1 ? w[0] + ' ' + w[w.length - 1][0] + '.' : w[0]; };
const roster = (s, cfg) => cfg.roster.filter(r => !s.section || !r.section || r.section === s.section);
const everyone = s => Object.keys(s.people).map(k => s.people[k]);
const inRoom = s => everyone(s).filter(p => !p.out);
const endAt = s => s.start + s.minutes * MIN;
const mine = (s, id) => s.help.filter(r => r.who === id && !r.closed)[0];
const taTime = (s, id, now) => s.help.filter(r => r.who === id && r.at).reduce((t, r) => t + (r.closed || now) - r.at, 0);
const doneCount = p => Object.keys(p.done).length;

// Fair line: anyone past the wait limit goes first. Then the student who has had the least TA time today.
function inLine(s, cfg, now) {
  const over = r => now - r.asked >= cfg.maxWait * MIN ? 1 : 0;
  return s.help.filter(r => !r.at && !r.closed).sort((a, b) => over(b) - over(a) ||
    (over(a) ? 0 : taTime(s, a.who, now) - taTime(s, b.who, now)) || a.asked - b.asked);
}
// Minutes used on each step, from one finished step to the next
function stepTimes(s, p, now) {
  let from = p.inAt; const t = s.steps.map(() => 0);
  Object.keys(p.done).map(Number).sort((a, b) => p.done[a] - p.done[b]).forEach(i => { t[i] = p.done[i] - from; from = p.done[i]; });
  return { times: t, since: from };
}
function newLab(cfg, p, now) {
  const lab = cfg.labs.filter(l => l.name === p.lab)[0] || fail('Choose a lab first.');
  return { open: true, lab: lab.name, steps: lab.steps, section: clean(p.section, 40), minutes: cfg.minutes, start: now, ended: 0, people: {}, help: [], n: 0 };
}
function endLab(s, now) {
  s.help.forEach(r => { if (!r.closed) r.closed = now; });
  everyone(s).forEach(p => { if (!p.out) p.out = now; });
  s.open = false; s.ended = now;
}
function arrive(s, cfg, r, now) {
  const old = s.people[r.id];
  if (old) { const back = !!old.out; old.out = 0; return !back; }
  s.people[r.id] = { id: r.id, name: r.name, seat: '', inAt: now, late: now - s.start > cfg.late * MIN, out: 0, done: {} };
  return false;
}
function leave(s, p, now) { const r = mine(s, p.id); if (r) r.closed = now; p.out = now; }
// A new student at the door gets a personal code. Returns the roster row to save.
function register(cfg, p, rnd) {
  const id = netid(p.id), name = clean(p.name, 60); if (!id || !name) fail('Please enter your name and NetID.');
  let r = cfg.roster.filter(x => x.id === id)[0];
  if (!r) cfg.roster.push(r = { name: name, id: id, section: clean(p.section, 40), key: '' });
  if (!r.key) r.key = rnd().toString(36).slice(2, 12) + rnd().toString(36).slice(2, 12);
  return r;
}
function byCode(cfg, code) {
  const t = clean(code, 400), m = t.match(/[?&]me=([a-z0-9]+)/i), k = m ? m[1] : t;
  return cfg.roster.filter(r => (r.key && r.key === k) || (!m && r.id === netid(k)))[0] || fail('I don\'t know this code. Tap "I\'m new" first.');
}
function report(s, p, now, hist) {
  const t = stepTimes(s, p, now), past = hist(p.id).filter(h => h.start !== s.start);
  return { lab: s.lab, mins: Math.round(((p.out || now) - p.inAt) / MIN), done: doneCount(p), total: s.steps.length,
    steps: s.steps.map((n, i) => ({ name: n, done: !!p.done[i], mins: Math.round(t.times[i] / MIN) })),
    ta: Math.round(taTime(s, p.id, now) / MIN), came: past.filter(h => h.here).length + 1, of: past.length + 1, past: past };
}

// Student phone
function studentDo(s, cfg, a, p, now) {
  const r = cfg.roster.filter(x => x.key && x.key === p.me)[0] || fail('Please get your code at the door.');
  const me = s && s.open && s.people[r.id]; if (!me) fail('Please check in at the door first.');
  const q = mine(s, me.id);
  if (a === 'back') { me.out = 0; return; }
  if (me.out) fail('You already left the lab.');
  if (a === 'seat') me.seat = clean(p.seat, 20);
  else if (a === 'step') { const i = Number(p.step); if (!s.steps[i]) fail('Unknown step.'); if (me.done[i]) delete me.done[i]; else me.done[i] = now; }
  else if (a === 'help') { if (!q) s.help.push({ id: 'H' + (++s.n), who: me.id, asked: now, at: 0, ta: '', closed: 0 }); }
  else if (a === 'ok') { if (q) q.closed = now; }
  else if (a === 'leave') leave(s, me, now);
  else fail('Unknown action.');
}
function studentView(s, cfg, key, now, hist) {
  const r = cfg.roster.filter(x => x.key && x.key === key)[0], v = { role: 'student', now: now, course: cfg.course, open: !!(s && s.open) };
  if (!r) return v;
  v.name = r.name; v.code = cfg.link + '?me=' + r.key;
  const p = s && s.people[r.id];
  if (!p) { v.past = hist(r.id); return v; }
  if (p.out || !s.open) { v.report = report(s, p, now, hist); return v; }
  const q = mine(s, p.id), t = stepTimes(s, p, now);
  return Object.assign(v, { in: p.inAt, start: s.start, end: endAt(s), lab: s.lab, seat: p.seat, seats: cfg.seats, last: endAt(s) - now <= cfg.last * MIN,
    steps: s.steps.map((n, i) => ({ name: n, done: !!p.done[i], mins: Math.round(t.times[i] / MIN) })), since: t.since,
    req: q ? { asked: q.asked, ta: q.ta, pos: inLine(s, cfg, now).indexOf(q) + 1 } : null });
}

// Tablet at the door
function hello(s, cfg, r, already, now, hist) {
  const x = { name: r.name, already: already, id: r.id, at: now };
  if (s.people[r.id]) { const p = s.people[r.id]; x.late = p.late; x.report = report(s, p, now, hist); x.last = hist(r.id).filter(h => h.here && h.start !== s.start).slice(-1)[0] || null; }
  return x;
}
const doorView = (s, cfg, now) => ({ role: 'door', now: now, course: cfg.course, open: !!(s && s.open), lab: s ? s.lab : '', count: s && s.open ? inRoom(s).length : 0 });

// Big TV: short names, the line, and the whole class together. No one's own progress.
function tvView(s, cfg, now) {
  const v = { role: 'tv', now: now, course: cfg.course, room: cfg.room, open: !!(s && s.open) }; if (!v.open) return v;
  const nm = id => short(s.people[id].name), here = inRoom(s);
  return Object.assign(v, { lab: s.lab, end: endAt(s), here: here.sort((a, b) => b.inAt - a.inAt).map(p => ({ id: p.id.length + p.inAt + nm(p.id), name: nm(p.id), inAt: p.inAt })),
    line: inLine(s, cfg, now).map(r => ({ name: nm(r.who), seat: s.people[r.who].seat })),
    busy: s.help.filter(r => r.at && !r.closed).map(r => ({ name: nm(r.who), ta: r.ta })),
    steps: s.steps.map((n, i) => ({ name: n, done: everyone(s).filter(p => p.done[i]).length })), all: everyone(s).length });
}

// TA board
function taDo(s, cfg, a, p, now) {
  if (!s || !s.open) fail('Start the lab first.');
  const ta = clean(p.ta, 40) || 'TA', r = s.help.filter(x => x.id === p.req)[0];
  if (a === 'claim') { if (!r || r.at || r.closed) fail('Someone else already took this one.'); r.at = now; r.ta = ta; }
  else if (a === 'done') { if (r && r.at && !r.closed) r.closed = now; }
  else if (a === 'visit') { if (!s.people[p.id] || mine(s, p.id)) fail('This student is already in line.'); s.help.push({ id: 'H' + (++s.n), who: p.id, asked: now, at: now, ta: ta, closed: 0, visit: 1 }); }
  else if (a === 'here') arrive(s, cfg, roster(s, cfg).filter(x => x.id === p.id)[0] || fail('Student not found.'), now);
  else fail('Unknown action.');
}
function totals(s, now) {
  const by = {}; s.help.filter(r => r.at).forEach(r => { const t = by[r.ta] = by[r.ta] || { name: r.ta, ms: 0, who: {} }; t.ms += (r.closed || now) - r.at; t.who[r.who] = 1; });
  const asked = s.help.filter(r => !r.visit && (r.at || r.closed)), w = asked.map(r => ((r.at || r.closed) - r.asked) / MIN), ppl = everyone(s);
  return { tas: Object.keys(by).sort().map(k => ({ name: k, mins: Math.round(by[k].ms / MIN), students: Object.keys(by[k].who).length })),
    none: ppl.filter(p => !taTime(s, p.id, now)).length, asked: asked.length, max: w.length ? Math.round(Math.max.apply(null, w)) : 0,
    avg: w.length ? Math.round(w.reduce((a, b) => a + b, 0) / w.length) : 0, here: ppl.length, finished: ppl.filter(p => doneCount(p) >= s.steps.length).length };
}
function boardView(s, cfg, now) {
  const v = { role: 'board', now: now, course: cfg.course, open: !!(s && s.open), labs: cfg.labs.map(l => l.name), rosterSize: cfg.roster.length,
    sections: cfg.roster.map(r => r.section).filter((x, i, a) => x && a.indexOf(x) === i) };
  if (!s) return v;
  const absent = roster(s, cfg).filter(r => !s.people[r.id]).map(r => ({ id: r.id, name: r.name })), sum = totals(s, now);
  if (!s.open) { v.sum = Object.assign(sum, { absent: absent.length, lab: s.lab }); return v; }
  const pub = r => ({ id: r.id, name: s.people[r.who].name, seat: s.people[r.who].seat, asked: r.asked, at: r.at, ta: r.ta, had: Math.round(taTime(s, r.who, now) / MIN) });
  const ppl = inRoom(s).map(p => ({ id: p.id, name: p.name, seat: p.seat, late: p.late, done: doneCount(p), since: stepTimes(s, p, now).since, ta: Math.round(taTime(s, p.id, now) / MIN), got: taTime(s, p.id, now) > 0, req: !!mine(s, p.id) }));
  return Object.assign(v, { lab: s.lab, section: s.section, end: endAt(s), total: s.steps.length, visit: cfg.visit, wait: inLine(s, cfg, now).map(pub), busy: s.help.filter(r => r.at && !r.closed).map(pub),
    absent: absent, tas: sum.tas, people: ppl.sort((a, b) => a.name.localeCompare(b.name)),
    none: ppl.filter(p => !p.got && !p.req && p.done < s.steps.length).sort((a, b) => a.done - b.done || a.since - b.since).map(p => p.id) });
}
function records(s, cfg) {
  const day = new Date(s.start), d = t => new Date(t), m = t => Math.round(t / MIN);
  return {
    att: everyone(s).map(p => [day, s.lab, s.section, p.name, p.id, p.late ? 'Late' : 'Here', d(p.inAt), d(p.out), m(p.out - p.inAt), doneCount(p), s.steps.length, m(taTime(s, p.id, s.ended)), s.help.filter(r => r.who === p.id && r.at).length, stepTimes(s, p, s.ended).times.map((t, i) => p.done[i] ? m(t) : '-').join(' | ')])
      .concat(roster(s, cfg).filter(r => !s.people[r.id]).map(r => [day, s.lab, s.section, r.name, r.id, 'Absent', '', '', 0, 0, s.steps.length, 0, 0, ''])),
    help: s.help.map(r => [day, s.lab, s.section, s.people[r.who].name, r.who, d(r.asked), m((r.at || r.closed) - r.asked), r.ta, r.at ? m(r.closed - r.at) : '', r.visit ? 'TA came first' : r.at ? 'Helped' : 'Not helped or cancelled']) };
}

// ---------- Google Sheet and web app ----------
const HEAD = {
  'Settings': ['Setting', 'Value', 'What it means'],
  'Roster': ['Name', 'NetID', 'Section', 'Personal code (made for you)'],
  'Steps': ['Lab', 'Step'],
  'Attendance': ['Date', 'Lab', 'Section', 'Name', 'NetID', 'Status', 'In', 'Out', 'Minutes in lab', 'Steps done', 'Steps total', 'TA minutes', 'Times helped', 'Minutes on each step'],
  'Help log': ['Date', 'Lab', 'Section', 'Name', 'NetID', 'Asked at', 'Waited (min)', 'TA', 'Help time (min)', 'Result'],
  'Live': ['Do not edit: the lab in progress']
};
const book = name => SpreadsheetApp.getActive().getSheetByName(name);
function setup() {
  const ss = SpreadsheetApp.getActive();
  Object.keys(HEAD).forEach(name => {
    if (ss.getSheetByName(name)) return;
    const sh = ss.insertSheet(name), h = HEAD[name];
    sh.getRange(1, 1, 1, h.length).setValues([h]).setFontWeight('bold').setBackground('#dfe7ff');
    sh.setFrozenRows(1);
    if (name === 'Roster' || name === 'Settings') sh.getRange('A2:D500').setNumberFormat('@');
    if (name === 'Settings') sh.getRange(2, 1, 10, 3).setValues([
      ['Course', 'ESE 123', 'Shown on every screen'],
      ['Room', '281', ''],
      ['TA password', Utilities.getUuid().slice(0, 6), 'Opens the door tablet, the TV and the TA board. Change it any time.'],
      ['Lab length (minutes)', '180', ''],
      ['Late after (minutes)', '15', 'Check-in after this is marked Late'],
      ['Number of stations', '16', 'Students tap their station on the phone'],
      ['Longest fair wait (minutes)', '15', 'After this, a student goes to the front of the line'],
      ['Long visit (minutes)', '5', 'The TA sees a reminder when others are waiting'],
      ['Last call (minutes before the end)', '45', 'Phones say: need help? Ask now'],
      ['Web link', '', 'Optional. Paste your web app link if a QR code opens the wrong page.']]);
    if (name === 'Steps') sh.getRange(2, 1, 5, 2).setValues(['Draw the circuit', 'Build the circuit', 'Check wiring, then power on', 'Take measurements', 'Compare and save your work'].map(x => ['Lab 1', x]));
    sh.autoResizeColumns(1, h.length);
    if (name === 'Live') sh.hideSheet();
  });
}
function onOpen() { SpreadsheetApp.getUi().createMenu('Lab check-in').addItem('Show my links', 'showLinks').addToUi(); }
function showLinks() {
  const c = config(), u = c.link || '(not deployed yet)';
  SpreadsheetApp.getUi().alert('Door tablet: ' + u + '?view=door\n\nBig TV: ' + u + '?view=tv\n\nTA board: ' + u + '?view=board\n\nTA password: ' + c.ta);
}
function rowsOf(name, cols) { const sh = book(name); return sh && sh.getLastRow() > 1 ? sh.getRange(2, 1, sh.getLastRow() - 1, cols).getDisplayValues() : []; }
function config(fresh) {
  const cache = CacheService.getScriptCache(), hit = !fresh && cache.get('cfg'); if (hit) return JSON.parse(hit);
  const k = {}; rowsOf('Settings', 2).forEach(r => k[r[0].trim()] = r[1].trim());
  const num = (n, d) => Number(k[n]) > 0 ? Number(k[n]) : d, labs = [];
  rowsOf('Steps', 2).forEach(r => {
    const lab = r[0].trim(), step = r[1].trim(); if (!lab || !step) return;
    let l = labs.filter(x => x.name === lab)[0]; if (!l) labs.push(l = { name: lab, steps: [] }); l.steps.push(step);
  });
  const c = { course: k['Course'] || 'Lab', room: k['Room'] || '', ta: k['TA password'] || '', minutes: num('Lab length (minutes)', 180), late: num('Late after (minutes)', 15), seats: num('Number of stations', 16),
    maxWait: num('Longest fair wait (minutes)', 15), visit: num('Long visit (minutes)', 5), last: num('Last call (minutes before the end)', 45), labs: labs,
    roster: rowsOf('Roster', 4).map((r, i) => ({ name: r[0].trim(), id: netid(r[1]), section: r[2].trim(), key: r[3].trim(), row: i + 2 })).filter(r => r.id), link: k['Web link'] || ScriptApp.getService().getUrl() || '' };
  try { cache.put('cfg', JSON.stringify(c), 30); } catch (e) {}
  return c;
}
const safe = v => typeof v === 'string' && /^[=+\-@]/.test(v) ? "'" + v : v;
function saveStudent(r) {
  const sh = book('Roster'); if (!r.row) r.row = sh.getLastRow() + 1;
  sh.getRange(r.row, 1, 1, 4).setNumberFormat('@').setValues([[r.name, r.id, r.section, r.key].map(safe)]);
  SpreadsheetApp.flush(); CacheService.getScriptCache().remove('cfg');
}
// Past labs for one student, from the Attendance tab
function past(id) {
  const cache = CacheService.getScriptCache(); let t = cache.get('past');
  if (!t) {
    const sh = book('Attendance'), all = {};
    if (sh && sh.getLastRow() > 1) sh.getRange(2, 1, sh.getLastRow() - 1, 12).getValues().forEach(r => (all[r[4]] = all[r[4]] || []).push({ start: new Date(r[0]).getTime(), lab: String(r[1]), here: r[5] !== 'Absent', mins: r[8], done: r[9], total: r[10] }));
    t = JSON.stringify(all); try { cache.put('past', t, 21600); } catch (e) {}
  }
  return JSON.parse(t)[id] || [];
}
function load() {
  const hit = CacheService.getScriptCache().get('live'); if (hit) return JSON.parse(hit);
  const sh = book('Live'); if (!sh || sh.getLastRow() < 2) return null;
  const t = sh.getRange(2, 1, sh.getLastRow() - 1, 1).getValues().map(r => String(r[0]).slice(1)).join('');
  return t ? JSON.parse(t) : null;
}
function save(s) {
  const t = JSON.stringify(s), sh = book('Live'), parts = [];
  for (let i = 0; i < t.length; i += 40000) parts.push(['~' + t.slice(i, i + 40000)]);
  const old = sh.getLastRow() - 1;
  sh.getRange(2, 1, parts.length, 1).setValues(parts);
  if (old > parts.length) sh.getRange(2 + parts.length, 1, old - parts.length, 1).clearContent();
  SpreadsheetApp.flush();
  const c = CacheService.getScriptCache();
  try { c.put('live', t, 21600); } catch (e) { c.remove('live'); }
}
function log(s, cfg) {
  const r = records(s, cfg);
  [['Attendance', r.att], ['Help log', r.help]].forEach(x => {
    if (!x[1].length) return; const sh = book(x[0]);
    sh.getRange(sh.getLastRow() + 1, 1, x[1].length, x[1][0].length).setValues(x[1].map(row => row.map(safe)));
  });
  CacheService.getScriptCache().remove('past');
}
function api(a, p) {
  try {
    p = p || {}; const cfg = config(), staff = p.role !== 'student';
    if (staff && (!cfg.ta || clean(p.pass) !== cfg.ta)) return { error: 'That TA password is not right.', auth: true };
    if (a === 'view') return look(load(), cfg, p, Date.now());
    const lock = LockService.getScriptLock(); lock.waitLock(20000);
    try { return act(a, p); } finally { lock.releaseLock(); }
  } catch (e) { return { error: /lock/i.test(e.message) ? 'The lab is busy. Please tap again.' : e.message }; }
}
function look(s, cfg, p, now) {
  return p.role === 'board' ? boardView(s, cfg, now) : p.role === 'tv' ? tvView(s, cfg, now) : p.role === 'door' ? doorView(s, cfg, now) : studentView(s, cfg, p.me, now, past);
}
function act(a, p) {
  const cfg = config(true), now = Date.now(); let s = load(), extra = {};
  if (p.role === 'door') {
    let r;
    if (a === 'register') { r = register(cfg, p, Math.random); saveStudent(r); extra.code = cfg.link + '?me=' + r.key; } else r = byCode(cfg, p.code);
    if (s && s.open) { if (a === 'leave') { if (s.people[r.id]) leave(s, s.people[r.id], now); } extra.hello = hello(s, cfg, r, a === 'leave' ? true : arrive(s, cfg, r, now), now, past); extra.hello.left = a === 'leave'; }
    else if (a !== 'register') fail('The lab is not open yet. Please wait for your instructor.'); else extra.hello = { name: r.name };
    if (!s || !s.open) return Object.assign(doorView(s, cfg, now), extra);
  } else if (p.role === 'board') {
    if (a === 'start') { if (s && s.open) fail('A lab is already running.'); s = newLab(cfg, p, now); }
    else if (a === 'end') { if (!s || !s.open) fail('This lab already ended.'); endLab(s, now); log(s, cfg); }
    else taDo(s, cfg, a, p, now);
  } else if (p.role === 'student') studentDo(s, cfg, a, p, now);
  else fail('This screen is only for looking.');
  save(s);
  return Object.assign(look(s, cfg, p, now), extra);
}
function doGet(e) {
  const q = (e && e.parameter) || {}, view = ['door', 'tv', 'board'].indexOf(q.view) < 0 ? 'student' : q.view;
  const boot = JSON.stringify({ view: view, me: clean(q.me, 40).replace(/[^a-z0-9]/gi, '') }).replace(/</g, '\\u003c');
  const html = HtmlService.createHtmlOutputFromFile('Index').getContent().replace('/*BOOT*/null', () => boot);
  return HtmlService.createHtmlOutput(html).setTitle('Lab check-in').addMetaTag('viewport', 'width=device-width, initial-scale=1');
}
