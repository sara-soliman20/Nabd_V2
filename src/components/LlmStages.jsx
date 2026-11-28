import { useMemo, useState } from 'react'
import { Play } from 'lucide-react'
import { faithfulness, LINE_OK } from '../nlp/llm/chat.js'
import { ID } from '../nlp/llm/llm.js'
import Stage, { Chip, Bar } from './Stage.jsx'
import { useLang } from '../i18n/LangContext.jsx'

const Loading = ({ error }) => { const { L } = useLang(); return <p className="text-sm text-mauve">{error ? L('تعذر تحميل النموذج: شغّل node scripts/llm-build-data.js ثم python3 llm/train.py', 'Could not load the model: run node scripts/llm-build-data.js then python3 llm/train.py') : L('جاري تحميل النموذج...', 'Loading the model…')}</p> }

/** الـ Prompt الذي يُغذّى به النموذج (RAG). topic = الحالة بلغة الرد. */
export function RagStage({ n, q, topic, llm }) {
  const { L } = useLang()
  const ids = useMemo(() => (llm && topic ? llm.promptIds(q, topic.title) : []), [llm, q, topic])
  return (<Stage n={n} title={L('الربط بنموذج اللغة: الاسترجاع ثم التوليد', 'Linking to the language model: retrieve, then generate')} term="RAG — Retrieval-Augmented Generation (with our own LLM)">
    <p className="text-sm">{L('المحرك يفهم السؤال (أي لهجة أو لغة) ويسترجع الحالة الأقرب: ', 'The engine understands the question (any dialect or language) and retrieves the closest case: ')}<b className="text-burgundy">{topic?.title || L('لا شيء', 'none')}</b>{L('. ثم يُبنى الـ Prompt بنفس الصيغة التي تدرّب عليها النموذج، ويكمل النموذج الجواب رمزاً بعد رمز حتى رمز النهاية:', '. The prompt is then built in the same format the model was trained on, and the model completes the answer token by token until the end token:')}</p>
    <p className="rounded-2xl t-butter p-3 code leading-loose" dir="ltr">&lt;bos&gt; &lt;q&gt; <b>{q.slice(0, 60)}</b> &lt;t&gt; <b className="text-burgundy">{topic?.title}</b> &lt;a&gt; <span className="text-mauve">…the model writes the answer… &lt;eos&gt;</span></p>
    {llm && ids.length > 0 && <details className="text-sm"><summary className="cursor-pointer">{L(`الـ Prompt كأرقام (token ids) — ${ids.length} رمز`, `The prompt as numbers (token ids) — ${ids.length} tokens`)}</summary>
      <p className="code mt-2 break-all" dir="ltr">[{ids.join(', ')}]</p><p className="text-xs text-mauve mt-1">1=&lt;bos&gt; 3=&lt;q&gt; 4=&lt;t&gt; 5=&lt;a&gt;. {L('كل رقم يُحوَّل لمتجه (Embedding) ثم يدخل طبقات الـ Transformer.', 'Each number becomes a vector (embedding) and enters the Transformer layers.')}</p></details>}
    <p className="text-xs text-mauve">{L('النموذج صغير جداً ومتخصص ومبني من الصفر، فيكتب من محتوى المكتبة فقط. وفحص «الأمانة» في المرحلة التالية يرفض أي سطر لا يطابق المكتبة.', 'The model is tiny, specialised and built from scratch, so it writes from the library content only. The “faithfulness” check in the next stage rejects any line that does not match the library.')}</p>
  </Stage>)
}

