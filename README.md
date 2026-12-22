# Spezi Tycoon

Browsergame: Du leitest deine eigene Spezi-Firma, vom Klapptisch bis zum Export.

- **Abfüllen**: anfangs von Hand, später mit Maschinen
- **Verkaufen**: vom Straßenstand bis zur Supermarktkette
- **Rezept und Preis**: Der Geschmack der Kunden ändert sich mit jeder Jahreszeit, ihre Kommentare geben Hinweise
- **Konkurrenz**: Drei Firmen kämpfen um Marktanteile, greifen an und lassen sich übernehmen
- **Sorten**: sechs Geschmacksrichtungen, jede mit eigener Lieblingsjahreszeit
- **Standorte**: sechs Werke vom Alpenrand bis zum Mond, jedes mit eigener Kulisse
- **Börsengang**: Neustart mit dauerhaftem Bonus
- **Ereignisse, Werbespots und Großbestellungen**
- Der Spielstand liegt im Browser (`localStorage`), Verdienst läuft bis zu vier Stunden offline weiter

## Starten

```
npm start    # http://localhost:8080
npm test     # Tests der Spiellogik, inklusive simuliertem Durchlauf
npm run stamp   # nach jeder Änderung an css/ oder js/, damit Browser nichts Altes mischen
```

Kein Build-Schritt, keine Abhängigkeiten. Der Ordner läuft unverändert auf jedem statischen Webserver.

## Aufbau

| Datei | Inhalt |
| --- | --- |
| `js/data.js` | Maschinen, Vertrieb, Verbesserungen, Konkurrenz, Sorten, Standorte, Ziele, Ereignisse und alle Balancing-Werte |
| `js/economy.js` | Spiellogik ohne Oberfläche |
| `js/scene.js` | die Karte: Aufbau, Bewegung, Zoom |
| `js/buildings.js` | Zeichnungen aller Gebäude, Verbesserungen und Landschaften |
| `js/iso.js` | Zeichenwerkzeug für die Ansicht von schräg oben |
| `js/backdrops.js` | Postkarten der Standorte |
| `js/main.js` | Bedienung, Anzeige, Speichern |

Schriften: Shrikhand und Outfit, Lizenzen in `fonts/`.

„Spezi" ist eine eingetragene Marke. Vor einer Veröffentlichung sollte das Spiel einen eigenen Namen bekommen.
