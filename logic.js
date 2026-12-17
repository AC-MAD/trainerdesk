/* TrainerDesk – reine Logik (Browser + Node). Geld in Cent, Zeit in Minuten. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.TDLogic = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  function toMin(hhmm) {
    var m = /^(\d{1,2}):(\d{2})$/.exec(String(hhmm || ''));
    if (!m) return NaN; var h = +m[1], mi = +m[2];
    if (h > 23 || mi > 59) return NaN; return h * 60 + mi;
  }
  /** Dauer in Minuten; Ende vor Beginn → NaN */
  function duration(start, end) { var a = toMin(start), b = toMin(end); if (isNaN(a) || isNaN(b) || b <= a) return NaN; return b - a; }
  function hoursLabel(min) { return (min / 60).toFixed(2).replace('.', ','); }
  function euro(cents) { return (cents / 100).toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d),)/g, '.') + ' €'; }
  function parseEuro(s) {
    s = String(s == null ? '' : s).trim().replace(/\s|€/g, ''); if (!s) return NaN;
    if (s.indexOf(',') !== -1) s = s.replace(/\./g, '').replace(',', '.');
    if (!/^\d+(\.\d{1,2})?$/.test(s)) return NaN; return Math.round(parseFloat(s) * 100);
  }
  /** Vergütung einer Einheit = Stundensatz × Dauer, auf Cent gerundet */
  function pay(rateCents, minutes) { return Math.round(rateCents * minutes / 60); }

  function validateSession(s, state) {
    if (!state.groups.some(function (g) { return g.id === s.groupId; })) return 'Bitte eine Gruppe wählen.';
    if (!/^\d{4}-\d{2}-\d{2}$/.test(s.date || '')) return 'Bitte ein gültiges Datum angeben.';
    if (isNaN(duration(s.start, s.end))) return 'Das Ende muss nach dem Beginn liegen (Format HH:MM).';
    return null;
  }

  function groupById(state, id) { return state.groups.find(function (g) { return g.id === id; }); }

  /** Monatsauswertung für "YYYY-MM" */
  function monthReport(state, month) {
    var sessions = state.sessions.filter(function (s) { return (s.date || '').slice(0, 7) === month; })
      .sort(function (a, b) { return (a.date + a.start).localeCompare(b.date + b.start); });
    var rows = [], byGroup = {}, totalMin = 0, totalPay = 0;
    sessions.forEach(function (s) {
      var g = groupById(state, s.groupId) || { name: '?', rate: 0, id: s.groupId };
      var min = duration(s.start, s.end), p = pay(g.rate, min);
      var members = state.participants.filter(function (x) { return x.groupId === s.groupId; });
      var present = (s.attendance || []).filter(function (id) { return members.some(function (m) { return m.id === id; }); }).length;
      rows.push({ id: s.id, date: s.date, start: s.start, end: s.end, group: g.name, groupId: g.id, topic: s.topic || '', minutes: min, pay: p, present: present, total: members.length });
      var bg = byGroup[g.id] || (byGroup[g.id] = { group: g.name, sessions: 0, minutes: 0, pay: 0, present: 0, possible: 0 });
      bg.sessions++; bg.minutes += min; bg.pay += p; bg.present += present; bg.possible += members.length;
      totalMin += min; totalPay += p;
    });
    Object.keys(byGroup).forEach(function (k) { var b = byGroup[k]; b.rate = b.possible ? Math.round(b.present / b.possible * 100) : null; });
    return { month: month, rows: rows, byGroup: byGroup, totalMinutes: totalMin, totalPay: totalPay };
  }

  /** Jahressumme Vergütung (Cent) für Freibetrag-Ampel */
  function yearPay(state, year) {
    return state.sessions.filter(function (s) { return (s.date || '').slice(0, 4) === String(year); }).reduce(function (sum, s) {
      var g = groupById(state, s.groupId); var m = duration(s.start, s.end);
      return sum + (g && !isNaN(m) ? pay(g.rate, m) : 0);
    }, 0);
  }

  /** Anwesenheitsquote je Teilnehmer:in im Monat */
  function attendanceByPerson(state, month) {
    return state.participants.map(function (p) {
      var ses = state.sessions.filter(function (s) { return s.groupId === p.groupId && (s.date || '').slice(0, 7) === month; });
      var here = ses.filter(function (s) { return (s.attendance || []).indexOf(p.id) !== -1; }).length;
      return { id: p.id, name: p.name, groupId: p.groupId, present: here, sessions: ses.length, rate: ses.length ? Math.round(here / ses.length * 100) : null };
    });
  }

  function cell(v) { var s = String(v == null ? '' : v); return /[;"\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }
  function de(d) { var p = d.split('-'); return p[2] + '.' + p[1] + '.' + p[0]; }
  /** Abrechnungs-CSV (Semikolon, Dezimalkomma) */
  function reportCSV(rep, trainer) {
    var out = [['Abrechnung Übungsleitertätigkeit', rep.month], ['Übungsleiter:in', trainer || ''], [],
      ['Datum', 'Beginn', 'Ende', 'Gruppe', 'Inhalt', 'Stunden', 'Anwesend', 'Vergütung (EUR)']];
    rep.rows.forEach(function (r) { out.push([de(r.date), r.start, r.end, r.group, r.topic, hoursLabel(r.minutes), r.present + '/' + r.total, (r.pay / 100).toFixed(2).replace('.', ',')]); });
    out.push([]); out.push(['Summe', '', '', '', '', hoursLabel(rep.totalMinutes), '', (rep.totalPay / 100).toFixed(2).replace('.', ',')]);
    return out.map(function (r) { return r.map(cell).join(';'); }).join('\r\n');
  }

  return { toMin: toMin, duration: duration, hoursLabel: hoursLabel, euro: euro, parseEuro: parseEuro, pay: pay,
    validateSession: validateSession, monthReport: monthReport, yearPay: yearPay, attendanceByPerson: attendanceByPerson, reportCSV: reportCSV };
});
