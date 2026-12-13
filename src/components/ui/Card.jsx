export default function Card({ title, className = '', children }) {
  return (
    <section className={`min-w-0 rounded-xl border border-stone-200 bg-white p-5 ${className}`}>
      {title && <h2 className="mb-3 font-semibold">{title}</h2>}
      {children}
    </section>
  );
}
