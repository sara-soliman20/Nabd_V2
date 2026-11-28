// يبني بيانات تدريب الـ LLM (ثنائي اللغة): node scripts/llm-build-data.js 1000
// 1) يدرّب BPE على نصوص المكتبة بالعربي والإنجليزي  2) يحوّل كل (حالة × لغة) إلى (أسئلة متنوعة + عنوان + جواب) كـ token ids  → llm/dataset.json
// 3) يحفظ الـ tokenizer في public/llm/tokenizer.json (يستخدمه المتصفح).
import fs from 'node:fs'
import { getTopics } from '../src/data/content.js'
import { trainBPE, BPE, SPECIAL } from '../src/nlp/llm/bpe.js'
import { answerText, questionVariants } from '../src/nlp/llm/format.js'
const VOCAB = +(process.argv[2] || 1000)
const langs = ['ar', 'en']
const entries = langs.flatMap(lang => getTopics(lang).map(t => ({ lang, t, id: lang === 'ar' ? t.id : `${t.id}@en` })))
const texts = entries.flatMap(({ lang, t }) => [t.title, answerText(t, lang), ...questionVariants(t, lang)])
const tok = trainBPE(texts, VOCAB), bpe = new BPE(tok)
const data = entries.map(({ lang, t, id }) => ({
  id, lang, title: bpe.encode(t.title), answer: bpe.encode(answerText(t, lang)),
  questions: questionVariants(t, lang).map(q => bpe.encode(q).slice(0, 28)),
}))
const lens = data.map(d => d.title.length + d.answer.length)
fs.mkdirSync('llm', { recursive: true }); fs.mkdirSync('public/llm', { recursive: true })
fs.writeFileSync('public/llm/tokenizer.json', JSON.stringify(tok))
fs.writeFileSync('llm/dataset.json', JSON.stringify({ vocab: bpe.size, special: SPECIAL.length, topics: data }))
const chars = entries.map(({ t, lang }) => answerText(t, lang).length)
console.log(`vocab=${bpe.size} merges=${tok.merges.length} | entries=${data.length} | tokens (title+answer): max=${Math.max(...lens)} avg=${(lens.reduce((a, b) => a + b, 0) / lens.length).toFixed(0)} | chars/token=${(chars.reduce((a, b) => a + b, 0) / data.reduce((a, d) => a + d.answer.length, 0)).toFixed(2)} | questions/entry avg=${(data.reduce((a, d) => a + d.questions.length, 0) / data.length).toFixed(0)}`)
