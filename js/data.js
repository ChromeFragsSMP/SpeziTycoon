// Spielinhalte und Balancing. Wer am Spielgefühl drehen will, dreht hier.

export const COST_GROWTH = 1.15;
export const BASE_INGREDIENT_COST = 0.25; // Wareneinsatz pro Flasche in Euro
export const SEASON_SECONDS = 90;
// Ab so vielen Stück verdoppelt sich jeweils die Leistung dieser Maschine oder dieses Vertriebswegs.
export const MILESTONES = [25, 50, 100, 150, 200, 300, 400];

export const PRODUCERS = [
  { id: 'topf', name: 'Einkochtopf', desc: 'Omas Küche, zweite Herdplatte', cost: 10, rate: 0.5 },
  { id: 'presse', name: 'Kronkorkenpresse', desc: 'Klack. Klack. Klack.', cost: 120, rate: 3 },
  { id: 'kessel', name: 'Mischkessel', desc: 'Edelstahl, kaum verbeult', cost: 1200, rate: 20 },
  { id: 'linie', name: 'Abfülllinie', desc: 'Läuft auch ohne gutes Zureden', cost: 11000, rate: 130 },
  { id: 'halle', name: 'Fabrikhalle', desc: 'Mit Sheddach und Betriebsrat', cost: 100000, rate: 850 },
  { id: 'werk', name: 'Vollautomatisches Werk', desc: 'Nachts brennt nur ein Lämpchen', cost: 900000, rate: 5500 },
  { id: 'robo', name: 'Roboterfabrik', desc: 'Roboter bauen Roboter, die abfüllen', cost: 3e7, rate: 36000 },
  { id: 'pipeline', name: 'Cola-Pipeline', desc: 'Bitte nicht anbohren', cost: 2.5e9, rate: 235000 },
  { id: 'luft', name: 'Fliegende Abfüllstation', desc: 'Kurze Wege zu hohen Kunden', cost: 1.5e11, rate: 1.5e6 },
  { id: 'orbit', name: 'Weltraumfabrik', desc: 'Kohlensäure verhält sich dort oben eigenwillig', cost: 6e12, rate: 1e7 },
];

export const CHANNELS = [
  { id: 'stand', name: 'Straßenstand', desc: 'Klapptisch, Sonnenschirm, Hoffnung', cost: 15, rate: 0.6 },
  { id: 'kiosk', name: 'Kiosk', desc: 'Stammkundschaft ab sechs Uhr früh', cost: 150, rate: 3 },
  { id: 'garten', name: 'Biergarten', desc: 'Für alle, die noch fahren müssen', cost: 1400, rate: 20 },
  { id: 'markt', name: 'Getränkemarkt', desc: 'Kistenweise, mit eigenem Lkw', cost: 12000, rate: 125 },
  { id: 'kette', name: 'Supermarktkette', desc: 'Augenhöhe kostet extra', cost: 110000, rate: 820 },
  { id: 'export', name: 'Export', desc: 'Die Welt weiß noch nicht, was ihr fehlt', cost: 1000000, rate: 5300 },
  { id: 'arena', name: 'Fußballstadion', desc: 'Neunzig Minuten Durst, plus Nachspielzeit', cost: 3e7, rate: 35000 },
  { id: 'imbiss', name: 'Schnellrestaurants', desc: 'Zum Menü ohne Aufpreis, fast', cost: 2.5e9, rate: 230000 },
  { id: 'abo', name: 'Drohnen-Abo', desc: 'Landet meistens im richtigen Garten', cost: 1.5e11, rate: 1.5e6 },
  { id: 'station', name: 'Raumstation', desc: 'Sechs Astronauten, erstaunlicher Verbrauch', cost: 6e12, rate: 1e7 },
];

