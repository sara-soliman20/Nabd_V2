import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Play, Code2 } from 'lucide-react'
import { analyze, respond, lm, tfidf, getTopicL, THRESH } from '../nlp/engine.js'
import Stage, { Chip, Bar } from '../components/Stage.jsx'
import { RagStage, TokenizerStage, GenerationStage, TrainingStage } from '../components/LlmStages.jsx'
import { useLLM } from '../nlp/llm/useLLM.js'
import { editDistance } from '../nlp/similarity.js'
import { STOPWORDS } from '../nlp/preprocess.js'
import { evalSet } from '../nlp/evalset.js'
import { dialectSet } from '../nlp/dialectset.js'
import { useLang } from '../i18n/LangContext.jsx'

// مختبر NLP: يعرض كل مرحلة من خط المعالجة على جملة يكتبها المستخدم (للشرح والمناقشة).
const examples = ['الطفل بيتخنق ومش عارف يتنفس', 'خشمه ينزف دم', 'عقرب قرصتني', 'my child is choking', '3ayez a3raf 7ar2 bel maya el so5na', 'مين كسب الماتش']
const intentName = {
  ar: { greeting: 'تحية', thanks: 'شكر', bye: 'وداع', about_bot: 'سؤال عن نبض', draw_request: 'طلب رسم', first_aid: 'حالة إسعاف', out_of_scope: 'خارج النطاق', followup_more: 'متابعة', followup_avoid: 'متابعة: ما أتجنبه', followup_call: 'متابعة: متى أتصل' },
  en: { greeting: 'Greeting', thanks: 'Thanks', bye: 'Goodbye', about_bot: 'About Nabd', draw_request: 'Drawing request', first_aid: 'First-aid case', out_of_scope: 'Out of scope', followup_more: 'Follow-up', followup_avoid: 'Follow-up: what to avoid', followup_call: 'Follow-up: when to call' },
}

function Evaluation({ n }) {
  const { L, lang } = useLang(); const [res, setRes] = useState(null)
  const run = () => {
    const out = {}
    for (const [name, set] of [['main', evalSet], ['dialect', dialectSet.map(([q, id]) => [q, id])]]) {
      let t1 = 0, t3 = 0; const miss = []
      for (const [q, id] of set) { const r = analyze(q).ranking.filter(x => x.score >= THRESH.weak).map(x => x.id); if (r[0] === id) t1++; if (r.slice(0, 3).includes(id)) t3++; else miss.push([q, id, r[0]]) }
      out[name] = { n: set.length, t1, t3, miss }
    }
    setRes(out)
  }
  const Box = ({ title, r }) => (<div className="space-y-2"><p className="font-bold">{title}</p><div className="grid grid-cols-2 gap-3 text-center"><div className="rounded-2xl t-rose p-3"><div className="text-2xl font-bold text-burgundy">{(100 * r.t1 / r.n).toFixed(1)}%</div><div className="text-sm">Top-1 ({r.t1}/{r.n})</div></div>
    <div className="rounded-2xl t-rose p-3"><div className="text-2xl font-bold text-burgundy">{(100 * r.t3 / r.n).toFixed(1)}%</div><div className="text-sm">Top-3 ({r.t3}/{r.n})</div></div></div>
    {r.miss.length > 0 && <details className="text-sm"><summary className="cursor-pointer">{L(`الأسئلة التي أخطأ فيها (${r.miss.length})`, `Questions it missed (${r.miss.length})`)}</summary><ul className="list-disc ps-6 mt-1">{r.miss.map(([q, id, got]) => <li key={q} dir="auto">{q} — {L('المتوقع', 'expected')}: {getTopicL(id, lang)?.title} / {L('المسترجع', 'got')}: {getTopicL(got, lang)?.title || '—'}</li>)}</ul></details>}</div>)
  return (<Stage n={n} title={L('تقييم المحرك', 'Evaluating the engine')} term="Evaluation: Top-1 / Top-3 accuracy">
    <p className="text-sm">{L(`يختبر المحرك على ${evalSet.length} جملة بالعامية والفصحى وبأخطاء إملائية، وعلى ${dialectSet.length} جملة بلهجات أخرى (خليجي وشامي ومغاربي) وإنجليزي وعربيزي. (نفس النتيجة من الأمر npm run eval:nlp و npm run eval:dialect)`, `Tests the engine on ${evalSet.length} sentences in colloquial/standard Arabic with spelling mistakes, and on ${dialectSet.length} sentences in other dialects (Gulf, Levantine, Maghrebi), English and Arabizi. (Same result as npm run eval:nlp and npm run eval:dialect.)`)}</p>
    <button className="btn" onClick={run}><Play size={16} aria-hidden="true" />{L('شغّل التقييم', 'Run the evaluation')}</button>
    {res && <div className="space-y-4"><Box title={L('مجموعة التقييم الأساسية', 'Main evaluation set')} r={res.main} /><Box title={L('لهجات ولغات أخرى', 'Other dialects and languages')} r={res.dialect} /></div>}
  </Stage>)
}

