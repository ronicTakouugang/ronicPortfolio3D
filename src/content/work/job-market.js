// Data job market in France. Facts from github.com/ronicTakouugang/Job_Scrappers:
// README.md, docs/architecture.md. The live Tableau dashboard still shows an earlier run (3,097 ads).

const repo = 'https://github.com/ronicTakouugang/Job_Scrappers'
const dashboard =
  'https://public.tableau.com/app/profile/takougang.kuatse.ronic/viz/Projet_Visualisation_17740458603320/Job_Market'

export default {
  slug: 'data-job-market',
  year: '2026',
  stack: ['Python', 'pandas', 'requests (REST, OAuth2)', 'SQLite', 'pytest', 'Tableau'],
  thumb: { file: 'data-job-market.webp', width: 960, height: 600 },
  links: { code: repo, dashboard },

  lineage: {
    stages: {
      en: ['Sources', 'Bronze', 'Silver', 'Gold', 'Serve'],
      fr: ['Sources', 'Bronze', 'Silver', 'Gold', 'Restitution'],
    },
    nodes: [
      { id: 'apec', stage: 0, row: 0, label: { en: 'APEC API', fr: 'API APEC' } },
      { id: 'ft', stage: 0, row: 1, label: { en: 'France Travail API', fr: 'API France Travail' }, sub: 'OAuth2' },
      { id: 'adzuna', stage: 0, row: 2, label: { en: 'Adzuna API', fr: 'API Adzuna' } },
      { id: 'raw', stage: 1, row: 1, label: { en: 'one raw CSV', fr: 'un CSV brut' }, sub: { en: 'per source', fr: 'par source' } },
      { id: 'merge', stage: 2, row: 1, label: { en: 'merge, deduplicate', fr: 'fusion, dédoublonnage' } },
      { id: 'clean', stage: 2, row: 2, label: { en: 'contracts, regions, text', fr: 'contrats, régions, texte' } },
      { id: 'enrich', stage: 3, row: 1, label: { en: '~45 skills, category', fr: '~45 compétences, catégorie' }, sub: { en: 'experience, salary', fr: 'expérience, salaire' } },
      { id: 'star', stage: 3, row: 2, label: { en: 'star schema', fr: 'schéma en étoile' }, sub: { en: 'skills bridge table', fr: 'table pont des compétences' } },
      { id: 'db', stage: 4, row: 1, label: 'warehouse.db', sub: 'SQLite' },
      { id: 'tableau', stage: 4, row: 2, label: 'Tableau Public' },
    ],
    edges: [
      ['apec', 'raw'], ['ft', 'raw'], ['adzuna', 'raw'], ['raw', 'merge'], ['merge', 'clean'],
      ['clean', 'enrich'], ['enrich', 'star'], ['star', 'db'], ['db', 'tableau'],
    ],
  },

  figures: {
    results: { file: 'data-job-market-dashboard.webp', width: 1400, height: 676 },
  },

  en: {
    title: 'Data job market in France',
    kind: 'Data engineering · BI',
    tagline: 'What do French employers actually ask of data people? An ETL over three job-ad APIs.',
    cardResult: {
      figure: '8,679',
      text: 'job ads after deduplication, from APEC, Adzuna and France Travail, checked for about 45 technical skills.',
    },
    thumbAlt:
      'Tableau dashboard: the ten most requested technical skills, a heatmap of skills by job category and a map of job ads across France.',
    lede:
      'A medallion ETL (bronze, silver, gold) that collects data job ads from three official APIs, cleans and enriches them, and loads a star schema that Tableau reads directly.',
    context: [
      'In France, data job ads are spread across several job boards, with different formats, fields and duplicates. Reading them one by one says little about the market as a whole.',
    ],
    problem: [
      'Turn three APIs into one clean, deduplicated dataset of data job ads, enriched with the skills, job category, experience and salary each ad mentions, and queryable in SQL.',
    ],
    sources: [
      ['APEC', 'Job ads for managers and professionals, public JSON API', '2,467 ads'],
      ['Adzuna', 'Job ad aggregator, official API', '4,813 ads'],
      ['France Travail', 'Public employment service, official OAuth2 API', '1,399 ads'],
    ],
    architecture: {
      caption:
        'Every layer is written twice: as a CSV and as a table in one SQLite file. Tableau connects to that file directly.',
    },
    decisions: [
      {
        title: 'Official APIs, not HTML scraping',
        body: 'All three sources are public or official APIs: no dependency on an anti-bot system, or on a page layout that can change overnight.',
      },
      {
        title: 'Strict rules for each layer',
        body: 'Silver only cleans and conforms (deduplication, contract types, regions, text clean-up). Gold derives business meaning from a vocabulary (skills, education level, job categories). Text clean-up started in gold; once it was clearly hygiene, it moved to silver.',
      },
      {
        title: 'Every layer is a file and a table',
        body: 'Each layer is written both as a CSV and as a table in one SQLite file, `warehouse.db`. Any stage can be opened in a spreadsheet or queried in SQL, and Tableau connects to the file with no server to run.',
      },
      {
        title: 'Model skills as a bridge table',
        body: 'An ad mentions several skills and a skill appears in many ads, so skills live in a bridge table (`fact_offre_competence`) next to `dim_competence`, not in the fact table. Simple categorical fields stay as degenerate dimensions, to avoid one table per attribute on a project this size.',
      },
      {
        title: 'Test the fragile logic',
        body: '32 pytest tests cover contract standardisation, region detection, skill extraction (including false positives found and fixed) and job categorisation.',
      },
      {
        title: 'Don’t re-scrape by default',
        body: 'Querying the three APIs takes minutes of pagination, so `--stage all` rebuilds silver and gold from the last bronze unless `--with-bronze` is passed. Iterating on the rules stays fast.',
      },
    ],
    results: {
      items: [
        { figure: '8,679', text: 'ads after deduplication: APEC 2,467, Adzuna 4,813, France Travail 1,399.' },
        { figure: '~45', text: 'technical skills tracked, from Python and SQL to Spark, Power BI and AWS.' },
        { figure: '47%', text: 'of ads give a salary, and 14% an education level. That depends on what each source fills in, not on the pipeline.' },
        { figure: '~181', text: 'work-study (alternance) offers for data analysts and data engineers in Île-de-France.' },
      ],
      limit:
        'Known limit: the APEC and Adzuna search endpoints return truncated descriptions (about 283 and 500 characters), which lowers skill detection on those two sources.',
      figure: {
        alt: 'Tableau dashboard: the ten most requested technical skills, a heatmap of skills by job category and a map of job ads across France.',
        caption:
          'The Tableau Public dashboard. [TODO(Ronic): it still shows the earlier 3,097-ad run; republish it from the 8,679-ad warehouse]',
      },
    },
    improve: [
      'Fetch full descriptions where the APIs allow it: APEC and Adzuna search results stop at about 283 and 500 characters, so skills mentioned further down are missed.',
      'Run the pipeline every week, so the warehouse follows the market over time instead of being a single snapshot.',
    ],
    links: [
      { label: 'Dashboard on Tableau Public', href: dashboard },
      { label: 'Code on GitHub', href: repo },
    ],
  },

  fr: {
    title: 'Le marché de l’emploi data en France',
    kind: 'Ingénierie de données · BI',
    tagline: 'Qu’attendent vraiment les employeurs français des profils data ? Un ETL sur trois API d’offres d’emploi.',
    cardResult: {
      figure: '8 679',
      text: 'offres après dédoublonnage, issues de l’APEC, d’Adzuna et de France Travail, passées au crible d’environ 45 compétences techniques.',
    },
    thumbAlt:
      'Tableau de bord Tableau : les dix compétences techniques les plus demandées, une heatmap des compétences par catégorie de poste et une carte des offres en France.',
    lede:
      'Un ETL médaillon (bronze, silver, gold) qui collecte des offres d’emploi data via trois API officielles, les nettoie, les enrichit et charge un schéma en étoile que Tableau lit directement.',
    context: [
      'En France, les offres data sont éparpillées sur plusieurs sites, avec des formats, des champs et des doublons différents. Les lire une par une ne dit pas grand-chose du marché dans son ensemble.',
    ],
    problem: [
      'Transformer trois API en un seul jeu de données propre et dédoublonné, enrichi des compétences, de la catégorie de poste, de l’expérience et du salaire mentionnés dans chaque offre, et interrogeable en SQL.',
    ],
    sources: [
      ['APEC', 'Offres pour cadres, API JSON publique', '2 467 offres'],
      ['Adzuna', 'Agrégateur d’offres, API officielle', '4 813 offres'],
      ['France Travail', 'Service public de l’emploi, API officielle OAuth2', '1 399 offres'],
    ],
    architecture: {
      caption:
        'Chaque couche est écrite deux fois : en CSV et en table dans un seul fichier SQLite. Tableau se connecte directement à ce fichier.',
    },
    decisions: [
      {
        title: 'Des API officielles, pas du scraping HTML',
        body: 'Les trois sources sont des API publiques ou officielles : aucune dépendance à un anti-bot, ni à une mise en page qui peut changer du jour au lendemain.',
      },
      {
        title: 'Des règles strictes pour chaque couche',
        body: 'Silver ne fait que nettoyer et rendre conforme (dédoublonnage, types de contrat, régions, nettoyage du texte). Gold dérive le sens métier à partir d’un vocabulaire (compétences, niveau d’étude, catégories de poste). Le nettoyage du texte a commencé dans gold ; une fois clair qu’il relevait de l’hygiène, il est passé dans silver.',
      },
      {
        title: 'Chaque couche est un fichier et une table',
        body: 'Chaque couche est écrite à la fois en CSV et en table dans un seul fichier SQLite, `warehouse.db`. On peut ouvrir n’importe quelle étape dans un tableur ou l’interroger en SQL, et Tableau s’y connecte sans serveur à faire tourner.',
      },
      {
        title: 'Modéliser les compétences en table pont',
        body: 'Une offre cite plusieurs compétences et une compétence revient dans beaucoup d’offres : les compétences vivent dans une table pont (`fact_offre_competence`) à côté de `dim_competence`, pas dans la table de faits. Les attributs catégoriels simples restent des dimensions dégénérées, pour éviter une table par attribut sur un projet de cette taille.',
      },
      {
        title: 'Tester la logique fragile',
        body: '32 tests pytest couvrent la standardisation des contrats, la détection de région, l’extraction de compétences (y compris des faux positifs trouvés et corrigés) et la catégorisation des postes.',
      },
      {
        title: 'Ne pas relancer la collecte par défaut',
        body: 'Interroger les trois API prend plusieurs minutes de pagination : `--stage all` reconstruit silver et gold à partir du dernier bronze, sauf avec `--with-bronze`. Itérer sur les règles reste rapide.',
      },
    ],
    results: {
      items: [
        { figure: '8 679', text: 'offres après dédoublonnage : APEC 2 467, Adzuna 4 813, France Travail 1 399.' },
        { figure: '~45', text: 'compétences techniques suivies, de Python et SQL à Spark, Power BI et AWS.' },
        { figure: '47 %', text: 'des offres donnent un salaire, et 14 % un niveau d’étude. Cela dépend de ce que chaque source renseigne, pas du pipeline.' },
        { figure: '~181', text: 'offres en alternance de data analyst et de data engineer en Île-de-France.' },
      ],
      limit:
        'Limite connue : les endpoints de recherche de l’APEC et d’Adzuna renvoient des descriptions tronquées (environ 283 et 500 caractères), ce qui réduit la détection des compétences sur ces deux sources.',
      figure: {
        alt: 'Tableau de bord Tableau : les dix compétences techniques les plus demandées, une heatmap des compétences par catégorie de poste et une carte des offres en France.',
        caption:
          'Le tableau de bord sur Tableau Public. [TODO(Ronic): il affiche encore l’ancien passage à 3 097 offres ; le republier depuis l’entrepôt à 8 679 offres]',
      },
    },
    improve: [
      'Récupérer les descriptions complètes quand les API le permettent : les résultats de recherche d’APEC et d’Adzuna s’arrêtent vers 283 et 500 caractères, et les compétences citées plus bas passent à la trappe.',
      'Lancer le pipeline chaque semaine, pour que l’entrepôt suive le marché dans le temps au lieu d’en donner une seule photo.',
    ],
    links: [
      { label: 'Tableau de bord sur Tableau Public', href: dashboard },
      { label: 'Code sur GitHub', href: repo },
    ],
  },
}
