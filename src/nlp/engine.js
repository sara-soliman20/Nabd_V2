// ─────────────────────────────────────────────────────────────
// محرك NLP لنبض — يجمع كل المراحل في خط معالجة واحد (Pipeline):
//   نص المستخدم → تطبيع/تقطيع/تجذيع → تصحيح إملائي (edit distance) → توسيع العامية
//   → TF-IDF + cosine (استرجاع)  → Naive Bayes (نيّة + احتمال الحالة) → PPMI (كلمات قريبة)
//   → درجة نهائية مدمجة → توليد الرد (قوالب) أو بناء Prompt لنموذج اللغة الكبير (RAG).
// يعمل في المتصفح وفي Node بنفس الكود (لذلك يشتغل التطبيق حتى بدون إنترنت). مستقل تماماً عن أي خدمة خارجية. يفهم العربية (مصرية/خليجية/شامية/مغاربية)، الإنجليزية، والعربيزي (Franco-Arabic).
// ─────────────────────────────────────────────────────────────
import { topics } from '../data/topics.js'
import { en as enData } from '../data/topics.en.js'
import { getTopics, sevLabel } from '../data/content.js'
import { norm, tokenize, removeStopwords, stem, preprocess, features, STOPWORDS } from './preprocess.js'
import { TfidfModel } from './tfidf.js'
import { NaiveBayes } from './naiveBayes.js'
import { BigramLM } from './ngramLM.js'
import { PpmiSpace } from './ppmi.js'
import { editDistance } from './similarity.js'
import { intentExamples } from './intents.js'
import { DIALECT } from './preprocess.js'
import { textGrams } from './charngram.js'
import { memoryScores } from './memory.js'
import { extraKeywords } from '../data/keywords.extra.js'
import { detectLang, arSkeleton, lzSkeletons, translit } from './lang.js'

// كل حالة لها حقول عربية (topics.js) وإنجليزية (topics.en.js)؛ نفهرس الاثنتين معاً في نفس الفضاء.
const fields = t => [t.title, t.summary, ...t.keywords, ...t.signs, ...(t.danger || []), ...t.steps, ...(t.avoid || []), ...(t.callWhen || [])]
const xk = t => extraKeywords[t.id] || []
const both = t => [...fields(t), ...fields(enData[t.id])]
// ───────── بناء الفهرس (يتم مرة واحدة عند التحميل) ─────────
const stemList = text => removeStopwords(tokenize(text)).map(stem)
/** للنيّة نُبقي الكلمات الشائعة لأنها تحمل المعنى («انت مين»، «شكرا جدا»). */
const intentTerms = text => features(tokenize(text).map(stem))
const repeat = (arr, n) => Array.from({ length: n }, () => arr).flat()
/** مستند الحالة = عنوانها×3 + كلماتها المفتاحية×3 + باقي الحقول مرة واحدة (بالعربية والإنجليزية). */
function docTerms(t) {
  const once = text => features(stemList(text))
  return [t, enData[t.id]].flatMap(x => [
    ...repeat(once(x.title), 3), ...repeat([...x.keywords, ...(x === t ? xk(t) : [])].flatMap(once), 3),
    ...once(x.summary), ...x.signs.flatMap(once), ...(x.danger || []).flatMap(once),
    ...x.steps.flatMap(once), ...(x.avoid || []).flatMap(once), ...(x.callWhen || []).flatMap(once)])
}
export const tfidf = new TfidfModel(topics.map(t => ({ id: t.id, terms: docTerms(t) })))

// مفردات المحتوى (كلمات كاملة بعد التطبيع) لاستخدامها في التصحيح الإملائي.
const vocabCount = new Map()
const allSentences = topics.flatMap(both)
for (const s of allSentences) for (const w of removeStopwords(tokenize(s))) vocabCount.set(w, (vocabCount.get(w) || 0) + 1)

