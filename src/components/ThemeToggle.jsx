import { useState } from 'react'
import { Moon, Sun } from 'lucide-react'
import { useLang } from '../i18n/LangContext.jsx'
export default function ThemeToggle() {
  const { L } = useLang()
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'))
  const toggle = () => { const d = !dark; setDark(d); document.documentElement.classList.toggle('dark', d); try { localStorage.setItem('nabd-theme', d ? 'dark' : 'light') } catch { /* التخزين غير متاح */ } }
  return <button onClick={toggle} aria-pressed={dark} aria-label={L('الوضع الليلي', 'Dark mode')} className="grid place-items-center w-10 h-10 rounded-full bg-blush/70 text-burgundy">{dark ? <Sun size={18} /> : <Moon size={18} />}</button>
}
