// ─────────────────────────────────────────────────────────────
// مرحلة LLM (4): شات نبض المستقل = (محرك NLP: فهم اللهجة/اللغة + النيّة + استرجاع الحالة)  →  (LLM الذي بنيناه: يكتب الجواب)  →  (فحص الأمانة).
// لا يستخدم أي خدمة خارجية، ويعمل بالكامل داخل الجهاز (متصفح أو APK).
// ─────────────────────────────────────────────────────────────
import { route, respond, getTopicL, sourceLine } from '../engine.js'
import { editDistance } from '../similarity.js'
import { answerText } from './format.js'

const sim = (a, b) => 1 - editDistance(a, b) / Math.max(a.length, b.length, 1)
/** فحص الأمانة (Faithfulness): كل سطر ولّده النموذج يجب أن يطابق سطراً من المكتبة (تشابه ≥ 0.98). يكشف "الهلوسة". */
export function faithfulness(generated, topic, lang = 'ar') {
  const src = answerText(topic, lang).split('\n'), gen = generated.split('\n').filter(l => l.trim())
  const best = l => Math.max(...src.map(s => sim(l, s)))
  const per = gen.map(l => ({ line: l, score: best(l) }))
  const supported = per.filter(x => x.score >= LINE_OK).length
  const covered = src.filter(s => gen.some(l => sim(l, s) >= LINE_OK)).length
  return { precision: gen.length ? supported / gen.length : 0, coverage: src.length ? covered / src.length : 0, lines: per }
}
export const LINE_OK = 0.98 // السطر مقبول لو تشابهه مع المكتبة ≥ 98٪ (خطأ حرفين في دواء/رقم مرفوض)
export const FAITHFUL_MIN = 0.98
const NOTE = { ar: 'فحص الأمانة رفض ناتج النموذج (لا يطابق المكتبة) فاستُخدم القالب بدلاً منه.', en: 'The faithfulness check rejected the model output (it does not match the library), so the template was used instead.' }

/** رد كامل. onToken(textSoFar) لعرض الكتابة التدريجية. اللغة تُكتشف من رسالة المستخدم (عربي/عامية/عربيزي/إنجليزي). */
export async function llmRespond(llm, history, { temperature = 0, onToken, seed } = {}) {
  const text = history[history.length - 1]?.text || '', r = route(text, history), lang = r.lang
  const useLLM = r.kind === 'topic' || (r.kind === 'followup' && r.intent === 'followup_more')
  if (!useLLM) return { ...respond(history), mode: 'nlp', via: 'template' } // تحية/خارج النطاق/أسئلة "أتجنب إيه؟" ... تُجاب بقوالب المحرك
  const t = getTopicL(r.topic.id, lang), q = r.kind === 'followup' ? `${text} ${t.title}` : text
  const gen = await llm.generate(q, t.title, { temperature, seed, onToken })
  const f = faithfulness(gen.text, t, lang), ok = f.precision >= FAITHFUL_MIN && f.coverage >= 0.5
  const base = { intent: r.intent, lang, analysis: r.analysis, sources: [{ id: t.id, title: t.title }], emergency: t.severity === 'critical', llm: { ...gen, faithfulness: f, topic: t.title, temperature } }
  if (!ok) return { ...respond(history), ...base, mode: 'nlp', via: 'fallback', answer: respond(history).answer, note: NOTE[lang] }
  return { ...base, mode: 'llm', via: 'llm', answer: `**${t.icon} ${t.title}**\n\n${gen.text}\n\n${sourceLine(lang, t)}` }
}
