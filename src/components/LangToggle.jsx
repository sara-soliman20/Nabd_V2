import { Languages } from 'lucide-react'
import { useLang } from '../i18n/LangContext.jsx'
export default function LangToggle() {
  const { lang, setLang } = useLang()
  return <button onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')} aria-label={lang === 'ar' ? 'Switch to English' : 'التبديل إلى العربية'} className="inline-flex items-center gap-1.5 h-10 px-3 rounded-full bg-blush/70 text-burgundy font-bold text-sm"><Languages size={16} aria-hidden="true" />{lang === 'ar' ? 'EN' : 'عربي'}</button>
}
