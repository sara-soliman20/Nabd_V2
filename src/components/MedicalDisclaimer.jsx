import { useLang } from '../i18n/LangContext.jsx'
export default function MedicalDisclaimer() {
  const { L } = useLang()
  return <p className="text-sm card-flat">⚠️ {L(<>نبض منصة تعليمية ولا تغني عن الرعاية الطبية المتخصصة ولا عن دورة إسعافات أولية عملية. في الطوارئ اتصل بالإسعاف على <b>123</b> فوراً.</>, <>Nabd is an educational platform. It does not replace professional medical care or a hands-on first-aid course. In an emergency call an ambulance at <b>123</b> (Egypt) immediately.</>)}</p>
}