export default function NlpLab() {
  const { L, lang: ui } = useLang()
  const [params, setParams] = useSearchParams()
  const [q, setQ] = useState(params.get('q') || examples[0])
  const { llm, error } = useLLM()
  const a = useMemo(() => analyze(q), [q])
  const local = useMemo(() => respond([{ role: 'user', text: q }]), [q])
  const used = a.ranking.filter(r => r.score >= THRESH.weak).slice(0, 3).map(r => getTopicL(r.id, a.lang))
  const removed = a.tokens.filter(t => STOPWORDS.has(t) || t.length < 2)
  const last = a.tokens[a.tokens.length - 1]
  const go = v => { setQ(v); setParams(v ? { q: v } : {}, { replace: true }) }
  const maxW = Math.max(...a.topTerms.map(t => t.weight), 0.0001)
  const stemPairs = a.filtered.map(w => [w, a.stems[a.filtered.indexOf(w)]]).filter(([w, s]) => s)
  const names = intentName[ui], lng = { arabic: L('عربي (فصحى/عامية)', 'Arabic (standard/colloquial)'), arabizi: L('عربيزي (عربي بحروف لاتينية)', 'Arabizi (Arabic in Latin letters)'), latin: L('إنجليزي', 'English') }[a.script]
  let n = 0; const N = () => ++n

  return (<div className="max-w-3xl mx-auto p-4 space-y-4">
    <header className="space-y-2"><h1 className="text-2xl font-bold">{L('مختبر NLP', 'NLP lab')}</h1>
      <details className="soft-note"><summary>{L("إيه ده؟","What is this?")}</summary><div className="mt-2"><p className="text-mauve">{L('كل مرحلة من فهم الرسالة إلى كتابة الرد، على جملتك أنت: محرك NLP مكتوب من الصفر (src/nlp) + نموذج لغة GPT صغير بنيناه ودرّبناه بأنفسنا (src/nlp/llm و llm/train.py) + تعرّف على الكلام مكتوب من الصفر (src/asr). كله يعمل داخل الجهاز بدون أي خدمة خارجية.', 'Every stage from understanding the message to writing the reply, on your own sentence: an NLP engine written from scratch (src/nlp) + a small GPT language model we built and trained ourselves (src/nlp/llm and llm/train.py) + speech recognition written from scratch (src/asr). All of it runs on the device with no external service.')}</p></div></details>
      <Link to="/assistant" className="btn-soft bg-white text-burgundy border border-burgundy/30 !py-2 !min-h-[40px]">{L('افتح الشات', 'Open the chat')}</Link></header>

    <div className="card space-y-3 md:sticky md:top-20 z-10">
      <label className="font-bold" htmlFor="nlp-q">{L('جملتك', 'Your sentence')}</label>
      <input id="nlp-q" className="input" dir="auto" value={q} onChange={e => go(e.target.value)} maxLength={200} placeholder={L('مثال: الطفل بيتخنق ومش عارف يتنفس', 'e.g. my child is choking')} />
      <div className="scroll-x">{examples.map(e => <button key={e} className="chip shrink-0" dir="auto" onClick={() => go(e)}>{e}</button>)}</div></div>

    <Stage n={N()} title={L('كشف اللغة والكتابة', 'Detecting language and script')} term="Language & script identification · Arabizi → Arabic">
      <p className="text-sm">{L('نعدّ الحروف العربية واللاتينية لنعرف لغة الرسالة، وللنص اللاتيني نبحث عن أرقام العربيزي (3 = ع، 7 = ح، 5 = خ، 2 = ء/ق…). العربيزي يُحوَّل إلى عربي بمطابقة «هيكل الصوامت» مع مفردات المكتبة (7ar2 ← حرق)، ويُرَدّ على المستخدم بلغته.', 'We count Arabic and Latin letters to find the language, and for Latin text we look for Arabizi digits (3 = ع, 7 = ح, 5 = خ, 2 = ء/ق…). Arabizi is converted to Arabic by matching its “consonant skeleton” against the library vocabulary (7ar2 → حرق), and the reply uses the user’s language.')}</p>
      <div className="flex gap-2 flex-wrap items-center"><Chip tone="border-burgundy bg-blush/40">{lng}</Chip>{a.script === 'arabizi' && <><span>→</span><Chip tone="border-safe/40 t-mint"><span dir="rtl">{a.text}</span></Chip></>}<Chip>{L('لغة الرد', 'Reply language')}: {a.lang === 'en' ? 'English' : 'العربية'}</Chip></div></Stage>

    <Stage n={N()} title={L('التطبيع', 'Normalization')} term="Normalization">
      <p className="text-sm">{L('توحيد أشكال الحروف (أ إ آ ← ا، ى ← ي، ة ← ه)، حذف التشكيل والتطويل والرموز، وضغط التكرار («بيتنفسسس» ← «بيتنفس»)، وتحويل الإنجليزي لحروف صغيرة.', 'Unify letter forms (أ إ آ → ا, ى → ي, ة → ه), remove diacritics, elongation and symbols, squeeze repetition (“بيتنفسسس” → “بيتنفس”), and lower-case English.')}</p>
      <p className="rounded-2xl t-butter p-3 font-semibold min-h-[3rem]" dir="auto">{a.normalized || '—'}</p></Stage>

    <Stage n={N()} title={L('التقطيع وحذف الكلمات الشائعة', 'Tokenization and stop-word removal')} term="Tokenization · Stop-words removal">
      <div className="flex gap-2 flex-wrap">{a.tokens.map((t, i) => <Chip key={i} tone={removed.includes(t) ? 'border-dashed border-mauve/50 text-mauve line-through' : 'border-burgundy bg-blush/40'}>{t}</Chip>)}</div>
      <p className="text-xs text-mauve">{L('المشطوب = كلمات شائعة (من عدة لهجات وإنجليزي) لا تفيد التصنيف. كلمات النفي (لا، مش، مو، not) تبقى لأن «مش بيتنفس» تختلف تماماً عن «بيتنفس».', 'Struck through = common words (from several dialects and English) that do not help classification. Negations (لا, مش, مو, not) stay because “not breathing” is the opposite of “breathing”.')}</p></Stage>

    <Stage n={N()} title={L('التصحيح الإملائي وتوسيع اللهجات', 'Spell correction and dialect expansion')} term="Minimum Edit Distance · Dictionary-based query expansion">
      {a.corrections.length ? <div className="space-y-1">{a.corrections.map(c => <p key={c.from} className="text-sm"><Chip>{c.from}</Chip> → <Chip tone="border-burgundy bg-blush/40">{c.to}</Chip> <span className="text-mauve" dir="ltr">(edit distance = {editDistance(c.from, c.to)})</span></p>)}</div>
        : <p className="text-sm text-mauve">{L('لا توجد كلمات تحتاج تصحيحاً. (نصحّح فقط لو وُجد مرشّح واحد واضح على مسافة تحرير ≤ 1 أو 2.)', 'No word needs correcting. (We only correct when there is one clear candidate within edit distance ≤ 1 or 2.)')}</p>}
      {a.expanded.length > 0 && <div className="text-sm"><p className="mb-1">{L('مفردات أُضيفت من معجم اللهجات (مصري/خليجي/شامي/مغاربي) → مصطلحات المحتوى:', 'Terms added from the dialect lexicon (Egyptian/Gulf/Levantine/Maghrebi) → library terms:')}</p><div className="flex gap-2 flex-wrap">{[...new Set(a.expanded)].map(w => <Chip key={w} tone="border-safe/40 t-mint">+ {w}</Chip>)}</div></div>}</Stage>

    <Stage n={N()} title={L('التجذيع الخفيف', 'Light stemming')} term="Light stemming (prefix/suffix stripping)">
      <div className="flex gap-2 flex-wrap">{stemPairs.map(([w, s], i) => <span key={i} className="text-sm rounded-xl border border-blush px-2 py-1" dir="auto">{w} <span className="text-mauve">→</span> <b className="text-burgundy">{s}</b></span>)}{!stemPairs.length && <span className="text-mauve">—</span>}</div>
      <p className="text-xs text-mauve">{L('نحذف أشهر السوابق (ال، بال، بي، هي، كي...) واللواحق (ات، ون، ها...) للعربي، و ing / ed / s للإنجليزي، حتى تتطابق «الحروق» مع «حرق» و bleeding مع bleeds. هذا ليس استخراج جذر كامل.', 'We strip the commonest prefixes (ال، بال، بي، هي، كي…) and suffixes (ات، ون، ها…) in Arabic, and ing / ed / s in English, so “الحروق” matches “حرق” and “bleeding” matches “bleeds”. This is not full root extraction.')}</p></Stage>

    <Stage n={N()} title={L('تمثيل النص بالمتجهات', 'Representing text as vectors')} term="Bag-of-Words → TF-IDF">
      <p className="text-sm">{L(`وزن كل كلمة = (1 + log tf) × idf حيث idf = ln((N+1)/(df+1)) + 1. الكلمة النادرة في المكتبة تأخذ وزناً أكبر. حجم المفردات: ${tfidf.vocab.size} مصطلح (عربي وإنجليزي)، عدد المستندات N = ${tfidf.N}.`, `Weight of a word = (1 + log tf) × idf where idf = ln((N+1)/(df+1)) + 1. A word that is rare in the library gets more weight. Vocabulary: ${tfidf.vocab.size} terms (Arabic and English), documents N = ${tfidf.N}.`)}</p>
      <div className="space-y-1">{a.topTerms.map(t => <Bar key={t.term} v={t.weight / maxW} label={t.term} val={`idf ${t.idf.toFixed(2)}`} />)}</div>
      {!a.topTerms.length && <p className="text-mauve text-sm">{L('لا توجد كلمات معروفة في الجملة.', 'No known words in the sentence.')}</p>}</Stage>

    <Stage n={N()} title={L('الاسترجاع وترتيب الحالات', 'Retrieval and ranking of cases')} term="Cosine similarity · keyword match · Naive Bayes posterior · character n-grams">
      <p className="text-sm">{L(`الدرجة النهائية = 0.5·cosine + 0.3·keyword + 0.2·NB (وقناة n-gram الحروف تدعمها عند الكلمات الغريبة). الحد الأدنى للقبول ${THRESH.weak}، وللثقة العالية ${THRESH.strong}. الثقة الحالية: `, `Final score = 0.5·cosine + 0.3·keyword + 0.2·NB (the character n-gram channel helps with unfamiliar words). Minimum to accept ${THRESH.weak}, high confidence ${THRESH.strong}. Current confidence: `)}<b className="text-burgundy">{{ high: L('عالية', 'high'), low: L('منخفضة', 'low'), none: L('لا توجد حالة مطابقة', 'no matching case') }[a.confidence]}</b>.</p>
      <div className="overflow-x-auto"><table className="w-full text-sm min-w-[460px]"><thead><tr className="text-mauve text-start"><th className="py-1 text-start">{L('الحالة', 'Case')}</th><th>Cosine</th><th>Keyword</th><th>NB</th><th>{L('النهائية', 'Final')}</th></tr></thead>
        <tbody>{a.ranking.map((r, i) => <tr key={r.id} className={`border-t border-blush ${i === 0 && a.confidence !== 'none' ? 'font-bold text-burgundy' : ''}`}><td className="py-1">{r.title}</td><td dir="ltr">{r.cosine.toFixed(2)}</td><td dir="ltr">{r.keyword.toFixed(2)}</td><td dir="ltr">{r.nb.toFixed(2)}</td><td dir="ltr">{r.score.toFixed(3)}</td></tr>)}</tbody></table></div></Stage>

    <Stage n={N()} title={L('تصنيف نيّة الرسالة', 'Classifying the message intent')} term="Multinomial Naive Bayes + Laplace smoothing">
      <p className="text-sm">{L('P(c|d) ∝ P(c)·ΠP(w|c) بالـ log مع smoothing. يقرّر هل الرسالة تحية أو شكر أو سؤال إسعاف أو خارج النطاق، فيعرف الشات متى يجيب بقالب ومتى يستدعي النموذج اللغوي.', 'P(c|d) ∝ P(c)·ΠP(w|c) in log space with smoothing. It decides whether the message is a greeting, thanks, a first-aid question or out of scope, so the chat knows when to answer with a template and when to call the language model.')}</p>
      <div className="space-y-1">{a.intents.map(i => <Bar key={i.label} v={i.prob} label={names[i.label] || i.label} val={`${Math.round(i.prob * 100)}%`} />)}</div></Stage>

    <Stage n={N()} title={L('نموذج اللغة', 'Language model')} term="Bigram language model · add-k smoothing · Perplexity">
      <p className="text-sm">{L('P(wᵢ|wᵢ₋₁) = (C(wᵢ₋₁,wᵢ)+k)/(C(wᵢ₋₁)+k·|V|). كلما قلّت الـ Perplexity كانت الجملة أقرب لأسلوب محتوى نبض.', 'P(wᵢ|wᵢ₋₁) = (C(wᵢ₋₁,wᵢ)+k)/(C(wᵢ₋₁)+k·|V|). The lower the perplexity, the closer the sentence is to the style of Nabd’s content.')}</p>
      <p>Perplexity: <b className="text-burgundy" dir="ltr">{a.perplexity ? a.perplexity.toFixed(1) : '—'}</b></p>
      {last && <div className="text-sm"><p className="mb-1">{L(`الكلمات الأرجح بعد «${last}» في محتوى نبض:`, `Most likely words after “${last}” in Nabd’s content:`)}</p><div className="flex gap-2 flex-wrap">{lm.suggest(last, 5).map(s => <Chip key={s.word}>{s.word} <span className="text-mauve" dir="ltr">({s.p.toFixed(2)})</span></Chip>)}{!lm.suggest(last, 1).length && <span className="text-mauve">{L('لا اقتراحات.', 'No suggestions.')}</span>}</div></div>}</Stage>

    <Stage n={N()} title={L('التقارب الدلالي', 'Semantic similarity')} term="Co-occurrence matrix → PPMI → cosine">
      <p className="text-sm">{L('كلمات تظهر في سياقات متشابهة داخل المكتبة تُعتبر قريبة في المعنى: PPMI = max(0, log₂ P(w,c)/(P(w)P(c))).', 'Words that appear in similar contexts in the library are considered close in meaning: PPMI = max(0, log₂ P(w,c)/(P(w)P(c))).')}</p>
      {a.neighbors.length ? <div className="space-y-1 text-sm">{a.neighbors.map(x => <p key={x.term} dir="auto"><b>{x.term}</b> ≈ {x.near.map(y => `${y.word} (${y.sim.toFixed(2)})`).join(', ')}</p>)}</div> : <p className="text-sm text-mauve">{L('لا جيران دلاليين لكلمات هذه الجملة.', 'No semantic neighbours for this sentence’s words.')}</p>}</Stage>

    <RagStage n={N()} q={q} topic={used[0]} llm={llm} />
    <TokenizerStage n={N()} q={q} llm={llm} error={error} />
    <GenerationStage n={N()} q={q} llm={llm} topic={used[0]} lang={a.lang} error={error} />
    <TrainingStage n={N()} llm={llm} error={error} />

    <Stage n={N()} title={L('الرد بالقوالب (بدون LLM)', 'Template reply (no LLM)')} term="Template-based NLG (baseline)">
      <p className="text-sm">{L('قبل النماذج اللغوية كان الرد يُبنى بقالب ثابت من الحالة المسترجعة. نحتفظ به كـ baseline وكاحتياط لو رفض فحص الأمانة ناتج النموذج:', 'Before language models, the reply was built from a fixed template over the retrieved case. We keep it as a baseline and as a fallback when the faithfulness check rejects the model output:')}</p>
      <div className="rounded-2xl t-butter p-3 whitespace-pre-wrap text-sm leading-relaxed" dir="auto">{local.answer.replaceAll('**', '')}</div></Stage>

    <Stage n={N()} title={L('التعرف على الكلام (من الصفر)', 'Speech recognition (from scratch)')} term="DSP → MFCC → CMVN → DTW template matching">
      <p className="text-sm">{L('الصوت (16kHz) ← تضخيم مسبق ← إطارات 25ms كل 10ms ← نافذة Hamming ← FFT ← مرشحات Mel ← log ← DCT ← 12 معامل MFCC + مشتقاتها Δ ← CMVN. نقصّ الصمت بطاقة الإطارات، ثم نقارن الكلمة بقوالب سجّلتها بصوتك باستخدام DTW (Dynamic Time Warping) الذي يتحمل اختلاف سرعة النطق، ونرفض الأصوات البعيدة عن كل القوالب. يعمل لأي لهجة أو لغة لأنه يقارن الصوت نفسه، لكنه متعرّف على عبارات محدودة وليس تحويلاً مفتوحاً للكلام إلى نص.', 'Audio (16 kHz) → pre-emphasis → 25 ms frames every 10 ms → Hamming window → FFT → Mel filterbank → log → DCT → 12 MFCCs + their Δ → CMVN. We trim silence by frame energy, then compare the word with templates you recorded in your own voice using DTW (Dynamic Time Warping), which tolerates different speaking speeds, and we reject sounds far from every template. It works for any dialect or language because it compares the sound itself, but it recognises a limited set of phrases and is not open-ended dictation.')}</p>
      <Link to="/voice" className="btn">{L('جرّب المساعد الصوتي', 'Try the voice assistant')}</Link></Stage>

    <Evaluation n={N()} />

    <section className="card space-y-3"><h2 className="text-lg font-bold flex items-center gap-2"><Code2 size={20} className="text-burgundy" aria-hidden="true" />{L('خريطة الكود', 'Code map')}</h2>
      <div className="overflow-x-auto"><table className="w-full text-sm min-w-[420px]"><thead><tr className="text-mauve"><th className="py-1 text-start">{L('المرحلة', 'Stage')}</th><th className="text-start">{L('الملف', 'File')}</th></tr></thead><tbody>
        {[[L('كشف اللغة والعربيزي', 'Language detection and Arabizi'), 'src/nlp/lang.js'], [L('التطبيع والتقطيع والتجذيع ومعجم اللهجات', 'Normalization, tokenization, stemming, dialect lexicon'), 'src/nlp/preprocess.js'], ['Edit Distance · Cosine', 'src/nlp/similarity.js'], ['TF-IDF', 'src/nlp/tfidf.js'], ['Naive Bayes', 'src/nlp/naiveBayes.js'], [L('N-gram LM و Perplexity', 'N-gram LM and perplexity'), 'src/nlp/ngramLM.js'], ['PPMI', 'src/nlp/ppmi.js'], ['Tokenizer BPE', 'src/nlp/llm/bpe.js'], ['Transformer (Attention + MLP)', 'src/nlp/llm/gpt.js · llm/train.py'], [L('التوليد والـ Perplexity', 'Generation and perplexity'), 'src/nlp/llm/llm.js'], [L('الشات + فحص الأمانة', 'Chat + faithfulness check'), 'src/nlp/llm/chat.js'], [L('خط المعالجة والاسترجاع والرد', 'Pipeline, retrieval and reply'), 'src/nlp/engine.js'], [L('التعرف على الكلام', 'Speech recognition'), 'src/asr/*.js'], [L('مجموعات التقييم', 'Evaluation sets'), 'src/nlp/evalset.js · src/nlp/dialectset.js']].map(([k, f]) => <tr key={f} className="border-t border-blush"><td className="py-1.5">{k}</td><td className="code !text-xs">{f}</td></tr>)}</tbody></table></div></section>
  </div>)
}