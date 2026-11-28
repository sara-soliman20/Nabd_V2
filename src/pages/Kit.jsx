import { useEffect, useState } from 'react'
import { Check, Briefcase } from 'lucide-react'
import { useLang } from '../i18n/LangContext.jsx'
import { useContent } from '../i18n/useContent.js'
import { kitGroups } from '../data/kit.js'
const KEY = 'nabd-kit'
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {} } catch (e) { return {} } }
const tones = ['t-rose', 't-mint', 't-sky', 't-lilac', 't-butter', 't-peach']
// نخزّن التحديد بفهرس العنصر (g-i) حتى يبقى كما هو عند تبديل اللغة.
export default function Kit() {
  const { L } = useLang(); const { kit } = useContent()
  const [done, setDone] = useState(load)
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(done)) } catch (e) { /* التخزين غير متاح */ } }, [done])
  const keys = kitGroups.flatMap((g, gi) => g.items.map((_, ii) => `${gi}-${ii}`)); const n = keys.filter(k => done[k]).length
  const pct = Math.round(n / keys.length * 100), R = 34, C = 2 * Math.PI * R
  const toggle = k => setDone(d => ({ ...d, [k]: !d[k] }))
  return (<div className="max-w-3xl mx-auto p-4 space-y-4">
    <section className="kit-hero">
      <div className="kit-ring"><svg viewBox="0 0 80 80" width="88" height="88"><circle cx="40" cy="40" r={R} className="ring-bg" /><circle cx="40" cy="40" r={R} className="ring-fg" strokeDasharray={C} strokeDashoffset={C * (1 - n / keys.length)} transform="rotate(-90 40 40)" /></svg><b>{pct}%</b></div>
      <div className="min-w-0 space-y-1"><h1 className="text-xl font-bold flex items-center gap-2"><Briefcase size={20} className="text-burgundy" />{L('حقيبة الإسعافات المنزلية', 'Home first-aid kit')}</h1>
        <p className="text-sm font-semibold text-burgundy">{L(`اكتمل ${n} من ${keys.length}`, `${n} of ${keys.length} done`)}</p>
        <p className="text-xs text-mauve leading-relaxed">{L('علّم على ما لديك بالفعل، وأكمل الباقي. احفظ الحقيبة في مكان معروف لكل أفراد الأسرة وراجع تواريخ الصلاحية كل 6 أشهر.', 'Tick what you already have and complete the rest. Keep the kit somewhere everyone in the family knows, and check expiry dates every 6 months.')}</p></div></section>
    {kit.map((g, gi) => { const c = g.items.filter((_, ii) => done[`${gi}-${ii}`]).length
      return (<details key={gi} open className="kit-group">
        <summary className="kit-head"><span className={`kit-badge ${tones[gi % 6]}`}>{gi + 1}</span><h2 className="flex-1 font-bold text-base">{g.title}</h2><span className="kit-count">{c}/{g.items.length}</span><span className="stage-chev" aria-hidden="true">⌄</span></summary>
        <ul className="kit-list">{g.items.map((item, ii) => { const k = `${gi}-${ii}`, on = !!done[k]
          return <li key={k}><button type="button" role="checkbox" aria-checked={on} onClick={() => toggle(k)} className={`kit-item ${on ? 'on' : ''}`}><span className="kit-box">{on && <Check size={14} strokeWidth={3} />}</span><span className="text-start">{item}</span></button></li> })}</ul></details>) })}
    <p className="text-sm about-notice">{L('الأدوية والجرعات تختلف حسب العمر والوزن والحالة الصحية؛ استشر الصيدلي أو الطبيب قبل تجهيزها أو استخدامها.', 'Medicines and doses differ by age, weight and health; ask a pharmacist or doctor before preparing or using them.')}</p>
    <div className="text-center"><button className="text-burgundy text-sm font-bold" onClick={() => setDone({})}>{L('مسح التحديدات', 'Clear ticks')}</button></div></div>)
}
