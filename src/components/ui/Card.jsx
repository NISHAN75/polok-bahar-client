export default function Card({ title, className = '', children }) {
  return (
    <section className={`min-w-0 rounded-xl border border-line bg-card p-5 ${className}`}>
      {title && <h2 className="mb-3 font-semibold">{title}</h2>}
      {children}
    </section>
  );
}
