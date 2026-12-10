// Site-wide copy in French and English. French is the default language (served at /), English
// lives under /en/.
//
// Inline markup in strings: **strong**, `code`, [text](url), and [TODO(Ronic): note] for content
// that is still missing. Preview builds show TODO marks; production builds leave them out
// (see src/lib/inline.jsx). `npm run todos` lists them with file and line.

export const languages = ['fr', 'en']
export const defaultLang = 'fr'

export const profiles = {
  github: 'https://github.com/ronicTakouugang',
  // LinkedIn answers automated checks with HTTP 999, so this link can't be tested by a script.
  linkedin: 'https://www.linkedin.com/in/takougang-ronic-4912b7248/',
  tableau: 'https://public.tableau.com/app/profile/takougang.kuatse.ronic',
  huggingface: 'https://huggingface.co/RonicTK89',
  source: 'https://github.com/ronicTakouugang/ronicPortfolio3D',
  email: 'ronictakougang@gmail.com',
}

// The About portrait: /images/about/<name>-<width>.(avif|webp), 4:5.
const photo = { name: 'ronic-takougang', width: 800, height: 1000 }

// The CV PDFs in public/cv/. Production builds only link the files that are really there (lib/context.js).
const cvFiles = (suffix) => [
  { label: 'CV — Data Analyst', href: `/cv/CV_Ronic_Takougang_Data_Analyst${suffix}.pdf` },
  { label: 'CV — Data Engineer', href: `/cv/CV_Ronic_Takougang_Data_Engineer${suffix}.pdf` },
]

