/* Lab check-in and help line — paste this whole file into Code.gs
   1. Run "setup" once. It makes the tabs in your Google Sheet.
   2. Deploy > New deployment > Web app (Execute as: Me).            */

// ---------- The rules of the lab (no Google services in this part) ----------
const MIN = 60000;
const clean = (v, n) => String(v == null ? '' : v).trim().slice(0, n || 200);
const netid = v => clean(v, 60).toLowerCase().replace(/@.*$/, '').replace(/[^a-z0-9._-]/g, '');
const fail = m => { throw new Error(m); };
const active = r => r.status === 'wait' || r.status === 'with';
const inLine = s => s.help.filter(r => r.status === 'wait').sort((a, b) => (b.again ? 1 : 0) - (a.again ? 1 : 0) || a.since - b.since);
const mine = (s, id) => s.help.filter(r => r.who === id && (active(r) || r.status === 'check'))[0];
const roster = (s, cfg) => cfg.roster.filter(r => !s.section || !r.section || r.section === s.section);
const endAt = s => s.start + s.minutes * MIN;
const isStuck = (s, cfg, p, now) => !p.out && p.done.length < s.steps.length && !mine(s, p.id) && now - p.moved >= cfg.flag * MIN;

function newLab(cfg, p, now, rnd) {
  const lab = cfg.labs.filter(l => l.name === p.lab)[0] || fail('Choose a lab first.');
  return { id: 'L' + now, open: true, lab: lab.name, steps: lab.steps, section: clean(p.section, 40),
    minutes: cfg.minutes, start: now, ended: 0, code: String(1000 + Math.floor(rnd() * 9000)), people: {}, help: [], n: 0 };
}
function addPerson(s, cfg, id, name, seat, now, rnd) {
  const r = roster(s, cfg).filter(x => x.id === id)[0];
  return s.people[id] = { id: id, name: r ? r.name : name, seat: seat, inAt: now, late: now - s.start > cfg.late * MIN,
    guest: !r && cfg.roster.length > 0, done: [], moved: now, out: 0, token: rnd().toString(36).slice(2) + rnd().toString(36).slice(2) };
}
function newHelp(s, p, step, q, tried, now) {
  const r = { id: 'H' + (++s.n), who: p.id, step: step, q: q, tried: tried, asked: now, since: now, waited: 0, helped: 0, at: 0, ta: '', status: 'wait', again: 0, closed: 0 };
  s.help.push(r); return r;
}
function take(r, ta, now) { r.waited += now - r.since; r.at = now; r.ta = ta; r.status = 'with'; }
function close(s, r, how, now) {
  if (r.status === 'wait') r.waited += now - r.since;
  if (r.status === 'with') r.helped += now - r.at;
  r.status = how; r.closed = now;
  if (s.people[r.who]) s.people[r.who].moved = now;
}

