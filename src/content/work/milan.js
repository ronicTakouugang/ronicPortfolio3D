// Milan telecom anomalies. Facts from github.com/ronicTakouugang/4g-5g-anomaly-detection:
// README.md, Data/Description_data.md, Data/Description_grid.md and the viz/ exports
// (daily counts recomputed from viz/anomaly.bin), and the outputs of eda.ipynb (cells 51, 57, 62,
// 65, 66) for the totals and the sliding-window latency.

const repo = 'https://github.com/ronicTakouugang/4g-5g-anomaly-detection'

export default {
  slug: 'milan-telecom-anomalies',
  year: '2025–2026',
  stack: ['Python', 'pandas', 'NumPy', 'rapidfuzz', 'geopandas', 'deck.gl', 'MapLibre'],
  links: { code: repo, dataset: 'https://doi.org/10.7910/DVN/EGZHFV', paper: `${repo}/blob/main/dinatrax.pdf` },

  lineage: {
    stages: {
      en: ['Sources', 'Aggregate', 'Encode', 'Compare', 'Check and serve'],
      fr: ['Sources', 'Agrégation', 'Encodage', 'Comparaison', 'Contrôle et restitution'],
    },
    nodes: [
      { id: 'files', stage: 0, row: 0, label: { en: '52 daily files', fr: '52 fichiers quotidiens' }, sub: { en: '4.1–5.9 M rows each', fr: '4,1 à 5,9 M de lignes chacun' } },
      { id: 'grid', stage: 0, row: 2, label: { en: 'Milan grid', fr: 'grille de Milan' }, sub: 'GeoJSON' },
      { id: 'calendar', stage: 0, row: 3, label: { en: 'event calendar', fr: 'calendrier d’événements' }, sub: { en: 'built by hand', fr: 'construit à la main' } },
      { id: 'agg', stage: 1, row: 0, label: { en: 'zone × day × hour', fr: 'zone × jour × heure' }, sub: 'pandas' },
      { id: 'sig', stage: 2, row: 0, label: { en: '24-letter signatures', fr: 'signatures de 24 lettres' }, sub: 'A → F' },
      { id: 'profile', stage: 2, row: 1, label: { en: 'usual profile', fr: 'profil habituel' }, sub: { en: 'per zone and weekday', fr: 'par zone et jour de semaine' } },
      { id: 'dist', stage: 3, row: 0, label: { en: 'edit distance', fr: 'distance d’édition' }, sub: 'Damerau-Levenshtein' },
      { id: 'z', stage: 3, row: 1, label: { en: 'z-score per zone', fr: 'score z par zone' }, sub: { en: 'flag if z > 3', fr: 'signalé si z > 3' } },
      { id: 'dashboard', stage: 4, row: 1, label: { en: '3D dashboard', fr: 'tableau de bord 3D' }, sub: 'deck.gl' },
      { id: 'exports', stage: 4, row: 2, label: { en: 'binary exports', fr: 'exports binaires' }, sub: 'uint8 / uint16' },
      { id: 'check', stage: 4, row: 3, label: { en: 'calendar check', fr: 'vérification calendaire' } },
    ],
    edges: [
      ['files', 'agg'], ['agg', 'sig'], ['sig', 'profile'], ['sig', 'dist'], ['profile', 'dist'], ['dist', 'z'],
      ['z', 'exports'], ['grid', 'exports'], ['exports', 'dashboard'], ['z', 'check'], ['calendar', 'check'],
    ],
  },

  figures: {
    // The detector's z-scores, from the repository's report (rapport/figures/zscore-histogram.png),
    // framed by scripts/assets/make-thumbs.mjs.
    shot: { file: 'milan-telecom-anomalies.webp', width: 960, height: 600 },
    chart: 'milan-daily',
    results: { file: 'milan-dashboard.webp', width: 1568, height: 709 },
  },

  en: {
    title: 'Milan telecom anomalies',
    kind: 'Anomaly detection · EDA',
    status: 'Academic project, supervised by a professor',
    tagline: 'Can a detector find a city’s unusual days in its mobile traffic, without being told the calendar?',
    home: {
      finding:
        '[Fig. 1](#fig1) shows the internet channel alone: **2,484** anomalies, **86.8%** of them on a day in the event calendar. Confirmed on two channels or more, **2,062** anomalies match it **99.2%** of the time.',
      fig: {
        axis: 'Calendar match',
        rows: { internet: 'Internet (Fig. 1)', sms: 'SMS', call: 'Calls', multi: 'Two channels or more' },
        count: '{n} anomalies',
        caption:
          'One row per detection setting: the share of flagged zone-days that fall on a day in the event calendar (public holidays, shopping dates, home matches at San Siro), and how many were flagged. The detector never saw the calendar; it was only used afterwards, to check. The axis starts at 80%. From the project’s notebook, `eda.ipynb`.',
        table: { caption: 'Calendar match by detection setting', head: ['Setting', 'Anomalies', 'On a calendar day', 'Match'] },
      },
    },
    cardResult: {
      figure: '99.2%',
      text: 'of the 2,062 anomalies flagged on two channels or more match a known event, against 86.8–97.6% for a single channel.',
    },
    shot: {
      alt: 'Histogram of the detector’s z-scores, one per zone and day, with labels in French. The distribution peaks just below 0 and stretches to the right; a red line marks the threshold at z = 3.',
      caption:
        'How far each zone’s day is from that zone’s usual day, as a z-score. Days right of the red line, above z = 3, are flagged as anomalies.',
    },
    lede:
      'An unsupervised detector for Milan’s mobile traffic, adapted from the DiNATrAX research framework: each zone’s day becomes a 24-letter signature, compared with that zone’s usual day.',
    context: [
      'An academic project for my Master Informatique at Université Paris 8 (2025–2026), supervised by a professor.',
      'The Telecom Italia Big Data Challenge splits Milan into 10,000 squares of 235 m and counts the internet, SMS and call activity of each one every ten minutes, from 1 November 2013 to 1 January 2014: 62 daily files of 277 to 376 MB. The project reads 52 of them (11 to 20 December are missing), with 4.1 to 5.9 million rows each.',
    ],
    problem: [
      'Find the days when a zone behaves unlike itself, with no labels to learn from, then check afterwards whether those days mean anything.',
      'A threshold on raw traffic can’t work: a busy station and a quiet suburb live on different scales, and a normal Sunday looks nothing like a normal Monday.',
    ],
    sources: [
      ['Telecom Italia Big Data Challenge (Harvard Dataverse)', 'Internet, SMS and call activity per 235 m square, every 10 minutes', '62 daily files of 277–376 MB (52 read, 4.1–5.9 M rows each); ODbL'],
      ['Milan grid (GeoJSON)', 'Geometry of the 10,000 squares, reprojected to WGS84', '3.3 MB'],
      ['Event calendar, built by hand', 'Italian public holidays, AC Milan and Inter home matches at San Siro', 'Used only to check the results'],
    ],
    architecture: {
      caption:
        'The same pipeline runs separately on internet, SMS and calls. The calendar only comes in at the end, to check.',
    },
    decisions: [
      {
        title: 'Encode before comparing',
        body: 'Each hour of a zone’s day becomes a letter from A to F: a fixed multiple of that zone’s own hourly median, with thresholds calibrated on the dataset’s percentiles, from under 0.43× to over 2.1×. A busy station and a quiet suburb become comparable, and the signature still registers changes in amplitude.',
      },
      {
        title: 'Compare a day with the same zone’s usual weekday',
        body: 'The reference profile is a letter-by-letter consensus of the other days with the same weekday, in the same zone. The gap between a day and its profile is the Damerau-Levenshtein distance between the two 24-letter strings.',
      },
      {
        title: 'Turn distances into z-scores, zone by zone',
        body: 'Each zone has its own spread of distances, so the threshold is a z-score computed per zone: a day is anomalous above z = 3.',
      },
      {
        title: 'Three channels, calibrated separately',
        body: 'Internet, SMS and calls have very different dynamics, so each one gets its own letter thresholds. An anomaly confirmed on two channels or more is far more reliable than one seen on a single channel.',
      },
      {
        title: 'Keep the calendar out of the detector',
        body: 'Public holidays and San Siro matches were added only after detection, to check what the detector had found. Nothing in the pipeline knows the calendar.',
      },
      {
        title: 'Cut the detection delay with a sliding window',
        body: 'Comparing whole days means a day is only flagged once it is over: up to 24 hours of delay. A 24-letter window that slides by one hour and is checked every hour flagged New Year’s Day in zone 1421 at noon: 13 hours in, 11 hours sooner. A second, 6-hour window with its own reference catches short spikes, which change only a few letters of a full day.',
      },
      {
        title: 'Ship the result as compact binaries',
        body: 'For the browser dashboard, traffic and flags are exported as flat binary arrays (52 days × 24 hours × 10,000 zones; `uint16` for traffic, `uint8` for flags) next to a single GeoJSON grid, and each channel loads on demand.',
      },
    ],
    results: {
      items: [
        { figure: '2,484', text: 'anomalies on the internet channel, 0.48% of zone-days; 86.8% of them fall on a day in the event calendar.' },
        { figure: '99.2%', text: 'calendar match for the 2,062 anomalies confirmed on two channels or more, against 86.8–97.6% for a single channel.' },
        { figure: '13 h', text: 'to flag New Year’s Day in zone 1421 with the sliding window, instead of waiting up to 24 h for the day to end.' },
        { figure: '1,140', text: 'zones flagged on 1 January 2014, against 4 on a median day. Christmas Day: 423. New Year’s Eve: 360.' },
        { figure: '52 · 50', text: 'zones flagged on 1 November (All Saints’ Day) and 7 December (Sant’Ambrogio, Milan’s patron saint): quieter holidays, found the same way.' },
      ],
      chart: {
        caption:
          'Zones flagged per day, internet channel, 1 November 2013 to 1 January 2014. Hatched: 11–20 December, missing from the export. Recomputed from the repository’s `viz/anomaly.bin`.',
      },
      figure: {
        alt: 'The 3D dashboard: Milan’s grid raised in 3D over a dark map of Lombardy, with a panel of anomalies per day and day and hour controls.',
        caption: 'The 3D dashboard: traffic per zone, day and hour, flagged zones in red. Built with deck.gl and MapLibre.',
      },
    },
    improve: [
      'Move the pipeline out of the notebook into a tested Python package, so each step can be rerun and checked on its own.',
      'Export the missing days, 11 to 20 December, so the timeline has no gap before Christmas.',
      'Study San Siro match nights on their own: a few hours in a handful of zones, the case the 6-hour window was built for.',
    ],
    links: [
      { label: 'Code on GitHub', href: repo },
      { label: 'Dataset on Harvard Dataverse', href: 'https://doi.org/10.7910/DVN/EGZHFV' },
      { label: 'DiNATrAX paper (Maudoux and Boumerdassi, IEEE ICC 2024)', href: `${repo}/blob/main/dinatrax.pdf` },
    ],
  },

  fr: {
    title: 'Anomalies télécom à Milan',
    kind: 'Détection d’anomalies · EDA',
    status: 'Projet universitaire encadré par une professeure',
    tagline: 'Un détecteur peut-il trouver les jours inhabituels d’une ville dans son trafic mobile, sans connaître le calendrier ?',
    home: {
      finding:
        'La [Fig. 1](#fig1) montre le seul canal internet : **2 484** anomalies, dont **86,8 %** tombent un jour du calendrier d’événements. Confirmées sur au moins deux canaux, **2 062** anomalies y correspondent à **99,2 %**.',
      fig: {
        axis: 'Correspondance avec le calendrier',
        rows: { internet: 'Internet (Fig. 1)', sms: 'SMS', call: 'Appels', multi: 'Au moins deux canaux' },
        count: '{n} anomalies',
        caption:
          'Une ligne par réglage du détecteur : la part des journées-zones signalées qui tombent un jour du calendrier d’événements (jours fériés, dates commerciales, matchs à domicile à San Siro), et leur nombre. Le détecteur n’a jamais vu le calendrier : il n’a servi qu’après coup, pour vérifier. L’axe commence à 80 %. Données : le notebook du projet, `eda.ipynb`.',
        table: { caption: 'Correspondance avec le calendrier, par réglage', head: ['Réglage', 'Anomalies', 'Un jour du calendrier', 'Part'] },
      },
    },
    cardResult: {
      figure: '99,2 %',
      text: 'des 2 062 anomalies signalées sur au moins deux canaux correspondent à un événement connu, contre 86,8 à 97,6 % sur un seul canal.',
    },
    shot: {
      alt: 'Histogramme des scores z du détecteur, un par zone et par jour. La distribution culmine juste sous 0 et s’étire vers la droite ; une ligne rouge marque le seuil à z = 3.',
      caption:
        'L’écart entre la journée de chaque zone et la journée habituelle de cette zone, en score z. Les jours à droite de la ligne rouge, au-delà de z = 3, sont signalés comme anomalies.',
    },
    lede:
      'Un détecteur non supervisé pour le trafic mobile de Milan, adapté du cadre de recherche DiNATrAX : la journée de chaque zone devient une signature de 24 lettres, comparée à la journée habituelle de cette zone.',
    context: [
      'Un projet universitaire de mon Master Informatique à l’Université Paris 8 (2025–2026), encadré par une professeure.',
      'Le Telecom Italia Big Data Challenge découpe Milan en 10 000 carrés de 235 m et compte l’activité internet, SMS et appels de chacun toutes les dix minutes, du 1er novembre 2013 au 1er janvier 2014 : 62 fichiers quotidiens de 277 à 376 Mo. Le projet en lit 52 (il manque ceux du 11 au 20 décembre), de 4,1 à 5,9 millions de lignes chacun.',
    ],
    problem: [
      'Trouver les jours où une zone ne se comporte pas comme d’habitude, sans étiquettes pour apprendre, puis vérifier après coup si ces jours veulent dire quelque chose.',
      'Un seuil sur le trafic brut ne peut pas marcher : une gare et une banlieue calme ne vivent pas à la même échelle, et un dimanche normal ne ressemble en rien à un lundi normal.',
    ],
    sources: [
      ['Telecom Italia Big Data Challenge (Harvard Dataverse)', 'Activité internet, SMS et appels par carré de 235 m, toutes les 10 minutes', '62 fichiers quotidiens de 277 à 376 Mo (52 lus, de 4,1 à 5,9 M de lignes chacun) ; ODbL'],
      ['Grille de Milan (GeoJSON)', 'Géométrie des 10 000 carrés, reprojetée en WGS84', '3,3 Mo'],
      ['Calendrier d’événements, construit à la main', 'Jours fériés italiens, matchs à domicile de l’AC Milan et de l’Inter à San Siro', 'Sert uniquement à vérifier les résultats'],
    ],
    architecture: {
      caption:
        'Le même pipeline tourne séparément sur internet, SMS et appels. Le calendrier n’intervient qu’à la fin, pour vérifier.',
    },
    decisions: [
      {
        title: 'Encoder avant de comparer',
        body: 'Chaque heure de la journée d’une zone devient une lettre de A à F : un multiple fixe de la médiane horaire de cette zone, avec des seuils calés sur les percentiles du jeu de données, de moins de 0,43× à plus de 2,1×. Une gare et une banlieue calme deviennent comparables, et la signature garde la trace des variations d’amplitude.',
      },
      {
        title: 'Comparer une journée au même jour de semaine, dans la même zone',
        body: 'Le profil de référence est un consensus, lettre par lettre, des autres jours de même jour de semaine dans la même zone. L’écart entre une journée et son profil est la distance de Damerau-Levenshtein entre les deux chaînes de 24 lettres.',
      },
      {
        title: 'Des scores z, zone par zone',
        body: 'Chaque zone a sa propre dispersion de distances : le seuil est donc un score z calculé par zone, et un jour est anormal au-delà de z = 3.',
      },
      {
        title: 'Trois canaux, calibrés séparément',
        body: 'Internet, SMS et appels ont des dynamiques très différentes : chacun a ses propres seuils de lettres. Une anomalie confirmée sur au moins deux canaux est bien plus fiable qu’une anomalie vue sur un seul.',
      },
      {
        title: 'Garder le calendrier hors du détecteur',
        body: 'Les jours fériés et les matchs à San Siro n’ont été ajoutés qu’après la détection, pour vérifier ce que le détecteur avait trouvé. Rien dans le pipeline ne connaît le calendrier.',
      },
      {
        title: 'Réduire le délai de détection avec une fenêtre glissante',
        body: 'Comparer des journées entières, c’est ne signaler un jour qu’une fois terminé : jusqu’à 24 heures de retard. Une fenêtre de 24 lettres qui glisse d’une heure et se réévalue chaque heure a signalé le Nouvel An dans la zone 1421 à midi : 13 heures après le début de la journée, 11 heures plus tôt. Une seconde fenêtre de 6 heures, avec sa propre référence, attrape les pics brefs, qui ne changent que quelques lettres d’une journée entière.',
      },
      {
        title: 'Livrer le résultat en binaires compacts',
        body: 'Pour le tableau de bord dans le navigateur, trafic et signalements sont exportés en tableaux binaires plats (52 jours × 24 heures × 10 000 zones ; `uint16` pour le trafic, `uint8` pour les signalements), à côté d’une seule grille GeoJSON, et chaque canal se charge à la demande.',
      },
    ],
    results: {
      items: [
        { figure: '2 484', text: 'anomalies sur le canal internet, soit 0,48 % des journées-zones ; 86,8 % tombent un jour du calendrier d’événements.' },
        { figure: '99,2 %', text: 'de correspondance avec le calendrier pour les 2 062 anomalies confirmées sur au moins deux canaux, contre 86,8 à 97,6 % sur un seul canal.' },
        { figure: '13 h', text: 'pour signaler le Nouvel An dans la zone 1421 avec la fenêtre glissante, au lieu d’attendre jusqu’à 24 h la fin de la journée.' },
        { figure: '1 140', text: 'zones signalées le 1er janvier 2014, contre 4 un jour médian. Le 25 décembre : 423. Le 31 décembre : 360.' },
        { figure: '52 · 50', text: 'zones signalées le 1er novembre (Toussaint) et le 7 décembre (Sant’Ambrogio, saint patron de Milan) : des fêtes plus discrètes, trouvées de la même façon.' },
      ],
      chart: {
        caption:
          'Zones signalées par jour, canal internet, du 1er novembre 2013 au 1er janvier 2014. Hachuré : du 11 au 20 décembre, absent de l’export. Recalculé depuis le `viz/anomaly.bin` du dépôt.',
      },
      figure: {
        alt: 'Le tableau de bord 3D : la grille de Milan en relief sur une carte sombre de la Lombardie, avec un panneau des anomalies par jour et des commandes de jour et d’heure.',
        caption: 'Le tableau de bord 3D : trafic par zone, jour et heure, zones signalées en rouge. Construit avec deck.gl et MapLibre.',
      },
    },
    improve: [
      'Sortir le pipeline du notebook pour en faire un package Python testé, où chaque étape se relance et se vérifie seule.',
      'Exporter les jours manquants, du 11 au 20 décembre, pour que la frise n’ait plus de trou avant Noël.',
      'Étudier à part les soirs de match à San Siro : quelques heures sur une poignée de zones, le cas pour lequel la fenêtre de 6 heures a été construite.',
    ],
    links: [
      { label: 'Code sur GitHub', href: repo },
      { label: 'Jeu de données sur Harvard Dataverse', href: 'https://doi.org/10.7910/DVN/EGZHFV' },
      { label: 'Article DiNATrAX (Maudoux et Boumerdassi, IEEE ICC 2024)', href: `${repo}/blob/main/dinatrax.pdf` },
    ],
  },
}
