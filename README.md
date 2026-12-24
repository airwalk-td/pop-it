# Pop-It

🎄Merry Xmas

Interaktives Pop-It-Spiel mit einer Multiplikationstabelle. Die Felder können angeklickt und mit akustischem Feedback betätigt werden.

## Funktionen

- 10×10-Raster mit Werten des kleinen Einmaleins von 1 bis 9
- Einzelnes Drücken und Loslassen der Felder
- Akustisches Feedback über die Web Audio API
- Anzeige von Summe, Produkt und Quersumme der Summe aller gedrückten Felder
- Zurücksetzen mit animierter Folge der Felder
- Zahlenraten-Modus mit zufälliger Zielsumme
- Multiplikations-Quiz mit Antwortfeld und Prüfbutton

## Bedienung

### Freies Spiel

Ein Feld anklicken drückt es herunter. Ein erneuter Klick lässt es wieder hochspringen. Die Statistik aktualisiert sich nach jeder Aktion.

### Zahlenraten

Den Zahlenraten-Modus starten und die angezeigte Zielsumme durch das Drücken passender Felder exakt erreichen. Eine neue Zielsumme kann jederzeit erzeugt werden.

### Quiz

Die Multiplikationsfrage lesen, die Antwort ins Eingabefeld eintragen und auf **Prüfen** klicken. Eine neue Frage kann jederzeit gestartet werden.

### Zurücksetzen

Alle gedrückten Felder werden nacheinander zurückgesetzt. Die Statistik wird dabei fortlaufend aktualisiert.

## Lokal starten

Es gibt keinen Build-Schritt und keine Projektabhängigkeiten.

1. Repository klonen:

   ```bash
   git clone https://github.com/airwalk-td/pop-it.git
   cd pop-it
   ```

2. `index.html` in einem modernen Browser öffnen.

Optional kann ein lokaler Server verwendet werden:

```bash
python3 -m http.server 8000
```

Danach `http://localhost:8000` im Browser öffnen.

## Dateistruktur

```text
.
├── index.html
├── css/
│   └── style.css
├── js/
│   └── game.js
└── media/
    ├── popit-up.jpg
    └── popit-down.jpg
```

## Technik

- HTML, CSS und Vanilla JavaScript
- Web Audio API für die Geräusche
- Keine Frameworks, keine Build-Tools und keine installierten Abhängigkeiten

## Hinweise

- Browser spielen Audio nach der ersten Benutzerinteraktion ab.
- Das Produkt kann bei vielen gedrückten Feldern sehr groß werden.
- Die Bilder in `media/` sind Referenzbilder für die Up- und Down-Zustände.
