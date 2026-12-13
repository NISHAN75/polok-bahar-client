import { Inbox } from 'lucide-react';
export default function EmptyState({ title, text, icon: Icon = Inbox, action }) {
  return (
    <div className="flex flex-col items-center gap-2 px-4 py-10 text-center">
      <Icon className="text-gold" size={32} aria-hidden="true" />
      <h2 className="font-semibold">{title}</h2>
      {text && <p className="text-sm text-stone-600">{text}</p>}
      {action}
    </div>
  );
}
