// Spielinhalte und Balancing. Wer am Spielgefühl drehen will, dreht hier.

export const COST_GROWTH = 1.15;
export const BASE_INGREDIENT_COST = 0.25; // Wareneinsatz pro Flasche in Euro
export const SEASON_SECONDS = 90;

export const PRODUCERS = [
  { id: 'topf', name: 'Einkochtopf', desc: 'Omas Küche, zweite Herdplatte', cost: 10, rate: 0.5 },
  { id: 'presse', name: 'Kronkorkenpresse', desc: 'Klack. Klack. Klack.', cost: 120, rate: 3 },
  { id: 'kessel', name: 'Mischkessel', desc: 'Edelstahl, kaum verbeult', cost: 1200, rate: 20 },
  { id: 'linie', name: 'Abfülllinie', desc: 'Läuft auch ohne gutes Zureden', cost: 11000, rate: 130 },
  { id: 'halle', name: 'Fabrikhalle', desc: 'Mit Sheddach und Betriebsrat', cost: 100000, rate: 850 },
  { id: 'werk', name: 'Vollautomatisches Werk', desc: 'Nachts brennt nur ein Lämpchen', cost: 900000, rate: 5500 },
];

export const CHANNELS = [
  { id: 'stand', name: 'Straßenstand', desc: 'Klapptisch, Sonnenschirm, Hoffnung', cost: 15, rate: 0.6 },
  { id: 'kiosk', name: 'Kiosk', desc: 'Stammkundschaft ab sechs Uhr früh', cost: 150, rate: 3 },
  { id: 'garten', name: 'Biergarten', desc: 'Für alle, die noch fahren müssen', cost: 1400, rate: 20 },
  { id: 'markt', name: 'Getränkemarkt', desc: 'Kistenweise, mit eigenem Lkw', cost: 12000, rate: 125 },
  { id: 'kette', name: 'Supermarktkette', desc: 'Augenhöhe kostet extra', cost: 110000, rate: 820 },
  { id: 'export', name: 'Export', desc: 'Die Welt weiß noch nicht, was ihr fehlt', cost: 1000000, rate: 5300 },
];

// effect-Schlüssel werden multipliziert (mul) oder als Schalter gelesen (flag).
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
  { text: 'Verkaufe 250.000 Flaschen', metric: 'sold', target: 250000, reward: 40000 },
  { text: 'Baue eine Fabrikhalle', metric: 'own:halle', target: 1, reward: 60000 },
  { text: 'Übernimm eine Konkurrenzfirma', metric: 'takeovers', target: 1, reward: 100000 },
  { text: 'Verkaufe 2 Millionen Flaschen', metric: 'sold', target: 2e6, reward: 300000 },
  { text: 'Starte den Export', metric: 'own:export', target: 1, reward: 800000 },
  { text: 'Übernimm die gesamte Konkurrenz', metric: 'takeovers', target: 3, reward: 3000000 },
  { text: 'Verkaufe 25 Millionen Flaschen', metric: 'sold', target: 2.5e7, reward: 5000000 },
];
