// "Other projects": one line and one link each, no case study. Only work with a public repository,
// app or dashboard, except the Financial House warehouse, which is confidential (description only).
// Checked on 2 December 2026: the two Hugging Face Spaces exist (they sleep until visited), the
// diabetes repository has its API, client, Dockerfile and training code, and the Tableau workbook is
// published.

export const others = [
  {
    id: 'credit-fraud',
    title: 'CreditFraudPrediction',
    href: 'https://huggingface.co/spaces/RonicTK89/CreditFraudPrediction',
    linkKind: 'space',
    en: 'Credit fraud detection: a supervised classification model behind a Streamlit app.',
    fr: 'Détection de fraude au crédit : un modèle de classification supervisée derrière une application Streamlit.',
  },
  {
    id: 'diagnobot',
    title: 'Diagnobot',
    href: 'https://huggingface.co/spaces/RonicTK89/Diagnobot',
    linkKind: 'space',
    en: 'Medical analysis and NLP in Streamlit: a Keras diagnosis model, plus text generation, translation and summarisation through Hugging Face models.',
    fr: 'Analyse médicale et NLP dans Streamlit : un modèle de diagnostic Keras, plus de la génération de texte, de la traduction et du résumé avec des modèles Hugging Face.',
  },
  {
    id: 'diabetes',
    title: { en: 'Diabetes prediction', fr: 'Prédiction du diabète' },
    href: 'https://github.com/ronicTakouugang/diabetes_guard_ai',
    linkKind: 'code',
    en: 'A PyCaret ensemble trained on the Pima dataset, served by a FastAPI API with a Streamlit client, in Docker.',
    fr: 'Un ensemble PyCaret entraîné sur le jeu de données Pima, servi par une API FastAPI avec un client Streamlit, sous Docker.',
  },
  {
    id: 'sales-dashboards',
    title: { en: 'Sales & customer dashboards', fr: 'Tableaux de bord ventes et clients' },
    href: 'https://public.tableau.com/app/profile/takougang.kuatse.ronic/viz/SalesCustomerDashboards_17701527739330/SalesDashboard',
    linkKind: 'dashboard',
    en: 'Two Tableau dashboards: sales KPIs with year-over-year change, profit by sub-category, and customer views.',
    fr: 'Deux tableaux de bord Tableau : indicateurs de ventes avec évolution sur un an, marge par sous-catégorie et vues clients.',
  },
  {
    id: 'sql-server-warehouse',
    title: { en: 'SQL Server data warehouse', fr: 'Entrepôt de données SQL Server' },
    confidential: true,
    en: 'A data warehouse modelled as a star schema in SQL Server, built at Financial House.',
    fr: 'Un entrepôt de données modélisé en étoile sous SQL Server, construit chez Financial House.',
  },
]
