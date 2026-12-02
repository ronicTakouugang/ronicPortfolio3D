// Selected work, in display order: data engineering first, Toit & Trajet leads.
// TODO(Ronic): the years come from each repository's dates; confirm them.

import toitEtTrajet from './toit-et-trajet.js'
import milan from './milan.js'
import jobMarket from './job-market.js'
import stockz from './stockz.js'
import shopwise from './shopwise.js'

export const work = [toitEtTrajet, milan, jobMarket, stockz, shopwise]

export const findWork = (slug) => work.find((project) => project.slug === slug)
