(function () {
  'use strict';
  var L = window.TDLogic, KEY = 'trainerdesk.v1';
  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  function blank() { return { settings: { name: '', club: '', limit: 300000 }, groups: [], participants: [], sessions: [] }; }
  var state = (function () { try { var s = JSON.parse(localStorage.getItem(KEY)); if (s && s.groups && s.sessions && s.participants) return s; } catch (e) {} return blank(); })();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { toast('Speichern nicht möglich.'); } }
  function uid() { return Math.random().toString(36).slice(2, 10); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function today() { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function toast(m) { var t = $('#toast'); t.textContent = m; t.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(function () { t.hidden = true; }, 2600); }
  function deDate(d) { return new Date(d + 'T00:00').toLocaleDateString('de-DE', { weekday: 'short', day: '2-digit', month: '2-digit', year: 'numeric' }); }
  function download(name, text, type) { var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: type })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500); }
  try { var p = JSON.parse(localStorage.getItem('trainerdesk.plan')); if (p && p.name) $('#plan-pill').textContent = 'Demo-Plan: ' + p.name; } catch (e) {}

  /* Tabs (WAI-ARIA Tabs-Pattern) */
  var tabs = $$('[role=tab]');
  function selectTab(tab) {
    tabs.forEach(function (t) { var on = t === tab; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; document.getElementById(t.getAttribute('aria-controls')).hidden = !on; });
    render();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { selectTab(t); });
    t.addEventListener('keydown', function (e) {
      var j = e.key === 'ArrowRight' ? (i + 1) % tabs.length : e.key === 'ArrowLeft' ? (i - 1 + tabs.length) % tabs.length : -1;
      if (j >= 0) { e.preventDefault(); tabs[j].focus(); selectTab(tabs[j]); }
    });
  });

  /* Gruppen */
  $('#group-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var name = $('#g-name').value.trim(), rate = L.parseEuro($('#g-rate').value);
    if (!name) { $('#g-error').textContent = 'Bitte einen Namen angeben.'; return; }
    if (isNaN(rate)) { $('#g-error').textContent = 'Bitte einen gültigen Stundensatz angeben (z. B. 15,00).'; return; }
    $('#g-error').textContent = '';
    state.groups.push({ id: uid(), name: name, rate: rate }); save(); $('#g-name').value = ''; $('#g-rate').value = ''; render(); toast('Gruppe angelegt.');
  });
  $('#group-list').addEventListener('submit', function (e) {
    var f = e.target.closest('form[data-add-p]'); if (!f) return; e.preventDefault();
    var inp = f.querySelector('input'), n = inp.value.trim(); if (!n) return;
    state.participants.push({ id: uid(), name: n, groupId: f.getAttribute('data-add-p') }); save(); render();
    var again = document.querySelector('form[data-add-p="' + f.getAttribute('data-add-p') + '"] input'); if (again) again.focus();
  });
  $('#group-list').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.dataset.delP) { state.participants = state.participants.filter(function (p) { return p.id !== b.dataset.delP; }); state.sessions.forEach(function (s) { s.attendance = (s.attendance || []).filter(function (x) { return x !== b.dataset.delP; }); }); save(); render(); }
    if (b.dataset.delG) {
      var used = state.sessions.some(function (s) { return s.groupId === b.dataset.delG; });
      if (used) { toast('Die Gruppe hat Einheiten und kann nicht gelöscht werden.'); return; }
      if (!confirm('Gruppe samt Teilnehmenden löschen?')) return;
      state.groups = state.groups.filter(function (g) { return g.id !== b.dataset.delG; }); state.participants = state.participants.filter(function (p) { return p.groupId !== b.dataset.delG; }); save(); render();
    }
  });
  $('#group-list').addEventListener('change', function (e) {
    var i = e.target; if (!i.dataset.rate) return;
    var v = L.parseEuro(i.value); var g = state.groups.find(function (x) { return x.id === i.dataset.rate; });
    if (isNaN(v)) { toast('Ungültiger Stundensatz.'); i.value = (g.rate / 100).toFixed(2).replace('.', ','); return; }
    g.rate = v; save(); toast('Stundensatz aktualisiert.');
  });

  /* Einheiten */
  function renderAttendance(checked) {
    var gid = $('#s-group').value, ps = state.participants.filter(function (p) { return p.groupId === gid; });
    $('#s-attendance').innerHTML = ps.length ? '<button type="button" class="btn small secondary" id="all-present" style="margin-bottom:.4rem">Alle anwesend</button><br>' + ps.map(function (p) {
      return '<label style="display:inline-flex;gap:.4rem;margin:.2rem 1rem .2rem 0;font-weight:500"><input type="checkbox" name="att" value="' + p.id + '"' + (checked && checked.indexOf(p.id) !== -1 ? ' checked' : '') + '> ' + esc(p.name) + '</label>';
    }).join('') : '<p class="empty" style="margin:0">Keine Teilnehmenden in dieser Gruppe (im Tab „Gruppen“ hinzufügen).</p>';
  }
  $('#s-group').addEventListener('change', function () { renderAttendance([]); });
  $('#s-attendance').addEventListener('click', function (e) { if (e.target.id === 'all-present') $$('input[name=att]').forEach(function (c) { c.checked = true; }); });
  function resetForm() { $('#s-id').value = ''; $('#s-topic').value = ''; $('#s-date').value = today(); $('#session-form-title').textContent = 'Neue Einheit'; $('#s-cancel').hidden = true; renderAttendance([]); }
  $('#s-cancel').addEventListener('click', resetForm);
  $('#session-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var s = { id: $('#s-id').value || uid(), groupId: $('#s-group').value, date: $('#s-date').value, start: $('#s-start').value, end: $('#s-end').value, topic: $('#s-topic').value.trim(),
      attendance: $$('input[name=att]:checked').map(function (c) { return c.value; }) };
    var err = L.validateSession(s, state); $('#s-error').textContent = err || ''; if (err) return;
    var i = state.sessions.findIndex(function (x) { return x.id === s.id; });
    if (i >= 0) state.sessions[i] = s; else state.sessions.push(s);
    save(); toast(i >= 0 ? 'Einheit aktualisiert.' : 'Einheit gespeichert.'); resetForm(); render();
  });
  $('#session-list').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    var s = state.sessions.find(function (x) { return x.id === (b.dataset.edit || b.dataset.del); }); if (!s) return;
    if (b.dataset.del) { if (!confirm('Einheit löschen?')) return; state.sessions = state.sessions.filter(function (x) { return x !== s; }); save(); render(); return; }
    $('#s-id').value = s.id; $('#s-group').value = s.groupId; $('#s-date').value = s.date; $('#s-start').value = s.start; $('#s-end').value = s.end; $('#s-topic').value = s.topic || '';
    renderAttendance(s.attendance || []); $('#session-form-title').textContent = 'Einheit bearbeiten'; $('#s-cancel').hidden = false; $('#s-group').focus();
  });

  /* Abrechnung */
  function renderReport() {
    var month = $('#r-month').value; if (!month) return;
    var rep = L.monthReport(state, month), lim = state.settings.limit || 0;
    var year = month.slice(0, 4), yp = L.yearPay(state, year), pct = lim ? Math.min(100, Math.round(yp / lim * 100)) : 0;
    var title = new Date(month + '-01T00:00').toLocaleDateString('de-DE', { month: 'long', year: 'numeric' });
    var html = '<h2>Abrechnung ' + esc(title) + '</h2><p class="muted" style="margin-top:-.4rem">' + esc(state.settings.name || 'Übungsleiter:in [Name in Einstellungen]') + (state.settings.club ? ' · ' + esc(state.settings.club) : '') + '</p>';
    if (!rep.rows.length) html += '<p class="empty">Keine Einheiten in diesem Monat.</p>';
    else {
      html += '<div class="table-scroll"><table><caption class="sr-only">Einheiten im Monat</caption><thead><tr><th scope="col">Datum</th><th scope="col">Zeit</th><th scope="col">Gruppe</th><th scope="col">Inhalt</th><th scope="col" class="num">Std.</th><th scope="col" class="num">Anw.</th><th scope="col" class="num">Vergütung</th></tr></thead><tbody>' +
        rep.rows.map(function (r) { return '<tr><td>' + deDate(r.date) + '</td><td>' + r.start + '–' + r.end + '</td><td>' + esc(r.group) + '</td><td>' + esc(r.topic) + '</td><td class="num">' + L.hoursLabel(r.minutes) + '</td><td class="num">' + r.present + '/' + r.total + '</td><td class="num">' + L.euro(r.pay) + '</td></tr>'; }).join('') +
        '</tbody><tfoot><tr><th scope="row" colspan="4">Summe</th><td class="num"><strong>' + L.hoursLabel(rep.totalMinutes) + '</strong></td><td></td><td class="num"><strong>' + L.euro(rep.totalPay) + '</strong></td></tr></tfoot></table></div>';
      html += '<h3 style="font-size:1rem;margin-top:1.4rem">Nach Gruppe</h3><div class="table-scroll"><table><thead><tr><th scope="col">Gruppe</th><th scope="col" class="num">Einheiten</th><th scope="col" class="num">Stunden</th><th scope="col" class="num">Ø Anwesenheit</th><th scope="col" class="num">Vergütung</th></tr></thead><tbody>' +
        Object.keys(rep.byGroup).map(function (k) { var g = rep.byGroup[k]; return '<tr><td>' + esc(g.group) + '</td><td class="num">' + g.sessions + '</td><td class="num">' + L.hoursLabel(g.minutes) + '</td><td class="num">' + (g.rate == null ? '–' : g.rate + ' %') + '</td><td class="num">' + L.euro(g.pay) + '</td></tr>'; }).join('') + '</tbody></table></div>';
      var ap = L.attendanceByPerson(state, month).filter(function (a) { return a.sessions; });
      if (ap.length) html += '<h3 style="font-size:1rem;margin-top:1.4rem">Anwesenheit je Person</h3><div class="table-scroll"><table><thead><tr><th scope="col">Name</th><th scope="col">Gruppe</th><th scope="col" class="num">Anwesend</th><th scope="col" class="num">Quote</th></tr></thead><tbody>' +
        ap.map(function (a) { var g = state.groups.find(function (x) { return x.id === a.groupId; }); return '<tr><td>' + esc(a.name) + '</td><td>' + esc(g ? g.name : '?') + '</td><td class="num">' + a.present + '/' + a.sessions + '</td><td class="num">' + a.rate + ' %</td></tr>'; }).join('') + '</tbody></table></div>';
    }
    if (lim) html += '<h3 style="font-size:1rem;margin-top:1.4rem">Jahr ' + year + ': ' + L.euro(yp) + ' von ' + L.euro(lim) + ' Freibetrag</h3><div class="ampel ' + (yp > lim ? 'over' : pct >= 80 ? 'warn' : '') + '" role="progressbar" aria-label="Ausschöpfung Freibetrag" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '"><span style="width:' + pct + '%"></span></div>' +
      (yp > lim ? '<p class="neg">Der eingetragene Freibetrag ist überschritten.</p>' : '');
    html += '<p class="muted" style="margin-top:2rem;font-size:.85rem">Erstellt mit TrainerDesk am ' + new Date().toLocaleDateString('de-DE') + '. Unterschrift Übungsleiter:in: ____________________ &nbsp; Verein: ____________________</p>';
    $('#report').innerHTML = html;
  }
  $('#r-month').addEventListener('change', renderReport);
  $('#r-print').addEventListener('click', function () { window.print(); });
  $('#r-csv').addEventListener('click', function () { var m = $('#r-month').value; download('abrechnung-' + m + '.csv', '\ufeff' + L.reportCSV(L.monthReport(state, m), state.settings.name), 'text/csv;charset=utf-8'); });

  /* Einstellungen */
  $('#settings-form').addEventListener('submit', function (e) {
    e.preventDefault(); var lim = L.parseEuro($('#set-limit').value);
    if (isNaN(lim)) { toast('Ungültiger Freibetrag.'); return; }
    state.settings = { name: $('#set-name').value.trim(), club: $('#set-club').value.trim(), limit: lim }; save(); toast('Einstellungen gespeichert.');
  });
  $('#btn-export').addEventListener('click', function () { download('trainerdesk-backup.json', JSON.stringify(state, null, 2), 'application/json'); });
  $('#import-json').addEventListener('change', function () {
    var f = this.files[0]; if (!f) return; var r = new FileReader();
    r.onload = function () { try { var s = JSON.parse(r.result); if (!s.groups || !s.sessions || !s.participants) throw 0; s.settings = s.settings || blank().settings; state = s; save(); render(); toast('Backup geladen.'); } catch (e) { toast('Ungültige Backup-Datei.'); } };
    r.readAsText(f); this.value = '';
  });
  $('#btn-reset').addEventListener('click', function () { if (!confirm('Wirklich alle Daten löschen?')) return; state = blank(); save(); render(); resetForm(); });
  $('#btn-demo').addEventListener('click', function () {
    if (state.sessions.length && !confirm('Vorhandene Daten durch Beispieldaten ersetzen?')) return;
    var g1 = uid(), g2 = uid(), names1 = ['Mia', 'Leon', 'Emma', 'Noah', 'Lina', 'Ben'], names2 = ['Gisela', 'Werner', 'Ute', 'Horst'];
    var parts = names1.map(function (n) { return { id: uid(), name: n, groupId: g1 }; }).concat(names2.map(function (n) { return { id: uid(), name: n, groupId: g2 }; }));
    var sessions = [], m = today().slice(0, 7);
    [3, 7, 10, 14, 17, 21].forEach(function (d, i) {
      var date = m + '-' + String(d).padStart(2, '0'); var gid = i % 2 ? g2 : g1;
      var ps = parts.filter(function (p) { return p.groupId === gid; });
      sessions.push({ id: uid(), groupId: gid, date: date, start: gid === g1 ? '17:00' : '10:00', end: gid === g1 ? '18:30' : '11:00', topic: gid === g1 ? ['Passspiel', 'Torschuss', 'Koordination'][i % 3] : 'Gymnastik & Balance', attendance: ps.filter(function (_, k) { return (k + i) % 4 !== 0; }).map(function (p) { return p.id; }) });
    });
    state = { settings: { name: 'Kim Beispiel', club: 'TSV Musterstadt (fiktiv)', limit: state.settings.limit || 300000 }, groups: [{ id: g1, name: 'U12 Fußball', rate: 1500 }, { id: g2, name: 'Seniorensport', rate: 1250 }], participants: parts, sessions: sessions };
    save(); render(); resetForm(); toast('Fiktive Beispieldaten geladen.');
  });

  function render() {
    // Gruppen-Auswahl
    var sel = $('#s-group'), cur = sel.value;
    sel.innerHTML = state.groups.length ? state.groups.map(function (g) { return '<option value="' + g.id + '">' + esc(g.name) + '</option>'; }).join('') : '<option value="">– zuerst Gruppe anlegen –</option>';
    if (cur && state.groups.some(function (g) { return g.id === cur; })) sel.value = cur;
    if (!$('#s-id').value) renderAttendance($$('input[name=att]:checked').map(function (c) { return c.value; }));
    // Liste Einheiten
    var list = state.sessions.slice().sort(function (a, b) { return (b.date + b.start).localeCompare(a.date + a.start); }).slice(0, 30);
    $('#session-list').innerHTML = list.length ? '<table><thead><tr><th scope="col">Datum</th><th scope="col">Gruppe</th><th scope="col" class="num">Std.</th><th scope="col" class="num">Anw.</th><th scope="col"><span class="sr-only">Aktionen</span></th></tr></thead><tbody>' + list.map(function (s) {
      var g = state.groups.find(function (x) { return x.id === s.groupId; }); var tot = state.participants.filter(function (p) { return p.groupId === s.groupId; }).length;
      return '<tr><td>' + deDate(s.date) + '<br><span class="muted" style="font-size:.85rem">' + s.start + '–' + s.end + (s.topic ? ' · ' + esc(s.topic) : '') + '</span></td><td>' + esc(g ? g.name : '?') + '</td><td class="num">' + L.hoursLabel(L.duration(s.start, s.end)) + '</td><td class="num">' + (s.attendance || []).length + '/' + tot + '</td><td style="white-space:nowrap"><button class="btn small secondary" type="button" data-edit="' + s.id + '">Bearbeiten</button> <button class="btn small danger" type="button" data-del="' + s.id + '" aria-label="Einheit vom ' + s.date + ' löschen">×</button></td></tr>';
    }).join('') + '</tbody></table>' : '<p class="empty">Noch keine Einheiten. Lege zuerst eine Gruppe an – oder lade unter „Einstellungen“ Beispieldaten.</p>';
    // Gruppen
    $('#group-list').innerHTML = state.groups.map(function (g) {
      var ps = state.participants.filter(function (p) { return p.groupId === g.id; });
      return '<section class="panel" aria-label="Gruppe ' + esc(g.name) + '"><div class="row" style="justify-content:space-between;align-items:center"><h2 style="margin:0">' + esc(g.name) + '</h2><button class="btn small danger" type="button" data-del-g="' + g.id + '">Gruppe löschen</button></div>' +
        '<div class="field" style="max-width:200px;margin-top:.6rem"><label for="rate-' + g.id + '">Stundensatz (€)</label><input id="rate-' + g.id + '" data-rate="' + g.id + '" inputmode="decimal" value="' + (g.rate / 100).toFixed(2).replace('.', ',') + '"></div>' +
        '<div>' + (ps.length ? ps.map(function (p) { return '<span class="chip">' + esc(p.name) + '<button type="button" data-del-p="' + p.id + '" aria-label="' + esc(p.name) + ' entfernen">×</button></span>'; }).join('') : '<p class="empty">Noch keine Teilnehmenden.</p>') + '</div>' +
        '<form class="row" data-add-p="' + g.id + '" style="align-items:end;margin-top:.6rem"><div class="field"><label for="np-' + g.id + '">Teilnehmer:in hinzufügen</label><input id="np-' + g.id + '" maxlength="50"></div><div class="field" style="flex:0 0 auto"><button class="btn secondary" type="submit">Hinzufügen</button></div></form></section>';
    }).join('') || '<p class="empty">Noch keine Gruppen.</p>';
    // Einstellungen
    $('#set-name').value = state.settings.name || ''; $('#set-club').value = state.settings.club || '';
    $('#set-limit').value = ((state.settings.limit || 0) / 100).toFixed(2).replace('.', ',');
    renderReport();
  }

  $('#s-date').value = today(); $('#r-month').value = today().slice(0, 7);
  render();
})();
