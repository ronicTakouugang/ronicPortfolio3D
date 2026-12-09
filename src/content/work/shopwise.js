// ShopWise. Facts from github.com/ronicTakouugang/ShopWise: README.md (features, architecture,
// stack, tests, deployment). The search times come from the repo's bench/ folder (scripts and raw
// results, run on 4 December 2026).

const repo = 'https://github.com/ronicTakouugang/ShopWise'
const live = 'https://shopwise-client.onrender.com/'
// The live demo's link, its "Live" status and the result that points to it. The demo runs on a free
// Neon database since its Render Postgres expired; set this to false to hide them if it goes down.
const showLive = true
// Render’s free tier puts the server to sleep after 15 minutes without traffic. Measured on 4 December
// 2026: waking it took 19 s and 15.5 s, then the first search 11.6 s and 13.2 s. The page itself opens at
// once, so the warning is about the first search.
const liveNote = { en: 'first search ~30 s', fr: 'première recherche ~30 s' }

export default {
  slug: 'shopwise',
  year: '2026',
  stack: ['Angular 19', 'Flask', 'curl_cffi', 'PostgreSQL', 'APScheduler', 'Docker', 'GitHub Actions'],
  thumb: { file: 'shopwise.webp', width: 960, height: 600 },
  links: showLive ? { code: repo, live, liveNote } : { code: repo },

  lineage: {
    stages: {
      en: ['Sources', 'Scrape', 'Services', 'Serve'],
      fr: ['Sources', 'Collecte', 'Services', 'Restitution'],
    },
    nodes: [
      { id: 'amazon', stage: 0, row: 0, label: 'Amazon' },
      { id: 'leclerc', stage: 0, row: 1, label: 'E.Leclerc' },
      { id: 'auchan', stage: 0, row: 2, label: 'Auchan' },
      { id: 'materiel', stage: 0, row: 3, label: 'Materiel.net' },
      { id: 'glotelho', stage: 0, row: 4, label: 'Glotelho' },
      { id: 'scrapers', stage: 1, row: 2, label: { en: 'one scraper per site', fr: 'un scraper par site' }, sub: { en: 'parallel, shared timeout', fr: 'en parallèle, délai commun' } },
      { id: 'search', stage: 2, row: 1, label: 'search_service', sub: { en: 'relevance, dedup', fr: 'pertinence, doublons' } },
      { id: 'history', stage: 2, row: 2, label: { en: 'price history', fr: 'historique des prix' } },
      { id: 'alerts', stage: 2, row: 3, label: { en: 'price alerts', fr: 'alertes de prix' }, sub: 'APScheduler' },
      { id: 'client', stage: 3, row: 0, label: { en: 'Angular client', fr: 'client Angular' } },
      { id: 'api', stage: 3, row: 1, label: 'Flask API', sub: { en: 'routes → services → SQL', fr: 'routes → services → SQL' } },
      { id: 'db', stage: 3, row: 2, label: 'PostgreSQL', sub: { en: 'SQLite locally', fr: 'SQLite en local' } },
      { id: 'notify', stage: 3, row: 3, label: { en: 'email + in-app', fr: 'e-mail + in-app' } },
    ],
    edges: [
      ['amazon', 'scrapers'], ['leclerc', 'scrapers'], ['auchan', 'scrapers'], ['materiel', 'scrapers'], ['glotelho', 'scrapers'],
      ['scrapers', 'search'], ['search', 'history'], ['search', 'api'], ['api', 'client'], ['history', 'db'],
      ['history', 'alerts'], ['alerts', 'notify'],
    ],
  },

  figures: {
    results: { file: 'shopwise-results.webp', width: 1440, height: 900 },
  },

  en: {
    title: 'ShopWise',
    kind: 'Scraping · Full-stack',
    status: showLive ? 'Live' : undefined,
    tagline: 'Find the best price for a product across five retailers, in one search.',
    home: {
      finding:
        'One search for “souris” brought back 225 results. The same mouse came up at three retailers, from **€11.95 to €19.06**. A search takes 3.6 s at the median.',
      fig: {
        caption:
          'One dot per priced result of one ShopWise search for “souris” (mouse), captured on 4 December 2026: 217 of the 225, by retailer; price on a log scale. In vermilion, the eight offers for the same mouse, the Logitech M171.',
        label:
          'Every result of one ShopWise search for “souris”, by retailer and price. Arrow keys: the eight offers for the Logitech M171, cheapest first.',
        legendOther: 'Any other result',
        legendHit: 'Logitech M171',
        results: { one: '{n} result', other: '{n} results' },
        unpriced: '{n} unpriced',
        none: 'no results',
        hit: 'One of the eight M171 offers',
        table: {
          caption: 'The eight Logitech M171 offers in one search for “souris”. Results per retailer: {counts}.',
          head: ['Retailer', 'Listing', 'Price'],
        },
      },
    },
    cardResult: {
      figure: '3.6 s',
      text: 'median search across five retailers.',
    },
    thumbAlt: 'ShopWise search results: headphone product cards with the retailer, the price and the crossed-out previous price.',
    lede:
      'A price comparison app: it searches several e-commerce sites at once, normalises and deduplicates the results, keeps each product’s price history and alerts users when a tracked price drops.',
    context: [
      'The same product is priced differently from one retailer to the next, and prices move. Checking five sites by hand, then again the following week, is tedious.',
    ],
    problem: [
      'Return comparable results from sites that each describe products differently, fast enough for a search box, and keep watching prices after the search.',
    ],
    sources: [
      ['Amazon, E.Leclerc, Auchan, Materiel.net, Glotelho', 'Product titles, prices, images, ratings and links', 'Scraped with curl_cffi (browser impersonation) and BeautifulSoup'],
      ['Firebase', 'Email and password accounts', 'Session kept on the server'],
    ],
    architecture: {
      caption:
        'Client and server are two separate apps that only talk over HTTP. On the server, routes translate HTTP, services hold the logic, repositories hold the SQL.',
    },
    decisions: [
      {
        title: 'One job per layer',
        body: 'Routes only translate HTTP into service calls; services hold the business logic and never import Flask; repositories are the only place where SQL is written. Each layer can be tested on its own.',
      },
      {
        title: 'The same code on SQLite and Postgres',
        body: '`database.py` hides the engine: SQLite locally, Postgres in production through `DATABASE_URL`, behind one interface that the repositories use.',
      },
      {
        title: 'Never wait for the slowest site',
        body: 'The five scrapers run in parallel with a common timeout, so a slow or blocked retailer never delays the others.',
      },
      {
        title: 'Alerts per product, not per search',
        body: 'Users turn on an alert from a product card, with an optional minimum drop. A background APScheduler job checks prices and sends an email and an in-app notification.',
      },
      {
        title: 'CI on both halves',
        body: 'pytest for the server and Jasmine/Karma for the Angular client run on every push and pull request through GitHub Actions. A Render blueprint deploys a Docker web service and a static client; the Postgres database is on Neon’s free tier, since Render’s free Postgres expires after 30 days.',
      },
    ],
    results: {
      items: [
        { figure: '5', text: 'retailers per search: Amazon, E.Leclerc, Auchan, Materiel.net and Glotelho.' },
        ...(showLive ? [{ figure: 'Live', text: 'at shopwise-client.onrender.com. On Render’s free tier the server sleeps after 15 minutes without a visit, so the first search then takes about 30 s while it wakes up.' }] : []),
        {
          figure: '3.6 s',
          text: 'median time over ten uncached searches on my machine, each sent to the five retailers in parallel (all five answered eight of them). Repeated within 10 minutes, a search comes back from the cache in 0.04 s. On Render’s free tier, the same ten searches took 12.5 s (median).',
        },
      ],
      figure: {
        alt: 'ShopWise search results for headphones: each card shows the retailer, the price and the crossed-out previous price, with buttons to compare, follow the price history and set an alert.',
        caption: 'Search results sorted by relevance, with filters by retailer and price range. Each card links to the price history and to an alert.',
      },
    },
    improve: [
      'Watch the scrapers: one test search per retailer each day, which fails loudly when a site changes its layout instead of quietly returning fewer results.',
      'Move the price checks out of the web process into a separate worker, so alerts keep running when the web service restarts.',
    ],
    links: [...(showLive ? [{ label: `Live app (${liveNote.en})`, href: live }] : []), { label: 'Code on GitHub', href: repo }],
  },

  fr: {
    title: 'ShopWise',
    kind: 'Scraping · Full-stack',
    status: showLive ? 'En ligne' : undefined,
    tagline: 'Trouver le meilleur prix d’un produit chez cinq enseignes, en une seule recherche.',
    home: {
      finding:
        'Une recherche « souris » a renvoyé 225 résultats. La même souris est sortie chez trois enseignes, de **11,95 € à 19,06 €**. Une recherche prend 3,6 s en médiane.',
      fig: {
        caption:
          'Un point par résultat avec un prix, pour une recherche ShopWise « souris » capturée le 4 décembre 2026 : 217 des 225, par enseigne ; prix sur une échelle logarithmique. En vermillon, les huit offres pour la même souris, la Logitech M171.',
        label:
          'Tous les résultats d’une recherche ShopWise « souris », par enseigne et par prix. Flèches : les huit offres pour la Logitech M171, de la moins chère à la plus chère.',
        legendOther: 'Autre résultat',
        legendHit: 'Logitech M171',
        results: { one: '{n} résultat', other: '{n} résultats' },
        unpriced: '{n} sans prix',
        none: 'aucun résultat',
        hit: 'L’une des huit offres M171',
        table: {
          caption: 'Les huit offres Logitech M171 d’une recherche « souris ». Résultats par enseigne : {counts}.',
          head: ['Enseigne', 'Annonce', 'Prix'],
        },
      },
    },
    cardResult: {
      figure: '3,6 s',
      text: 'en médiane pour chercher un produit chez cinq enseignes.',
    },
    thumbAlt: 'Résultats de recherche ShopWise : des cartes de casques audio avec l’enseigne, le prix et l’ancien prix barré.',
    lede:
      'Une application de comparaison de prix : elle interroge plusieurs sites e-commerce à la fois, normalise et dédoublonne les résultats, garde l’historique de prix de chaque produit et prévient l’utilisateur quand un prix suivi baisse.',
    context: [
      'Le même produit n’a pas le même prix d’une enseigne à l’autre, et les prix bougent. Vérifier cinq sites à la main, puis recommencer la semaine suivante, est fastidieux.',
    ],
    problem: [
      'Renvoyer des résultats comparables depuis des sites qui décrivent chacun les produits à leur façon, assez vite pour un champ de recherche, et continuer à surveiller les prix après la recherche.',
    ],
    sources: [
      ['Amazon, E.Leclerc, Auchan, Materiel.net, Glotelho', 'Titres, prix, images, notes et liens des produits', 'Collectés avec curl_cffi (imitation de navigateur) et BeautifulSoup'],
      ['Firebase', 'Comptes e-mail et mot de passe', 'Session gérée côté serveur'],
    ],
    architecture: {
      caption:
        'Le client et le serveur sont deux applications séparées qui ne se parlent qu’en HTTP. Côté serveur, les routes traduisent le HTTP, les services portent la logique, les repositories portent le SQL.',
    },
    decisions: [
      {
        title: 'Un rôle par couche',
        body: 'Les routes ne font que traduire le HTTP en appels de services ; les services portent la logique métier et n’importent jamais Flask ; les repositories sont le seul endroit où l’on écrit du SQL. Chaque couche se teste isolément.',
      },
      {
        title: 'Le même code sur SQLite et Postgres',
        body: '`database.py` masque le moteur : SQLite en local, Postgres en production via `DATABASE_URL`, derrière une seule interface utilisée par les repositories.',
      },
      {
        title: 'Ne jamais attendre le site le plus lent',
        body: 'Les cinq scrapers tournent en parallèle avec un délai commun : une enseigne lente ou bloquée ne retarde jamais les autres.',
      },
      {
        title: 'Des alertes par produit, pas par recherche',
        body: 'L’utilisateur active une alerte depuis la carte d’un produit, avec un seuil de baisse minimal optionnel. Une tâche APScheduler vérifie les prix en arrière-plan et envoie un e-mail et une notification in-app.',
      },
      {
        title: 'De l’intégration continue des deux côtés',
        body: 'pytest pour le serveur et Jasmine/Karma pour le client Angular tournent à chaque push et pull request via GitHub Actions. Un blueprint Render déploie un service web Docker et un client statique ; la base Postgres est sur l’offre gratuite de Neon, car celle de Render expire au bout de 30 jours.',
      },
    ],
    results: {
      items: [
        { figure: '5', text: 'enseignes par recherche : Amazon, E.Leclerc, Auchan, Materiel.net et Glotelho.' },
        ...(showLive ? [{ figure: 'En ligne', text: 'sur shopwise-client.onrender.com. Sur l’offre gratuite de Render, le serveur s’endort après 15 minutes sans visite : la première recherche prend alors environ 30 s, le temps qu’il se réveille.' }] : []),
        {
          figure: '3,6 s',
          text: 'en médiane sur dix recherches hors cache lancées depuis ma machine, chacune envoyée aux cinq enseignes en parallèle (les cinq ont répondu à huit d’entre elles). Relancée dans les 10 minutes, une recherche revient du cache en 0,04 s. Sur l’offre gratuite de Render, les mêmes dix recherches ont pris 12,5 s en médiane.',
        },
      ],
      figure: {
        alt: 'Résultats de recherche ShopWise pour des casques audio : chaque carte affiche l’enseigne, le prix et l’ancien prix barré, avec des boutons pour comparer, suivre l’historique de prix et créer une alerte.',
        caption: 'Les résultats triés par pertinence, avec des filtres par enseigne et par fourchette de prix. Chaque carte mène à l’historique de prix et à une alerte.',
      },
    },
    improve: [
      'Surveiller les scrapers : une recherche test par enseigne chaque jour, qui échoue franchement quand un site change sa mise en page au lieu de renvoyer en silence moins de résultats.',
      'Sortir la vérification des prix du processus web pour la confier à un worker séparé, afin que les alertes continuent de tourner quand le service web redémarre.',
    ],
    links: [...(showLive ? [{ label: `Application en ligne (${liveNote.fr})`, href: live }] : []), { label: 'Code sur GitHub', href: repo }],
  },
}
