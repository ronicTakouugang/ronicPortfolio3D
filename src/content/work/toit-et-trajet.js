// Toit & Trajet. Facts from github.com/ronicTakouugang/toit-et-trajet:
// README.md, docs/decisions.md (numbered entries cited below), docs/sources.md.

const repo = 'https://github.com/ronicTakouugang/toit-et-trajet'

export default {
  slug: 'toit-et-trajet',
  year: '2026',
  stack: ['PostgreSQL + PostGIS', 'Airflow', 'dbt', 'r5py', 'FastAPI', 'React'],
  links: { code: repo, decisions: `${repo}/blob/main/docs/decisions.md` },

  // Architecture figure: medallion layers from README "Comment ça marche".
  lineage: {
    stages: {
      en: ['Sources', 'Bronze', 'Silver', 'Gold', 'Serve'],
      fr: ['Sources', 'Bronze', 'Silver', 'Gold', 'Restitution'],
    },
    nodes: [
      { id: 'geo', stage: 0, row: 0, label: 'geo.api.gouv.fr' },
      { id: 'anil', stage: 0, row: 1, label: { en: 'ANIL rent map', fr: 'carte des loyers ANIL' } },
      { id: 'paris', stage: 0, row: 2, label: { en: 'Paris rent control', fr: 'encadrement, Paris' } },
      { id: 'dpe', stage: 0, row: 3, label: { en: 'ADEME DPE', fr: 'DPE ADEME' }, sub: { en: '3.29 M certificates', fr: '3,29 M de diagnostics' } },
      { id: 'gtfs', stage: 0, row: 4, label: 'IDFM GTFS + OSM' },
      { id: 'prim', stage: 0, row: 5, label: 'PRIM SIRI-Lite', status: 'progress' },
      { id: 'grids', stage: 0, row: 6, label: { en: 'salary, APL, Navigo', fr: 'salaires, APL, Navigo' }, sub: { en: 'official grids', fr: 'barèmes officiels' } },
      { id: 'airflow', stage: 1, row: 1, label: { en: 'Airflow DAGs', fr: 'DAGs Airflow' }, sub: { en: 'big files in Parquet', fr: 'gros fichiers en Parquet' } },
      { id: 'r5py', stage: 1, row: 4, label: 'r5py', sub: { en: 'run by hand', fr: 'lancé à la main' } },
      { id: 'collector', stage: 1, row: 5, label: { en: 'collector', fr: 'collecteur' }, sub: { en: 'every 3 min', fr: 'toutes les 3 min' }, status: 'progress' },
      { id: 'seeds', stage: 1, row: 6, label: 'dbt seeds' },
      { id: 'silver', stage: 2, row: 1, label: { en: 'communes, rents, energy', fr: 'communes, loyers, énergie' } },
      { id: 'trips', stage: 2, row: 4, label: { en: 'trips', fr: 'trajets' } },
      { id: 'passages', stage: 2, row: 5, label: 'passages', status: 'progress' },
      { id: 'budget', stage: 3, row: 2, label: { en: 'money left per commune', fr: 'reste à vivre' }, sub: 'calc_budget()' },
      { id: 'times', stage: 3, row: 4, label: { en: 'commune × hub times', fr: 'temps commune × pôle' } },
      { id: 'reliability', stage: 3, row: 5, label: { en: 'line reliability', fr: 'fiabilité des lignes' }, status: 'progress' },
      { id: 'api', stage: 4, row: 2, label: 'FastAPI', sub: 'SQL → JSON' },
      { id: 'site', stage: 4, row: 4, label: { en: 'React site', fr: 'site React' }, sub: { en: 'grid + map', fr: 'grille + carte' } },
    ],
    edges: [
      ['geo', 'airflow'], ['anil', 'airflow'], ['paris', 'airflow'], ['dpe', 'airflow'],
      ['gtfs', 'r5py'], ['prim', 'collector'], ['grids', 'seeds'],
      ['airflow', 'silver'], ['r5py', 'trips'], ['collector', 'passages'],
      ['silver', 'budget'], ['seeds', 'budget'], ['trips', 'times'], ['passages', 'reliability'],
      ['budget', 'api'], ['times', 'api'], ['api', 'site'],
    ],
  },

  figures: {
    // The app's grid view, from the repository's docs/capture_site.png, framed by
    // scripts/assets/make-thumbs.mjs.
    shot: { file: 'toit-et-trajet.webp', width: 960, height: 600 },
    results: { file: 'toit-et-trajet-rent-map.webp', width: 880, height: 700 },
  },

  en: {
    title: 'Toit & Trajet',
    kind: 'Data engineering',
    status: 'Prototype · 2026 — pipeline stages 0–3 complete (commune reference, rents, GTFS/r5py travel-time matrix)',
    tagline: 'Where can an apprentice in Île-de-France afford to live without spending hours a day on transit?',
    home: {
      finding:
        '**48 communes** fit both the budget and a one-hour commute for a professionalisation-contract apprentice. For a first-year apprentice on €994 a month: none.',
      fig: {
        caption:
          'One dot per commune: the 1,285 communes of Île-de-France, Paris counted as its 20 arrondissements, by average commute for an apprentice who spends 60% of the time at La Défense and 40% at Université Paris 8, transit plus the walk. The 48 large vermilion dots are where a 25 m² studio also costs under a third of income, for a professionalisation-contract apprentice on €1,875 a month. Hover, tap or focus a dot for the money left each month after rent and energy. Recomputed from the project’s raw data: ANIL rents, ADEME energy certificates, r5py travel times.',
        label:
          'Map of the 1,285 communes of Île-de-France for this scenario. The arrow keys go through the 48 communes that pass both tests, from the most money left to the least.',
        legendTitle: 'Average commute:',
        the48: 'The 48',
        steps: ['under 45 min', '45 to 60', '60 to 90', '90 or more'],
        noRoute: 'no transit route',
        poles: ['La Défense', 'Université Paris 8'],
        tip: {
          left: '{amount} left per month',
          beforeEnergy: '{amount} left, before energy',
          rent: 'rent {amount}',
          energy: 'energy {amount}',
          noEnergy: 'no energy data for studios here',
          minutes: '{n} min on average',
          noRoute: 'no transit route',
          rank: '{rank} of 48',
          verdicts: {
            in: 'One of the 48',
            far: 'Affordable, but over an hour away',
            farNoRoute: 'Affordable, but no transit route',
            rent: 'Within the hour, but rent is over a third of income',
            both: 'Rent over a third of income, and over an hour away',
            bothNoRoute: 'Rent over a third of income, and no transit route',
          },
        },
        table: {
          caption:
            'The 48 communes, most money left first, for a professionalisation-contract apprentice on €1,875 a month in a 25 m² studio',
          head: ['Commune (department)', 'Left per month', 'Rent', 'Energy', 'Commute'],
        },
      },
    },
    cardResult: {
      figure: '48',
      text: 'communes fit both the budget and a one-hour commute for a professionalisation-contract apprentice. For a first-year apprentice on €994 a month: none.',
    },
    shot: {
      alt: 'The app’s grid view, in French: a counter reading 48 of 1,285 communes, then one card per commune with the money left per month, the rent, the energy cost and the travel time.',
      caption:
        'The app’s grid view: the 48 communes that pass both tests, each with the money left per month, the rent, the energy cost and the travel time.',
    },
    lede:
      'A data pipeline that answers one question for apprentices in Île-de-France: which towns leave enough money to live on after rent, energy and transport, and are under an hour from both work and school?',
    context: [
      'Apprentices in Île-de-France split their week between a company and a school, often in different départements, on salaries that can be €994 a month in the first year. Listings give rent per square metre, journey planners give one trip at a time, the CAF simulator gives housing benefit one case at a time. Nothing answers the whole question for a given profile.',
      'The project started from my own case, as a student at Université Paris 8, in Saint-Denis.',
    ],
    problem: [
      'Given a profile (contract type, age, year), a company address and a school address with the share of the week spent at each, list the communes where rent stays under a third of income (salary plus housing benefit) and the weighted commute stays under a chosen limit, and show what is left to live on.',
      'Two constraints shaped everything: real costs rather than listed rent alone (energy from actual energy certificates, housing benefit from the official formula), and door-to-door travel times computed on real timetables, not distances as the crow flies.',
    ],
    sources: [
      ['geo.api.gouv.fr', 'Communes of Île-de-France: INSEE codes, geometry', '1,286 rows, refreshed monthly'],
      ['ANIL rent map (data.gouv.fr)', 'Advertised rent per m² by commune, 2025 edition', 'CSV in Windows-1252, decimal commas'],
      ['Paris rent control (opendata.paris.fr)', 'Legal reference rents for the 80 quarters of Paris', '2,560 rows, GeoJSON, ODbL'],
      ['ADEME energy certificates (DPE)', 'Heating and hot-water consumption of real dwellings, since July 2021', '3.29 M certificates, 496 Parquet files'],
      ['IDFM GTFS', 'Scheduled timetables for the whole network, rolling 30 days', '~170 MB zipped; stop_times over 1 GB'],
      ['OpenStreetMap (Geofabrik)', 'Walking network for door-to-door routing', '~318 MB extract'],
      ['PRIM, SIRI-Lite', 'Real-time passages at every stop', '~16 MB of JSON per call, every 3 minutes'],
      ['service-public.fr and official grids', 'Apprentice salaries, APL housing benefit parameters, Navigo price', 'dbt seeds, never hard-coded'],
    ],
    architecture: {
      caption:
        'From eight sources to one SQL function and a site. Medallion layers in PostgreSQL + PostGIS, loaded by Airflow and transformed by dbt; travel times computed by r5py outside Airflow; the real-time collector runs as its own service.',
    },
    decisions: [
      {
        title: 'Keep the 1 GB timetable file out of the database',
        body: 'Unzipped, GTFS `stop_times.txt` is over 1 GB. It is read in chunks with Polars, written to Parquet and handed straight to r5py; only the small GTFS tables go into Postgres, for SQL checks.',
      },
      {
        title: 'Calibrate the routing engine on trips I can check',
        body: 'With r5py’s defaults, 65% of commune-to-hub pairs came out unreachable and every trip looked too long: the 120-minute cap cut off real journeys, and walking at 3.6 km/h inflated every walk to a station. I tested new values on seven reference trips before recomputing all 50,154 pairs. At 180 minutes and 5.04 km/h, every reference trip lost 5 to 14 minutes and unreachable pairs fell to 24%: almost none in Paris and the inner ring, two thirds in Seine-et-Marne.',
      },
      {
        title: 'One SQL function for the budget, called everywhere',
        body: 'Money left = net salary − rent − energy + APL − share of the Navigo pass. A single SQL function, `calc_budget()`, created by a dbt macro, computes it for both the gold model and the API. Python and JavaScript never recompute it, so the site and the tables cannot disagree.',
      },
      {
        title: 'Housing benefit from the official formula, not a fitted curve',
        body: 'The first plan was to fit a curve to answers from the CAF simulator, but it is an interactive multi-step form that can’t be automated. I implemented the official 2026 APL parameters instead (personal contribution, rent ceilings, flat-rate charges): more rigorous, and reproducible. It still needs checking against the simulator before any real use.',
      },
      {
        title: 'Energy from real certificates, loaded in batches',
        body: 'Energy cost = actual heating and hot-water consumption from ADEME certificates × the price per kWh of each energy type, never ADEME’s estimate of the total bill. The full backfill (3.29 M rows, 496 Parquet files, 83 minutes of downloads) ran out of memory on a 12 GB machine when loaded in one go. In batches of 40 files it loads in 262 seconds.',
      },
      {
        title: 'Test against a number I already trust',
        body: 'When the Streamlit prototype became a FastAPI + React site, a parity test replayed the documented scenario that gives 48 communes. The new site returned 77: walking minutes from the hub to the real address were never sent to the API. Nothing crashed, and the results looked plausible. After the fix: 48 again.',
      },
    ],
    results: {
      items: [
        {
          figure: '48',
          text: 'communes are both affordable and under an hour away for a professionalisation-contract apprentice who works at La Défense three days a week and studies at Paris 8, in Saint-Denis, two days a week.',
        },
        {
          figure: '0',
          text: 'for a first-year apprentice on €994 a month with the same constraints: every commune they can afford is more than 84 minutes from Saint-Denis.',
        },
        {
          figure: '−135',
          text: 'places for Longueville once energy is counted. A two-room flat there ranks 332nd cheapest of 1,066 communes on rent alone (€700 a month), but its median heating costs €1,557 a year.',
        },
        {
          figure: '+€95',
          text: 'a month for an F energy label rather than a C, at the same size: €1,707 against €572 a year for two-room flats of 30 to 60 m².',
        },
        {
          figure: 'r = −0.056',
          text: 'between the share of energy-inefficient homes and rent per m², over 805 communes with at least 30 certificates. A first run on a one-month sample said +0.495. I corrected it with the full history, and kept the lesson: never publish a correlation measured on a development sample.',
        },
      ],
      figure: {
        alt: 'Map of Île-de-France communes coloured by advertised rent per square metre, darkest in Paris and the western inner suburbs, lightest in rural Seine-et-Marne.',
        caption:
          'Advertised rent per m² by commune. Paris averages 2.12 times the outer ring (€33.09 against €15.63 per m²). Source: ANIL rent map, through the project’s pipeline.',
      },
    },
    chapter: {
      id: 'train-punctuality',
      title: 'Chapter: how reliable are the trains?',
      intro: [
        'Timetables say how long a trip should take, not how often it runs late. This chapter adds a reliability score per line (median delay, 90th percentile and cancellation rate, by line, time slot and weekday) to correct travel times and rank RER and Transilien lines.',
      ],
      decisions: [
        {
          title: 'GTFS-RT or SIRI-Lite?',
          body: 'The plan assumed that Île-de-France Mobilités’ PRIM portal served GTFS-RT. On 22 August 2026 I tested it with a real API key: every plausible GTFS-RT path returned the same generic 403 page as a path that doesn’t exist, while the SIRI-Lite resources (`estimated-timetable`, `stop-monitoring`) answered with valid JSON. The Île-de-France GTFS-RT feeds found on GitHub are unofficial bridges that convert this same SIRI. For a collector meant to run unattended for weeks, I chose the official SIRI Estimated Timetable over a third-party bridge. Same content, different format, and a bonus: SIRI times are absolute ISO 8601 timestamps, which avoids GTFS hours past 24:00.',
        },
        {
          title: 'A service, not a DAG',
          body: 'Polling every three minutes, indefinitely, is a service’s job, not a batch job’s, so the collector is a small Python loop in its own container (`restart: unless-stopped`), not an Airflow DAG. One call returns the whole network: about 6,200 trips and 36,000 stop passages, roughly 16 MB of JSON. The quota, read from the response headers, is 1,000 calls a day; every three minutes is 480.',
        },
        {
          title: 'Write only what changed',
          body: 'Each cycle writes only the trip–stop pairs whose expected time or status changed: 36,126 rows on the first call, then 11,690, then 7,671. Storage uses native Postgres partitioning, one partition per day, rather than TimescaleDB, which would have meant rebuilding the database image that held every earlier step.',
        },
        {
          title: 'Reject loudly, not silently',
          body: 'A dbt test on implausible delays (over four hours) flagged 163 rows of the first sample, about 1.5%: some small operators send a scheduled time dated the previous day. Those rows are kept out of silver and written to a rejects table with their reason.',
        },
      ],
      status:
        'Collection started on 22 August 2026; the scores need several weeks of history before they mean anything, so the results are still to come.',
    },
    improve: [
      'Weight each commune’s starting point by population (INSEE grid) instead of using its geometric centre: spread-out communes like Cergy, which has three RER stations, currently come out 15 to 40 minutes too far.',
      'Schedule the r5py run from Airflow (`DockerOperator`) instead of launching it by hand.',
      'Check the APL formula against the CAF simulator, and re-verify the minimum wage and the Navigo price against official sources.',
      'Simplify commune shapes for the map view, which downloads about 6 MB of GeoJSON.',
      'Compress the real-time partitions once the volume justifies it.',
    ],
    links: [
      { label: 'Code on GitHub', href: repo },
      { label: 'Decision log (47 entries, in French)', href: `${repo}/blob/main/docs/decisions.md` },
      { text: 'No public demo: it runs locally with Docker Compose.' },
    ],
  },

  fr: {
    title: 'Toit & Trajet',
    kind: 'Ingénierie de données',
    status: 'Prototype · 2026 — étapes 0 à 3 du pipeline terminées (référentiel des communes, loyers, matrice des temps de trajet GTFS/r5py)',
    tagline: 'Où un alternant peut-il se loger en Île-de-France sans passer des heures dans les transports ?',
    home: {
      finding:
        '**48 communes** tiennent à la fois le budget et un trajet d’une heure pour un alternant en contrat pro. Pour un apprenti de 1re année à 994 € par mois : aucune.',
      fig: {
        caption:
          'Un point par commune : les 1 285 communes d’Île-de-France, Paris compté en 20 arrondissements, selon le temps de trajet moyen d’un alternant qui passe 60 % de son temps à La Défense et 40 % à l’université Paris 8, transports en commun et marche compris. Les 48 gros points vermillon sont celles où un studio de 25 m² coûte aussi moins d’un tiers des revenus, pour un alternant en contrat de professionnalisation payé 1 875 € par mois. Survolez ou touchez un point, ou parcourez la carte au clavier, pour voir le reste à vivre mensuel après loyer et énergie. Recalculé à partir des données brutes du projet : loyers ANIL, diagnostics énergétiques ADEME, temps de trajet r5py.',
        label:
          'Carte des 1 285 communes d’Île-de-France pour ce scénario. Les flèches parcourent les 48 communes qui passent les deux tests, du plus grand reste à vivre au plus petit.',
        legendTitle: 'Trajet moyen :',
        the48: 'Les 48',
        steps: ['moins de 45 min', '45 à 60', '60 à 90', '90 ou plus'],
        noRoute: 'pas de trajet en transports',
        poles: ['La Défense', 'Université Paris 8'],
        tip: {
          left: '{amount} de reste à vivre par mois',
          beforeEnergy: '{amount} de reste à vivre, hors énergie',
          rent: 'loyer {amount}',
          energy: 'énergie {amount}',
          noEnergy: 'pas de données d’énergie pour les studios ici',
          minutes: '{n} min en moyenne',
          noRoute: 'pas de trajet en transports',
          rank: '{rank} sur 48',
          verdicts: {
            in: 'L’une des 48',
            far: 'Abordable, mais à plus d’une heure',
            farNoRoute: 'Abordable, mais sans trajet en transports',
            rent: 'Dans l’heure, mais le loyer dépasse un tiers des revenus',
            both: 'Loyer au-delà d’un tiers des revenus, et à plus d’une heure',
            bothNoRoute: 'Loyer au-delà d’un tiers des revenus, et sans trajet en transports',
          },
        },
        table: {
          caption:
            'Les 48 communes, du plus grand reste à vivre au plus petit, pour un alternant en contrat de professionnalisation payé 1 875 € par mois, dans un studio de 25 m²',
          head: ['Commune (département)', 'Reste à vivre', 'Loyer', 'Énergie', 'Trajet'],
        },
      },
    },
    cardResult: {
      figure: '48',
      text: 'communes tiennent à la fois le budget et un trajet d’une heure pour un alternant en contrat pro. Pour un apprenti de 1re année à 994 € par mois : aucune.',
    },
    shot: {
      alt: 'La vue en grille de l’application : un compteur à 48 communes sur 1 285, puis une carte par commune avec le reste à vivre par mois, le loyer, le coût de l’énergie et le temps de trajet.',
      caption:
        'La vue en grille de l’application : les 48 communes qui passent les deux tests, chacune avec son reste à vivre par mois, son loyer, son coût de l’énergie et son temps de trajet.',
    },
    lede:
      'Un pipeline de données qui répond à une seule question pour les alternants d’Île-de-France : quelles communes laissent assez pour vivre une fois le loyer, l’énergie et le transport payés, à moins d’une heure de l’entreprise et de l’école ?',
    context: [
      'En Île-de-France, un alternant partage sa semaine entre une entreprise et une école, souvent dans deux départements différents, avec un salaire qui peut être de 994 € par mois en première année. Les annonces donnent un loyer au m², les calculateurs d’itinéraire un trajet à la fois, le simulateur de la CAF une APL à la fois. Rien ne répond à la question entière pour un profil donné.',
      'Le projet est parti de mon propre cas, étudiant à l’Université Paris 8, à Saint-Denis.',
    ],
    problem: [
      'Pour un profil (type de contrat, âge, année), une adresse d’entreprise et une adresse d’école avec la part de la semaine passée dans chacune : lister les communes où le loyer reste sous le tiers des ressources (salaire plus APL) et où le trajet pondéré reste sous une limite choisie, puis afficher le reste à vivre.',
      'Deux exigences ont tout guidé : des coûts réels plutôt que le seul loyer affiché (énergie tirée de vrais diagnostics DPE, APL calculée avec la formule officielle), et des temps de trajet porte à porte calculés sur les vrais horaires, pas des distances à vol d’oiseau.',
    ],
    sources: [
      ['geo.api.gouv.fr', 'Communes d’Île-de-France : codes INSEE, géométries', '1 286 lignes, mise à jour mensuelle'],
      ['Carte des loyers ANIL (data.gouv.fr)', 'Loyer d’annonce au m² par commune, édition 2025', 'CSV en Windows-1252, décimales à la virgule'],
      ['Encadrement des loyers (opendata.paris.fr)', 'Loyers de référence légaux des 80 quartiers de Paris', '2 560 lignes, GeoJSON, ODbL'],
      ['DPE de l’ADEME', 'Consommations de chauffage et d’eau chaude de logements réels, depuis juillet 2021', '3,29 M de diagnostics, 496 fichiers Parquet'],
      ['GTFS IDFM', 'Horaires théoriques de tout le réseau, sur 30 jours glissants', '~170 Mo zippé ; stop_times dépasse 1 Go'],
      ['OpenStreetMap (Geofabrik)', 'Réseau piéton pour le calcul porte à porte', 'Extrait de ~318 Mo'],
      ['PRIM, SIRI-Lite', 'Passages en temps réel à chaque arrêt', '~16 Mo de JSON par appel, toutes les 3 minutes'],
      ['service-public.fr et barèmes officiels', 'Salaires des alternants, paramètres de l’APL, prix du Navigo', 'Seeds dbt, jamais en dur dans le code'],
    ],
    architecture: {
      caption:
        'De huit sources à une fonction SQL et un site. Couches médaillon dans PostgreSQL + PostGIS, chargées par Airflow et transformées par dbt ; temps de trajet calculés par r5py hors d’Airflow ; le collecteur temps réel tourne comme un service à part.',
    },
    decisions: [
      {
        title: 'Garder le fichier d’horaires de plus d’1 Go hors de la base',
        body: 'Une fois dézippé, le `stop_times.txt` du GTFS dépasse le Go. Il est lu par blocs avec Polars, écrit en Parquet et donné tel quel à r5py ; seules les petites tables GTFS vont dans Postgres, pour les contrôles en SQL.',
      },
      {
        title: 'Caler le moteur de routage sur des trajets vérifiables',
        body: 'Avec les réglages par défaut de r5py, 65 % des couples commune–pôle ressortaient injoignables et tous les trajets semblaient trop longs : le plafond de 120 minutes coupait des trajets réels, et une marche à 3,6 km/h gonflait chaque accès à une gare. J’ai testé de nouvelles valeurs sur sept trajets de référence avant de recalculer les 50 154 couples. À 180 minutes et 5,04 km/h, chaque trajet de référence perd 5 à 14 minutes et les couples injoignables tombent à 24 % : quasiment aucun à Paris et en petite couronne, les deux tiers en Seine-et-Marne.',
      },
      {
        title: 'Une seule fonction SQL pour le budget, appelée partout',
        body: 'Reste à vivre = salaire net − loyer − énergie + APL − part du Navigo. Une seule fonction SQL, `calc_budget()`, créée par une macro dbt, le calcule pour le modèle gold comme pour l’API. Ni Python ni JavaScript ne le recalculent : le site et les tables ne peuvent pas diverger.',
      },
      {
        title: 'L’APL par la formule officielle, pas par une courbe ajustée',
        body: 'Le premier plan était d’ajuster une courbe sur des réponses du simulateur de la CAF, mais c’est un formulaire interactif en plusieurs étapes, impossible à automatiser. J’ai implémenté à la place les paramètres officiels 2026 (participation personnelle, plafonds de loyer, forfait charges) : plus rigoureux, et reproductible. Reste à la comparer au simulateur avant tout usage réel.',
      },
      {
        title: 'L’énergie tirée de vrais diagnostics, chargés par lots',
        body: 'Coût de l’énergie = consommation réelle de chauffage et d’eau chaude des DPE × prix du kWh de chaque énergie, jamais l’estimation de facture totale de l’ADEME. Le backfill complet (3,29 M de lignes, 496 fichiers Parquet, 83 minutes de téléchargement) saturait la mémoire d’une machine à 12 Go quand on le chargeait d’un bloc. Par lots de 40 fichiers, il passe en 262 secondes.',
      },
      {
        title: 'Tester contre un chiffre déjà validé',
        body: 'Quand le prototype Streamlit est devenu un site FastAPI + React, un test de parité a rejoué le scénario documenté qui donne 48 communes. Le nouveau site en renvoyait 77 : les minutes de marche entre le pôle et l’adresse réelle n’étaient jamais transmises à l’API. Rien ne plantait, et les résultats semblaient plausibles. Après correction : 48.',
      },
    ],
    results: {
      items: [
        {
          figure: '48',
          text: 'communes sont à la fois abordables et à moins d’une heure pour un alternant en contrat pro qui travaille trois jours par semaine à La Défense et étudie deux jours à Paris 8, à Saint-Denis.',
        },
        {
          figure: '0',
          text: 'pour un apprenti de 1re année à 994 € par mois avec les mêmes contraintes : toutes les communes qu’il peut se permettre sont à plus de 84 minutes de Saint-Denis.',
        },
        {
          figure: '−135',
          text: 'places pour Longueville une fois l’énergie comptée. Un T2 y est le 332e moins cher de 1 066 communes au loyer seul (700 € par mois), mais son chauffage médian coûte 1 557 € par an.',
        },
        {
          figure: '+95 €',
          text: 'par mois pour une étiquette F plutôt que C, à surface égale : 1 707 € contre 572 € par an pour des T2 de 30 à 60 m².',
        },
        {
          figure: 'r = −0,056',
          text: 'entre la part de passoires thermiques et le loyer au m², sur 805 communes avec au moins 30 diagnostics. Une première mesure sur un échantillon d’un mois donnait +0,495. Je l’ai corrigée avec l’historique complet, et j’en garde la leçon : ne jamais publier une corrélation mesurée sur un échantillon de développement.',
        },
      ],
      figure: {
        alt: 'Carte des communes d’Île-de-France colorées selon le loyer d’annonce au mètre carré, plus foncées à Paris et dans l’ouest de la petite couronne, plus claires dans la Seine-et-Marne rurale.',
        caption:
          'Loyer d’annonce au m² par commune. Paris coûte en moyenne 2,12 fois la grande couronne (33,09 € contre 15,63 € le m²). Source : carte des loyers ANIL, passée par le pipeline du projet.',
      },
    },
    chapter: {
      id: 'ponctualite-des-trains',
      title: 'Chapitre : les trains sont-ils fiables ?',
      intro: [
        'Les horaires disent combien de temps un trajet devrait durer, pas à quelle fréquence il est en retard. Ce chapitre ajoute un score de fiabilité par ligne (retard médian, 90e percentile et taux d’annulation, par ligne, tranche horaire et jour de semaine) pour corriger les temps de trajet et classer les lignes de RER et de Transilien.',
      ],
      decisions: [
        {
          title: 'GTFS-RT ou SIRI-Lite ?',
          body: 'Le plan supposait que le portail PRIM d’Île-de-France Mobilités fournissait du GTFS-RT. Le 22 août 2026, je l’ai testé avec une vraie clé d’API : tous les chemins GTFS-RT plausibles renvoyaient la même page 403 générique qu’un chemin inexistant, alors que les ressources SIRI-Lite (`estimated-timetable`, `stop-monitoring`) répondaient en JSON valide. Les flux GTFS-RT franciliens qu’on trouve sur GitHub sont des ponts non officiels qui reconvertissent ce même SIRI. Pour un collecteur censé tourner des semaines sans surveillance, j’ai choisi le SIRI Estimated Timetable officiel plutôt qu’un pont tiers. Même contenu, autre format, avec un bonus : les horaires SIRI sont des dates ISO 8601 absolues, ce qui évite les heures GTFS au-delà de 24:00.',
        },
        {
          title: 'Un service, pas un DAG',
          body: 'Interroger l’API toutes les trois minutes, indéfiniment, c’est le travail d’un service, pas d’un batch : le collecteur est une petite boucle Python dans son propre conteneur (`restart: unless-stopped`), pas un DAG Airflow. Un seul appel renvoie tout le réseau : environ 6 200 courses et 36 000 passages, soit ~16 Mo de JSON. Le quota, lu dans les en-têtes de réponse, est de 1 000 appels par jour ; toutes les trois minutes, cela fait 480.',
        },
        {
          title: 'N’écrire que ce qui change',
          body: 'Chaque cycle n’écrit que les couples course–arrêt dont l’heure attendue ou le statut a changé : 36 126 lignes au premier appel, puis 11 690, puis 7 671. Le stockage utilise le partitionnement natif de Postgres, une partition par jour, plutôt que TimescaleDB, qui aurait obligé à reconstruire l’image de la base contenant toutes les étapes précédentes.',
        },
        {
          title: 'Rejeter en le disant, pas en silence',
          body: 'Un test dbt sur les retards invraisemblables (plus de quatre heures) a signalé 163 lignes du premier échantillon, environ 1,5 % : certains petits opérateurs envoient une heure théorique datée de la veille. Ces lignes sont tenues hors de silver et écrites dans une table de rejets, avec leur motif.',
        },
      ],
      status:
        'Collecte lancée le 22 août 2026 ; les scores demandent plusieurs semaines d’historique avant de vouloir dire quelque chose : les résultats sont donc à venir.',
    },
    improve: [
      'Pondérer le point de départ de chaque commune par la population (carroyage INSEE) plutôt que d’utiliser son centre géométrique : les communes étalées comme Cergy, qui a trois gares de RER, ressortent aujourd’hui trop loin de 15 à 40 minutes.',
      'Planifier le calcul r5py depuis Airflow (`DockerOperator`) au lieu de le lancer à la main.',
      'Comparer la formule de l’APL au simulateur de la CAF, et revérifier le SMIC et le prix du Navigo sur des sources officielles.',
      'Simplifier les géométries des communes pour la vue carte, qui télécharge environ 6 Mo de GeoJSON.',
      'Compresser les partitions temps réel quand le volume le justifiera.',
    ],
    links: [
      { label: 'Code sur GitHub', href: repo },
      { label: 'Journal des décisions (47 entrées)', href: `${repo}/blob/main/docs/decisions.md` },
      { text: 'Pas de démo publique : le projet tourne en local avec Docker Compose.' },
    ],
  },
}