// كلمات معروفة لا نصحّحها أبداً: مفردات المحتوى + جمل التحية/المتابعة + معجم اللهجات + جذوع المحتوى.
const known = new Set([...vocabCount.keys(), ...DIALECT.keys()])
for (const list of Object.values(intentExamples)) for (const p of list) for (const w of tokenize(p)) known.add(w)
const stemVocab = new Set([...known].map(stem))

// فهرس هياكل الصوامت للعربيزي: «7ar2» ← هيكل Hrq ← «حرق». نفضّل الكلمة الأكثر تكراراً في المحتوى.
const skelIndex = new Map()
for (const w of new Set([...vocabCount.keys(), ...DIALECT.keys(), ...Object.values(intentExamples).flat().flatMap(tokenize)])) {
  if (!/[ء-ي]/.test(w) || w.length < 3) continue
  const k = arSkeleton(w); if (k.length < 3) continue
  const score = (vocabCount.get(w) || 0) + (DIALECT.has(w) ? 2 : 0) + 1
  const cur = skelIndex.get(k); if (!cur || score > cur.score) skelIndex.set(k, { w, score })
}
/** يحوّل نصاً مكتوباً بالعربيزي إلى عربي (كلمة كلمة): مطابقة هيكل الصوامت أولاً، وإلا تحويل حرفي عام. */
export function arabiziToArabic(text) {
  return String(text).toLowerCase().split(/[^a-z0-9']+/).filter(Boolean).map(tok => {
    if (/^\d+$/.test(tok)) return tok
    if (known.has(tok) && !/[0-9]/.test(tok) && /^[a-z]+$/.test(tok) && vocabCount.has(tok)) return tok        // كلمة إنجليزية معروفة داخل جملة عربيزي
    for (const k of lzSkeletons(tok)) { const hit = skelIndex.get(k); if (hit) return hit.w }
    return translit(tok)
  }).join(' ')
}

// نموذج لغة bigram ومساحة PPMI من نفس النصوص.
export const lm = new BigramLM(allSentences.map(tokenize).filter(s => s.length))
export const ppmi = new PpmiSpace(allSentences.map(stemList).filter(s => s.length > 1))

// مصنّف النيّة: جمل التحية والمتابعة... + جمل first_aid المأخوذة من الكلمات المفتاحية والأعراض (عربي + إنجليزي).
const intentSamples = []
for (const [label, list] of Object.entries(intentExamples)) for (const p of list) intentSamples.push({ label, terms: intentTerms(p) })
for (const t of topics) for (const x of [t, enData[t.id]]) for (const p of [...x.keywords, ...(x === t ? xk(t) : []), ...x.signs, x.summary]) intentSamples.push({ label: 'first_aid', terms: intentTerms(p) })
export const intentNB = new NaiveBayes(0.3, { uniformPrior: true }).train(intentSamples)

// مصنّف الحالة: كل جملة من الحالة عيّنة تدريب لوسمها.
const topicSamples = []
for (const t of topics) for (const x of [t, enData[t.id]])
  for (const p of [x.title, x.summary, ...x.keywords, ...x.keywords, ...(x === t ? [...xk(t), ...xk(t)] : []), ...x.signs, ...(x.danger || [])]) topicSamples.push({ label: t.id, terms: features(stemList(p)) })
export const topicNB = new NaiveBayes(0.1).train(topicSamples)

// قناة n-gram حروف: تمسك الكلمات التي لا تعرفها القواميس (عامية جديدة/تهجئة غريبة) من تشابه أجزاء الحروف مع كلمات الحالة.
const charDoc = t => [t, enData[t.id]].flatMap(x => [x.title, ...x.keywords, ...x.keywords, ...(x === t ? xk(t) : []), ...x.signs]).flatMap(textGrams)
export const charTfidf = new TfidfModel(topics.map(t => ({ id: t.id, terms: charDoc(t) })))

