import { NavLink } from 'react-router-dom'
import { Home, BookOpen, Bot, Mic, Phone } from 'lucide-react'
import { useLang } from '../i18n/LangContext.jsx'
// شريط تنقل سفلي عائم لشاشات الموبايل. الزر الأوسط اتصال مباشر بالإسعاف.
const Ico = ({ icon: Icon, on }) => <Icon size={20} strokeWidth={on ? 2.6 : 2} aria-hidden="true" />
export default function BottomNav() {
  const { L } = useLang()
  const items = [['/', L('الرئيسية', 'Home'), Home], ['/library', L('الإسعافات', 'First aid'), BookOpen], null, ['/assistant', L('المساعد', 'Assistant'), Bot], ['/voice', L('الصوتي', 'Voice'), Mic]]
  return (<div className="bottom-nav-wrap md:hidden fixed bottom-0 inset-x-0 z-30"><nav aria-label={L('التنقل السريع', 'Quick navigation')} className="bottom-nav max-w-lg mx-auto">
    <ul className="grid grid-cols-5 items-end">{items.map(it => it
      ? <li key={it[0]}><NavLink to={it[0]} end={it[0] === '/'} className={({ isActive }) => `flex flex-col items-center gap-0.5 py-2.5 text-xs ${isActive ? 'text-burgundy font-bold' : 'text-mauve'}`}>{({ isActive }) => <>
        <span className={`grid place-items-center w-11 h-7 rounded-full transition ${isActive ? 'bg-blush' : ''}`}><Ico icon={it[2]} on={isActive} /></span><span>{it[1]}</span></>}</NavLink></li>
      : <li key="call" className="flex justify-center"><a href="tel:123" aria-label={L('اتصل بالإسعاف 123', 'Call ambulance 123')} className="-mt-6 flex flex-col items-center justify-center w-16 h-16 rounded-full bg-burgundy text-white shadow-lg ring-4 ring-white ring-pulse"><Phone size={21} aria-hidden="true" /><span className="text-xs font-bold leading-none mt-0.5">123</span></a></li>)}</ul></nav></div>)
}