// What one student may do. Returns true when something changed.
function studentDo(s, cfg, a, p, now, rnd) {
  if (!s || !s.open) fail('The lab is not open yet. Please wait for your instructor.');
  if (a === 'checkin') {
    if (clean(p.code) !== s.code) fail('That room code is not right. Look at the code on the screen in the lab.');
    const id = netid(p.id), name = clean(p.name, 60), seat = clean(p.seat, 20);
    if (!id || !name) fail('Please enter your name and NetID.');
    const old = s.people[id];
    if (old) { old.seat = seat || old.seat; old.out = 0; p.token = old.token; }
    else p.token = addPerson(s, cfg, id, name, seat, now, rnd).token;
    return true;
  }
  const me = who(s, p.token) || fail('Please check in again.');
  const r = mine(s, me.id);
  if (a === 'step') {
    const i = Number(p.step); if (!s.steps[i]) fail('Unknown step.');
    me.done = me.done.indexOf(i) < 0 ? me.done.concat(i).sort((x, y) => x - y) : me.done.filter(x => x !== i);
    me.moved = now;
  } else if (a === 'ok') me.moved = now;
  else if (a === 'ask') {
    if (r && active(r)) fail('You are already in line.');
    if (r) close(s, r, 'helped', now);
    const q = clean(p.q, 300); if (!q) fail('Write one sentence about what is going wrong.');
    newHelp(s, me, s.steps[Number(p.step)] ? Number(p.step) : 0, q, clean(p.tried, 200), now);
  } else if (a === 'cancel') { if (r && r.status === 'wait') close(s, r, 'cancelled', now); }
  else if (a === 'fixed') { if (r) close(s, r, 'fixed', now); }
  else if (a === 'notyet') { if (r && r.status === 'check') { r.status = 'wait'; r.since = now; r.again++; r.closed = 0; } }
  else if (a === 'leave') { if (r) close(s, r, r.status === 'check' ? 'helped' : 'left', now); me.out = now; }
  else fail('Unknown action.');
  return true;
}
function who(s, token) {
  if (!s || !token) return null;
  return Object.keys(s.people).map(k => s.people[k]).filter(p => p.token === token)[0] || null;
}
function studentView(s, cfg, token, now) {
  const base = { role: 'student', now: now, course: cfg.course, room: cfg.room, open: !!(s && s.open) };
  const me = who(s, token); if (!me) return base;
  const r = mine(s, me.id), line = inLine(s), left = endAt(s) - now;
  return Object.assign(base, { token: me.token, lab: s.lab, start: s.start, end: endAt(s), steps: s.steps,
    me: { name: me.name, seat: me.seat, done: me.done, out: me.out, moved: me.moved },
    req: r ? { step: r.step, q: r.q, since: r.since, status: r.status, ta: r.ta, pos: line.indexOf(r) + 1 } : null,
    nudge: isStuck(s, cfg, me, now), last: left <= cfg.last * MIN && me.done.length < s.steps.length });
}