/** Tokenizer BPE. */
export function TokenizerStage({ n, q, llm, error }) {
  const { L } = useLang()
  if (!llm) return <Stage n={n} title="Tokenizer" term="Byte-Pair Encoding (BPE)"><Loading error={error} /></Stage>
  const pieces = llm.bpe.pieces(q), merges = llm.bpe.vocab.length - 6 - [...new Set(llm.bpe.vocab.slice(6).filter(v => v.length === 1))].length
  return (<Stage n={n} title={L('الـ Tokenizer: كيف يقرأ النموذج النص؟', 'The tokenizer: how does the model read text?')} term="Byte-Pair Encoding (BPE)">
    <p className="text-sm">{L(`النموذج لا يفهم الحروف بل أرقاماً. نبدأ بالحروف المفردة ثم نكرر: نعدّ أكثر زوج متجاور تكراراً في نصوص المكتبة (عربي وإنجليزي) ونضمّه كرمز جديد. الناتج مفردات من ${llm.bpe.size} رمز (${merges} دمجاً).`, `The model does not understand letters, only numbers. We start from single characters and repeat: count the most frequent adjacent pair in the library texts (Arabic and English) and merge it into a new token. The result is a vocabulary of ${llm.bpe.size} tokens (${merges} merges).`)}</p>
    <div className="flex gap-2 flex-wrap" dir="auto">{pieces.map((p, i) => <Chip key={i} tone={p.length > 2 ? 'border-burgundy bg-blush/40' : ''}>{p.replaceAll('▁', '⎵').replaceAll('\n', '↵')}</Chip>)}</div>
    <p className="text-xs text-mauve">{L(`${pieces.length} رمز لجملة من ${q.length} حرفاً. العلامة ⎵ = بداية كلمة. لا توجد «كلمة غير معروفة» أبداً لأن أي نص يتفكك في النهاية إلى حروف.`, `${pieces.length} tokens for a sentence of ${q.length} characters. ⎵ marks a word start. There is never an “unknown word” because any text breaks down into characters in the end.`)}</p>
  </Stage>)
}

