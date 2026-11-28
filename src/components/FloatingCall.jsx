import { Phone } from 'lucide-react'
import { useLang } from '../i18n/LangContext.jsx'
export default function FloatingCall() {
  const { L } = useLang()
  return <a href="tel:123" aria-label={L('اتصل بالإسعاف 123', 'Call ambulance 123')} className="fab hidden md:flex fixed end-4 z-30 items-center gap-2 rounded-full bg-burgundy text-white px-5 py-3 shadow-lg font-bold hover:opacity-90 ring-pulse"><Phone size={18} /> 123</a>
}
