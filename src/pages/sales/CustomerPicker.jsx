import { useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { useLanguage } from '../../hooks/useLanguage.js';
import { listCustomers } from '../../services/customer.service.js';
import { control } from '../inventory/shared.jsx';

export default function CustomerPicker({ onPick }) {
  const { t } = useLanguage();
  const [text, setText] = useState('');
  const [search, setSearch] = useState('');
  useEffect(() => {
    const timer = setTimeout(() => setSearch(text.trim()), 300);
    return () => clearTimeout(timer);
  }, [text]);
  const enabled = search.length >= 2;
  const query = useQuery({ queryKey: ['customers', 'pos', search], queryFn: () => listCustomers({ search, status: 'active', limit: 5 }), enabled, retry: false });
  const rows = enabled ? query.data?.data ?? [] : [];

  return (
    <div className="space-y-1">
      <input className={`${control} w-full`} value={text} maxLength={80} onChange={(e) => setText(e.target.value)} placeholder={t('posFindCustomer')} aria-label={t('posFindCustomer')} />
      {rows.map((c) => (
        <button key={c._id} type="button" className="block w-full rounded-lg border border-line px-3 py-2 text-left text-sm hover:bg-tint" onClick={() => onPick(c)}>
          {c.name} · {c.mobile}
        </button>
      ))}
      {enabled && query.isSuccess && !rows.length && <p className="text-sm text-muted">{t('posNoCustomer')}</p>}
    </div>
  );
}