// What the TA or instructor may do.
function taDo(s, cfg, a, p, now, rnd) {
  const ta = clean(p.ta, 40) || 'TA';
  if (!s || !s.open) fail('Start the lab first.');
  const r = s.help.filter(x => x.id === p.req)[0];
  if (a === 'claim') {
    const list = (p.reqs || [p.req]).map(id => s.help.filter(x => x.id === id)[0]).filter(x => x && x.status === 'wait');
    if (!list.length) fail('Someone else already took this one.');
    list.forEach(x => take(x, ta, now));
  } else if (a === 'done') { if (r && r.status === 'with') { close(s, r, 'check', now); } }
  else if (a === 'release') { if (r && r.status === 'with') { r.helped += now - r.at; r.status = 'wait'; r.since = now; r.again++; } }
  else if (a === 'visit') {
    const q = s.people[p.id] || fail('Student not found.');
    if (mine(s, q.id)) fail('This student already has a request.');
    let next = 0; while (q.done.indexOf(next) >= 0) next++;
    take(newHelp(s, q, Math.min(next, s.steps.length - 1), 'TA stopped by to check', '', now), ta, now);
  } else if (a === 'here') {
    const q = roster(s, cfg).filter(x => x.id === p.id)[0] || fail('Student not found.');
    if (!s.people[q.id]) addPerson(s, cfg, q.id, q.name, '', now, rnd);
  } else if (a === 'nothere') {
    if (s.people[p.id] && !s.help.some(x => x.who === p.id)) delete s.people[p.id]; else fail('This student already asked for help, so the record stays.');
  } else fail('Unknown action.');
  return true;
}
function summary(s, cfg, now) {
  const ppl = Object.keys(s.people).map(k => s.people[k]);
  const got = s.help.filter(r => r.ta), asked = s.help.filter(r => r.q !== 'TA stopped by to check');
  const count = {}; asked.forEach(r => count[r.step] = (count[r.step] || 0) + 1);
  const top = Object.keys(count).sort((a, b) => count[b] - count[a])[0];
  const wait = r => r.waited + (r.status === 'wait' ? now - r.since : 0);
  return { lab: s.lab, section: s.section, start: s.start, here: ppl.length, late: ppl.filter(p => p.late).length,
    absent: roster(s, cfg).filter(r => !s.people[r.id]).length, asked: asked.length,
    avg: asked.length ? Math.round(asked.reduce((t, r) => t + wait(r), 0) / asked.length / MIN) : 0,
    max: asked.length ? Math.round(Math.max.apply(null, asked.map(wait)) / MIN) : 0,
    nohelp: asked.filter(r => !r.ta && r.status !== 'cancelled').length,
    finished: ppl.filter(p => p.done.length >= s.steps.length).length,
    silent: ppl.filter(p => p.done.length < s.steps.length && !s.help.some(r => r.who === p.id)).map(p => p.name),
    top: top == null ? '' : s.steps[top].name, visits: got.length };
}
function boardView(s, cfg, now) {
  const v = { role: 'board', now: now, course: cfg.course, room: cfg.room, open: !!(s && s.open), link: cfg.link,
    labs: cfg.labs.map(l => l.name), sections: cfg.roster.map(r => r.section).filter((x, i, a) => x && a.indexOf(x) === i), rosterSize: cfg.roster.length };
  if (!s) return v;
  if (!s.open) { v.last = summary(s, cfg, s.ended || now); return v; }
  const pub = r => ({ id: r.id, who: r.who, name: s.people[r.who].name, seat: s.people[r.who].seat, step: r.step, q: r.q, tried: r.tried, since: r.since, at: r.at, ta: r.ta, again: r.again });
  return Object.assign(v, { lab: s.lab, section: s.section, code: s.code, start: s.start, end: endAt(s), steps: s.steps.map(x => x.name),
    wait: inLine(s).map(pub), busy: s.help.filter(r => r.status === 'with').map(pub),
    stuck: Object.keys(s.people).map(k => s.people[k]).filter(p => isStuck(s, cfg, p, now)).sort((a, b) => a.moved - b.moved).map(p => p.id),
    people: Object.keys(s.people).map(k => s.people[k]).map(p => ({ id: p.id, name: p.name, seat: p.seat, done: p.done, moved: p.moved, late: p.late, guest: p.guest, out: p.out,
      asks: s.help.filter(r => r.who === p.id).length, st: (mine(s, p.id) || {}).status || '' })).sort((a, b) => a.name.localeCompare(b.name)),
    absent: roster(s, cfg).filter(r => !s.people[r.id]).map(r => ({ id: r.id, name: r.name })), sum: summary(s, cfg, now) });
}
function endLab(s, now) {
  s.help.forEach(r => { if (active(r)) close(s, r, r.ta ? 'helped' : 'not helped', now); else if (r.status === 'check') r.status = 'helped'; });
  s.open = false; s.ended = now;
}
function records(s, cfg) {
  const d = t => t ? new Date(t) : '', day = new Date(s.start), m = t => Math.round(t / MIN), x = summary(s, cfg, s.ended);
  const att = Object.keys(s.people).map(k => s.people[k]).map(p => [day, s.lab, s.section, p.name, p.id, p.guest ? 'Here (not on roster)' : p.late ? 'Late' : 'Here', d(p.inAt), d(p.out), p.seat, p.done.length, s.steps.length, s.help.filter(r => r.who === p.id).length])
    .concat(roster(s, cfg).filter(r => !s.people[r.id]).map(r => [day, s.lab, s.section, r.name, r.id, 'Absent', '', '', '', 0, s.steps.length, 0]));
  const help = s.help.map(r => [day, s.lab, s.section, s.people[r.who].name, r.who, r.step + 1 + '. ' + s.steps[r.step].name, r.q, r.tried, d(r.asked), m(r.waited), r.ta, m(r.helped), r.status, r.again]);
  return { att: att, help: help, sum: [[day, s.lab, s.section, x.here, x.late, x.absent, x.finished, x.asked, x.avg, x.max, x.nohelp, x.top, x.silent.join(', ')]] };
}

