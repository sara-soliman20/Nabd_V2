// المرحلة 3: المتعرِّف — قوالب (templates) تُسجَّل بصوت المستخدم، والتعرف = أقرب قالب بـ DTW مع رفض الأصوات الغريبة.
// يعمل لأي لغة أو لهجة لأنه يقارن «الصوت» نفسه لا الكلمات: ما تسجّله بلهجتك هو ما سيتعرف عليه.
import { features } from './dsp.js'
import { dtw } from './dtw.js'

const q = F => F.map(f => Array.from(f, v => Math.round(v * 100) / 100))
export class Recognizer {
  constructor() { this.t = [] }                                   // [{ label, text, feats }]
  get labels() { return [...new Set(this.t.map(x => x.label))] }
  count(label) { return this.t.filter(x => x.label === label).length }
  /** يضيف نموذجاً صوتياً لعبارة. text = النص الذي سيُرسل لمحرك NLP عند التعرف. يرجع false لو لم يُسمع كلام. */
  enroll(label, text, signal) {
    const feats = features(signal); if (!feats) return false
    this.t.push({ label, text, feats }); return true
  }
  forget(label) { this.t = label ? this.t.filter(x => x.label !== label) : [] }
  /** عتبة الرفض من القوالب نفسها: المسافة بين نماذج نفس العبارة × 2 (أو قيمة افتراضية). */
  threshold() {
    const ds = []
    for (const l of this.labels) { const xs = this.t.filter(x => x.label === l); for (let i = 0; i < xs.length; i++) for (let j = i + 1; j < xs.length; j++) { const d = dtw(xs[i].feats, xs[j].feats); if (isFinite(d)) ds.push(d) } }
    if (ds.length < 2) return 2.4
    const mean = ds.reduce((a, b) => a + b, 0) / ds.length
    return Math.max(1.2, mean * 2.0)
  }
  /** يتعرف على إشارة صوتية. يرجع { label, text, distance, accepted, margin, ranking } أو null لو لا كلام. */
  recognize(signal) {
    const f = features(signal); if (!f || !this.t.length) return null
    const best = new Map()
    for (const x of this.t) { const d = dtw(f, x.feats); const cur = best.get(x.label); if (!cur || d < cur.d) best.set(x.label, { d, text: x.text }) }
    const ranking = [...best].map(([label, v]) => ({ label, text: v.text, distance: v.d })).sort((a, b) => a.distance - b.distance)
    const top = ranking[0], second = ranking[1], margin = second && isFinite(second.distance) ? second.distance / Math.max(top.distance, 1e-6) : 2
    const accepted = isFinite(top.distance) && top.distance <= this.threshold() && margin >= 1.05
    return { ...top, accepted, margin, ranking: ranking.slice(0, 4) }
  }
  /** اختبار ذاتي (leave-one-out): كل نموذج يُصنَّف بالنماذج الأخرى. يعطي تقديراً صادقاً لدقة التعرف على صوتك. */
  selfTest() {
    let ok = 0, n = 0
    this.t.forEach((x, i) => {
      if (this.count(x.label) < 2) return
      let best = null; this.t.forEach((y, j) => { if (i === j) return; const d = dtw(x.feats, y.feats); if (!best || d < best.d) best = { d, label: y.label } })
      n++; if (best && best.label === x.label) ok++
    })
    return { correct: ok, total: n }
  }
  toJSON() { return { v: 1, t: this.t.map(x => ({ label: x.label, text: x.text, feats: q(x.feats) })) } }
  static fromJSON(o) { const r = new Recognizer(); if (o?.v === 1) r.t = o.t.map(x => ({ ...x, feats: x.feats.map(f => Float32Array.from(f)) })); return r }
}
const KEY = 'nabd-asr'
export const loadRecognizer = () => { try { return Recognizer.fromJSON(JSON.parse(localStorage.getItem(KEY))) } catch { return new Recognizer() } }
export const saveRecognizer = r => { try { localStorage.setItem(KEY, JSON.stringify(r.toJSON())); return true } catch { return false } }
