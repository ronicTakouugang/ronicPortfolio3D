// Milan's calendar check, per detection setting: the anomalies (flagged zone-days) and how many of
// them fall on a day in the project's event calendar. From the saved outputs of eda.ipynb in
// github.com/ronicTakouugang/4g-5g-anomaly-detection: cell 65 (internet, SMS, calls, each with its
// own calibrated thresholds) and cell 66 (zone-days flagged on two channels or more).
export const MATCH = [
  { id: 'internet', anomalies: 2484, matched: 2157 },
  { id: 'sms', anomalies: 4755, matched: 4411 },
  { id: 'call', anomalies: 6468, matched: 6314 },
  { id: 'multi', anomalies: 2062, matched: 2045 },
]