// ---------- Google Sheet and web app ----------
const HEAD = {
  'Settings': ['Setting', 'Value', 'What it means'],
  'Roster': ['Name', 'NetID', 'Section'],
  'Steps': ['Lab', 'Step', 'Hint students see before they ask'],
  'Attendance': ['Date', 'Lab', 'Section', 'Name', 'NetID', 'Status', 'Checked in', 'Left', 'Seat', 'Steps done', 'Steps total', 'Times helped or asked'],
  'Help log': ['Date', 'Lab', 'Section', 'Name', 'NetID', 'Step', 'Problem', 'Already tried', 'Asked at', 'Waited (min)', 'TA', 'Help time (min)', 'Result', 'Came back'],
  'Lab summary': ['Date', 'Lab', 'Section', 'Here', 'Late', 'Absent', 'Finished all steps', 'Help requests', 'Average wait (min)', 'Longest wait (min)', 'Not helped', 'Step with most questions', 'Not finished and never asked'],
  'Live': ['Do not edit: the lab in progress']
};
function setup() {
  const ss = SpreadsheetApp.getActive();
  Object.keys(HEAD).forEach(name => {
    if (ss.getSheetByName(name)) return;
    const sh = ss.insertSheet(name), h = HEAD[name];
    sh.getRange(1, 1, 1, h.length).setValues([h]).setFontWeight('bold').setBackground('#dfe7ff');
    sh.setFrozenRows(1);
    if (name === 'Roster' || name === 'Settings') sh.getRange('A2:C500').setNumberFormat('@');
    if (name === 'Settings') sh.getRange(2, 1, 8, 3).setValues([
      ['Course', 'ESE 123', 'Shown at the top of every page'],
      ['Room', '281', ''],
      ['TA password', Utilities.getUuid().slice(0, 6), 'TAs type this to open the TA board. Change it any time.'],
      ['Lab length (minutes)', '180', ''],
      ['Late after (minutes)', '15', 'Check-in after this is marked Late'],
      ['Check on a student after (minutes)', '30', 'No step finished for this long'],
      ['Last call (minutes before the end)', '45', 'Unfinished students are told to ask now'],
      ['Web link', '', 'Optional. Paste your web app link if the QR code opens the wrong page.']]);
    if (name === 'Steps') sh.getRange(2, 1, 5, 3).setValues([
      ['Lab 1', 'Read the handout and draw the circuit', 'Label every part and every node before you build.'],
      ['Lab 1', 'Build the circuit on the breadboard', 'Compare one wire at a time with your drawing.'],
      ['Lab 1', 'Check wiring, then turn on power', 'Is the ground of the power supply connected to your circuit?'],
      ['Lab 1', 'Take the measurements', 'Is the meter on the right setting, with the leads in the right holes?'],
      ['Lab 1', 'Compare with your calculation and save your work', 'Check units first: mA or A, kilohm or ohm?']]);
    sh.autoResizeColumns(1, h.length);
    if (name === 'Live') sh.hideSheet();
  });
}
function onOpen() { SpreadsheetApp.getUi().createMenu('Lab check-in').addItem('Show my links', 'showLinks').addToUi(); }
function showLinks() {
  const c = config(), u = c.link || 'Not deployed yet';
  SpreadsheetApp.getUi().alert('TA board: ' + u + '?view=board\n\nTA password: ' + c.ta + '\n\nStudents use the QR code on the TA board.');
}
function rowsOf(name) {
  const sh = SpreadsheetApp.getActive().getSheetByName(name);
  return sh && sh.getLastRow() > 1 ? sh.getRange(2, 1, sh.getLastRow() - 1, 3).getDisplayValues() : [];
}
function config() {
  const hit = CacheService.getScriptCache().get('cfg'); if (hit) return JSON.parse(hit);
  const k = {}; rowsOf('Settings').forEach(r => k[r[0].trim()] = r[1].trim());
  const num = (n, d) => Number(k[n]) > 0 ? Number(k[n]) : d, labs = [];
  rowsOf('Steps').forEach(r => {
    if (!r[0].trim() || !r[1].trim()) return;
    let l = labs.filter(x => x.name === r[0].trim())[0]; if (!l) labs.push(l = { name: r[0].trim(), steps: [] });
    l.steps.push({ name: r[1].trim(), hint: r[2].trim() });
  });
  const c = { course: k['Course'] || 'Lab', room: k['Room'] || '', ta: k['TA password'] || '', minutes: num('Lab length (minutes)', 180), late: num('Late after (minutes)', 15),
    flag: num('Check on a student after (minutes)', 30), last: num('Last call (minutes before the end)', 45), labs: labs,
    roster: rowsOf('Roster').filter(r => r[1].trim()).map(r => ({ name: r[0].trim(), id: netid(r[1]), section: r[2].trim() })),
    link: k['Web link'] || ScriptApp.getService().getUrl() || '' };
  CacheService.getScriptCache().put('cfg', JSON.stringify(c), 30);
  return c;
}
function load() {
  const hit = CacheService.getScriptCache().get('live'); if (hit) return JSON.parse(hit);
  const sh = SpreadsheetApp.getActive().getSheetByName('Live'); if (!sh || sh.getLastRow() < 2) return null;
  const t = sh.getRange(2, 1, sh.getLastRow() - 1, 1).getValues().map(r => String(r[0]).slice(1)).join('');
  return t ? JSON.parse(t) : null;
}
function save(s) {
  const t = JSON.stringify(s), sh = SpreadsheetApp.getActive().getSheetByName('Live'), parts = [];
  for (let i = 0; i < t.length; i += 40000) parts.push(['~' + t.slice(i, i + 40000)]);
  const old = sh.getLastRow() - 1;
  sh.getRange(2, 1, parts.length, 1).setValues(parts);
  if (old > parts.length) sh.getRange(2 + parts.length, 1, old - parts.length, 1).clearContent();
  SpreadsheetApp.flush();
  const c = CacheService.getScriptCache();
  try { c.put('live', t, 21600); } catch (e) { c.remove('live'); }
}
function log(s, cfg) {
  const r = records(s, cfg), safe = v => typeof v === 'string' && /^[=+\-@]/.test(v) ? "'" + v : v;
  [['Attendance', r.att], ['Help log', r.help], ['Lab summary', r.sum]].forEach(x => {
    if (!x[1].length) return;
    const sh = SpreadsheetApp.getActive().getSheetByName(x[0]);
    sh.getRange(sh.getLastRow() + 1, 1, x[1].length, x[1][0].length).setValues(x[1].map(row => row.map(safe)));
  });
}
function api(a, p) {
  try {
    p = p || {};
    const cfg = config(), board = p.role === 'board';
    if (board && (!cfg.ta || clean(p.pass) !== cfg.ta)) return { error: 'That TA password is not right.', auth: true };
    if (a === 'view') { const s = load(); return board ? boardView(s, cfg, Date.now()) : studentView(s, cfg, p.token, Date.now()); }
    const lock = LockService.getScriptLock(); lock.waitLock(20000);
    try { return act(a, p, cfg, board); } finally { lock.releaseLock(); }
  } catch (e) { return { error: /lock/i.test(e.message) ? 'The lab is busy. Please tap again.' : e.message }; }
}
function act(a, p, cfg, board) {
  let s = load(); const now = Date.now();
  if (board && a === 'start') { if (s && s.open) fail('A lab is already running.'); s = newLab(cfg, p, now, Math.random); }
  else if (board && a === 'end') { if (!s || !s.open) fail('This lab already ended.'); endLab(s, now); log(s, cfg); }
  else if (board) taDo(s, cfg, a, p, now, Math.random);
  else studentDo(s, cfg, a, p, now, Math.random);
  save(s);
  return board ? boardView(s, cfg, now) : studentView(s, cfg, p.token, now);
}
function doGet(e) {
  const q = (e && e.parameter) || {}, boot = JSON.stringify({ view: q.view === 'board' ? 'board' : 'student', code: clean(q.code, 4) }).replace(/</g, '\\u003c');
  const html = HtmlService.createHtmlOutputFromFile('Index').getContent().replace('/*BOOT*/null', () => boot);
  return HtmlService.createHtmlOutput(html).setTitle('Lab check-in').addMetaTag('viewport', 'width=device-width, initial-scale=1');
}
