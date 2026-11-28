import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, X } from 'lucide-react'
import { useContent } from '../i18n/useContent.js'
import { useLang } from '../i18n/LangContext.jsx'
const shuffle = a => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]] } return b }
const build = (bank, n) => shuffle(bank).slice(0, n).map(q => ({ ...q, opts: shuffle(q.options.map((t, i) => ({ t, ok: i === q.answer }))) }))
const letters = ['أ', 'ب', 'ج', 'د', 'هـ']
export default function Quiz() {
  const { L } = useLang(); const { quiz: bank } = useContent()
  const [qs, setQs] = useState(null); const [i, setI] = useState(0); const [sel, setSel] = useState(null); const [score, setScore] = useState(0); const [wrong, setWrong] = useState([])
  const start = n => { setQs(build(bank, n)); setI(0); setSel(null); setScore(0); setWrong([]) }
  if (!qs) return (<div className="max-w-md mx-auto p-4"><div className="quiz-hero space-y-4"><div className="sticker mx-auto !w-20 !h-20 !text-5xl t-butter pulse-soft">📝</div><h1 className="text-2xl font-bold">{L('اختبر معلوماتك', 'Test yourself')}</h1>
    <p className="text-mauve text-sm leading-relaxed">{L('أسئلة اختيار من متعدد مع شرح لكل إجابة. اختر عدد الأسئلة:', 'Multiple-choice questions with an explanation for each answer. Choose how many:')}</p>
    <div className="grid grid-cols-3 gap-3">{[5, 10, 20].map(n => <button key={n} className="quiz-count" onClick={() => start(n)}><b className="text-2xl">{n}</b><span className="text-xs">{L('أسئلة', 'questions')}</span></button>)}</div>
    <p className="text-xs text-mauve">{L(`بنك الأسئلة يضم ${bank.length} سؤالاً، وتتغير الأسئلة وترتيب الإجابات في كل مرة.`, `The bank has ${bank.length} questions; the questions and answer order change every time.`)}</p></div></div>)
  if (i >= qs.length) { const pct = Math.round(score / qs.length * 100)
    return (<div className="max-w-md mx-auto p-4 space-y-4"><div className="quiz-hero space-y-3"><div className="text-6xl">{pct >= 80 ? '🏆' : pct >= 50 ? '👍' : '📚'}</div>
      <div className="quiz-score"><b>{pct}%</b></div><h1 className="text-xl font-bold">{L(`نتيجتك: ${score} من ${qs.length}`, `Your score: ${score} of ${qs.length}`)}</h1>
      <p className="text-sm text-mauve">{pct >= 80 ? L('ممتاز! معلوماتك قوية.', 'Excellent! Your knowledge is strong.') : pct >= 50 ? L('جيد، وراجع الحالات أدناه لتثبيت المعلومة.', 'Good. Review the items below to make it stick.') : L('راجع المكتبة ثم أعد المحاولة، فالتكرار يثبّت المعرفة.', 'Review the library and try again; repetition builds memory.')}</p></div>
      {wrong.length > 0 && <div className="em-card space-y-3"><h2 className="font-bold">{L('للمراجعة', 'To review')}</h2>{wrong.map(q => <div key={q.q} className="rounded-2xl bg-blush/40 p-3 space-y-1"><p className="font-semibold text-sm">{q.q}</p><p className="text-xs text-mauve leading-relaxed">{q.explain}</p><Link className="text-burgundy text-xs font-bold" to={`/library/${q.topic}`}>{L('اقرأ الموضوع', 'Read the topic')}</Link></div>)}</div>}
      <div className="flex gap-3 justify-center"><button className="btn" onClick={() => start(qs.length)}>{L('أعد الاختبار', 'Retake')}</button><button className="btn-soft bg-white text-burgundy border border-burgundy/30" onClick={() => setQs(null)}>{L('تغيير العدد', 'Change number')}</button></div></div>) }
  const q = qs[i]
  const choose = o => { if (sel) return; setSel(o); if (o.ok) setScore(s => s + 1); else setWrong(w => [...w, q]) }
  return (<div className="max-w-md mx-auto p-4 space-y-3"><div className="flex justify-between items-center text-sm"><span className="chip">{L(`السؤال ${i + 1} من ${qs.length}`, `Question ${i + 1} of ${qs.length}`)}</span><span className="chip">⭐ {score}</span></div>
    <div className="bar"><i style={{ width: `${((i + (sel ? 1 : 0)) / qs.length) * 100}%` }} /></div>
    <div className="em-card space-y-4"><h2 className="text-lg font-bold leading-relaxed">{q.q}</h2>
      <div className="grid gap-2">{q.opts.map((o, k) => { const show = !!sel
        const st = !show ? '' : o.ok ? 'right' : sel === o ? 'wrongo' : 'dim'
        return <button key={o.t} disabled={show} onClick={() => choose(o)} className={`quiz-opt ${st}`}><span className="quiz-l">{show && o.ok ? <Check size={15} strokeWidth={3} /> : show && sel === o ? <X size={15} strokeWidth={3} /> : letters[k]}</span><span className="text-start flex-1">{o.t}</span></button> })}</div>
      {sel && <div className="rounded-2xl t-butter p-4 space-y-2 pop"><p className="font-bold">{sel.ok ? L('إجابة صحيحة 👏', 'Correct 👏') : L('ليست الإجابة الصحيحة', 'Not the right answer')}</p><p className="text-sm leading-relaxed">{q.explain}</p>
        <button className="btn w-full justify-center" onClick={() => { setI(i + 1); setSel(null) }}>{i + 1 === qs.length ? L('عرض النتيجة', 'See result') : L('السؤال التالي', 'Next question')}</button></div>}</div></div>)
}
