// بطاقة مرحلة في مختبر NLP (رقم + عنوان + المصطلح العلمي).
export const Chip = ({ children, tone = '' }) => <span className={`inline-block rounded-xl px-2.5 py-1 text-sm border ${tone || 'border-blush bg-white'}`} dir="auto">{children}</span>
export const Bar = ({ v, label, val }) => <div className="flex items-center gap-2 text-sm"><span className="w-32 sm:w-40 shrink-0 truncate" dir="auto">{label}</span><div className="bar flex-1"><i style={{ width: `${Math.max(1, Math.min(100, v * 100))}%` }} /></div><span className="w-14 text-end shrink-0" dir="ltr">{val ?? v.toFixed(2)}</span></div>
export default function Stage({ n, title, term, children }) {
  const tone = ['t-rose', 't-mint', 't-sky', 't-lilac', 't-butter', 't-peach'][((Number(n) || 1) - 1) % 6]
  return (<section className="tl-item">
    <span className={`tl-dot ${tone}`}>{n}</span>
    <details open={Number(n) <= 2} className="tl-card group">
      <summary className="tl-head"><div className="min-w-0 flex-1"><h2 className="text-base font-bold leading-tight">{title}</h2><p className="text-[11px] text-mauve mt-0.5" dir="ltr" style={{ textAlign: 'start' }}>{term}</p></div>
        <span className="stage-chev" aria-hidden="true">⌄</span></summary>
      <div className="tl-body space-y-3">{children}</div></details></section>)
}
