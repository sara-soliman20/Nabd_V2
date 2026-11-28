import { Component } from 'react'
// يمنع الشاشة البيضاء: لو حدث خطأ غير متوقع تظهر رسالة ورقم الطوارئ بدل صفحة فارغة. (نص ثنائي اللغة لأنه خارج LangProvider عند الفشل)
export default class ErrorBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch(e) { console.error(e) }
  render() {
    if (!this.state.failed) return this.props.children
    return (<div className="min-h-screen flex items-center justify-center p-6 text-center"><div className="card max-w-md space-y-4">
      <h1 className="text-2xl font-bold text-burgundy">حدث خطأ غير متوقع · Something went wrong</h1>
      <p>أعد تحميل الصفحة. ولو كنت في موقف طارئ فاتصل بالإسعاف الآن.<br />Reload the page. In an emergency, call an ambulance now.</p>
      <a href="tel:123" className="btn w-full">123 — اتصل بالإسعاف · Call ambulance</a>
      <button className="btn-soft border border-burgundy/40 text-burgundy w-full" onClick={() => location.reload()}>إعادة التحميل · Reload</button></div></div>)
  }
}
