import { useCallback, useState } from 'react'
import { useLLM } from './llm/useLLM.js'
import { learn, learnedCount } from './memory.js'
import { llmRespond } from './llm/chat.js'
// منطق الشات المشترك بين صفحة المساعد والمساعد الصوتي: سجل الرسائل + استدعاء (NLP ← LLM ← فحص الأمانة).
export function useChat(onReply) {
  const { llm, error } = useLLM()
  const [msgs, setMsgs] = useState([]), [busy, setBusy] = useState(false), [live, setLive] = useState(''), [temp, setTemp] = useState(0), [taught, setTaught] = useState(learnedCount())
  const send = useCallback(async (q, base = msgs) => {
    q = (q || '').trim(); if (!q || busy || !llm) return null
    const next = [...base, { role: 'user', text: q }]; setMsgs(next); setBusy(true); setLive('')
    let reply
    try { const d = await llmRespond(llm, next, { temperature: temp, onToken: t => setLive(t) }); reply = { role: 'model', ...d, text: d.answer, question: q } }
    catch (e) { reply = { role: 'model', text: 'Error: ' + e.message, mode: 'nlp', lang: 'en' } }
    setMsgs([...next, reply]); setLive(''); setBusy(false); onReply?.(reply); return reply
  }, [llm, busy, msgs, temp, onReply])
  // المستخدم يختار الحالة الصحيحة → المحرك يحفظ (الجملة ← الحالة) ويفهم الكلمات الجديدة لاحقاً بدون تعديل أي قاموس.
  const teach = async (q, id) => { learn(q, id); setTaught(learnedCount()); await send(q, msgs.slice(0, -2)) }
  return { llm, error, msgs, busy, live, temp, setTemp, taught, send, teach, clear: () => setMsgs([]) }
}
