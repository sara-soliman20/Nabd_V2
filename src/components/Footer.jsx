import { Link } from 'react-router-dom'
import Logo from './Logo.jsx'
import MedicalDisclaimer from './MedicalDisclaimer.jsx'
import { useLang } from '../i18n/LangContext.jsx'
export default function Footer() {
  const { L } = useLang()
  return (<footer className="mt-12 bg-white/70 border-t border-blush"><div className="max-w-6xl mx-auto p-6 space-y-4">
    <div className="flex flex-wrap items-center justify-between gap-4"><Logo className="h-14" small />
      <nav className="flex gap-4 flex-wrap text-sm text-mauve"><Link to="/library">{L('الإسعافات الأولية', 'First aid')}</Link><Link to="/assistant">{L('المساعد الذكي', 'AI assistant')}</Link><Link to="/voice">{L('الصوتي', 'Voice')}</Link><Link to="/quiz">{L('اختبر معلوماتك', 'Quiz')}</Link><Link to="/kit">{L('حقيبة الإسعاف', 'First-aid kit')}</Link><Link to="/nlp">{L('مختبر NLP', 'NLP lab')}</Link><Link to="/emergency">{L('الطوارئ', 'Emergency')}</Link><Link to="/about">{L('عن نبض', 'About')}</Link></nav></div>
    <MedicalDisclaimer /><p className="text-sm text-mauve">{L('نبض', 'Nabd')} © {new Date().getFullYear()} — {L('منصة للإسعافات الأولية بالعربية والإنجليزية.', 'Bilingual first-aid platform (Arabic · English).')}</p></div></footer>)
}
