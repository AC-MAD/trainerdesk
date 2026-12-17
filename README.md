# TrainerDesk – Der Übungsleiter-Helfer

TrainerDesk: Trainingseinheiten, Anwesenheit und Stunden erfassen und die monatliche Übungsleiter-Abrechnung als CSV oder PDF exportieren. Im Browser, ohne Anmeldung.

**Live:** https://ac-mad.github.io/trainerdesk/ · **App:** [app.html](https://ac-mad.github.io/trainerdesk/app.html) · **Demo-Checkout:** [checkout.html](https://ac-mad.github.io/trainerdesk/checkout.html)

## Funktionen

- **Einheiten schnell erfassen** – Datum, Uhrzeit, Gruppe und Thema – die Dauer wird automatisch berechnet.
- **Anwesenheitsliste** – Teilnehmende per Klick abhaken, „Alle anwesend“ inklusive. Quoten pro Person und Gruppe.
- **Gruppen & Stundensätze** – Beliebig viele Gruppen mit eigenem Stundensatz, z. B. für Jugend- und Erwachsenentraining.
- **Monatsabrechnung** – Stunden und Vergütung pro Monat und Gruppe, mit Unterschriftszeile – als CSV oder Druck/PDF.
- **Freibetrag-Ampel** – Behalte deine Jahresvergütung gegenüber einem selbst eingetragenen Freibetrag im Blick.
- **Lokal & datensparsam** – Teilnehmerdaten werden nur im Browser gespeichert. Kein Konto, kein eigenes Backend, kein Tracking durch TrainerDesk.

## Preise

| Tarif | Preis | Enthalten |
|---|---|---|
| **Free** | 0 € für immer | 1 Gruppe · Einheiten & Anwesenheit · Monatsübersicht · Lokale Speicherung |
| **Pro** | 4,99 € / Monat | Unbegrenzte Gruppen · CSV-Export & Druck/PDF · Freibetrag-Ampel · JSON-Backup |
| **Verein** | 9,99 € / Monat | Alles aus Pro · Mehrere Übungsleiter:innen (geplant) · Vereins-Logo auf der Abrechnung (geplant) · Sammel-Export (geplant) |

> Der Checkout (`checkout.html`) ist ein **klar gekennzeichneter Demo-Checkout**: Tarifauswahl + Demo-Erfolgsseite, **keine echte Zahlung, keine Karten- oder Personendatenfelder**. Der gewählte Demo-Tarif wird nur im localStorage gespeichert. In der Demo sind alle Funktionen freigeschaltet; mit „(geplant)“ markierte Punkte sind noch nicht umgesetzt.

## Nutzung

1. **Gruppen anlegen** – Gruppe, Stundensatz und Teilnehmende eintragen.
2. **Nach jedem Training** – Einheit speichern und Anwesenheit abhaken.
3. **Monatsende** – Abrechnung als CSV oder PDF exportieren und einreichen.


## Screenshots

![app](docs/app.png)
![checkout](docs/checkout.png)
![landing](docs/landing.png)
![mobile](docs/mobile.png)

## Technik

- Vanilla HTML/CSS/JS, keine Abhängigkeiten, kein Build-Schritt, kein Backend
- Daten ausschließlich im `localStorage` des Browsers (JSON-Backup/Export möglich)
- Mobil-optimiert, Tastaturbedienung, sichtbarer Fokus, ARIA-Labels, Skip-Link
- Deutsche Oberfläche

| Datei | Zweck |
|---|---|
| `index.html` | Landingpage (Hero, Funktionen, Preise, FAQ) |
| `app.html`, `app.js` | Die App |
| `logic.js` | Reine Rechen-/Bewertungslogik (Browser + Node) |
| `checkout.html` | Demo-Checkout |
| `tests/logic.test.js` | Unit-Tests der Logik |

### Lokal starten & testen

```bash
python3 -m http.server 8000
```

```bash
node tests/logic.test.js
```

## Rechtliches

- Impressum: [impressum.html](impressum.html) (Platzhalter, vor Veröffentlichung ausfüllen)
- Datenschutz: [datenschutz.html](datenschutz.html) (Platzhalter-Entwurf)
- Alle Seiten tragen `noindex,nofollow`, solange der Prototyp nicht freigegeben ist.
- Alle Beispieldaten sind fiktiv. Es gibt keine echten Kund:innen, Bewertungen oder Ergebnisse.

## Lizenz

© 2026 AC-MAD. **Alle Rechte vorbehalten.** Siehe [LICENSE](LICENSE). Der Quellcode ist einsehbar, aber nicht zur Nutzung, Vervielfältigung oder Weiterverbreitung freigegeben.
