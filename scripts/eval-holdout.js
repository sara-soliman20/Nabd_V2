import { analyze, THRESH } from '../src/nlp/engine.js'
import { holdout } from '../src/nlp/holdout.js'
let t1 = 0, t3 = 0; const miss = []
for (const [q, id] of holdout) { const r = analyze(q).ranking.filter(x => x.score >= THRESH.weak).map(x => x.id); if (r[0] === id) t1++; if (r.slice(0, 3).includes(id)) t3++; if (r[0] !== id) miss.push(`${q} -> ${id} (got ${r[0] || 'none'}, top3 ${r.slice(0, 3).join(',')})`) }
console.log(`holdout: Top-1 ${(100 * t1 / holdout.length).toFixed(1)}%  Top-3 ${(100 * t3 / holdout.length).toFixed(1)}%  (${holdout.length})`); if (process.argv[2] === '-v') console.log(miss.join('\n'))
