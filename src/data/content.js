// طبقة الترجمة للمحتوى: تعيد نسخة عربية أو إنجليزية من نفس البيانات (نفس المعرّفات والبنية).
import { topics as ar, categories, categoryIcons, severityLabel as sevAr } from './topics.js'
import { en, categoryEn, severityEn } from './topics.en.js'
import { quiz as quizAr } from './quiz.js'
import { quizEn } from './quiz.en.js'
import { nodes as nodesAr } from './triage.js'
import { nodesEn } from './triage.en.js'
import { kitGroups as kitAr } from './kit.js'
import { kitEn } from './kit.en.js'
import { numbers as numAr, callScript as callAr, sceneSafety as sceneAr } from './numbers.js'
import { numbersEn, callScriptEn, sceneSafetyEn } from './numbers.en.js'

export { categories, categoryIcons }
const cache = {}
/** الحالات بلغة محددة. category يبقى بالعربي (مفتاح)، ويُعرض بـ catLabel. */
export function getTopics(lang) {
  if (lang !== 'en') return ar
  return (cache.topics ||= ar.map(t => ({ ...t, ...(en[t.id] || {}) })))
}
export const catLabel = (lang, c) => (lang === 'en' ? categoryEn[c] || c : c)
export const sevLabel = (lang, s) => (lang === 'en' ? severityEn[s] : sevAr[s])
export function getQuiz(lang) {
  if (lang !== 'en') return quizAr
  return (cache.quiz ||= quizAr.map((q, i) => ({ ...q, ...(quizEn[i] || {}) })))
}
/** شجرة التقييم: نفس البنية، مع نصوص مترجمة للأسئلة والخيارات والنتائج. */
export function getTriage(lang) {
  if (lang !== 'en') return nodesAr
  return (cache.triage ||= Object.fromEntries(Object.entries(nodesAr).map(([id, n]) => {
    const e = nodesEn[id]
    return [id, { ...n, q: e.q, hint: e.hint, options: n.options.map((o, i) => ({ ...o, label: e.options[i].label, ...(o.result ? { result: { ...o.result, ...e.options[i].result } } : {}) })) }]
  })))
}
export function getKit(lang) {
  if (lang !== 'en') return kitAr
  return (cache.kit ||= kitAr.map((g, i) => ({ ...g, ...kitEn[i] })))
}
export function getNumbers(lang) {
  if (lang !== 'en') return { numbers: numAr, callScript: callAr, sceneSafety: sceneAr }
  return (cache.num ||= { numbers: numAr.map((n, i) => ({ ...n, ...numbersEn[i] })), callScript: callScriptEn, sceneSafety: sceneSafetyEn })
}