// mul: wird multipliziert, 'item:<id>' wirkt nur auf eine Maschine oder einen Vertriebsweg. flag: Schalter.
export const UPGRADES = [
  { id: 'loeffel', name: 'Größerer Kochlöffel', desc: 'Von Hand dreimal so viele Flaschen', cost: 50, mul: { click: 3 } },
  { id: 'oma', name: 'Omas Geheimrezept', desc: 'Nachfrage +20 %', cost: 400, mul: { demand: 1.2 } },
  { id: 'korken', name: 'Kronkorken im Großeinkauf', desc: 'Zutaten 20 % günstiger', cost: 900, mul: { cost: 0.8 } },
  { id: 'forschung', name: 'Marktforschung', desc: 'Zeigt den Kundengeschmack am Rezeptregler', cost: 1500, flag: 'showTaste' },
  { id: 'etikett', name: 'Etikett vom Grafiker', desc: 'Kunden zahlen 15 % mehr', cost: 2500, mul: { worth: 1.15 } },
  { id: 'palette', name: 'Palettenlager', desc: 'Dreifacher Lagerplatz', cost: 3000, mul: { storage: 3 } },
  { id: 'schicht', name: 'Schichtbetrieb', desc: 'Produktion +50 %', cost: 6000, mul: { production: 1.5 } },
  { id: 'neon', name: 'Leuchtreklame', desc: 'Nachfrage +50 %', cost: 8000, mul: { demand: 1.5 } },
  { id: 'azubi', name: 'Flinke Azubis', desc: 'Jeder Handgriff bringt zusätzlich 5 % der Sekundenproduktion', cost: 12000, flag: 'clickShare' },
  { id: 'pfand', name: 'Pfandautomat', desc: 'Zutaten 25 % günstiger', cost: 60000, mul: { cost: 0.75 } },
  { id: 'roboter', name: 'Roboterarme', desc: 'Produktion verdoppelt', cost: 120000, mul: { production: 2 } },
  { id: 'stadion', name: 'Stadionwerbung', desc: 'Nachfrage verdoppelt', cost: 150000, mul: { demand: 2 } },
  { id: 'leitung', name: 'Marketingleitung', desc: 'Startet Werbespots von selbst', cost: 300000, flag: 'autoAd' },
  { id: 'bio', name: 'Bio-Orangen', desc: 'Kunden zahlen 30 % mehr', cost: 500000, mul: { worth: 1.3 } },
  { id: 'zero', name: 'Zuckerfreie Sorte', desc: 'Nachfrage verdoppelt', cost: 1200000, mul: { demand: 2 } },
  { id: 'nacht', name: 'Nachtschicht', desc: 'Produktion verdoppelt', cost: 1500000, mul: { production: 2 } },
  { id: 'flyer', name: 'Flugblätter', desc: 'Nachfrage +15 %', cost: 150, mul: { demand: 1.15 } },
  { id: 'toepfe', name: 'Töpfe aus der Großküche', desc: 'Einkochtöpfe leisten das Dreifache', cost: 250, mul: { 'item:topf': 3 } },
  { id: 'schirm', name: 'Zweiter Sonnenschirm', desc: 'Straßenstände verkaufen das Dreifache', cost: 300, mul: { 'item:stand': 3 } },
  { id: 'oel', name: 'Frisch geölte Pressen', desc: 'Kronkorkenpressen leisten das Doppelte', cost: 2000, mul: { 'item:presse': 2 } },
  { id: 'zeitung', name: 'Zeitung dazu', desc: 'Kioske verkaufen das Doppelte', cost: 2200, mul: { 'item:kiosk': 2 } },
  { id: 'ruehrwerk', name: 'Turbo-Rührwerk', desc: 'Mischkessel leisten das Doppelte', cost: 18000, mul: { 'item:kessel': 2 } },
  { id: 'blasmusik', name: 'Blasmusik am Sonntag', desc: 'Biergärten verkaufen das Doppelte', cost: 20000, mul: { 'item:garten': 2 } },
  { id: 'sirup', name: 'Sirup selbst kochen', desc: 'Zutaten 20 % günstiger', cost: 35000, mul: { cost: 0.8 } },
  { id: 'spedition', name: 'Eigene Spedition', desc: 'Großbestellungen zahlen 40 % mehr', cost: 45000, mul: { order: 1.4 } },
  { id: 'turbo', name: 'Schnellere Förderbänder', desc: 'Abfülllinien leisten das Doppelte', cost: 180000, mul: { 'item:linie': 2 } },
  { id: 'prospekt', name: 'Angebot der Woche', desc: 'Getränkemärkte verkaufen das Doppelte', cost: 200000, mul: { 'item:markt': 2 } },
  { id: 'spion', name: 'Kontakte in die Branche', desc: 'Kontern kostet nur noch die Hälfte', cost: 250000, mul: { counter: 0.5 } },
  { id: 'jingle', name: 'Ohrwurm im Radio', desc: 'Werbespots wirken 50 % stärker', cost: 700000, mul: { ad: 1.5 } },
  { id: 'solar', name: 'Solardach', desc: 'Zutaten 20 % günstiger', cost: 2.5e6, mul: { cost: 0.8 } },
  { id: 'anbau', name: 'Hallenanbau', desc: 'Fabrikhallen leisten das Doppelte', cost: 6e6, mul: { 'item:halle': 2 } },
  { id: 'regal', name: 'Regal auf Augenhöhe', desc: 'Supermarktketten verkaufen das Doppelte', cost: 6.5e6, mul: { 'item:kette': 2 } },
  { id: 'hochregal', name: 'Hochregallager', desc: 'Vierfacher Lagerplatz', cost: 1e7, mul: { storage: 4 } },
  { id: 'sommelier', name: 'Sortenleitung', desc: 'Wählt zu jeder Jahreszeit die beste Sorte', cost: 1.5e7, flag: 'autoFlavour' },
  { id: 'planung', name: 'Kluge Produktionsplanung', desc: 'Produktion verdoppelt', cost: 8e7, mul: { production: 2 } },
  { id: 'filmstar', name: 'Filmstar als Werbegesicht', desc: 'Nachfrage verdoppelt', cost: 9e7, mul: { demand: 2 } },
  { id: 'laempchen', name: 'Zweites Lämpchen', desc: 'Vollautomatische Werke leisten das Doppelte', cost: 2e8, mul: { 'item:werk': 2 } },
  { id: 'zoll', name: 'Freihandelsabkommen', desc: 'Der Export verkauft das Doppelte', cost: 2.2e8, mul: { 'item:export': 2 } },
  { id: 'glas', name: 'Mundgeblasene Flaschen', desc: 'Kunden zahlen 30 % mehr', cost: 6e8, mul: { worth: 1.3 } },
  { id: 'waechter', name: 'Nachtwächter', desc: 'Volle Leistung, auch wenn du weg bist', cost: 1e9, flag: 'fullOffline' },
  { id: 'quelle', name: 'Eigene Bergquelle', desc: 'Zutaten 30 % günstiger', cost: 4e9, mul: { cost: 0.7 } },
  { id: 'schwarm', name: 'Roboterschwarm', desc: 'Produktion mal 2,5', cost: 2e10, mul: { production: 2.5 } },
  { id: 'hymne', name: 'Eigene Hymne', desc: 'Nachfrage mal 2,5', cost: 2.2e10, mul: { demand: 2.5 } },
  { id: 'roboarm', name: 'Roboter mit Feingefühl', desc: 'Roboterfabriken leisten das Doppelte', cost: 1.5e9, mul: { 'item:robo': 2 } },
  { id: 'halbzeit', name: 'Halbzeitshow', desc: 'Stadien verkaufen das Doppelte', cost: 1.6e9, mul: { 'item:arena': 2 } },
  { id: 'rohr', name: 'Dickere Rohre', desc: 'Pipelines leisten das Doppelte', cost: 1.2e11, mul: { 'item:pipeline': 2 } },
  { id: 'menue', name: 'Riesenbecher', desc: 'Schnellrestaurants verkaufen das Doppelte', cost: 1.3e11, mul: { 'item:imbiss': 2 } },
  { id: 'aufwind', name: 'Dauerhafter Aufwind', desc: 'Fliegende Stationen leisten das Doppelte', cost: 2e12, mul: { 'item:luft': 2 } },
  { id: 'landeplatz', name: 'Landeplatz in jedem Garten', desc: 'Das Drohnen-Abo verkauft das Doppelte', cost: 2.2e12, mul: { 'item:abo': 2 } },
  { id: 'fusion', name: 'Fusionsreaktor', desc: 'Produktion verdreifacht', cost: 1e12, mul: { production: 3 } },
  { id: 'kult', name: 'Weltweiter Kult', desc: 'Nachfrage verdreifacht', cost: 1.1e12, mul: { demand: 3 } },
  { id: 'legende', name: 'Lebende Legende', desc: 'Kunden zahlen 50 % mehr', cost: 8e12, mul: { worth: 1.5 } },
].sort((a, b) => a.cost - b.cost);

