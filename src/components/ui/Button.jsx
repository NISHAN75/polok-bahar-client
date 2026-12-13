const variants = {
  primary: 'bg-primary text-on-primary hover:brightness-95',
  secondary: 'bg-card border border-line-strong hover:bg-tint',
};
export default function Button({ variant = 'primary', type = 'button', className = '', ...props }) {
  return <button type={type} className={`rounded-lg px-4 py-2 text-sm font-semibold disabled:opacity-50 ${variants[variant]} ${className}`} {...props} />;
}
