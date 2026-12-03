// Stockz. Facts from github.com/ronicTakouugang/stockz: README.md (architecture, API reference,
// known limitations) and DEPLOYMENT.md.

const repo = 'https://github.com/ronicTakouugang/stockz'
const live = 'https://stockz.vercel.app/'

export default {
  slug: 'stockz',
  year: '2025–2026',
  stack: ['Next.js', 'TypeScript', 'FastAPI', 'Prophet', 'FinBERT', 'Gemini', 'MongoDB'],
  thumb: { file: 'stockz.webp', width: 960, height: 600 },
  links: { code: repo, live },

  lineage: {
    stages: {
      en: ['Sources', 'Compute (FastAPI)', 'Synthesis', 'Serve'],
      fr: ['Sources', 'Calcul (FastAPI)', 'Synthèse', 'Restitution'],
    },
    nodes: [
      { id: 'yf', stage: 0, row: 0, label: { en: 'yfinance prices', fr: 'cours yfinance' } },
      { id: 'finnhub', stage: 0, row: 1, label: 'Finnhub', sub: { en: 'quotes, news', fr: 'cotations, actualités' } },
      { id: 'tv', stage: 0, row: 3, label: 'TradingView', sub: { en: 'embedded widgets', fr: 'widgets intégrés' } },
      { id: 'predict', stage: 1, row: 0, label: '/predict', sub: { en: 'Prophet, cache 1 h', fr: 'Prophet, cache 1 h' } },
      { id: 'sentiment', stage: 1, row: 1, label: '/sentiment', sub: { en: 'FinBERT, cache 6 h', fr: 'FinBERT, cache 6 h' } },
      { id: 'backtest', stage: 1, row: 2, label: '/backtest', sub: { en: 'SMA 20/50, cache 24 h', fr: 'SMA 20/50, cache 24 h' } },
      { id: 'gemini', stage: 2, row: 1, label: { en: 'Gemini signal', fr: 'signal Gemini' }, sub: { en: 'buy, sell or hold', fr: 'acheter, vendre, conserver' } },
      { id: 'next', stage: 3, row: 1, label: 'Next.js', sub: 'Server Actions' },
      { id: 'mongo', stage: 3, row: 2, label: 'MongoDB', sub: { en: 'watchlists, alerts, quota', fr: 'suivi, alertes, quota' } },
    ],
    edges: [
      ['yf', 'predict'], ['yf', 'backtest'], ['finnhub', 'sentiment'],
      ['predict', 'gemini'], ['sentiment', 'gemini'], ['gemini', 'next'], ['backtest', 'next'],
      ['tv', 'next'], ['next', 'mongo'],
    ],
  },

  figures: {
    results: { file: 'stockz-backtest.webp', width: 1568, height: 709 },
  },

  en: {
    title: 'Stockz',
    kind: 'Full-stack · ML',
    status: 'Live',
    tagline: 'Research a stock in one place: a price forecast, news sentiment and a backtest, with no account to create.',
    cardResult: {
      figure: 'Live',
      text: 'on Vercel, with the Python analysis service on Render. [TODO(Ronic): a measured result, e.g. forecast error on a back-test or response time with the cache]',
    },
    thumbAlt: 'Stockz backtest view: cumulative returns of a moving-average strategy and of buy-and-hold, as two lines.',
    lede:
      'A market dashboard: a Next.js front end handles charts and watchlists, and a separate Python service does the numbers (Prophet forecasts, FinBERT news sentiment, moving-average backtests). Gemini turns them into a plain-English read.',
    context: [
      'Stockz is a full-stack market dashboard. TradingView widgets cover charts, heatmaps and financials; the project’s own work is the analysis service behind them, and the way the app handles users without accounts.',
    ],
    problem: [
      'Give any visitor a quick, explainable read on a stock (forecast, sentiment, backtest) without signing up, while keeping the Python models separate from the web app.',
    ],
    sources: [
      ['yfinance', 'Historical prices for forecasts and backtests', 'Python, cached on disk'],
      ['Finnhub API', 'Quotes, symbol search, company news', 'REST'],
      ['TradingView widgets', 'Charts, heatmaps, financials', 'Embedded'],
      ['Gemini API', 'Turns forecast, sentiment and indicators into a buy, sell or hold read', 'Up to 5 analyses a day per visitor'],
    ],
    architecture: {
      caption:
        'The Python service only takes a symbol and returns numbers; everything about users lives in the Next.js app and MongoDB. Technical indicators (SMA, EMA, RSI, MACD, Bollinger, ATR) are computed in TypeScript.',
    },
    decisions: [
      {
        title: 'A stateless numbers service',
        body: 'The FastAPI service knows nothing about MongoDB, Finnhub or sessions: it takes a symbol and returns numbers, with its own on-disk cache and a lifetime per route (1 hour for forecasts, 6 hours for sentiment, 24 hours for backtests). Front end and back end deploy separately, on Vercel and Render.',
      },
      {
        title: 'No accounts at all',
        body: 'Middleware gives each visitor an anonymous cookie on the first request; watchlists, alerts and the AI quota hang off it. The trade-off is explicit: the five-analyses-a-day cap is per device, and resets when cookies are cleared.',
      },
      {
        title: 'Indicators in TypeScript, models in Python',
        body: 'Moving averages, RSI, MACD, Bollinger bands and ATR are computed in Node; Prophet and FinBERT stay in Python, where they belong.',
      },
      {
        title: 'Say what doesn’t work yet',
        body: 'The README lists the gaps: price alerts are stored but nothing sends them yet, and FinBERT falls back to a neutral “Model Offline” result when `transformers` and `torch` aren’t installed.',
      },
    ],
    results: {
      items: [
        { figure: 'Live', text: 'at stockz.vercel.app, with the analysis service on Render.' },
        { figure: '', text: '[TODO(Ronic): a measured result, e.g. forecast error on a back-test, cache hit rate or response time]' },
      ],
      figure: {
        alt: 'Stockz backtest chart, August 2025 to July 2026: buy-and-hold ends around +50%, the moving-average strategy around +10%.',
        caption: 'The backtest view: cumulative returns of the 20/50-day moving-average crossover (green) against buy-and-hold (blue). On this stock, the strategy trails the market.',
      },
    },
    improve: [
      'Wire price alerts to a scheduled check, so they actually send.',
      'Pin `transformers` and `torch`, so sentiment runs on a fresh install.',
      'Measure the forecasts: back-test Prophet against a naive “tomorrow equals today” forecast, and show the error next to each prediction.',
    ],
    links: [
      { label: 'Live app', href: live },
      { label: 'Code on GitHub', href: repo },
    ],
  },

  fr: {
    title: 'Stockz',
    kind: 'Full-stack · ML',
    status: 'En ligne',
    tagline: 'Étudier une action en un seul endroit : prévision de cours, sentiment des actualités et backtest, sans compte à créer.',
    cardResult: {
      figure: 'En ligne',
      text: 'sur Vercel, avec le service d’analyse Python sur Render. [TODO(Ronic): un résultat mesuré, par ex. l’erreur de prévision sur un backtest ou le temps de réponse avec le cache]',
    },
    thumbAlt: 'Vue backtest de Stockz : rendements cumulés d’une stratégie de moyennes mobiles et du buy-and-hold, en deux courbes.',
    lede:
      'Un tableau de bord boursier : un front Next.js gère les graphiques et les listes de suivi, et un service Python séparé fait les calculs (prévisions Prophet, sentiment des actualités avec FinBERT, backtests sur moyennes mobiles). Gemini en tire une lecture en langage clair.',
    context: [
      'Stockz est un tableau de bord boursier full-stack. Les widgets TradingView couvrent graphiques, heatmaps et données financières ; le travail propre au projet, c’est le service d’analyse derrière, et la gestion des utilisateurs sans compte.',
    ],
    problem: [
      'Donner à n’importe quel visiteur une lecture rapide et explicable d’une action (prévision, sentiment, backtest), sans inscription, en gardant les modèles Python séparés de l’application web.',
    ],
    sources: [
      ['yfinance', 'Historique des cours pour les prévisions et les backtests', 'Python, cache sur disque'],
      ['API Finnhub', 'Cotations, recherche de symboles, actualités des entreprises', 'REST'],
      ['Widgets TradingView', 'Graphiques, heatmaps, données financières', 'Intégrés'],
      ['API Gemini', 'Transforme prévision, sentiment et indicateurs en avis acheter, vendre ou conserver', 'Jusqu’à 5 analyses par jour et par visiteur'],
    ],
    architecture: {
      caption:
        'Le service Python reçoit un symbole et renvoie des chiffres, rien de plus ; tout ce qui concerne les utilisateurs vit dans l’application Next.js et MongoDB. Les indicateurs techniques (SMA, EMA, RSI, MACD, Bollinger, ATR) sont calculés en TypeScript.',
    },
    decisions: [
      {
        title: 'Un service de calcul sans état',
        body: 'Le service FastAPI ne connaît ni MongoDB, ni Finnhub, ni les sessions : il reçoit un symbole et renvoie des chiffres, avec son propre cache sur disque et une durée de vie par route (1 heure pour les prévisions, 6 heures pour le sentiment, 24 heures pour les backtests). Front et back se déploient séparément, sur Vercel et Render.',
      },
      {
        title: 'Aucun compte',
        body: 'Un middleware attribue à chaque visiteur un cookie anonyme dès la première requête ; listes de suivi, alertes et quota d’IA y sont rattachés. Le compromis est assumé : le plafond de cinq analyses par jour vaut par appareil, et repart à zéro si l’on efface ses cookies.',
      },
      {
        title: 'Les indicateurs en TypeScript, les modèles en Python',
        body: 'Moyennes mobiles, RSI, MACD, bandes de Bollinger et ATR sont calculés dans Node ; Prophet et FinBERT restent en Python, là où ils ont leur place.',
      },
      {
        title: 'Dire ce qui ne marche pas encore',
        body: 'Le README liste les manques : les alertes de prix sont enregistrées mais rien ne les envoie encore, et FinBERT renvoie un résultat neutre « Model Offline » quand `transformers` et `torch` ne sont pas installés.',
      },
    ],
    results: {
      items: [
        { figure: 'En ligne', text: 'sur stockz.vercel.app, avec le service d’analyse sur Render.' },
        { figure: '', text: '[TODO(Ronic): un résultat mesuré, par ex. l’erreur de prévision sur un backtest, le taux de succès du cache ou le temps de réponse]' },
      ],
      figure: {
        alt: 'Graphique de backtest de Stockz, d’août 2025 à juillet 2026 : le buy-and-hold finit vers +50 %, la stratégie de moyennes mobiles vers +10 %.',
        caption: 'La vue backtest : rendements cumulés du croisement de moyennes mobiles 20/50 jours (en vert) face au buy-and-hold (en bleu). Sur cette action, la stratégie fait moins bien que le marché.',
      },
    },
    improve: [
      'Brancher les alertes de prix sur une vérification planifiée, pour qu’elles partent vraiment.',
      'Épingler `transformers` et `torch`, pour que le sentiment tourne sur une installation neuve.',
      'Mesurer les prévisions : comparer Prophet à une prévision naïve (« demain comme aujourd’hui ») sur un backtest, et afficher l’erreur à côté de chaque prédiction.',
    ],
    links: [
      { label: 'Application en ligne', href: live },
      { label: 'Code sur GitHub', href: repo },
    ],
  },
}
