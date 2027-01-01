/* Simple lab check-in — paste this whole file into Code.gs
   1. Run "setup" once. It makes the tabs in your Google Sheet.
   2. Deploy > New deployment > Web app (Execute as: Me).      */

// ---------- The rules of the lab (no Google services in this part) ----------
const MIN = 60000;
const clean = (v, n) => String(v == null ? '' : v).trim().slice(0, n || 200);
const netid = v => clean(v, 60).toLowerCase().replace(/@.*$/, '').replace(/[^a-z0-9._-]/g, '');
const fail = m => { throw new Error(m); };
const inLine = s => s.help.filter(r => r.status === 'wait').sort((a, b) => a.asked - b.asked);
const mine = (s, id) => s.help.filter(r => r.who === id && !r.closed)[0];
const roster = (s, cfg) => cfg.roster.filter(r => !s.section || !r.section || r.section === s.section);
const endAt = s => s.start + s.minutes * MIN;
const everyone = s => Object.keys(s.people).map(k => s.people[k]);
const who = (s, token) => s && token ? everyone(s).filter(p => p.token === token)[0] || null : null;

function newLab(cfg, p, now, rnd) {
  return { open: true, section: clean(p.section, 40), minutes: cfg.minutes, start: now, ended: 0,
    code: String(1000 + Math.floor(rnd() * 9000)), people: {}, help: [], n: 0 };
}
function addPerson(s, cfg, id, name, seat, now, rnd) {
  const r = roster(s, cfg).filter(x => x.id === id)[0];
  return s.people[id] = { id: id, name: r ? r.name : name, seat: seat, inAt: now, late: now - s.start > cfg.late * MIN,
    guest: !r && cfg.roster.length > 0, token: rnd().toString(36).slice(2) + rnd().toString(36).slice(2) };
}
function newHelp(s, id, now) { const r = { id: 'H' + (++s.n), who: id, asked: now, at: 0, ta: '', status: 'wait', closed: 0 }; s.help.push(r); return r; }
function close(r, how, now) { r.status = how; r.closed = now; }

// What one student may do
function studentDo(s, cfg, a, p, now, rnd) {
  if (!s || !s.open) fail('The lab is not open yet. Please wait for your instructor.');
  if (a === 'checkin') {
    if (clean(p.code) !== s.code) fail('That room code is not right. Look at the screen in the lab.');
    const id = netid(p.id), name = clean(p.name, 60), seat = clean(p.seat, 20);
    if (!id || !name) fail('Please enter your name and NetID.');
    const old = s.people[id];
    if (old) { old.seat = seat || old.seat; p.token = old.token; } else p.token = addPerson(s, cfg, id, name, seat, now, rnd).token;
    return;
  }
  const me = who(s, p.token) || fail('Please check in again.'), r = mine(s, me.id);
  if (a === 'help') { if (!r) newHelp(s, me.id, now); }
  else if (a === 'ok') { if (r) close(r, r.ta ? 'helped' : 'cancelled', now); }
  else fail('Unknown action.');
}
function studentView(s, cfg, token, now) {
  const v = { role: 'student', now: now, course: cfg.course, room: cfg.room, open: !!(s && s.open) }, me = who(s, token);
  if (!me) return v;
  const r = mine(s, me.id);
  return Object.assign(v, { token: me.token, me: { name: me.name, seat: me.seat, inAt: me.inAt }, end: endAt(s), last: endAt(s) - now <= cfg.last * MIN,
    req: r ? { asked: r.asked, ta: r.ta, pos: inLine(s).indexOf(r) + 1 } : null });
}

