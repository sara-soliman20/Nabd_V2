import { Link } from 'react-router-dom'
import { Phone, ListChecks } from 'lucide-react'
import { useLang } from '../i18n/LangContext.jsx'
export default function EmergencyCard() {
  const { L } = useLang()
  return (<section className="sos-card space-y-3"><h2 className="text-lg font-bold flex items-center gap-2">🚨 {L('في حالة طوارئ؟', 'In an emergency?')}</h2>
    <p className="text-white/90 text-sm">{L('اتصل بالإسعاف أولاً، ثم اتبع الخطوات بهدوء.', 'Call the ambulance first, then follow the steps calmly.')}</p>
    <div className="flex gap-2 flex-wrap"><a href="tel:123" className="inline-flex items-center gap-2 rounded-full bg-white text-burgundy px-5 py-3 font-bold shadow"><Phone size={18} aria-hidden="true" />{L('اتصل بالإسعاف 123', 'Call ambulance 123')}</a>
      <Link to="/assistant?tab=triage" className="inline-flex items-center gap-2 rounded-full bg-white/20 text-white px-5 py-3 font-bold border border-white/40"><ListChecks size={18} aria-hidden="true" />{L('تقييم سريع', 'Quick check')}</Link></div></section>)
}
