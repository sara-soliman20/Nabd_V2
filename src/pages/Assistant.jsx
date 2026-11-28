import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import NlpChat from '../components/NlpChat.jsx'
import MedicalDisclaimer from '../components/MedicalDisclaimer.jsx'
import { useContent, tints } from '../i18n/useContent.js'
import { useLang } from '../i18n/LangContext.jsx'

function TopicResult({ t }) {
  const { L } = useLang(); const { sev } = useContent()
  return (<div className="card space-y-2"><div className="flex items-center justify-between gap-2"><h3 className="font-bold text-lg">{t.icon} {t.title}</h3>
    <span className="tag bg-blush text-burgundy">{sev(t.severity)}</span></div>
    <p className="text-sm text-mauve">{t.summary}</p>
    <ol className="list-decimal ps-6 text-sm space-y-1">{t.steps.slice(0, 3).map((s, i) => <li key={i}>{s}</li>)}</ol>
    <Link to={`/library/${t.id}`} className="btn">{L('كل الخطوات والتفاصيل', 'All steps and details')}</Link></div>)
}

function Wizard() {
  const { L } = useLang(); const { topics, triage: nodes } = useContent()
  const [path, setPath] = useState(['start']); const [result, setResult] = useState(null)
  const node = nodes[path[path.length - 1]]
  const pick = o => o.result ? setResult(o.result) : setPath([...path, o.next])
  const back = () => { if (result) setResult(null); else if (path.length > 1) setPath(path.slice(0, -1)) }
  const reset = () => { setPath(['start']); setResult(null) }
  if (result) return (<div className="space-y-3">
    <div className={`card ${result.call ? '!bg-burgundy !text-white !border-0' : 't-rose'} space-y-3`}>
      <h2 className="text-xl font-bold">{result.title}</h2><p>{result.text}</p>
      {result.call && <a href="tel:123" className="inline-block rounded-full bg-white text-burgundy px-6 py-3 font-bold">{L('اتصل بالإسعاف 123', 'Call ambulance 123')}</a>}</div>
    <div className="grid gap-3">{result.topics.map(id => <TopicResult key={id} t={topics.find(x => x.id === id)} />)}</div>
    <div className="flex gap-3"><button className="btn-soft bg-white text-burgundy border border-burgundy/30" onClick={back}>{L('رجوع', 'Back')}</button><button className="btn" onClick={reset}>{L('تقييم جديد', 'New check')}</button></div></div>)
  return (<div className="card space-y-4"><div className="text-sm text-mauve">{L('الخطوة', 'Step')} {path.length}</div>
    <h2 className="text-xl font-bold">{node.q}</h2>{node.hint && <p className="text-sm text-mauve">{node.hint}</p>}
    <div className="grid gap-2">{node.options.map(o => <button key={o.label} onClick={() => pick(o)} className="text-start rounded-2xl border-2 border-blush bg-white p-4 hover:border-burgundy hover:bg-blush/40 transition">{o.label}</button>)}</div>
    {path.length > 1 && <button className="text-burgundy text-sm font-bold" onClick={back}>{L('رجوع', 'Back')}</button>}</div>)
}

export default function Assistant() {
  const { L } = useLang(); const nav = useNavigate(); const [params, setParams] = useSearchParams()
  const tab = params.get('tab') === 'triage' ? 'triage' : 'chat'
  const tabs = [['chat', L('الشات الذكي (LLM)', 'AI chat (LLM)')], ['triage', L('تقييم سريع خطوة بخطوة', 'Quick step-by-step check')]]
  return (<div className="max-w-3xl mx-auto p-4 space-y-3"><div className="flex items-center gap-3"><span className="sticker !w-11 !h-11 !text-2xl t-rose">🤖</span><h1 className="text-2xl font-bold">{L('المساعد الذكي', 'AI assistant')}</h1></div>
    <details className="soft-note"><summary>{L('إزاي بيشتغل؟', 'How does it work?')}</summary><p className="mt-2">{L('اكتب بالعامية المصرية أو أي لهجة عربية أو بالإنجليزية. محرك NLP مبني من الصفر يفهم كلامك ويسترجع الحالة، ونموذج لغة (LLM) صغير مبني ومدرَّب من الصفر يكتب الرد، وكله يعمل داخل جهازك بدون إنترنت. لو الحالة خطيرة اتصل بالإسعاف أولاً.', 'Write in Egyptian Arabic, any Arabic dialect, or English. An NLP engine built from scratch understands you and retrieves the case, then a small LLM built and trained from scratch writes the reply, all on your device with no internet. If it is serious, call the ambulance first.')}</p></details>
    <div className="seg" role="tablist">{tabs.map(([k, l]) => <button key={k} role="tab" aria-selected={tab === k} onClick={() => setParams(k === 'chat' ? {} : { tab: k })}>{l}</button>)}</div>
    {tab === 'chat' ? <NlpChat onAnalyze={q => nav(`/nlp?tab=lab&q=${encodeURIComponent(q)}`)} /> : <Wizard />}<MedicalDisclaimer /></div>)
}