/** n-gram الكلمات «الغريبة» فقط (غير الموجودة في المحتوى ولا القاموس): الكلمات المعروفة يفهمها المسار الأساسي. */
const oovGrams = nq => textGrams(nq.split(' ').filter(w => w.length > 2 && !known.has(w) && !stemVocab.has(stem(w)) && !STOPWORDS.has(w)).join(' '))
const byId = Object.fromEntries(topics.map(t => [t.id, t]))
export const getTopic = id => byId[id]
/** الحالة بلغة الرد. */
export const getTopicL = (id, lang = 'ar') => getTopics(lang).find(t => t.id === id)

// ───────── التصحيح الإملائي بمسافة التحرير ─────────
/** يصحّح كلمة غير موجودة في المفردات لو يوجد مرشّح واحد واضح على مسافة ≤ 1 (≤ 2 للكلمات الطويلة). عربي مع عربي، ولاتيني مع لاتيني. */
export function correctWord(w) {
  if (w.length < 5 || /[0-9]/.test(w) || known.has(w) || stemVocab.has(stem(w)) || STOPWORDS.has(w)) return null
  const latin = /^[a-z]+$/.test(w)
  const limit = w.length >= 8 ? 2 : 1; let best = null, bestD = limit + 1, tie = false
  for (const [v, c] of vocabCount) {
    if (Math.abs(v.length - w.length) > limit || /^[a-z]+$/.test(v) !== latin) continue
    const d = editDistance(w, v)
    if (d < bestD || (d === bestD && best && c > vocabCount.get(best))) { best = v; bestD = d; tie = false } else if (d === bestD && c === vocabCount.get(best)) tie = true
  }
  return best && bestD <= limit && !tie ? best : null
}

// ───────── التحليل الكامل لرسالة ─────────
const kwScore = (nq, t) => {
  let n = 0
  for (const k of [...t.keywords, ...enData[t.id].keywords, ...xk(t)]) { const nk = norm(k); if (nk.length > 2 && (` ${nq} `).includes(` ${nk} `)) n += nk.split(' ').length }
  return 1 - Math.exp(-0.7 * n)
}
export const THRESH = { strong: 0.28, weak: 0.12 }

