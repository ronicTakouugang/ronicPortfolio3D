// "Other projects": a screenshot, one line and one link each, no case study. Only work with a public
// repository, app or dashboard (checkpoint 2); confidential work stays in the experience section.
// Checked on 2 December 2026: the two Hugging Face Spaces exist (they sleep until visited), the
// diabetes repository has its API, client, Dockerfile and training code, and the Tableau workbook is
// published.
// shot: the screenshot's alt text. The pictures are public/images/others/<id>-<width>.(avif|webp),
// taken from each public page by scripts/assets/make-shots.mjs.

export const others = [
  {
    id: 'credit-fraud',
    shot: {
      en: 'Fraud Gard, the Streamlit app: totals for 16,426 transactions, 8,213 of them fraudulent, and a pie chart of transaction types.',
      fr: 'Fraud Gard, l’application Streamlit : les totaux pour 16 426 transactions, dont 8 213 frauduleuses, et un camembert des types de transaction.',
    },
    title: 'CreditFraudPrediction',
    href: 'https://huggingface.co/spaces/RonicTK89/CreditFraudPrediction',
    linkKind: 'space',
    en: 'Credit fraud detection: a supervised classification model behind a Streamlit app.',
    fr: 'Détection de fraude au crédit : un modèle de classification supervisée derrière une application Streamlit.',
  },
  {
    id: 'diagnobot',
    shot: {
      en: 'Diagnobot’s home page: a welcome message, a switch between its two bots, DocR and BotR, and a cartoon doctor.',
      fr: 'L’accueil de Diagnobot : un message de bienvenue, un choix entre ses deux bots, DocR et BotR, et un médecin dessiné.',
    },
    title: 'Diagnobot',
    href: 'https://huggingface.co/spaces/RonicTK89/Diagnobot',
    linkKind: 'space',
    en: 'Medical analysis and NLP in Streamlit: a Keras diagnosis model, plus text generation, translation and summarisation through Hugging Face models.',
    fr: 'Analyse médicale et NLP dans Streamlit : un modèle de diagnostic Keras, plus de la génération de texte, de la traduction et du résumé avec des modèles Hugging Face.',
  },
  {
    id: 'diabetes',
    shot: {
      en: 'The project’s README on GitHub: “Diabetes Prediction: End-to-End MLOps Project”, then its summary of the analysis and method.',
      fr: 'Le README du projet sur GitHub : « Diabetes Prediction: End-to-End MLOps Project », puis le résumé de l’analyse et de la méthode.',
    },
    title: { en: 'Diabetes prediction', fr: 'Prédiction du diabète' },
    href: 'https://github.com/ronicTakouugang/diabetes_guard_ai',
    linkKind: 'code',
    en: 'A PyCaret ensemble trained on the Pima dataset, served by a FastAPI API with a Streamlit client, in Docker.',
    fr: 'Un ensemble PyCaret entraîné sur le jeu de données Pima, servi par une API FastAPI avec un client Streamlit, sous Docker.',
  },
  {
    id: 'sales-dashboards',
    shot: {
      en: 'The 2023 sales dashboard in Tableau: sales, profit and quantity against the previous year, sales and profit by sub-category, and trends over the year.',
      fr: 'Le tableau de bord des ventes 2023 dans Tableau : ventes, marge et quantités par rapport à l’année précédente, ventes et marge par sous-catégorie, et tendances sur l’année.',
    },
    title: { en: 'Sales & customer dashboards', fr: 'Tableaux de bord ventes et clients' },
    href: 'https://public.tableau.com/app/profile/takougang.kuatse.ronic/viz/SalesCustomerDashboards_17701527739330/SalesDashboard',
    linkKind: 'dashboard',
    en: 'Two Tableau dashboards: sales KPIs with year-over-year change, profit by sub-category, and customer views.',
    fr: 'Deux tableaux de bord Tableau : indicateurs de ventes avec évolution sur un an, marge par sous-catégorie et vues clients.',
  },
]