// seasons: Nachfrage in Frühling, Sommer, Herbst, Winter. Farben: Welle oben, Welle unten, Etikett.
// Jede zusätzliche Sorte bringt außerdem dauerhaft FLAVOUR_BONUS Nachfrage, egal welche gerade läuft.
export const FLAVOUR_BONUS = 0.08;
export const FLAVOURS = [
  { id: 'original', name: 'Original', desc: 'Geht immer', cost: 0, seasons: [1, 1, 1, 1], colours: ['#f7941d', '#d3202f', '#fff3d9'] },
  { id: 'zitrone', name: 'Zitrone', desc: 'Für heiße Tage', cost: 4000, seasons: [1.1, 1.5, 0.9, 0.7], colours: ['#ffd23f', '#7f9636', '#fffbe3'] },
  { id: 'kirsche', name: 'Kirsche', desc: 'Blüht im Frühling auf', cost: 45000, seasons: [1.5, 1.1, 0.9, 0.9], colours: ['#f08a9b', '#9c1436', '#fff0ee'] },
  { id: 'zimt', name: 'Winterzimt', desc: 'Schmeckt nach Wollsocken', cost: 250000, seasons: [0.8, 0.6, 1.1, 1.8], colours: ['#7fb0cf', '#2f5f8a', '#ffffff'] },
  { id: 'birne', name: 'Herbstbirne', desc: 'Goldener Oktober in Flaschen', cost: 1.5e6, seasons: [0.9, 0.8, 1.7, 1], colours: ['#c9a227', '#8a4a1c', '#fdf3cf'] },
  { id: 'gold', name: 'Edelspezi', desc: 'Kunden zahlen 40 % mehr', cost: 8e8, seasons: [1.15, 1.15, 1.15, 1.15], mul: { worth: 1.4 }, colours: ['#ffd23f', '#b8860b', '#2b1410'] },
];