/** يحلّل نصاً ويُرجع كل مراحل المعالجة والنتائج (تُعرض كما هي في صفحة مختبر NLP). */
export function analyze(text, { topN = 3, chars = true } = {}) {
  const det = detectLang(text) || { lang: 'ar', script: 'arabic' }
  const original = text
  if (det.script === 'arabizi') text = arabiziToArabic(text)          // عربيزي → عربي قبل أي معالجة
  const base = preprocess(text)
  // 1) تصحيح إملائي على الكلمات الأصلية، ثم إعادة المعالجة لو حدث تغيير
  const corrections = []
  const fixed = base.tokens.map(w => { const c = correctWord(w); if (c) corrections.push({ from: w, to: c }); return c || w })
  const pre = corrections.length ? preprocess(fixed.join(' ')) : base
  const nq = pre.normalized
  const terms = features(pre.stems)

  // 2) نيّة الرسالة
  const intents = intentNB.predict(features(pre.tokens.map(stem)), { smooth: true }).slice(0, 4)
  // 3) الاسترجاع: TF-IDF cosine + مطابقة الكلمات المفتاحية + احتمال Naive Bayes
  const cos = new Map(tfidf.rank(terms).map(r => [r.id, r.score]))
  const nb = new Map(topicNB.predict(terms, { smooth: true }).map(r => [r.label, r.prob]))
  const chr = new Map(chars ? charTfidf.rank(oovGrams(nq)).map(r => [r.id, r.score]) : [])
  const mem = chars ? memoryScores(base.normalized) : new Map()
  const ranking = topics.map(t => {
    const c = cos.get(t.id) || 0, k = kwScore(nq, t), p = terms.length ? nb.get(t.id) || 0 : 0, g = chr.get(t.id) || 0, m = mem.get(t.id) || 0
    // قناة الحروف تُعتمد فقط حين يضعف الفهم بالكلمات (لا تُضعف النتائج الواضحة)، والذاكرة تتغلب لو التشابه عالٍ.
    const word = 0.5 * c + 0.3 * k + 0.2 * p
    const score = Math.max(word + (g < 0.3 ? 0 : word < THRESH.strong ? 0.35 * g : 0.1 * g), m >= 0.6 ? 0.3 + 0.4 * m : 0)
    return { id: t.id, title: (det.lang === 'en' ? enData[t.id].title : t.title), severity: t.severity, cosine: c, keyword: k, nb: p, chars: g, memory: m, score }
  }).sort((a, b) => b.score - a.score)
  const confidence = (!terms.length && ranking[0].memory < 0.6 && ranking[0].chars < 0.3) ? 'none' : ranking[0].score >= THRESH.strong ? 'high' : ranking[0].score >= THRESH.weak ? 'low' : 'none'

  // 4) أهم كلمات الاستعلام وزناً + جيرانها الدلالية (PPMI) + Perplexity
  const qv = tfidf.vectorize(terms)
  const topTerms = [...qv].filter(([t]) => !t.includes('_')).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([term, w]) => ({ term, weight: w, idf: tfidf.idf.get(term) }))
  const neighbors = topTerms.slice(0, 3).map(({ term }) => ({ term, near: ppmi.neighbors(term, 3) })).filter(x => x.near.length)
  const perplexity = pre.tokens.length ? lm.perplexity(pre.tokens) : null

  return { text, original, lang: det.lang, script: det.script, ...pre, corrections, terms, intents, ranking: ranking.slice(0, Math.max(topN, 5)), confidence, topTerms, neighbors, perplexity }
}

/** بحث مبسط: أفضل الحالات بلغة السؤال. */
export function search(text, n = 3) {
  const a = analyze(text)
  return a.ranking.filter(r => r.score >= THRESH.weak).slice(0, n).map(r => getTopicL(r.id, a.lang))
}

