// قياس فهم اللهجات واللغات: node scripts/eval-dialect.js
import { analyze, THRESH } from '../src/nlp/engine.js'
import { dialectSet } from '../src/nlp/dialectset.js'
const groups = { 'خليجي': [0, 11], 'شامي': [11, 21], 'مغاربي': [21, 27], 'مصري': [27, 40], 'English': [40, 60], 'Arabizi': [60, 66] }
let T1 = 0, T3 = 0; const miss = []
for (const [g, [a, b]] of Object.entries(groups)) {
  let t1 = 0, t3 = 0
  for (const [q, id] of dialectSet.slice(a, b)) { const r = analyze(q).ranking.filter(x => x.score >= THRESH.weak).map(x => x.id); if (r[0] === id) t1++; if (r.slice(0, 3).includes(id)) t3++; if (r[0] !== id) miss.push(`${g}: ${q} -> ${id} (got ${r[0]})`) }
  console.log(`${g.padEnd(8)} Top-1 ${(100 * t1 / (b - a)).toFixed(0)}%  Top-3 ${(100 * t3 / (b - a)).toFixed(0)}%  (${b - a})`); T1 += t1; T3 += t3
}
console.log(`الكل  Top-1 ${(100 * T1 / dialectSet.length).toFixed(1)}%  Top-3 ${(100 * T3 / dialectSet.length).toFixed(1)}%  (${dialectSet.length})`)
if (process.argv[2] === '-v') console.log(miss.join('\n'))
