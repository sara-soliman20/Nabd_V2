import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search } from 'lucide-react'
import FirstAidCard from '../components/FirstAidCard.jsx'
import { useContent } from '../i18n/useContent.js'
import { useLang } from '../i18n/LangContext.jsx'
import { norm } from '../utils/arabic.js'
const haystack = t => norm([t.title, t.summary, ...t.keywords].join(' '))
export default function Library() {
  const { L } = useLang(); const { topics, categories, cat } = useContent()
  const [params, setParams] = useSearchParams(); const [q, setQ] = useState('')
  const cur = categories.includes(params.get('cat')) ? params.get('cat') : 'all'
  const setCat = c => c === 'all' ? setParams({}) : setParams({ cat: c })
  const words = norm(q).split(' ').filter(Boolean)
  const list = topics.filter(t => (cur === 'all' || t.category === cur) && words.every(w => haystack(t).includes(w)))
  return (<div className="max-w-6xl mx-auto p-4 space-y-4"><h1 className="text-3xl font-bold">{L('مكتبة الإسعافات الأولية', 'First-aid library')}</h1>
    <div className="relative"><Search size={18} className="absolute top-1/2 -translate-y-1/2 start-4 text-mauve" aria-hidden="true" />
      <input value={q} onChange={e => setQ(e.target.value)} placeholder={L('ابحث عن حالة... (مثال: حرق، عقرب، اختناق)', 'Search a topic… (e.g. burn, scorpion, choking)')} aria-label={L('بحث', 'Search')} className="input !ps-11 !rounded-full" /></div>
    <div className="flex gap-2 flex-wrap">{['all', ...categories].map(c => <button key={c} onClick={() => setCat(c)} aria-pressed={cur === c} className={`chip ${cur === c ? 'on' : ''}`}>{c === 'all' ? L('الكل', 'All') : cat(c)}</button>)}</div>
    {list.length ? <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">{list.map(t => <FirstAidCard key={t.id} topic={t} />)}</div>
      : <p className="text-mauve">{L('لا توجد نتائج مطابقة. جرّب كلمة أخرى أو اسأل المساعد الذكي.', 'No matching results. Try another word or ask the AI assistant.')}</p>}</div>)
}