// ───────── توليد الرد بدون نموذج لغة كبير (قوالب) — بالعربي أو الإنجليزي ─────────
const lines = (arr, n) => arr.slice(0, n).map((s, i) => `${i + 1}) ${s}`).join('\n')
export const smalltalk = {
  ar: {
    greeting: 'أهلاً بيك، أنا نبض 💗 مساعد الإسعافات الأولية. اوصفلي اللي حصل بكلماتك (مثلاً: «طفل بيتخنق» أو «اتحرقت بمية سخنة»). ولو الحالة خطيرة اتصل بالإسعاف 123 فوراً.',
    thanks: 'العفو! لو حصل أي تطور أو عندك حالة تانية أنا معاك. وفي الخطر الحقيقي: 123.',
    bye: 'مع السلامة، ربنا يحفظكم. اتذكّر دايماً: في الطوارئ اتصل بـ 123.',
    about_bot: 'أنا نبض، مساعد تعليمي للإسعافات الأولية بالعربي والإنجليزي. بفهم كلامك بخط معالجة لغة طبيعية مبني من الصفر (لهجات + تجذيع + TF-IDF + Naive Bayes) وبسترجع الحالة من مكتبة نبض، وبكتب الرد نموذج لغة صغير (GPT) اتبنى واتدرّب من الصفر. مش بديل للإسعاف: 123.',
    out_of_scope: 'أنا متخصص في الإسعافات الأولية بس، فمقدرش أساعد في السؤال ده. لو في حالة صحية أو إصابة احكيلي اللي حصل، ولو خطيرة اتصل بالإسعاف 123 الآن.',
    none: 'مش قادر أحدد الحالة من الوصف ده. ممكن توصفها بكلمات تانية (مين المصاب؟ إيه اللي حصل؟ بيتنفس؟ فيه نزيف؟). ولو الموقف خطير أو مش متأكد: اتصل بالإسعاف 123 الآن.',
    near: names => `أقرب حالات لكلامك: ${names.map(n => `«${n}»`).join('، ')}. اكتب اسم الحالة اللي تقصدها وأديك خطواتها.`,
  },
  en: {
    greeting: 'Hello, I am Nabd 💗 your first-aid assistant. Tell me what happened in your own words (for example “a child is choking” or “I burned my hand with hot water”). If it looks serious, call the ambulance (123) right away.',
    thanks: 'You are welcome! If anything changes or you have another situation, I am here. In real danger: call 123.',
    bye: 'Take care! Remember: in an emergency call 123.',
    about_bot: 'I am Nabd, an educational first-aid assistant in Arabic and English. I understand your message with a natural-language pipeline built from scratch (dialects, stemming, TF-IDF, Naive Bayes), retrieve the case from the Nabd library, and a small GPT-style language model that we built and trained from scratch writes the answer. I am not a replacement for the ambulance: 123.',
    out_of_scope: 'I only help with first aid, so I cannot answer that. If someone is sick or injured, tell me what happened, and if it is serious call the ambulance (123) now.',
    none: 'I could not tell which situation you mean. Please describe it with other words (who is hurt? what happened? are they breathing? is there bleeding?). If it is dangerous or you are unsure: call the ambulance (123) now.',
    near: names => `Closest cases to what you wrote: ${names.map(n => `“${n}”`).join(', ')}. Type the one you mean and I will give you its steps.`,
  },
}
const T = {
  ar: { head: (t, lang) => t.severity === 'critical' ? `🚨 مستوى الخطورة: ${sevLabel(lang, 'critical')} — اتصل بالإسعاف 123 الآن` : `🚨 مستوى الخطورة: ${sevLabel(lang, t.severity)}`, todo: '✅ ماذا أفعل؟', avoid: '❌ ماذا أتجنب؟', maybe: s => `قد تكون الحالة أيضاً: ${s}.`, src: '📚 المصدر: مكتبة نبض', about: n => `بخصوص «${n}»:`, full: '✅ الخطوات كاملة:', callq: '📞 متى أطلب المساعدة؟', unsure: 'ولو مش متأكد: 123.', follow: 'اتبع الخطوات المكتوبة فقط.' },
  en: { head: (t, lang) => t.severity === 'critical' ? `🚨 Severity: ${sevLabel(lang, 'critical')} — call the ambulance (123) now` : `🚨 Severity: ${sevLabel(lang, t.severity)}`, todo: '✅ What to do', avoid: '❌ What to avoid', maybe: s => `It could also be: ${s}.`, src: '📚 Source: Nabd library', about: n => `About “${n}”:`, full: '✅ Full steps:', callq: '📞 When to get help', unsure: 'If unsure: 123.', follow: 'Just follow the written steps.' },
}
export const sourceLine = (lang, t) => `${T[lang].src} — ${t.title}`
export function formatTopicAnswer(t, { second, lang = 'ar' } = {}) {
  const x = T[lang]
  return [`**${t.icon} ${t.title}**`, x.head(t, lang), `${x.todo}\n${lines(t.steps, 5)}`,
    t.avoid?.length ? `${x.avoid}\n${t.avoid.slice(0, 3).map(s => `• ${s}`).join('\n')}` : '',
    second ? x.maybe(second.title) : '', sourceLine(lang, t)].filter(Boolean).join('\n\n')
}

/** يحدد آخر حالة تناولتها المحادثة (لفهم الأسئلة المتابِعة مثل «وبعدين؟»). */
export function lastTopicOf(history = []) {
  for (let i = history.length - 1; i >= 0; i--) {
    if (history[i].role !== 'user') continue
    const a = analyze(history[i].text); if (a.confidence === 'high' && a.intents[0].label === 'first_aid') return byId[a.ranking[0].id]
  }
  return null
}
const lastLang = (history = []) => { for (let i = history.length - 1; i >= 0; i--) if (history[i].role === 'user') { const d = detectLang(history[i].text); if (d) return d.lang } return null }