// Jeder Standort vervielfacht Produktion und Nachfrage. Die Kulissen stehen in backdrops.js.
export const PLACES = [
  { id: 'alpen', name: 'Alpenrand', desc: 'Hier fing alles an', cost: 0, factor: 1 },
  { id: 'hamburg', name: 'Hamburg', desc: 'Moin. Zwei Kisten, bitte.', cost: 4e7, factor: 1.5 },
  { id: 'berlin', name: 'Berlin', desc: 'Der Späti um die Ecke wartet schon', cost: 2e9, factor: 1.6 },
  { id: 'kairo', name: 'Kairo', desc: 'Viel Sonne, viel Durst', cost: 1.2e11, factor: 1.8 },
  { id: 'newyork', name: 'New York', desc: 'Die Stadt, die nie nüchtern schläft', cost: 2.5e12, factor: 2 },
  { id: 'mond', name: 'Mond', desc: 'Lieferzeit: drei Tage', cost: 6e13, factor: 3 },
];

export const SEASONS = [
  { name: 'Frühling', demand: 1 },
  { name: 'Sommer', demand: 1.3 },
  { name: 'Herbst', demand: 0.95 },
  { name: 'Winter', demand: 0.8 },
];

export const EVENTS = [
  { id: 'hitze', text: 'Hitzewelle! Alle haben Durst.', seconds: 30, mul: { demand: 1.8 } },
  { id: 'regen', text: 'Dauerregen. Der Biergarten bleibt leer.', seconds: 25, mul: { demand: 0.6 } },
  { id: 'fest', text: 'Stadtfest! Die Schlange reicht bis zum Brunnen.', seconds: 30, mul: { demand: 1.6 } },
  { id: 'ernte', text: 'Rekordernte: Orangen sind spottbillig.', seconds: 40, mul: { cost: 0.5 } },
  { id: 'zucker', text: 'Zucker ist knapp. Zutaten werden teurer.', seconds: 30, mul: { cost: 1.5 } },
  { id: 'panne', text: 'Das Förderband klemmt. Jemand holt den Hammer.', seconds: 20, mul: { production: 0.5 } },
];

export const BUYERS = ['Die Freiwillige Feuerwehr', 'Der Schützenverein', 'Eine Hochzeitsgesellschaft', 'Das Freibad', 'Der Kegelclub', 'Die Blaskapelle'];

// pull: Anziehungskraft auf Kunden. Ein ordentlich geführtes Spezi-Werk liegt bei etwa 1.
export const RIVALS = [
  { id: 'brause', name: 'Brausekönig', desc: 'Billig, laut, erstaunlich blau', pull: 0.8, cost: 60000, colour: '#3f7fb5' },
  { id: 'lenz', name: 'Limo Lenz', desc: 'Dritte Generation, erste Zweifel', pull: 1, cost: 500000, colour: '#7f9636' },
  { id: 'kolossal', name: 'Kolossal Cola AG', desc: 'Hat mehr Anwälte als Rezepte', pull: 1.3, cost: 8000000, colour: '#8f8078' },
];

