// Site-wide copy in English and French. One source of truth for the build and the review prototype.
//
// Inline markup in strings: **strong**, `code`, [text](url), and [TODO(Ronic): note] for content
// that is still missing. Every TODO(Ronic) marker is listed in docs/redesign/README.md.

export const languages = ['en', 'fr']

export const profiles = {
  github: 'https://github.com/ronicTakouugang',
  // TODO(Ronic): confirm the LinkedIn URL (built from the handle takougang-ronic).
  linkedin: 'https://www.linkedin.com/in/takougang-ronic/',
  tableau: 'https://public.tableau.com/app/profile/takougang.kuatse.ronic',
  huggingface: 'https://huggingface.co/RonicTK89',
  source: 'https://github.com/ronicTakouugang/ronicPortfolio3D',
}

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
    cv: { label: 'CV', format: 'PDF', file: '[TODO(Ronic): English CV as PDF, one page]' },

    hero: {
      status: '[TODO(Ronic): current status, e.g. “M2 student at Université Paris 8, looking for a data engineering role from …”]',
      name: 'Ronic Takougang',
      role: 'Data engineer & analyst, Paris',
      value:
        'I build the pipelines between raw data and a decision: ingestion, modelling and tests, then the dashboard someone actually opens.',
      proofLabel: 'Recent volumes',
      proof: [
        { value: '240 M+', label: 'telecom records analysed' },
        { value: '3.29 M', label: 'energy certificates loaded' },
        { value: '8,679', label: 'job ads from 3 APIs' },
      ],
      primaryCta: 'See selected work',
      secondaryCta: 'Download CV',
      figure: {
        number: 'Fig. 1',
        headline:
          'My anomaly detector found Christmas and New Year on its own, across 10,000 telecom zones in Milan.',
        detail:
          'Bars: zones whose day broke their usual weekday pattern (z > 3), 1 November 2013 to 1 January 2014. A median day has 4; 25 December has 423; 1 January, 1,140. The calendar was only used afterwards, to check. Column height: mean internet traffic. 11–20 December is missing from the export. Data: Telecom Italia, ODbL.',
        dayLabel: '{date} · {count} zones flagged',
        dateFormat: { day: 'numeric', month: 'long', year: 'numeric' },
        replay: 'Replay the 52 days',
        stop: 'Stop',
        replayDone: 'Replay finished.',
        sliderLabel: 'Day shown on the map',
        dataToggle: 'The numbers behind the chart',
        dataHead: ['Day', 'Zones flagged'],
        howLink: 'How the detector works',
        legendFlagged: 'Flagged zone',
        legendHeight: 'Column height: internet traffic',
        north: 'N',
        mapLabel:
          'Isometric map of Milan made of 10,000 columns. On 1 January 2014, 1,140 zones are flagged in orange, spread across the whole city.',
        timelineLabel: 'Zones flagged per day, 1 November 2013 to 1 January 2014',
        ticks: { nov: '1 Nov', dec: '1 Dec', christmas: '25 Dec', jan: '1 Jan' },
        missing: 'no export',
      },
    },

    work: {
      title: 'Selected work',
      intro:
        'Five projects, data engineering first. Each case study covers the data, the architecture, the decisions and what I’d change.',
      readCase: 'Read the case study',
      code: 'Code',
      live: 'Live app',
      dashboard: 'Dashboard',
      chapter: 'Includes the chapter on train punctuality',
    },

    experience: {
      title: 'Experience',
      items: [
        {
          company: 'Financial House S.A.',
          role: 'Junior data analyst & BI developer [TODO(Ronic): confirm title]',
          dates: 'January 2024 – January 2025',
          place: '[TODO(Ronic): city, country]',
          bullets: [
            'Helped set up a data warehouse on a secure cloud architecture, modelled as a star schema in SQL Server to speed up analytical queries. [TODO(Ronic): outcome, e.g. “monthly reporting went from X days to Y hours”]',
            'Wrote ETL scripts on cloud APIs to automate financial data flows. [TODO(Ronic): language, sources and volume, e.g. “Python, N sources, daily”]',
            'Built a RAG chatbot in n8n that answers customers automatically on WhatsApp, Telegram and Messenger. [TODO(Ronic): confirm, and add one outcome]',
          ],
        },
        {
          company: 'Win Technology',
          role: 'Data analyst intern',
          dates: 'April 2023 – September 2023',
          place: '[TODO(Ronic): city, country]',
          bullets: [
            'Collected data with Python scrapers and archived it in cloud storage. [TODO(Ronic): sources and volume]',
            'Cleaned and structured raw datasets before loading them into a remote PostgreSQL database.',
            'Took part in migrating on-premises data to the cloud. [TODO(Ronic): scale or outcome]',
          ],
        },
        {
          company: 'Source du Pays S.A.',
          role: 'Software engineer [TODO(Ronic): confirm title]',
          dates: 'February 2022 – June 2022 [TODO(Ronic): confirm dates]',
          place: '[TODO(Ronic): city, country]',
          bullets: [
            'Fixed bugs and added features to the company’s inventory management application, in Java.',
            'Rewrote slow SQL queries behind the inventory reports. [TODO(Ronic): how much faster, e.g. “from X s to Y s”]',
            'Designed new modules in UML before coding them.',
          ],
        },
      ],
    },

    about: {
      title: 'About',
      photo: '[TODO(Ronic): photo, 4:5, natural light, plain background]',
      photoAlt: 'Ronic Takougang',
      bio: [
        '[TODO(Ronic): 3–4 sentences, first person. 1. Where you’re from and how you came to data. 2. What you like building, and why. 3. What you’re looking for next. Shape: “I came to data through … . What I enjoy most is … . I’m looking for … .”]',
      ],
      educationTitle: 'Education',
      education: [
        {
          degree: 'Master 2, Conduite de projets informatiques (CPI)',
          school: 'Université Paris 8, through CFA numiA',
          dates: 'In progress',
          note: 'First year: M1 Informatique et Big Data. [TODO(Ronic): years]',
        },
        { degree: 'Master in Data Science', school: 'Institut Universitaire Saint Jean', dates: '2023–2025' },
        {
          degree: 'Licence (bachelor’s degree) in software engineering',
          school: 'Institut Universitaire Saint Jean',
          dates: '2022',
        },
      ],
      skillsTitle: 'Tools I use',
      skillsIntro: 'Only what my projects show: every tool below is used in at least one of them.',
      skills: [
        { group: 'Languages', items: ['Python', 'SQL', 'TypeScript', 'JavaScript', 'Java [TODO(Ronic): keep? last used in 2022]'] },
        {
          group: 'Data engineering',
          items: ['Airflow', 'dbt', 'pandas', 'Polars', 'Parquet', 'medallion layers', 'star schemas', 'REST and OAuth2 APIs', 'scraping (requests, curl_cffi, BeautifulSoup)', 'r5py', 'pytest'],
        },
        {
          group: 'Databases & cloud',
          items: ['PostgreSQL + PostGIS', 'SQL Server', 'SQLite', 'MongoDB', 'Docker', 'GitHub Actions', 'Vercel', 'Render', '[TODO(Ronic): cloud platforms you can point to, e.g. GCP and BigQuery]'],
        },
        {
          group: 'BI & visualisation',
          items: ['Tableau', 'Streamlit', 'deck.gl', 'MapLibre', 'Chart.js', 'Recharts', 'Folium', 'matplotlib', '[TODO(Ronic): Power BI or Looker Studio, if a project shows it]'],
        },
        {
          group: 'Machine learning',
          items: ['scikit-learn', 'PyCaret', 'Prophet', 'FinBERT (Hugging Face Transformers)', 'anomaly detection: edit distance, z-scores'],
        },
        { group: 'Apps & APIs', items: ['FastAPI', 'Flask', 'React', 'Next.js', 'Angular', 'n8n'] },
      ],
    },

    contact: {
      title: 'Contact',
      line: 'Hiring for a data role, or want to dig into one of these pipelines? Write to me.',
      emailLabel: 'Email',
      email: '[TODO(Ronic): the address to publish]',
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
      submit: 'Send message',
      sending: 'Sending…',
      success: 'Message sent. I’ll reply by email.',
      failure: 'The message didn’t go through. Try again in a minute, or email me directly.',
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
    cv: { label: 'CV', format: 'PDF', file: '[TODO(Ronic): CV en français, PDF d’une page]' },

    hero: {
      status: '[TODO(Ronic): statut actuel, par ex. « En M2 à l’Université Paris 8, je cherche un poste de data engineer à partir de … »]',
      name: 'Ronic Takougang',
      role: 'Data engineer & data analyst, Paris',
      value:
        'Je construis les pipelines qui mènent de la donnée brute à une décision : ingestion, modélisation et tests, puis le tableau de bord qu’on ouvre vraiment.',
      proofLabel: 'Volumes récents',
      proof: [
        { value: '240 M+', label: 'enregistrements télécom analysés' },
        { value: '3,29 M', label: 'diagnostics énergétiques chargés' },
        { value: '8 679', label: 'offres d’emploi issues de 3 API' },
      ],
      primaryCta: 'Voir les projets',
      secondaryCta: 'Télécharger le CV',
      figure: {
        number: 'Fig. 1',
        headline:
          'Mon détecteur d’anomalies a trouvé Noël et le Nouvel An tout seul, sur 10 000 zones télécom de Milan.',
        detail:
          'Barres : zones dont la journée sort de leur profil habituel pour ce jour de la semaine (z > 3), du 1er novembre 2013 au 1er janvier 2014. Un jour médian en compte 4 ; le 25 décembre, 423 ; le 1er janvier, 1 140. Le calendrier n’a servi qu’après coup, pour vérifier. Hauteur des colonnes : trafic internet moyen. Du 11 au 20 décembre : absent de l’export. Données : Telecom Italia, licence ODbL.',
        dayLabel: '{date} · {count} zones signalées',
        dateFormat: { day: 'numeric', month: 'long', year: 'numeric' },
        replay: 'Rejouer les 52 jours',
        stop: 'Arrêter',
        replayDone: 'Fin de la relecture.',
        sliderLabel: 'Jour affiché sur la carte',
        dataToggle: 'Les chiffres derrière le graphique',
        dataHead: ['Jour', 'Zones signalées'],
        howLink: 'Comment marche le détecteur',
        legendFlagged: 'Zone signalée',
        legendHeight: 'Hauteur : trafic internet',
        north: 'N',
        mapLabel:
          'Carte isométrique de Milan faite de 10 000 colonnes. Le 1er janvier 2014, 1 140 zones sont signalées en orange, dispersées dans toute la ville.',
        timelineLabel: 'Zones signalées par jour, du 1er novembre 2013 au 1er janvier 2014',
        ticks: { nov: '1er nov.', dec: '1er déc.', christmas: '25 déc.', jan: '1er janv.' },
        missing: 'pas d’export',
      },
    },

    work: {
      title: 'Projets choisis',
      intro:
        'Cinq projets, l’ingénierie de données d’abord. Chaque étude de cas détaille les données, l’architecture, les décisions et ce que je changerais.',
      readCase: 'Lire l’étude de cas',
      code: 'Code',
      live: 'Application en ligne',
      dashboard: 'Tableau de bord',
      chapter: 'Avec le chapitre sur la ponctualité des trains',
    },

    experience: {
      title: 'Expérience',
      items: [
        {
          company: 'Financial House S.A.',
          role: 'Data analyst et développeur BI junior [TODO(Ronic): confirmer l’intitulé]',
          dates: 'Janvier 2024 – janvier 2025',
          place: '[TODO(Ronic): ville, pays]',
          bullets: [
            'J’ai participé à la mise en place d’un entrepôt de données sur une architecture cloud sécurisée, modélisé en étoile sous SQL Server pour accélérer les requêtes analytiques. [TODO(Ronic): résultat, par ex. « le reporting mensuel est passé de X jours à Y heures »]',
            'J’ai écrit des scripts ETL branchés sur des API cloud pour automatiser les flux de données financières. [TODO(Ronic): langage, sources et volume, par ex. « Python, N sources, chaque jour »]',
            'J’ai construit avec n8n un chatbot RAG qui répond automatiquement aux clients sur WhatsApp, Telegram et Messenger. [TODO(Ronic): à confirmer, avec un résultat]',
          ],
        },
        {
          company: 'Win Technology',
          role: 'Stagiaire data analyst',
          dates: 'Avril 2023 – septembre 2023',
          place: '[TODO(Ronic): ville, pays]',
          bullets: [
            'J’ai collecté des données avec des scrapers Python et les ai archivées dans un stockage cloud. [TODO(Ronic): sources et volume]',
            'J’ai nettoyé et structuré des jeux de données bruts avant de les charger dans une base PostgreSQL distante.',
            'J’ai participé à la migration vers le cloud de données hébergées en interne. [TODO(Ronic): échelle ou résultat]',
          ],
        },
        {
          company: 'Source du Pays S.A.',
          role: 'Ingénieur logiciel [TODO(Ronic): confirmer l’intitulé]',
          dates: 'Février 2022 – juin 2022 [TODO(Ronic): confirmer les dates]',
          place: '[TODO(Ronic): ville, pays]',
          bullets: [
            'J’ai corrigé des bugs et ajouté des fonctionnalités à l’application de gestion de stock de l’entreprise, en Java.',
            'J’ai réécrit les requêtes SQL lentes derrière les rapports d’inventaire. [TODO(Ronic): gain, par ex. « de X s à Y s »]',
            'J’ai conçu les nouveaux modules en UML avant de les coder.',
          ],
        },
      ],
    },

    about: {
      title: 'À propos',
      photo: '[TODO(Ronic): photo, format 4:5, lumière naturelle, fond uni]',
      photoAlt: 'Ronic Takougang',
      bio: [
        '[TODO(Ronic): 3 ou 4 phrases, à la première personne. 1. D’où tu viens et ton chemin vers la data. 2. Ce que tu aimes construire, et pourquoi. 3. Ce que tu cherches maintenant. Forme : « Mon chemin vers la data a commencé par … . Ce que je préfère, c’est … . Je cherche … . »]',
      ],
      educationTitle: 'Formation',
      education: [
        {
          degree: 'Master 2 Conduite de projets informatiques (CPI)',
          school: 'Université Paris 8, via le CFA numiA',
          dates: 'En cours',
          note: 'M1 : Informatique et Big Data. [TODO(Ronic): années]',
        },
        { degree: 'Master en data science', school: 'Institut Universitaire Saint Jean', dates: '2023–2025' },
        { degree: 'Licence Génie logiciel', school: 'Institut Universitaire Saint Jean', dates: '2022' },
      ],
      skillsTitle: 'Les outils que j’utilise',
      skillsIntro: 'Uniquement ce que mes projets montrent : chaque outil ci-dessous sert dans au moins l’un d’eux.',
      skills: [
        { group: 'Langages', items: ['Python', 'SQL', 'TypeScript', 'JavaScript', 'Java [TODO(Ronic): à garder ? utilisé pour la dernière fois en 2022]'] },
        {
          group: 'Ingénierie de données',
          items: ['Airflow', 'dbt', 'pandas', 'Polars', 'Parquet', 'couches médaillon', 'schémas en étoile', 'API REST et OAuth2', 'scraping (requests, curl_cffi, BeautifulSoup)', 'r5py', 'pytest'],
        },
        {
          group: 'Bases de données et cloud',
          items: ['PostgreSQL + PostGIS', 'SQL Server', 'SQLite', 'MongoDB', 'Docker', 'GitHub Actions', 'Vercel', 'Render', '[TODO(Ronic): plateformes cloud que tu peux montrer, par ex. GCP et BigQuery]'],
        },
        {
          group: 'BI et visualisation',
          items: ['Tableau', 'Streamlit', 'deck.gl', 'MapLibre', 'Chart.js', 'Recharts', 'Folium', 'matplotlib', '[TODO(Ronic): Power BI ou Looker Studio, si un projet le montre]'],
        },
        {
          group: 'Machine learning',
          items: ['scikit-learn', 'PyCaret', 'Prophet', 'FinBERT (Hugging Face Transformers)', 'détection d’anomalies : distance d’édition, scores z'],
        },
        { group: 'Applications et API', items: ['FastAPI', 'Flask', 'React', 'Next.js', 'Angular', 'n8n'] },
      ],
    },

    contact: {
      title: 'Contact',
      line: 'Vous recrutez sur un poste data, ou vous voulez creuser l’un de ces pipelines ? Écrivez-moi.',
      emailLabel: 'E-mail',
      email: '[TODO(Ronic): l’adresse à publier]',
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
      submit: 'Envoyer le message',
      sending: 'Envoi…',
      success: 'Message envoyé. Je vous réponds par e-mail.',
      failure: 'Le message n’est pas parti. Réessayez dans une minute, ou écrivez-moi directement.',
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
