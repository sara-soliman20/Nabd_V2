import { useLang } from '../i18n/LangContext.jsx'
export default function Logo({ className = 'h-12', small = false }) {
  const { L } = useLang()
  return <img src={small ? '/logo-sm.png' : '/logo.png'} alt={L('شعار نبض — الإسعافات الأولية', 'Nabd logo — first aid')} className={`w-auto select-none ${className}`} draggable="false" />
}