/** يقرّر مسار الرد: smalltalk | followup | topic | none | out_of_scope. ويحدد لغة الرد. */
export function route(text, history = []) {
  const a = analyze(text), top = a.intents[0]; let intent = top.label
  if (intent === 'draw_request') intent = 'out_of_scope'
  const prev = history.slice(0, -1)                      // الرسائل قبل الحالية
  const lang = detectLang(text)?.lang || lastLang(prev) || 'ar'
  const social = ['greeting', 'thanks', 'bye', 'about_bot'].includes(intent)
  const mk = o => ({ lang, intent, analysis: a, ...o })
  if (social && top.prob > 0.4 && a.confidence !== 'high') return mk({ kind: 'smalltalk' })
  if (intent === 'out_of_scope' && top.prob > 0.5 && a.confidence !== 'high') return mk({ kind: 'out_of_scope' })
  if (intent.startsWith('followup') && a.confidence !== 'high') {
    const t = lastTopicOf(prev); if (t) return mk({ kind: 'followup', topic: t })
  }
  if (a.confidence === 'none') {                          // قد يكون سؤال متابعة غير واضح: نعتمد آخر حالة
    const t = lastTopicOf(prev); if (t && a.terms.length <= 3) return mk({ kind: 'followup', intent: 'followup_more', topic: t })
    return mk({ kind: 'none' })
  }
  return mk({ kind: 'topic', topic: byId[a.ranking[0].id], second: a.ranking[1].score >= THRESH.strong && a.ranking[1].score > a.ranking[0].score * 0.8 ? byId[a.ranking[1].id] : null })
}

/** رد محلي كامل بدون LLM. يرجع نفس شكل رد الشات. */
export function respond(history) {
  const text = history[history.length - 1]?.text || ''
  const r = route(text, history), lang = r.lang, S = smalltalk[lang], x = T[lang]
  const base = { mode: 'nlp', intent: r.intent, lang, analysis: r.analysis, sources: [], emergency: false }
  if (r.kind === 'smalltalk') return { ...base, answer: S[r.intent] }
  if (r.kind === 'out_of_scope') return { ...base, answer: S.out_of_scope }
  if (r.kind === 'none') { // لا نكتفي برسالة عامة: نقترح أقرب الحالات لما كُتب ليختار منها
    const near = r.analysis.ranking.filter(y => y.score > 0.002).slice(0, 3).map(y => getTopicL(y.id, lang)).filter(Boolean)
    return { ...base, answer: S.none + (near.length ? `\n\n${S.near(near.map(t => t.title))}` : ''), suggestions: near.map(t => ({ id: t.id, title: t.title })) }
  }
  const t = getTopicL(r.topic.id, lang), src = [{ id: t.id, title: t.title }]
  if (r.kind === 'followup') {
    const body = r.intent === 'followup_avoid' ? `${x.avoid}\n${(t.avoid || []).map(s => `• ${s}`).join('\n') || x.follow}`
      : r.intent === 'followup_call' ? `${x.callq}\n${[...(t.callWhen || []), ...(t.danger || [])].map(s => `• ${s}`).join('\n')}\n${x.unsure}`
      : `${x.full}\n${lines(t.steps, 8)}`
    return { ...base, answer: `${x.about(t.title)}\n\n${body}`, sources: src, emergency: t.severity === 'critical' }
  }
  const second = r.second ? getTopicL(r.second.id, lang) : null
  return { ...base, answer: formatTopicAnswer(t, { second, lang }), sources: [t, second].filter(Boolean).map(y => ({ id: y.id, title: y.title })), emergency: t.severity === 'critical' }
}
