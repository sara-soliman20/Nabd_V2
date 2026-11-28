import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Send, Trash2, Cpu, ShieldCheck, ShieldAlert, Sparkles } from 'lucide-react'
import { useChat } from '../nlp/useChat.js'
import { useLang } from '../i18n/LangContext.jsx'
const rich = t => String(t).split(/\*\*(.+?)\*\*/g).map((p, i) => (i % 2 ? <strong key={i}>{p}</strong> : p))
const suggestions = {
  ar: ['طفل بيتخنق ومش عارف يتنفس', 'اتحرقت بميه سخنه', 'ابني بيرتعش وعينه قلبت', 'خشمه ينزف دم', 'عقرب قرصتني', 'حد وقع ومش بيتنفس'],
  en: ['a child is choking and cannot breathe', 'I burned my hand with hot water', 'someone collapsed and is not breathing', 'severe bleeding from a deep cut', 'a scorpion stung my son', '3ayez a3raf 7ar2 bel maya'],
}
// شات نبض: محرك NLP (فهم + استرجاع) ثم LLM بنيناه من الصفر يكتب الجواب. يعمل بالكامل داخل الجهاز بدون خادم وبدون إنترنت.
export default function NlpChat({ onAnalyze }) {
  const { L, lang } = useLang()
  const { llm, error, msgs, busy, live, temp, setTemp, taught, send, teach, clear } = useChat()
  const [text, setText] = useState(''), box = useRef(null)
  useEffect(() => { const el = box.current; el && el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' }) }, [msgs, live])
  const go = async v => { const q = (v ?? text); setText(''); await send(q) }
  return (<div className="chat-card space-y-3">
    <p className="chat-pill"><Cpu size={14} aria-hidden="true" />
      {error ? L('تعذر تحميل نموذج اللغة (public/llm). شغّل: node scripts/llm-build-data.js ثم python3 llm/train.py', 'Could not load the language model (public/llm). Run: node scripts/llm-build-data.js then python3 llm/train.py')
        : llm ? L(`LLM مبني من الصفر (${llm.meta.params.toLocaleString('en')} معامل، ${llm.cfg.L} طبقات Transformer) يعمل داخل جهازك بدون إنترنت.`, `An LLM built from scratch (${llm.meta.params.toLocaleString('en')} parameters, ${llm.cfg.L} Transformer layers) running on your device, offline.`) : L('جاري تحميل النموذج...', 'Loading the model…')}</p>
    <div ref={box} className="chat-box space-y-3" aria-live="polite">
      {!msgs.length && <div className="space-y-3 text-center py-6"><div className="sticker mx-auto !w-20 !h-20 !text-5xl t-rose pulse-soft">💗</div><p className="font-bold text-lg">{L("أهلاً، أنا نبض","Hi, I am Nabd")}</p>
        <p className="text-mauve">{L('اوصف الحالة بالعامية المصرية أو أي لهجة أو بالإنجليزية (حتى بالعربيزي)، أو اختر مثالاً:', 'Describe the situation in Egyptian Arabic, any dialect, English (even Arabizi), or pick an example:')}</p>
        <div className="flex gap-2 flex-wrap justify-center">{suggestions[lang].map(s => <button key={s} className="chip" disabled={!llm} onClick={() => go(s)}>{s}</button>)}</div></div>}
      {msgs.map((m, i) => { const mine = m.role === 'user', f = m.llm?.faithfulness, rtl = /[ء-ي]/.test(m.text)
        return <div key={i} className={`flex items-end gap-2 ${mine ? 'justify-start' : 'justify-end'} pop`}>{!mine && <span className="bot-av">💗</span>}<div dir={rtl ? 'rtl' : 'ltr'} className={`max-w-[92%] sm:max-w-[85%] p-3 sm:p-4 ${mine ? 'bubble-me' : 'bubble-bot'}`}>
          {m.emergency && <a href="tel:123" className="block mb-3 rounded-2xl bg-burgundy text-white text-center font-bold p-3">🚨 {m.lang === 'en' ? 'This may be an emergency: call the ambulance 123' : 'حالة قد تكون طارئة: اتصل بالإسعاف 123'}</a>}
          <p className="whitespace-pre-wrap leading-relaxed break-words">{rich(m.text)}</p>
          {m.sources?.length > 0 && <div className="mt-3 pt-3 border-t border-blush text-sm flex gap-x-3 gap-y-1 flex-wrap"><span className="text-mauve">{m.lang === 'en' ? 'Sources:' : 'المصادر:'}</span>{m.sources.map(s => <Link key={s.id} to={`/library/${s.id}`} className="underline text-burgundy">{s.title}</Link>)}</div>}
          {!mine && m.suggestions?.length > 0 && m.question && <div className="mt-3 pt-3 border-t border-blush space-y-2"><p className="text-sm">{m.lang === 'en' ? 'Which case do you mean? Pick it and I will learn it for next time:' : 'قصدك أنهي حالة؟ اختار وهتعلّمها وأفهمها المرة الجاية:'}</p>
            <div className="flex gap-2 flex-wrap">{m.suggestions.map(s => <button key={s.id} className="chip" disabled={busy} onClick={() => teach(m.question, s.id)}>{s.title}</button>)}</div></div>}
          {!mine && m.mode && <div className="text-xs text-mauve mt-2 space-y-1">
            {m.mode === 'llm' ? <p className="flex items-center gap-1 flex-wrap"><ShieldCheck size={13} aria-hidden="true" />{L(`كتبه نموذج اللغة (Perplexity ${m.llm.perplexity.toFixed(2)}، ${m.llm.ids.length} رمز) وطابقته المكتبة ${Math.round(f.precision * 100)}٪.`, `Written by the language model (perplexity ${m.llm.perplexity.toFixed(2)}, ${m.llm.ids.length} tokens), ${Math.round(f.precision * 100)}% matched the library.`)}</p>
              : <p className="flex items-center gap-1 flex-wrap">{m.via === 'fallback' ? <ShieldAlert size={13} aria-hidden="true" /> : <Cpu size={13} aria-hidden="true" />}{m.note || L('رد من محرك NLP (تحية/خارج النطاق/سؤال متابعة).', 'Reply from the NLP engine (greeting / out of scope / follow-up).')}</p>}
            {m.analysis && <p className="flex items-center gap-1 flex-wrap"><Sparkles size={13} aria-hidden="true" />{L('اللغة المكتشفة', 'Detected')}: <b>{{ arabic: L('عربي', 'Arabic'), arabizi: L('عربيزي', 'Arabizi'), latin: L('إنجليزي', 'English') }[m.analysis.script]}</b>{m.analysis.script === 'arabizi' && <span dir="rtl"> → {m.analysis.text}</span>}</p>}
            {m.question && onAnalyze && <button className="underline text-burgundy" onClick={() => onAnalyze(m.question)}>{L('شوف المعالجة خطوة بخطوة', 'See the processing step by step')}</button>}</div>}
        </div></div> })}
      {busy && <div className="flex justify-end"><div className="max-w-[92%] bubble-bot p-3 whitespace-pre-wrap leading-relaxed">{live ? rich(live) : <span className="animate-pulse text-mauve">{L('النموذج بيكتب...', 'The model is writing…')}</span>}</div></div>}
    </div>
    {taught > 0 && <p className="text-xs text-mauve">🧠 {L(`اتعلّمت ${taught} جملة من اختياراتك (محفوظة في جهازك).`, `Learned ${taught} sentences from your choices (stored on your device).`)}</p>}
    <details className="soft-note"><summary>{L("إعدادات متقدمة","Advanced")}</summary><label className="text-xs text-mauve flex items-center gap-2 mt-2" htmlFor="nlp-temp">{L('درجة العشوائية (Temperature)', 'Temperature')}: <b dir="ltr">{temp.toFixed(1)}</b>
      <input id="nlp-temp" type="range" min="0" max="1.5" step="0.1" value={temp} onChange={e => setTemp(+e.target.value)} className="flex-1 accent-[#CD3D5C]" />
      <span>{temp === 0 ? L('ثابت', 'steady') : temp > 0.8 ? L('قد يهلوس', 'may hallucinate') : L('متنوع', 'varied')}</span></label></details>
    <form onSubmit={e => { e.preventDefault(); go() }} className="composer">
      <input value={text} maxLength={300} onChange={e => setText(e.target.value)} placeholder={L('اوصف الحالة بأي لهجة أو لغة...', 'Describe the situation in any dialect or language…')} aria-label={L('سؤالك', 'Your question')} className="composer-input" />
      <button className="send-btn" disabled={busy || !text.trim() || !llm} aria-label={L('إرسال', 'Send')}><Send size={18} className="rtl:-scale-x-100" /></button></form>
    <div className="flex items-center justify-between gap-2 text-sm"><p className="text-mauve">{L('لو الحالة خطيرة: اتصل بالإسعاف', 'If it is serious: call the ambulance')} <a href="tel:123" className="font-bold underline text-burgundy">123</a> {L('فوراً.', 'now.')}</p>
      {msgs.length > 0 && !busy && <button onClick={clear} className="inline-flex items-center gap-1 text-mauve underline shrink-0"><Trash2 size={14} aria-hidden="true" />{L('محادثة جديدة', 'New chat')}</button>}</div>
  </div>)
}