// Stockz. Facts from github.com/ronicTakouugang/stockz: README.md (architecture, API reference,
// known limitations) and DEPLOYMENT.md. The forecast error and the cache timings come from the
// repo's bench/ folder (scripts and raw results, run on 4 December 2026).

const repo = 'https://github.com/ronicTakouugang/stockz'
const live = 'https://stockz.vercel.app/'
// Render’s free tier puts the analysis service to sleep after 15 minutes without traffic. Measured on
// 9 December 2026, as a new visitor each time (bench/cold_start.mjs on the repo's bench branch): the first
// AI forecast took 62.7 s and 59.9 s, the next one 10.7 s and 13.0 s. The pages themselves open at once,
// so the warning is about the first analysis.
const liveNote = { en: 'first analysis ~1 min', fr: 'première analyse ~1 min' }

export default {
  slug: 'stockz',
  year: '2025–2026',
  // FinBERT only runs on a local install: the Render service answers "Model Offline" (see the README).
  stack: ['Next.js', 'TypeScript', 'FastAPI', 'Prophet', { name: 'FinBERT', note: { en: 'local only', fr: 'en local' } }, 'Gemini', 'MongoDB'],
  thumb: { file: 'stockz.webp', width: 960, height: 600 },
  links: { code: repo, live, liveNote },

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
      { id: 'sentiment', stage: 1, row: 1, label: '/sentiment', sub: { en: 'FinBERT, local only', fr: 'FinBERT, en local' } },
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
    home: {
      finding:
        'On AMZN, the 30-day forecast missed by **8.48%** on average, against 4.06% for simply assuming the price won’t move: it came closer in 1 window out of 12, and in 14 out of 60 across five stocks. A repeat analysis comes from the cache in 22 ms instead of 1.3 s.',
      fig: {
        caption:
          'AMZN in 12 back-test windows of 30 days, December 2025 to December 2026: 248 trading days, each panel on its own price scale. Above each panel, the day the window starts and its two mean errors. Re-run on 7 December 2026 with the repo’s bench script, which reproduces the saved scores to the hundredth.',
        label: 'Twelve 30-day back-test windows on AMZN, one panel each. Arrow keys: one window at a time.',
        legend: {
          close: 'Actual close, one dot per trading day',
          forecast: 'Forecast',
          error: 'That day’s error',
          naive: '“Price won’t move”',
          key: 'Mean error of the forecast, then of “won’t move”; the lower in bold',
        },
        tip: {
          errors: '{p} vs {n}',
          over: 'mean error of the forecast and of “price won’t move”, over {days} trading days',
          closer: 'The forecast was closer',
          naiveCloser: '“Won’t move” was closer',
          say: 'Window {i} of 12, {range}: forecast error {p}, “price won’t move” {n}. {closer}.',
        },
        table: {
          caption: 'AMZN, 12 back-test windows of 30 days: mean absolute percentage error (MAPE)',
          head: ['Window', 'Trading days', 'Forecast', '“Won’t move”', 'Closer'],
          closer: ['forecast', '“won’t move”'],
        },
      },
    },
    cardResult: {
      figure: '22 ms',
      text: 'for a repeat analysis from the cache, instead of 1.3 s.',
    },
    thumbAlt: 'Stockz backtest view: total return, Sharpe ratio, win rate and maximum drawdown, above the cumulative returns of a moving-average strategy and of buy-and-hold.',
    lede:
      'A market dashboard: a Next.js front end handles charts and watchlists, and a separate Python service does the numbers (Prophet forecasts, moving-average backtests and FinBERT news sentiment, which runs locally only). Gemini turns them into a plain-English read.',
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
        body: 'The README lists the gaps: price alerts are stored but nothing sends them yet, and FinBERT falls back to a neutral “Model Offline” result when `transformers` and `torch` aren’t installed. The Render deployment doesn’t include them, so sentiment only runs locally.',
      },
    ],
    results: {
      items: [
        { figure: 'Live', text: 'at stockz.vercel.app, with the analysis service on Render. On Render’s free tier that service sleeps after 15 minutes without a visit, so the first AI forecast then takes about a minute while it wakes up.' },
        {
          figure: '8.1%',
          text: 'average error (MAPE) of the 30-day forecast, back-tested on Apple, Microsoft, Alphabet, Amazon and Tesla with a new forecast every 30 days from December 2025 to November 2026. Repeating the last close scored 4.6%, and the 95% intervals held the real price only 52% of the time.',
        },
        {
          figure: '22 ms',
          text: 'to serve a full analysis from the on-disk cache, against 1.3 s when the service has to download prices and fit the model (medians, measured on my machine).',
        },
      ],
      limit:
        'What the forecast back-test showed: Prophet doesn’t beat a naive baseline on these stocks, so the forecast should be read as a trend indicator, not a price prediction.',
      figure: {
        alt: 'Stockz backtest chart, August 2025 to July 2026: buy-and-hold ends around +50%, the moving-average strategy around +10%.',
        caption: 'The backtest view: cumulative returns of the 20/50-day moving-average crossover (green) against buy-and-hold (blue). On this stock, the strategy trails the market.',
      },
    },
    improve: [
      'Wire price alerts to a scheduled check, so they actually send.',
      'Serve FinBERT from a free Hugging Face Space that the Render service calls, so sentiment runs online too.',
      'Compare every forecast against simple baselines (last close, moving average) inside the service, so each model change is scored the same way.',
      'Try other models, from ARIMA to gradient boosting on returns, and keep one only if it beats the baseline.',
      'Show the back-test error next to each forecast in the app, and present it as a trend rather than a price target.',
    ],
    links: [
      { label: `Live app (${liveNote.en})`, href: live },
      { label: 'Code on GitHub', href: repo },
    ],
  },

  fr: {
    title: 'Stockz',
    kind: 'Full-stack · ML',
    status: 'En ligne',
    tagline: 'Étudier une action en un seul endroit : prévision de cours, sentiment des actualités et backtest, sans compte à créer.',
    home: {
      finding:
        'Sur AMZN, la prévision à 30 jours s’est trompée de **8,48 %** en moyenne, contre 4,06 % en supposant simplement que le cours ne bouge pas : elle a fait mieux dans 1 fenêtre sur 12, et dans 14 sur 60 sur l’ensemble de cinq actions. Une analyse déjà faite revient du cache en 22 ms au lieu de 1,3 s.',
      fig: {
        caption:
          'AMZN dans 12 fenêtres de backtest de 30 jours, de décembre 2025 à décembre 2026 : 248 séances, chaque panneau avec sa propre échelle de prix. Au-dessus de chaque panneau, le jour où commence la fenêtre et ses deux erreurs moyennes. Relancé le 7 décembre 2026 avec le script de bench du dépôt, qui retrouve les scores enregistrés au centième près.',
        label: 'Douze fenêtres de backtest de 30 jours sur AMZN, un panneau chacune. Flèches : une fenêtre à la fois.',
        legend: {
          close: 'Clôture réelle, un point par séance',
          forecast: 'Prévision',
          error: 'L’erreur du jour',
          naive: '« Le cours ne bouge pas »',
          key: 'Erreur moyenne de la prévision, puis de « ne bouge pas » ; la plus faible en gras',
        },
        tip: {
          errors: '{p} contre {n}',
          over: 'erreur moyenne de la prévision et de « le cours ne bouge pas », sur {days} séances',
          closer: 'La prévision a fait mieux',
          naiveCloser: '« Ne bouge pas » a fait mieux',
          say: 'Fenêtre {i} sur 12, {range} : erreur de la prévision {p}, de « le cours ne bouge pas » {n}. {closer}.',
        },
        table: {
          caption: 'AMZN, 12 fenêtres de backtest de 30 jours : erreur absolue moyenne en pourcentage (MAPE)',
          head: ['Fenêtre', 'Séances', 'Prévision', '« Ne bouge pas »', 'Meilleure'],
          closer: ['prévision', '« ne bouge pas »'],
        },
      },
    },
    cardResult: {
      figure: '22 ms',
      text: 'pour une analyse déjà en cache, au lieu de 1,3 s.',
    },
    thumbAlt: 'Vue backtest de Stockz : rendement total, ratio de Sharpe, taux de réussite et perte maximale, au-dessus des rendements cumulés d’une stratégie de moyennes mobiles et du buy-and-hold.',
    lede:
      'Un tableau de bord boursier : un front Next.js gère les graphiques et les listes de suivi, et un service Python séparé fait les calculs (prévisions Prophet, backtests sur moyennes mobiles et sentiment des actualités avec FinBERT, qui ne tourne qu’en local). Gemini en tire une lecture en langage clair.',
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
        body: 'Le README liste les manques : les alertes de prix sont enregistrées mais rien ne les envoie encore, et FinBERT renvoie un résultat neutre « Model Offline » quand `transformers` et `torch` ne sont pas installés. Le déploiement sur Render ne les inclut pas : le sentiment ne tourne donc qu’en local.',
      },
    ],
    results: {
      items: [
        { figure: 'En ligne', text: 'sur stockz.vercel.app, avec le service d’analyse sur Render. Sur l’offre gratuite de Render, ce service s’endort après 15 minutes sans visite : la première prévision IA prend alors environ une minute, le temps qu’il se réveille.' },
        {
          figure: '8,1 %',
          text: 'd’erreur moyenne (MAPE) sur la prévision à 30 jours, testée sur l’historique d’Apple, Microsoft, Alphabet, Amazon et Tesla, avec une nouvelle prévision tous les 30 jours de décembre 2025 à novembre 2026. Reprendre simplement le dernier cours fait 4,6 %, et les intervalles à 95 % ne contenaient le vrai cours que 52 % du temps.',
        },
        {
          figure: '22 ms',
          text: 'pour servir une analyse complète depuis le cache sur disque, contre 1,3 s quand le service doit télécharger les cours et ajuster le modèle (médianes, mesurées sur ma machine).',
        },
      ],
      limit:
        'Ce que montre le test de la prévision : sur ces actions, Prophet ne fait pas mieux qu’une référence naïve. Sa prévision se lit donc comme une indication de tendance, pas comme un prix annoncé.',
      figure: {
        alt: 'Graphique de backtest de Stockz, d’août 2025 à juillet 2026 : le buy-and-hold finit vers +50 %, la stratégie de moyennes mobiles vers +10 %.',
        caption: 'La vue backtest : rendements cumulés du croisement de moyennes mobiles 20/50 jours (en vert) face au buy-and-hold (en bleu). Sur cette action, la stratégie fait moins bien que le marché.',
      },
    },
    improve: [
      'Brancher les alertes de prix sur une vérification planifiée, pour qu’elles partent vraiment.',
      'Servir FinBERT depuis un Space Hugging Face gratuit, appelé par le service sur Render, pour que le sentiment tourne aussi en ligne.',
      'Comparer chaque prévision à des références simples (dernier cours, moyenne mobile) dans le service lui-même, pour évaluer chaque changement de modèle de la même façon.',
      'Essayer d’autres modèles, d’ARIMA au gradient boosting sur les rendements, et n’en garder un que s’il bat la référence.',
      'Afficher l’erreur mesurée à côté de chaque prévision dans l’application, et la présenter comme une tendance plutôt qu’un prix cible.',
    ],
    links: [
      { label: `Application en ligne (${liveNote.fr})`, href: live },
      { label: 'Code sur GitHub', href: repo },
    ],
  },
}