export const site = {
  en: {
    lang: 'en',
    meta: {
      siteName: 'Ronic Takougang',
      homeTitle: 'Ronic Takougang · Data engineer & analyst in Paris',
      homeDescription:
        'Data pipelines from raw sources to the dashboards people use: Airflow, dbt, PostgreSQL, Python. Case studies with the data, the architecture and the decisions.',
      workTitle: '{title} · case study · Ronic Takougang',
      notFoundTitle: 'Page not found · Ronic Takougang',
    },
    a11y: {
      skip: 'Skip to content',
      menu: 'Menu',
      closeMenu: 'Close menu',
      mainNav: 'Main',
      newTab: 'opens in a new tab',
      langCurrent: 'English',
      langSwitch: 'Français',
      langSwitchLabel: 'Lire cette page en français',
    },
    nav: { work: 'Work', experience: 'Experience', about: 'About', contact: 'Contact' },
    cv: { label: 'CV', format: 'PDF', menuLabel: 'Download a CV', files: cvFiles('') },

    hero: {
      name: 'Ronic Takougang',
      role: 'Data engineer & analyst, Paris',
      value:
        'I build the pipelines between raw data and a decision: ingestion, modelling and tests, then the dashboard someone actually opens.',
      // One paragraph under the value; the Open Graph card uses the first sentence alone.
      next: 'Interning at Maison Chaumet from March to August 2027, available from September 2027.',
      recently: 'Recently: **3.29 million** energy certificates loaded and **8,679** job ads pulled from three APIs.',
      primaryCta: 'See selected work',
      // The hero's main action: one CV per profile (the profile is what follows "— " in cv.files).
      cvLabel: 'CV',
      cvGroup: 'Download my CV (PDF)',
      // Below 960 px, Fig. 1's day strip sits under the role, before the figure itself.
      teaser: 'Milan zones my detector flagged each day, 1 November to 1 January: Christmas and New Year stand out on their own.',
      teaserLink: 'Explore the map',
      figure: {
        number: 'Fig. 1',
        headline:
          'My anomaly detector found Christmas and New Year on its own, across 10,000 telecom zones in Milan.',
        detail:
          'Bars: zones whose internet traffic broke their usual pattern for that weekday, from 1 November 2013 to 1 January 2014 (11–20 December missing). A median day has 4, 1 January has 1,140; data from Telecom Italia, ODbL licence.',
        dayLabel: { one: '{date} · {count} zone flagged', other: '{date} · {count} zones flagged' },
        dateFormat: { day: 'numeric', month: 'long', year: 'numeric' },
        replay: 'Replay the 52 days',
        stop: 'Stop',
        replayDone: 'Replay finished.',
        sliderLabel: 'Day shown on the map',
        dataToggle: 'The numbers behind the figure',
        dataHead: ['Day', 'Zones flagged'],
        howLink: 'How the detector works',
        legendFlagged: 'Flagged zone',
        legendHeight: 'Column height: internet traffic',
        north: 'N',
        mapLabel:
          'Isometric map of Milan made of 10,000 columns. On 1 January 2014, 1,140 zones are flagged in vermilion, spread across the whole city.',
        mapLabelDay: {
          one: 'Isometric map of Milan made of 10,000 columns. On {date}, {count} zone is flagged in vermilion.',
          other: 'Isometric map of Milan made of 10,000 columns. On {date}, {count} zones are flagged in vermilion.',
        },
        timelineLabel: 'Zones flagged per day, 1 November 2013 to 1 January 2014',
        ticks: { nov: '1 Nov', dec: '1 Dec', christmas: '25 Dec', jan: '1 Jan' },
        missing: 'no export',
      },
    },

    work: {
      title: 'Selected work',
      intro:
        'Five projects, data engineering first. **Every figure is drawn from the project’s own data**: communes, detector checks, job ads, trading days, search results. Each case study covers the data, the architecture, the decisions and what I’d change.',
      readCase: 'Read the case study',
      dataToggle: 'The numbers behind the figure',
      code: 'Code',
      live: 'Live app',
      dashboard: 'Dashboard',
    },

    others: {
      title: 'Other projects',
      intro: 'Smaller or older work, one line each.',
      linkLabels: { space: 'Hugging Face Space', code: 'Code on GitHub', dashboard: 'Tableau Public' },
    },

    experience: {
      title: 'Experience',
      // Fig. 7: the jobs by month, the degrees by year, then the internship and availability ahead.
      fig: {
        headline: 'Since 2022: three jobs and three programmes of study, then Maison Chaumet and the next job.',
        work: 'Work',
        studies: 'Studies',
        now: 'Now',
        chaumet: { label: 'Data Client Analyst intern, Maison Chaumet', dates: 'March – August 2027' },
        available: { label: 'Available for a data job', dates: 'from September 2027' },
        ongoing: 'ongoing',
        caption:
          'Jobs are drawn by month, degrees from one year mark to the next, since only their years are given. Dashed: still ahead; in vermilion, when I can start.',
        table: { caption: 'Jobs, degrees and what comes next, with their dates', head: ['What', 'Where', 'When'] },
      },
      items: [
        {
          company: 'Financial House S.A.',
          span: ['2024-01', '2025-01'],
          role: 'Data analyst / data engineer',
          dates: 'January 2024 – January 2025',
          place: 'Yaoundé, Cameroon',
          bullets: [
            '**Monthly reporting from 6 days to 2 hours.** I helped set up a data warehouse on a secure cloud architecture, modelled as a star schema in SQL Server to speed up analytical queries.',
            '**Financial data loaded every day without manual steps.** I wrote Python ETL scripts on cloud APIs, fed by several CSV files and OLE DB.',
            '**43% of client messages answered without a human.** I built a RAG chatbot in n8n that replies on WhatsApp, Telegram and Facebook Messenger.',
          ],
        },
        {
          company: 'Win Technology',
          span: ['2023-04', '2023-09'],
          role: 'Data analyst intern',
          dates: 'April 2023 – September 2023',
          place: 'Yaoundé, Cameroon',
          bullets: [
            '**More than 100,000 product rows saved.** I collected them from Glotelho, Amazon and Facebook with Python scrapers and archived them in cloud storage.',
            '**Raw datasets cleaned and structured** before loading them into a remote PostgreSQL database.',
            '**The company’s data moved to Google Cloud Storage.** I took part in migrating it from on-premises servers.',
          ],
        },
        {
          company: 'Source du Pays S.A.',
          span: ['2022-02', '2022-06'],
          role: 'Software engineer',
          dates: 'February 2022 – June 2022',
          place: 'Yaoundé, Cameroon',
          bullets: [
            '**Bugs fixed and features added** to the company’s inventory management application, in Java.',
            '**Inventory reports from 2,200 ms to 30 ms.** I rewrote the slow SQL queries behind them, with indexes and partitioning.',
            '**New modules designed in UML** before coding them.',
          ],
        },
      ],
    },

    about: {
      title: 'About',
      photo,
      photoAlt: 'Portrait of Ronic Takougang',
      bio: [
        'I grew up in Cameroon, where I studied software engineering, then data science, and worked in Yaoundé as a software engineer, then as a data analyst, before moving to Paris for a master’s in computer science at Université Paris 8.',
        'What I enjoy most is the plumbing behind a number: getting data out of sources that were never meant to work together, testing it, and shaping it into something people can trust.',
        'After my internship at Maison Chaumet, from March to August 2027, I’m looking for a role in data engineering or analytics.',
      ],
      education: [
        { degree: 'Master Informatique', short: 'Master Informatique, Paris 8', school: 'Université Paris 8, through CFA numiA', dates: '2025–present', years: [2025, null] },
        { degree: 'Master in Data Science', short: 'Master in Data Science', school: 'Institut Universitaire Saint Jean', dates: '2023–2025', years: [2023, 2025] },
        { degree: 'Licence Génie Logiciel (bachelor’s in software engineering)', short: 'Licence Génie Logiciel', school: 'Institut Universitaire Saint Jean', dates: '2022', years: [2022, 2023] },
      ],
      skillsTitle: 'Tools, project by project',
      // The tools grid: every tool in the five projects' stack lines (content/work), one row each, a
      // mark under each project that uses it. The groups only order the rows; a stack tool missing
      // from them stops the build (components/ToolsGrid.jsx).
      tools: {
        tool: 'Tool',
        used: 'used',
        columns: { 'toit-et-trajet': 'Toit & Trajet', 'milan-telecom-anomalies': 'Milan', 'data-job-market': 'Job market', stockz: 'Stockz', shopwise: 'ShopWise' },
        groups: [
          { label: 'Languages & analysis', tools: ['Python', 'SQL', 'TypeScript', 'pandas', 'NumPy', 'geopandas', 'rapidfuzz'] },
          { label: 'Pipelines & collection', tools: ['Airflow', 'dbt', 'APScheduler', 'requests (REST, OAuth2)', 'curl_cffi', 'r5py', 'pytest'] },
          { label: 'Storage', tools: ['PostgreSQL', 'SQLite', 'MongoDB'] },
          { label: 'Models', tools: ['Prophet', 'FinBERT', 'Gemini'] },
          { label: 'Apps & APIs', tools: ['FastAPI', 'Flask', 'React', 'Next.js', 'Angular 19'] },
          { label: 'Maps & dashboards', tools: ['deck.gl', 'MapLibre', 'Tableau'] },
          { label: 'Delivery', tools: ['Docker', 'GitHub Actions'] },
        ],
      },
    },

    contact: {
      title: 'Contact',
      line: 'Hiring for a data role, or want to dig into one of these pipelines? Write to me.',
      emailLabel: 'Email',
      email: profiles.email,
      copy: 'Copy',
      copied: 'Copied',
      copyFailed: 'Select it and copy it',
      elsewhere: 'Elsewhere',
      links: { linkedin: 'LinkedIn', github: 'GitHub', tableau: 'Tableau Public', huggingface: 'Hugging Face' },
    },

    form: {
      title: 'Send a message',
      requiredNote: 'All fields are required.',
      name: 'Name',
      email: 'Email',
      emailHint: 'Only used to reply to you.',
      message: 'Message',
      messageHint: 'A few lines are enough: who you are and what it’s about.',
      honeypot: 'Leave this field empty',
      noscript: 'This form needs JavaScript. You can write to me directly at the email address on this page.',
      submit: 'Send message',
      sending: 'Sending…',
      success: 'Message sent. I’ll reply by email.',
      failure: 'The message didn’t go through. Try again in a minute, or write to me at',
      summary: 'Check the fields marked below.',
      errors: {
        nameRequired: 'Enter your name.',
        emailRequired: 'Enter your email address.',
        emailInvalid: 'Enter an email address like name@example.com.',
        messageRequired: 'Write a message.',
        messageShort: 'Write at least 20 characters.',
      },
    },

    footer: { source: 'Source code', top: 'Back to top' },

    notFound: {
      title: 'Page not found',
      body: 'This address returned zero rows. The link may be old or mistyped.',
      code: 'HTTP 404',
      links: { home: 'Home', work: 'Selected work', contact: 'Contact' },
    },

    caseStudy: {
      breadcrumb: 'Work',
      breadcrumbLabel: 'Breadcrumb',
      onThisPage: 'On this page',
      keyResult: 'Key result',
      facts: { kind: 'Type', status: 'Status', year: 'Year', stack: 'Stack', links: 'Links' },
      sections: {
        context: 'Context',
        problem: 'Problem',
        sources: 'Data sources',
        architecture: 'Architecture',
        decisions: 'Decisions and trade-offs',
        results: 'Results',
        improve: 'What I’d improve',
        links: 'Links',
      },
      sourcesHead: ['Source', 'What it gives', 'Size and format'],
      diagramText: 'The diagram as text',
      diagramLabel: 'architecture diagram, from the data sources to what people use. A text version follows.',
      legendSource: 'data source',
      legendStep: 'pipeline step or output',
      feeds: 'feeds',
      inProgress: 'dashed: in progress',
      next: 'Next case study',
      allWork: 'All work',
    },
  },

  fr: {
    lang: 'fr',
    meta: {
      siteName: 'Ronic Takougang',
      homeTitle: 'Ronic Takougang · Data engineer & data analyst à Paris',
      homeDescription:
        'Des pipelines de données, de la source brute au tableau de bord : Airflow, dbt, PostgreSQL, Python. Études de cas avec les données, l’architecture et les décisions.',
      workTitle: '{title} · étude de cas · Ronic Takougang',
      notFoundTitle: 'Page introuvable · Ronic Takougang',
    },
    a11y: {
      skip: 'Aller au contenu',
      menu: 'Menu',
      closeMenu: 'Fermer le menu',
      mainNav: 'Principale',
      newTab: 's’ouvre dans un nouvel onglet',
      langCurrent: 'Français',
      langSwitch: 'English',
      langSwitchLabel: 'Read this page in English',
    },
    nav: { work: 'Projets', experience: 'Expérience', about: 'À propos', contact: 'Contact' },
    cv: { label: 'CV', format: 'PDF', menuLabel: 'Télécharger un CV', files: cvFiles('_FR') },

    hero: {
      name: 'Ronic Takougang',
      role: 'Data engineer & data analyst, Paris',
      value:
        'Je construis les pipelines qui mènent de la donnée brute à une décision : ingestion, modélisation et tests, puis le tableau de bord qu’on ouvre vraiment.',
      next: 'En stage chez Maison Chaumet de mars à août 2027, disponible à partir de septembre 2027.',
      recently: 'Récemment : **3,29 millions** de diagnostics énergétiques chargés et **8 679** offres d’emploi récupérées via trois API.',
      primaryCta: 'Voir les projets',
      cvLabel: 'CV',
      cvGroup: 'Télécharger mon CV (PDF)',
      teaser: 'Zones de Milan signalées chaque jour par mon détecteur, du 1er novembre au 1er janvier : Noël et le Nouvel An ressortent tout seuls.',
      teaserLink: 'Explorer la carte',
      figure: {
        number: 'Fig. 1',
        headline:
          'Mon détecteur d’anomalies a trouvé Noël et le Nouvel An tout seul, sur 10 000 zones télécom de Milan.',
        detail:
          'Barres : zones dont le trafic internet sort de leur profil habituel pour ce jour de la semaine, du 1er novembre 2013 au 1er janvier 2014 (11–20 décembre absents). Un jour médian en compte 4, le 1er janvier 1 140 ; données Telecom Italia, licence ODbL.',
        dayLabel: { one: '{date} · {count} zone signalée', other: '{date} · {count} zones signalées' },
        dateFormat: { day: 'numeric', month: 'long', year: 'numeric' },
        replay: 'Rejouer les 52 jours',
        stop: 'Arrêter',
        replayDone: 'Fin de la relecture.',
        sliderLabel: 'Jour affiché sur la carte',
        dataToggle: 'Les chiffres derrière la figure',
        dataHead: ['Jour', 'Zones signalées'],
        howLink: 'Comment marche le détecteur',
        legendFlagged: 'Zone signalée',
        legendHeight: 'Hauteur : trafic internet',
        north: 'N',
        mapLabel:
          'Carte isométrique de Milan faite de 10 000 colonnes. Le 1er janvier 2014, 1 140 zones sont signalées en vermillon, dispersées dans toute la ville.',
        mapLabelDay: {
          one: 'Carte isométrique de Milan faite de 10 000 colonnes. Le {date}, {count} zone est signalée en vermillon.',
          other: 'Carte isométrique de Milan faite de 10 000 colonnes. Le {date}, {count} zones sont signalées en vermillon.',
        },
        timelineLabel: 'Zones signalées par jour, du 1er novembre 2013 au 1er janvier 2014',
        ticks: { nov: '1er nov.', dec: '1er déc.', christmas: '25 déc.', jan: '1er janv.' },
        missing: 'absents',
      },
    },

    work: {
      title: 'Projets choisis',
      intro:
        'Cinq projets, l’ingénierie de données d’abord. **Chaque figure est tirée des données du projet** : communes, vérifications du détecteur, offres d’emploi, séances de bourse, résultats de recherche. Chaque étude de cas détaille les données, l’architecture, les décisions et ce que je changerais.',
      readCase: 'Lire l’étude de cas',
      dataToggle: 'Les chiffres derrière la figure',
      code: 'Code',
      live: 'Application en ligne',
      dashboard: 'Tableau de bord',
    },

    others: {
      title: 'Autres projets',
      intro: 'Des travaux plus courts ou plus anciens, en une ligne chacun.',
      linkLabels: { space: 'Space Hugging Face', code: 'Code sur GitHub', dashboard: 'Tableau Public' },
    },

    experience: {
      title: 'Expérience',
      fig: {
        headline: 'Depuis 2022 : trois postes et trois formations, puis Maison Chaumet et le prochain poste.',
        work: 'Travail',
        studies: 'Études',
        now: 'Aujourd’hui',
        chaumet: { label: 'Stage de Data Client Analyst, Maison Chaumet', dates: 'mars – août 2027' },
        available: { label: 'Disponible pour un poste data', dates: 'à partir de septembre 2027' },
        ongoing: 'en cours',
        caption:
          'Les postes sont tracés au mois, les diplômes d’un repère annuel au suivant, faute de dates plus précises. En pointillés : ce qui est à venir ; en vermillon, quand je peux commencer.',
        table: { caption: 'Postes, diplômes et la suite, avec leurs dates', head: ['Quoi', 'Où', 'Quand'] },
      },
      items: [
        {
          company: 'Financial House S.A.',
          span: ['2024-01', '2025-01'],
          role: 'Data analyst / data engineer',
          dates: 'Janvier 2024 – janvier 2025',
          place: 'Yaoundé, Cameroun',
          bullets: [
            '**Reporting mensuel passé de 6 jours à 2 heures.** J’ai participé à la mise en place d’un entrepôt de données sur une architecture cloud sécurisée, modélisé en étoile sous SQL Server pour accélérer les requêtes analytiques.',
            '**Données financières chargées chaque jour sans étape manuelle.** J’ai écrit en Python des scripts ETL branchés sur des API cloud, alimentés par plusieurs fichiers CSV et par OLE DB.',
            '**43 % des messages clients traités sans intervention humaine.** J’ai construit avec n8n un chatbot RAG qui répond sur WhatsApp, Telegram et Facebook Messenger.',
          ],
        },
        {
          company: 'Win Technology',
          span: ['2023-04', '2023-09'],
          role: 'Stagiaire data analyst',
          dates: 'Avril 2023 – septembre 2023',
          place: 'Yaoundé, Cameroun',
          bullets: [
            '**Plus de 100 000 lignes de données produits sauvegardées.** Je les ai collectées sur Glotelho, Amazon et Facebook avec des scrapers Python, puis archivées dans un stockage cloud.',
            '**Jeux de données bruts nettoyés et structurés** avant leur chargement dans une base PostgreSQL distante.',
            '**Données de l’entreprise passées sur Google Cloud Storage.** J’ai participé à leur migration depuis les serveurs internes.',
          ],
        },
        {
          company: 'Source du Pays S.A.',
          span: ['2022-02', '2022-06'],
          role: 'Ingénieur logiciel',
          dates: 'Février 2022 – juin 2022',
          place: 'Yaoundé, Cameroun',
          bullets: [
            '**Bugs corrigés et fonctionnalités ajoutées** à l’application de gestion de stock de l’entreprise, en Java.',
            '**Rapports d’inventaire passés de 2 200 ms à 30 ms.** J’ai réécrit les requêtes SQL lentes derrière eux, avec des index et du partitionnement.',
            '**Nouveaux modules conçus en UML** avant d’être codés.',
          ],
        },
      ],
    },

    about: {
      title: 'À propos',
      photo,
      photoAlt: 'Portrait de Ronic Takougang',
      bio: [
        'J’ai grandi au Cameroun, où j’ai étudié le génie logiciel puis la data science, et travaillé à Yaoundé comme ingénieur logiciel, puis comme data analyst, avant de venir à Paris pour un master informatique à l’Université Paris 8.',
        'Ce que je préfère, c’est la tuyauterie derrière un chiffre : sortir les données de sources qui n’ont jamais été pensées pour aller ensemble, les tester, et en faire quelque chose de fiable.',
        'Après mon stage chez Maison Chaumet, de mars à août 2027, je cherche un poste en data engineering ou en analyse de données.',
      ],
      education: [
        { degree: 'Master Informatique', short: 'Master Informatique, Paris 8', school: 'Université Paris 8, via le CFA numiA', dates: 'depuis 2025', years: [2025, null] },
        { degree: 'Master en data science', short: 'Master en data science', school: 'Institut Universitaire Saint Jean', dates: '2023–2025', years: [2023, 2025] },
        { degree: 'Licence Génie logiciel', short: 'Licence Génie logiciel', school: 'Institut Universitaire Saint Jean', dates: '2022', years: [2022, 2023] },
      ],
      skillsTitle: 'Les outils, projet par projet',
      tools: {
        tool: 'Outil',
        used: 'utilisé',
        columns: { 'toit-et-trajet': 'Toit & Trajet', 'milan-telecom-anomalies': 'Milan', 'data-job-market': 'Emploi data', stockz: 'Stockz', shopwise: 'ShopWise' },
        groups: [
          { label: 'Langages et analyse', tools: ['Python', 'SQL', 'TypeScript', 'pandas', 'NumPy', 'geopandas', 'rapidfuzz'] },
          { label: 'Pipelines et collecte', tools: ['Airflow', 'dbt', 'APScheduler', 'requests (REST, OAuth2)', 'curl_cffi', 'r5py', 'pytest'] },
          { label: 'Stockage', tools: ['PostgreSQL', 'SQLite', 'MongoDB'] },
          { label: 'Modèles', tools: ['Prophet', 'FinBERT', 'Gemini'] },
          { label: 'Applications et API', tools: ['FastAPI', 'Flask', 'React', 'Next.js', 'Angular 19'] },
          { label: 'Cartes et tableaux de bord', tools: ['deck.gl', 'MapLibre', 'Tableau'] },
          { label: 'Mise en production', tools: ['Docker', 'GitHub Actions'] },
        ],
      },
    },

    contact: {
      title: 'Contact',
      line: 'Vous recrutez sur un poste data, ou vous voulez creuser l’un de ces pipelines ? Écrivez-moi.',
      emailLabel: 'E-mail',
      email: profiles.email,
      copy: 'Copier',
      copied: 'Copiée',
      copyFailed: 'Sélectionnez-la pour la copier',
      elsewhere: 'Ailleurs',
      links: { linkedin: 'LinkedIn', github: 'GitHub', tableau: 'Tableau Public', huggingface: 'Hugging Face' },
    },

    form: {
      title: 'Envoyer un message',
      requiredNote: 'Tous les champs sont obligatoires.',
      name: 'Nom',
      email: 'E-mail',
      emailHint: 'Elle ne sert qu’à vous répondre.',
      message: 'Message',
      messageHint: 'Quelques lignes suffisent : qui vous êtes et de quoi il s’agit.',
      honeypot: 'Laissez ce champ vide',
      noscript: 'Ce formulaire a besoin de JavaScript. Vous pouvez m’écrire directement à l’adresse e-mail de cette page.',
      submit: 'Envoyer le message',
      sending: 'Envoi…',
      success: 'Message envoyé. Je vous réponds par e-mail.',
      failure: 'Le message n’est pas parti. Réessayez dans une minute, ou écrivez-moi à',
      summary: 'Vérifiez les champs signalés ci-dessous.',
      errors: {
        nameRequired: 'Indiquez votre nom.',
        emailRequired: 'Indiquez votre adresse e-mail.',
        emailInvalid: 'Indiquez une adresse e-mail valide, comme nom@exemple.fr.',
        messageRequired: 'Écrivez un message.',
        messageShort: 'Écrivez au moins 20 caractères.',
      },
    },

    footer: { source: 'Code source', top: 'Haut de page' },

    notFound: {
      title: 'Page introuvable',
      body: 'Cette adresse a renvoyé zéro ligne. Le lien est peut-être ancien ou mal saisi.',
      code: 'HTTP 404',
      links: { home: 'Accueil', work: 'Projets', contact: 'Contact' },
    },

    caseStudy: {
      breadcrumb: 'Projets',
      breadcrumbLabel: 'Fil d’Ariane',
      onThisPage: 'Sur cette page',
      keyResult: 'Résultat clé',
      facts: { kind: 'Type', status: 'Statut', year: 'Année', stack: 'Stack', links: 'Liens' },
      sections: {
        context: 'Contexte',
        problem: 'Problème',
        sources: 'Sources de données',
        architecture: 'Architecture',
        decisions: 'Décisions et compromis',
        results: 'Résultats',
        improve: 'Ce que j’améliorerais',
        links: 'Liens',
      },
      sourcesHead: ['Source', 'Ce qu’elle apporte', 'Taille et format'],
      diagramText: 'Le schéma en texte',
      diagramLabel: 'schéma d’architecture, des sources de données jusqu’à ce que les gens utilisent. Une version texte suit.',
      legendSource: 'source de données',
      legendStep: 'étape du pipeline ou livrable',
      feeds: 'alimente',
      inProgress: 'en pointillé : en cours',
      next: 'Étude de cas suivante',
      allWork: 'Tous les projets',
    },
  },
}