/** التوليد + Temperature + Perplexity + فحص الأمانة + Attention. */
export function GenerationStage({ n, q, llm, topic, lang, error }) {
  const { L } = useLang()
  const [temp, setTemp] = useState(0), [busy, setBusy] = useState(false), [live, setLive] = useState(''), [res, setRes] = useState(null)
  const att = useMemo(() => { if (!llm || !topic) return null; try { const a = llm.attentionOf(q, topic.title), Ly = a.layers[a.layers.length - 1], m = a.tokens.length
    const avg = Array.from({ length: m }, (_, t) => Ly.reduce((s, h) => s + (h[t] || 0), 0) / Ly.length); return { tokens: a.tokens, avg } } catch { return null } }, [llm, q, topic])
  if (!llm || !topic) return <Stage n={n} title={L('التوليد', 'Generation')} term="Autoregressive decoding"><Loading error={error} /></Stage>
  const run = async () => { setBusy(true); setRes(null); setLive('')
    const g = await llm.generate(q, topic.title, { temperature: temp, onToken: setLive }); setRes({ g, f: faithfulness(g.text, topic, lang), temp }); setLive(''); setBusy(false) }
  const top = att ? att.tokens.map((t, i) => ({ t, w: att.avg[i], i })).filter(x => x.i !== ID.PAD).sort((a, b) => b.w - a.w).slice(0, 6) : []
  const maxA = Math.max(...top.map(x => x.w), 1e-6)
  return (<Stage n={n} title={L('التوليد رمزاً برمز', 'Generating token by token')} term="Autoregressive decoding · temperature · perplexity · faithfulness check">
    <p className="text-sm">{L(`في كل خطوة يحسب النموذج توزيعاً على الـ ${llm.bpe.size} رمزاً (Softmax)، ثم نختار الرمز التالي. عند Temperature = 0 نأخذ الأرجح دائماً، وكلما زادت زادت العشوائية (وقد يبدأ النموذج بـ«الهلوسة»).`, `At each step the model computes a distribution over the ${llm.bpe.size} tokens (softmax), then we pick the next one. At temperature = 0 we always take the most likely; the higher it goes the more random it gets (and the model may start to “hallucinate”).`)}</p>
    <label className="flex items-center gap-2 text-sm" htmlFor="gen-temp">Temperature <b dir="ltr" className="w-8">{temp.toFixed(1)}</b><input id="gen-temp" type="range" min="0" max="1.5" step="0.1" value={temp} onChange={e => setTemp(+e.target.value)} className="flex-1 accent-[#CD3D5C]" /></label>
    <button className="btn" disabled={busy} onClick={run}><Play size={16} aria-hidden="true" />{busy ? L('جاري التوليد...', 'Generating…') : L(`ولّد جواب «${topic.title}»`, `Generate the answer for “${topic.title}”`)}</button>
    {busy && <p className="rounded-2xl t-butter p-3 whitespace-pre-wrap text-sm leading-relaxed" dir="auto">{live || '...'}</p>}
    {res && <div className="space-y-3">
      <p className="rounded-2xl t-butter p-3 text-sm leading-[2.1] whitespace-pre-wrap" dir="auto">{res.g.steps.map((s, i) => <span key={i} title={`${(s.prob * 100).toFixed(0)}%`} className={s.prob < 0.5 ? 'bg-red-200/70 rounded' : s.prob < 0.9 ? 'bg-amber-100 rounded' : ''}>{s.piece.replaceAll('▁', ' ')}</span>)}</p>
      <p className="text-xs text-mauve">{L('التظليل = ثقة النموذج في الرمز: أحمر < 50٪، أصفر < 90٪، بدون تظليل ≥ 90٪ (مرّر المؤشر لرؤية النسبة).', 'Highlight = the model’s confidence in the token: red < 50%, yellow < 90%, none ≥ 90% (hover to see the value).')}</p>
      <div className="grid grid-cols-3 gap-2 text-center text-sm">
        <div className="rounded-2xl t-rose p-2"><div className="text-xl font-bold text-burgundy" dir="ltr">{res.g.perplexity.toFixed(2)}</div>Perplexity</div>
        <div className="rounded-2xl t-rose p-2"><div className="text-xl font-bold text-burgundy">{res.g.ids.length}</div>{L('رمزاً مولَّداً', 'tokens generated')}</div>
        <div className="rounded-2xl t-rose p-2"><div className="text-xl font-bold text-burgundy">{Math.round(res.f.precision * 100)}%</div>{L('أمانة الأسطر', 'line faithfulness')}</div></div>
      <div className="space-y-1 text-sm"><p className="font-bold">{L('فحص الأمانة (Faithfulness):', 'Faithfulness check:')}</p>
        {res.f.lines.map((l, i) => <p key={i} className={l.score >= LINE_OK ? 'text-safe' : 'text-burgundy'} dir="auto">{l.score >= LINE_OK ? '✓' : '✗'} <span className="text-ink">{l.line.slice(0, 80)}{l.line.length > 80 ? '…' : ''}</span> <span dir="ltr" className="text-mauve">({l.score.toFixed(2)})</span></p>)}
        <p className="text-xs text-mauve">{L('كل سطر يُقارَن بأقرب سطر في المكتبة بمسافة التحرير (Edit Distance)، ويُقبل لو التشابه ≥ 98٪ (حتى لا يمرّ خطأ في اسم أو رقم). لو الأمانة < 98٪ يرفض الشات ناتج النموذج ويستخدم القالب.', 'Each line is compared with the closest library line by edit distance and accepted if similarity ≥ 98% (so an error in a name or number cannot slip through). If faithfulness < 98% the chat rejects the model output and uses the template.')}</p></div></div>}
    {top.length > 0 && <div className="space-y-1"><p className="text-sm font-bold">{L('نظرة داخل الـ Attention', 'A look inside attention')} <span className="font-normal text-mauve">{L(`(آخر طبقة، متوسط الـ ${llm.cfg.H} رؤوس، عند الرمز <a> قبل أول كلمة من الجواب)`, `(last layer, average of ${llm.cfg.H} heads, at the <a> token before the first word of the answer)`)}</span></p>
      {top.map(x => <Bar key={x.i} v={x.w / maxA} label={x.t.replaceAll('▁', ' ')} val={`${(x.w * 100).toFixed(0)}%`} />)}
      <p className="text-xs text-mauve">{L('ترى أين «ينظر» النموذج وهو يبدأ الجواب: غالباً إلى عنوان الحالة الذي استرجعه المحرك.', 'You can see where the model “looks” as it starts the answer: usually at the case title the engine retrieved.')}</p></div>}
  </Stage>)
}

