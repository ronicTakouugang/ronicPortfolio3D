// The numbers behind each figure, as tables in a <details>: the text fallback of every figure.
// A page marks the spot with <div data-table="toit|milan|job|stockz|shop"></div>.
;(function () {
  const D = window.DATA
  const { eur, eur2, int, day } = window.Viz.fmt

  function table(caption, head, rows, numeric) {
    const th = head.map((h, i) => `<th scope="col"${numeric[i] ? ' class="n"' : ''}>${h}</th>`).join('')
    const body = rows.map((r) => `<tr>${r.map((v, i) => (i === 0 ? `<th scope="row">${v}</th>` : `<td${numeric[i] ? ' class="n"' : ''}>${v}</td>`)).join('')}</tr>`).join('')
    return `<div class="scroll"><table><caption>${caption}</caption><thead><tr>${th}</tr></thead><tbody>${body}</tbody></table></div>`
  }

  const builders = {
    milan: () => table(
      'Zones flagged per day, 1 November 2013 to 1 January 2014 (11 to 20 December missing from the export)',
      ['Day', 'Zones flagged'],
      D.milan.dates.map((d, i) => [day(d, { day: 'numeric', month: 'long', year: 'numeric' }), int(D.milan.counts[i])]),
      [false, true],
    ),
    toit: () => {
      const rows = D.toit.communes.filter((c) => c.in).sort((a, b) => b.reste - a.reste)
      return table(
        `The 48 communes, most money left first. Profile: ${D.toit.scenario.salaire_net.toLocaleString('en-GB')} € a month, 25 m² studio.`,
        ['Commune', 'Dept', 'Left per month', 'Rent', 'Energy', 'Commute'],
        rows.map((c) => [c.n, c.dep, eur(c.reste), eur(c.loyer), eur(c.energie), `${Math.round(c.t)} min`]),
        [false, false, true, true, true, true],
      )
    },
    job: () => table(
      `${int(D.job.total)} job ads after deduplication, by source`,
      ['Source', 'Ads', 'Share', 'Description the search returns'],
      D.job.sources.map(([name, ads, , note]) => [name, int(ads), `${Math.round((ads / D.job.total) * 100)}%`, note]),
      [false, true, true, false],
    ),
    stockz: () => table(
      'AMZN, 12 back-test windows of 30 days: mean absolute percentage error (MAPE)',
      ['Window', 'Trading days', 'Forecast', '“Won’t move”', 'Closer'],
      D.stockz.windows.map((w) => [
        `${day(w.days[0][0])} – ${day(w.days[w.days.length - 1][0], { day: 'numeric', month: 'short', year: 'numeric' })}`,
        w.days.length, `${w.prophet}%`, `${w.naive}%`, w.prophet < w.naive ? 'forecast' : '“won’t move”',
      ]),
      [false, true, true, true, false],
    ),
    shop: () => {
      const S = D.shop.souris
      const offers = S.rows.filter((r) => r.hit).sort((a, b) => a.p - b.p)
      const counts = ['Amazon', 'Auchan', 'Leclerc', 'Materiel.net', 'Glotelho'].map((s) => `${s} ${S.per_source[s] ? S.per_source[s].n : 0}`).join(', ')
      return table(
        `The eight Logitech M171 offers in one search for “souris” (results per retailer: ${counts})`,
        ['Retailer', 'Listing', 'Price'],
        offers.map((r) => [r.s, r.t, eur2(r.p)]),
        [false, false, true],
      )
    },
  }

  document.querySelectorAll('[data-table]').forEach((spot) => {
    const d = document.createElement('details')
    d.className = 'data'
    d.innerHTML = `<summary>The numbers behind the figure</summary>${builders[spot.dataset.table]()}`
    spot.replaceWith(d)
  })
})()