export const ATTACKS = [
  { id: 'rabatt', text: 'lockt mit Kampfpreisen und wirbt Kunden ab.', seconds: 30, pull: 3, demand: 1 },
  { id: 'geruecht', text: 'streut Gerüchte über dein Rezept. Nachfrage −30 %.', seconds: 30, pull: 1.3, demand: 0.7 },
  { id: 'spot', text: 'belegt alle Werbetafeln der Stadt. Nachfrage −15 %.', seconds: 35, pull: 2, demand: 0.85 },
];

// Wer hier ein Ziel einfügt, muss alte Spielstände in loadGame() umrechnen: gespeichert wird die Position.
// metric: Schlüssel in goalValue() in economy.js
export const GOALS = [
  { text: 'Fülle 10 Flaschen von Hand ab', metric: 'clicks', target: 10, reward: 10 },
  { text: 'Kaufe 3 Einkochtöpfe', metric: 'own:topf', target: 3, reward: 25 },
  { text: 'Verkaufe 100 Flaschen', metric: 'sold', target: 100, reward: 60 },
  { text: 'Beliefere einen Kiosk', metric: 'own:kiosk', target: 1, reward: 100 },
  { text: 'Schalte einen Werbespot', metric: 'ads', target: 1, reward: 150 },
  { text: 'Verkaufe 5.000 Flaschen', metric: 'sold', target: 5000, reward: 800 },
  { text: 'Eröffne einen Biergarten', metric: 'own:garten', target: 1, reward: 1000 },
  { text: 'Erfülle 8 Großbestellungen', metric: 'orders', target: 8, reward: 3000 },
  { text: 'Erreiche 30 % Marktanteil', metric: 'share', target: 30, reward: 5000 },
  { text: 'Verkaufe 50.000 Flaschen', metric: 'sold', target: 50000, reward: 6000 },
  { text: 'Beliefere einen Getränkemarkt', metric: 'own:markt', target: 1, reward: 8000 },
  { text: 'Biete eine zweite Sorte an', metric: 'flavours', target: 2, reward: 5000 },
  { text: 'Verkaufe 250.000 Flaschen', metric: 'sold', target: 250000, reward: 40000 },
  { text: 'Baue eine Fabrikhalle', metric: 'own:halle', target: 1, reward: 60000 },
  { text: 'Übernimm eine Konkurrenzfirma', metric: 'takeovers', target: 1, reward: 100000 },
  { text: 'Verkaufe 2 Millionen Flaschen', metric: 'sold', target: 2e6, reward: 300000 },
  { text: 'Starte den Export', metric: 'own:export', target: 1, reward: 800000 },
  { text: 'Übernimm die gesamte Konkurrenz', metric: 'takeovers', target: 3, reward: 3000000 },
  { text: 'Verkaufe 25 Millionen Flaschen', metric: 'sold', target: 2.5e7, reward: 5000000 },
  { text: 'Eröffne einen zweiten Standort', metric: 'places', target: 2, reward: 2e7 },
  { text: 'Baue eine Roboterfabrik', metric: 'own:robo', target: 1, reward: 2e7 },
  { text: 'Verkaufe 1 Milliarde Flaschen', metric: 'sold', target: 1e9, reward: 1e8 },
  { text: 'Beliefere ein Fußballstadion', metric: 'own:arena', target: 1, reward: 1e8 },
  { text: 'Biete alle 6 Sorten an', metric: 'flavours', target: 6, reward: 1e9 },
  { text: 'Verlege eine Cola-Pipeline', metric: 'own:pipeline', target: 1, reward: 2e9 },
  { text: 'Betreibe 4 Standorte', metric: 'places', target: 4, reward: 5e10 },
  { text: 'Verkaufe 100 Milliarden Flaschen', metric: 'sold', target: 1e11, reward: 1e11 },
  { text: 'Eröffne eine Weltraumfabrik', metric: 'own:orbit', target: 1, reward: 3e12 },
  { text: 'Lande auf dem Mond', metric: 'places', target: 6, reward: 2e13 },
  { text: 'Gehe an die Börse', metric: 'ipos', target: 1, reward: 1000 },
];