/** معلومات التدريب. */
export function TrainingStage({ n, llm, error }) {
  const { L } = useLang()
  if (!llm) return <Stage n={n} title={L('التدريب', 'Training')} term="Training: Cross-Entropy · Backpropagation · Adam"><Loading error={error} /></Stage>
  const m = llm.meta, c = llm.cfg, h = m.history || [], maxL = Math.max(...h.map(x => Math.max(x.train_loss, x.val_loss)), 0.01)
  const rows = [[L('عدد المعاملات', 'Parameters'), m.params.toLocaleString('en')], [L('الطبقات / الرؤوس / بُعد التضمين', 'Layers / heads / embedding size'), `${c.L} / ${c.H} / ${c.d}`], [L('حجم المفردات / طول السياق', 'Vocabulary / context length'), `${c.V} / ${c.ctx}`], [L('خطوات التدريب', 'Training steps'), L(`${m.train.steps} (batch ${m.train.batch}) في ${m.train.seconds} ثانية`, `${m.train.steps} (batch ${m.train.batch}) in ${m.train.seconds} s`)],
    [L('Perplexity على أسئلة لم يرها', 'Perplexity on unseen questions'), m.metrics.val_perplexity.toFixed(2)], [L('دقة التنبؤ بالرمز التالي', 'Next-token accuracy'), `${(m.metrics.token_accuracy * 100).toFixed(1)}%`], [L('حالات تُسترجع حرفياً (greedy)', 'Cases reproduced verbatim (greedy)'), `${Math.round(m.metrics.exact_topics * 100)}%`]]
  return (<Stage n={n} title={L('كيف تدرّب النموذج؟', 'How was the model trained?')} term="Training: Cross-Entropy · Backpropagation · Adam">
    <p className="text-sm">{L('بُني النموذج بـ llm/train.py (numpy فقط، بدون PyTorch ولا نموذج جاهز). الـ Backpropagation مكتوب يدوياً وتحققنا منه بالمشتقات العددية (python3 llm/train.py --gradcheck). الهدف: التنبؤ بالرمز التالي، والخسارة L = −(1/N) Σ log P(tokenᵢ | tokens<ᵢ)، والمُحسّن Adam. تدرّب على العربي والإنجليزي معاً.', 'The model was built with llm/train.py (numpy only: no PyTorch, no pre-trained model). Backpropagation is written by hand and checked against numerical derivatives (python3 llm/train.py --gradcheck). The goal is to predict the next token, with loss L = −(1/N) Σ log P(tokenᵢ | tokens<ᵢ), optimised by Adam. It was trained on Arabic and English together.')}</p>
    <div className="overflow-x-auto"><table className="w-full text-sm min-w-[300px]"><tbody>{rows.map(([k, v]) => <tr key={k} className="border-t border-blush"><td className="py-1.5">{k}</td><td className="font-bold" dir="ltr" style={{ textAlign: 'end' }}>{v}</td></tr>)}</tbody></table></div>
    {h.length > 0 && <div className="space-y-1"><p className="text-sm font-bold">{L('منحنى الخسارة (train / val):', 'Loss curve (train / val):')}</p>{h.filter((_, i) => h.length < 14 || i % Math.ceil(h.length / 12) === 0).map(x => <div key={x.step} className="space-y-0.5"><Bar v={x.train_loss / maxL} label={`${L('خطوة', 'step')} ${x.step} (train)`} val={x.train_loss.toFixed(4)} /><Bar v={x.val_loss / maxL} label="val" val={x.val_loss.toFixed(4)} /></div>)}</div>}
    <p className="text-xs text-mauve"><b>{L('ملاحظة علمية:', 'Scientific note:')}</b> {L('النموذج صغير ومتخصص ومدرَّب على مكتبة نبض فقط، فيحفظ الأجوبة ويصيغها حسب الحالة المسترجعة؛ لا يعرف شيئاً خارجها. لذلك فهم اللهجات واللغات يتم في محرك NLP الذي فوقه (قاموس لهجات، عربيزي، n-gram حروف)، ونضع بعده فحص الأمانة.', 'The model is small, specialised and trained on the Nabd library only, so it memorises the answers and phrases them for the retrieved case; it knows nothing outside it. That is why understanding dialects and languages happens in the NLP engine above it (dialect lexicon, Arabizi, character n-grams), and a faithfulness check follows it.')}</p>
  </Stage>)
}