// What the TA or instructor may do
function taDo(s, cfg, a, p, now, rnd) {
  if (!s || !s.open) fail('Start the lab first.');
  const r = s.help.filter(x => x.id === p.req)[0];
  if (a === 'claim') { if (!r || r.status !== 'wait') fail('Someone else already took this one.'); r.status = 'with'; r.at = now; r.ta = clean(p.ta, 40) || 'TA'; }
  else if (a === 'done') { if (r && r.status === 'with') close(r, 'helped', now); }
  else if (a === 'here') { const q = roster(s, cfg).filter(x => x.id === p.id)[0] || fail('Student not found.'); if (!s.people[q.id]) addPerson(s, cfg, q.id, q.name, '', now, rnd); }
  else fail('Unknown action.');
}
function boardView(s, cfg, now) {
  const v = { role: 'board', now: now, course: cfg.course, open: !!(s && s.open), link: cfg.link, rosterSize: cfg.roster.length,
    sections: cfg.roster.map(r => r.section).filter((x, i, a) => x && a.indexOf(x) === i) };
  if (!s) return v;
  const absent = roster(s, cfg).filter(r => !s.people[r.id]).map(r => ({ id: r.id, name: r.name }));
  if (!s.open) {
    const got = s.help.filter(r => r.status !== 'cancelled'), w = got.map(r => ((r.at || r.closed) - r.asked) / MIN);
    v.last = { here: everyone(s).length, absent: absent.length, asked: got.length, missed: got.filter(r => !r.ta).length,
      avg: w.length ? Math.round(w.reduce((a, b) => a + b, 0) / w.length) : 0, max: w.length ? Math.round(Math.max.apply(null, w)) : 0 };
    return v;
  }
  const pub = r => ({ id: r.id, name: s.people[r.who].name, seat: s.people[r.who].seat, asked: r.asked, at: r.at, ta: r.ta });
  return Object.assign(v, { section: s.section, code: s.code, end: endAt(s), wait: inLine(s).map(pub), busy: s.help.filter(r => r.status === 'with').map(pub), absent: absent,
    people: everyone(s).map(p => ({ name: p.name, seat: p.seat, late: p.late, guest: p.guest })).sort((a, b) => a.name.localeCompare(b.name)) });
}
function endLab(s, now) { s.help.forEach(r => { if (!r.closed) close(r, r.ta ? 'helped' : 'not helped', now); }); s.open = false; s.ended = now; }
function records(s, cfg) {
  const day = new Date(s.start), d = t => new Date(t), m = t => Math.round(t / MIN);
  return {
    att: everyone(s).map(p => [day, s.section, p.name, p.id, p.guest ? 'Here (not on roster)' : p.late ? 'Late' : 'Here', d(p.inAt), p.seat, s.help.filter(r => r.who === p.id).length])
      .concat(roster(s, cfg).filter(r => !s.people[r.id]).map(r => [day, s.section, r.name, r.id, 'Absent', '', '', 0])),
    help: s.help.map(r => [day, s.section, s.people[r.who].name, r.who, d(r.asked), m((r.at || r.closed) - r.asked), r.ta, r.at ? m(r.closed - r.at) : '', r.status]) };
}

// ---------- Google Sheet and web app ----------
const HEAD = {
  'Settings': ['Setting', 'Value', 'What it means'],
  'Roster': ['Name', 'NetID', 'Section'],
  'Attendance': ['Date', 'Section', 'Name', 'NetID', 'Status', 'Checked in', 'Seat', 'Times asked for help'],
  'Help log': ['Date', 'Section', 'Name', 'NetID', 'Asked at', 'Waited (min)', 'TA', 'Help time (min)', 'Result'],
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
    if (name === 'Settings') sh.getRange(2, 1, 7, 3).setValues([
      ['Course', 'ESE 123', 'Shown at the top of every page'],
      ['Room', '281', ''],
      ['TA password', Utilities.getUuid().slice(0, 6), 'TAs type this to open the TA board. Change it any time.'],
      ['Lab length (minutes)', '180', ''],
      ['Late after (minutes)', '15', 'Check-in after this is marked Late'],
      ['Last call (minutes before the end)', '45', 'Students are reminded to ask for help now'],
      ['Web link', '', 'Optional. Paste your web app link if the QR code opens the wrong page.']]);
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
  const num = (n, d) => Number(k[n]) > 0 ? Number(k[n]) : d;
  const c = { course: k['Course'] || 'Lab', room: k['Room'] || '', ta: k['TA password'] || '', minutes: num('Lab length (minutes)', 180), late: num('Late after (minutes)', 15),
    last: num('Last call (minutes before the end)', 45),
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
  [['Attendance', r.att], ['Help log', r.help]].forEach(x => {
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
