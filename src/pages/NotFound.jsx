import { Link } from 'react-router-dom'
import { useLang } from '../i18n/LangContext.jsx'
export default function NotFound() {
  const { L } = useLang()
  return <div className="p-10 text-center space-y-4"><div className="text-6xl">🩹</div><h1 className="text-3xl font-bold">{L('الصفحة غير موجودة', 'Page not found')}</h1><p className="text-mauve">{L('قد يكون الرابط خاطئاً.', 'The link may be wrong.')}</p><Link className="btn" to="/">{L('الرئيسية', 'Home')}</Link></div>
}
