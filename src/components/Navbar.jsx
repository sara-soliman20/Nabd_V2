import { useEffect, useState } from 'react'
import { NavLink, Link } from 'react-router-dom'
import { Menu, X, Siren, Home, HeartPulse, Bot, Mic, ClipboardCheck, Briefcase, PlayCircle, FlaskConical, Info } from 'lucide-react'
import ThemeToggle from './ThemeToggle.jsx'
import LangToggle from './LangToggle.jsx'
import Logo from './Logo.jsx'
import { useLang } from '../i18n/LangContext.jsx'
export default function Navbar({ startOpen = false }) {
  const { L } = useLang(); const [open, setOpen] = useState(startOpen)
  const links = [['/', L('الرئيسية', 'Home'), Home, 't-rose'], ['/library', L('الإسعافات', 'First aid'), HeartPulse, 't-peach'], ['/assistant', L('المساعد الذكي', 'AI assistant'), Bot, 't-lilac'], ['/voice', L('الصوتي', 'Voice'), Mic, 't-sky'], ['/quiz', L('اختبار', 'Quiz'), ClipboardCheck, 't-butter'], ['/kit', L('الحقيبة', 'Kit'), Briefcase, 't-mint'], ['/videos', L('فيديوهات', 'Videos'), PlayCircle, 't-lilac'], ['/nlp', L('مختبر NLP', 'NLP lab'), FlaskConical, 't-sky'], ['/about', L('عن نبض', 'About'), Info, 't-rose']]
  useEffect(() => { const k = e => e.key === 'Escape' && setOpen(false); window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k) }, [])
  return (<header className="top sticky top-0 z-20">
    <div className="max-w-6xl mx-auto flex items-center justify-between gap-3 p-3">
      <Link to="/" className="flex items-center gap-2" onClick={() => setOpen(false)} aria-label={L('نبض - الرئيسية', 'Nabd — home')}><Logo className="h-11" small /></Link>
      {open && <button className="xl:hidden nav-backdrop" aria-label={L('إغلاق', 'Close')} onClick={() => setOpen(false)} />}
      <nav id="main-nav" aria-label={L('القائمة الرئيسية', 'Main menu')} className={`${open ? 'grid' : 'hidden'} xl:flex nav-sheet`}>
        {links.map(([to, label, Icon, tone]) => <NavLink key={to} to={to} end={to === '/'} onClick={() => setOpen(false)}
          className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}><span className={`nav-ic ${tone}`}><Icon size={18} /></span><span>{label}</span></NavLink>)}
        <Link to="/emergency" onClick={() => setOpen(false)} className="nav-sos sm:hidden"><Siren size={18} /> {L('طوارئ 123', 'SOS 123')}</Link>
      </nav>
      <div className="flex items-center gap-2">
        <LangToggle /><ThemeToggle />
        <Link to="/emergency" onClick={() => setOpen(false)} className="hidden sm:inline-flex items-center gap-1 rounded-full bg-burgundy text-white px-4 h-10 text-sm font-bold whitespace-nowrap"><Siren size={16} /> {L('طوارئ 123', 'SOS 123')}</Link>
        <button className="xl:hidden grid place-items-center w-10 h-10 rounded-full bg-blush/70" aria-label={L('القائمة', 'Menu')} aria-expanded={open} aria-controls="main-nav" onClick={() => setOpen(!open)}>{open ? <X size={20} /> : <Menu size={20} />}</button>
      </div>
    </div></header>)
}
