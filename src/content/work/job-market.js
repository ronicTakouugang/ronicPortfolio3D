// Data job market in France. Facts from github.com/ronicTakouugang/Job_Scrappers:
// README.md, docs/architecture.md. The live Tableau dashboard still shows an earlier run (3,097 ads).

const repo = 'https://github.com/ronicTakouugang/Job_Scrappers'
const dashboard =
  'https://public.tableau.com/app/profile/takougang.kuatse.ronic/viz/Projet_Visualisation_17740458603320/Job_Market'

export default {
  slug: 'data-job-market',
  year: '2026',
  stack: ['Python', 'pandas', 'requests (REST, OAuth2)', 'SQLite', 'pytest', 'Tableau'],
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
      { id: 'enrich', stage: 3, row: 1, label: { en: '47 skills, category', fr: '47 compétences, catégorie' }, sub: { en: 'experience, salary', fr: 'expérience, salaire' } },
      { id: 'star', stage: 3, row: 2, label: { en: 'star schema', fr: 'schéma en étoile' }, sub: { en: 'skills bridge table', fr: 'table pont des compétences' } },
      { id: 'db', stage: 4, row: 1, label: 'warehouse.db', sub: 'SQLite' },
      { id: 'tableau', stage: 4, row: 2, label: 'Tableau Public', sub: { en: 'an earlier run', fr: 'un passage précédent' } },
    ],
    edges: [
      ['apec', 'raw'], ['ft', 'raw'], ['adzuna', 'raw'], ['raw', 'merge'], ['merge', 'clean'],
      ['clean', 'enrich'], ['enrich', 'star'], ['star', 'db'], ['db', 'tableau'],
    ],
  },

  figures: {
    // The square-per-ad figure (JobWaffle) comes first in the results, then the dashboard.
    waffle: true,
    results: { file: 'data-job-market-dashboard.webp', width: 1400, height: 676 },
  },

  en: {
    title: 'Data job market in France',
    kind: 'Data engineering · BI',
    tagline: 'What do French employers actually ask of data people? An ETL over three job-ad APIs.',
    home: {
      finding:
        '**8,679 job ads** after deduplication, checked for 47 skills, 40 of them technical. In the 1,399 France Travail ads, the only source whose search returns the whole description, **a quarter name Python and a quarter SQL**; CI/CD and Git come before Power BI.',
      fig: {
        axis: 'Share of the France Travail ads',
        value: '{n} ads',
        caption:
          'Share of the 1,399 France Travail ads whose description names each skill, as the pipeline detects it. France Travail only: its search returns the whole description, while APEC’s and Adzuna’s stop at the first 280 or 500 characters, so a skill named further down their ads goes unseen (see the case study). The nine technical skills named in at least 150 of the 8,679 ads; R and Hive are left out, because their patterns also match “R&D” and “archive”. From the pipeline’s SQLite warehouse.',
        table: { caption: 'France Travail ads that name each skill (1,399 ads)', head: ['Skill', 'Ads', 'Share'] },
      },
      // The square-per-ad view, in the case study's results.
      waffle: {
        caption:
          'One square per job ad: the 8,679 ads left after deduplication, in one block per source. In vermilion, the ads whose description names the skill picked above. APEC and Adzuna’s searches return only the start of each ad, France Travail’s the whole description, so the same skill turns up far less often in the first two blocks. The choice: the nine technical skills named in at least 150 ads, as the pipeline detects them; R and Hive are left out, because their patterns also match “R&D” and “archive”. From the pipeline’s SQLite warehouse.',
        picker: 'Skill',
        label: 'The 8,679 job ads, one square each, in one block per source. Arrow keys: one source at a time.',
        names: { one: '{n} of {ads} ads names {skill}', other: '{n} of {ads} ads name {skill}' },
        returns: {
          APEC: 'The search returns a summary of about 280 characters.',
          Adzuna: 'The search returns a summary cut at 500 characters.',
          'France Travail': 'The search returns the whole description.',
        },
        legendHit: 'Names the skill',
        legendRest: 'Doesn’t, in the text the search returns',
        table: {
          caption: 'Job ads that name each skill, by source ({counts})',
          head: ['Skill', 'APEC', 'Adzuna', 'France Travail'],
        },
      },
    },
    cardResult: {
      figure: '8,679',
      text: 'job ads after deduplication, from APEC, Adzuna and France Travail, checked for 47 skills, 40 of them technical.',
    },
    lede:
      'A medallion ETL (bronze, silver, gold) that collects data job ads from three official APIs, cleans and enriches them, and loads a star schema into SQLite.',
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
        'Every layer is written twice: as a CSV and as a table in one SQLite file. The Tableau dashboard comes from an earlier run.',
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
        body: 'Each layer is written both as a CSV and as a table in one SQLite file, `warehouse.db`. Any stage can be opened in a spreadsheet or queried in SQL, with no server to run.',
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
        { figure: '47', text: 'skills tracked, 40 of them technical, from Python and SQL to Spark, Power BI and AWS.' },
        { figure: '47%', text: 'of ads give a salary, and 14% an education level. That depends on what each source fills in, not on the pipeline.' },
        { figure: '150', text: 'Île-de-France ads that mention work-study (alternance) and have “analyst” or “engineer” in the job title, out of the 8,679. [The query](https://github.com/ronicTakouugang/ronicPortfolio3D/blob/main/scripts/figures/work_study.sql).' },
      ],
      limit:
        'Known limit: the APEC and Adzuna search endpoints return truncated descriptions (about 283 and 500 characters), which lowers skill detection on those two sources.',
      figure: {
        alt: 'Tableau dashboard: the ten most requested technical skills, a heatmap of skills by job category and a map of job ads across France.',
        caption:
          'The Tableau Public dashboard, from an earlier run of the pipeline (3,097 ads).',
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
    home: {
      finding:
        '**8 679 offres** après dédoublonnage, passées au crible de 47 compétences, dont 40 techniques. Dans les 1 399 offres France Travail, la seule source dont la recherche renvoie la description entière, **un quart citent Python et un quart SQL** ; CI/CD et Git passent devant Power BI.',
      fig: {
        axis: 'Part des offres France Travail',
        value: '{n} offres',
        caption:
          'Part des 1 399 offres France Travail dont la description cite chaque compétence, telle que le pipeline la détecte. France Travail seulement : sa recherche renvoie la description entière, quand celles de l’APEC et d’Adzuna s’arrêtent aux 280 ou 500 premiers caractères, si bien qu’une compétence citée plus bas leur échappe (voir l’étude de cas). Les neuf compétences techniques citées dans au moins 150 des 8 679 offres ; R et Hive sont écartées, car leurs motifs attrapent aussi « R&D » et « archive ». Données : l’entrepôt SQLite du pipeline.',
        table: { caption: 'Offres France Travail qui citent chaque compétence (1 399 offres)', head: ['Compétence', 'Offres', 'Part'] },
      },
      waffle: {
        caption:
          'Un carré par offre : les 8 679 offres restées après dédoublonnage, un bloc par source. En vermillon, les offres dont la description cite la compétence choisie au-dessus. Les recherches de l’APEC et d’Adzuna ne renvoient que le début de chaque annonce, celle de France Travail la description entière : la même compétence apparaît donc bien moins souvent dans les deux premiers blocs. Au choix : les neuf compétences techniques citées dans au moins 150 offres, telles que le pipeline les détecte ; R et Hive sont écartées, car leurs motifs attrapent aussi « R&D » et « archive ». Données : l’entrepôt SQLite du pipeline.',
        picker: 'Compétence',
        label: 'Les 8 679 offres, un carré chacune, en un bloc par source. Flèches : une source à la fois.',
        names: { one: '{n} offre sur {ads} cite {skill}', other: '{n} offres sur {ads} citent {skill}' },
        returns: {
          APEC: 'La recherche renvoie un résumé d’environ 280 caractères.',
          Adzuna: 'La recherche renvoie un résumé coupé à 500 caractères.',
          'France Travail': 'La recherche renvoie la description entière.',
        },
        legendHit: 'Cite la compétence',
        legendRest: 'Ne la cite pas, dans le texte que renvoie la recherche',
        table: {
          caption: 'Offres qui citent chaque compétence, par source ({counts})',
          head: ['Compétence', 'APEC', 'Adzuna', 'France Travail'],
        },
      },
    },
    cardResult: {
      figure: '8 679',
      text: 'offres après dédoublonnage, issues de l’APEC, d’Adzuna et de France Travail, passées au crible de 47 compétences, dont 40 techniques.',
    },
    lede:
      'Un ETL médaillon (bronze, silver, gold) qui collecte des offres d’emploi data via trois API officielles, les nettoie, les enrichit et charge un schéma en étoile dans SQLite.',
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
        'Chaque couche est écrite deux fois : en CSV et en table dans un seul fichier SQLite. Le tableau de bord Tableau vient d’un passage précédent.',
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
        body: 'Chaque couche est écrite à la fois en CSV et en table dans un seul fichier SQLite, `warehouse.db`. On peut ouvrir n’importe quelle étape dans un tableur ou l’interroger en SQL, sans serveur à faire tourner.',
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
        { figure: '47', text: 'compétences suivies, dont 40 techniques, de Python et SQL à Spark, Power BI et AWS.' },
        { figure: '47 %', text: 'des offres donnent un salaire, et 14 % un niveau d’étude. Cela dépend de ce que chaque source renseigne, pas du pipeline.' },
        { figure: '150', text: 'offres d’Île-de-France qui mentionnent l’alternance et dont l’intitulé contient « analyst » ou « engineer », sur les 8 679. [La requête](https://github.com/ronicTakouugang/ronicPortfolio3D/blob/main/scripts/figures/work_study.sql).' },
      ],
      limit:
        'Limite connue : les endpoints de recherche de l’APEC et d’Adzuna renvoient des descriptions tronquées (environ 283 et 500 caractères), ce qui réduit la détection des compétences sur ces deux sources.',
      figure: {
        alt: 'Tableau de bord Tableau : les dix compétences techniques les plus demandées, une heatmap des compétences par catégorie de poste et une carte des offres en France.',
        caption:
          'Le tableau de bord sur Tableau Public, issu d’un passage précédent du pipeline (3 097 offres).',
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
