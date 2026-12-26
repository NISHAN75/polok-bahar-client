import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import PageContainer from '../../components/common/PageContainer.jsx';
import PageHeader from '../../components/common/PageHeader.jsx';
import Card from '../../components/ui/Card.jsx';
import { useLanguage } from '../../hooks/useLanguage.js';
import { listStatements } from '../../services/pawn.service.js';
import { money } from '../../utils/money.js';
import { whatsappLink } from '../../utils/whatsapp.js';
import { control, Pager, State } from '../inventory/shared.jsx';
import { todayDhaka } from './pawnSchema.js';
import { buildStatement } from './statementText.js';
import { usePawnBook } from './usePawnBook.js';

// Remembers, on this computer only, which pawns had WhatsApp opened in the current month.
// It cannot know whether Send was pressed.
const storageKey = () => `pawn-wa-opened-${todayDhaka().slice(0, 7)}`;
const readOpened = () => {
  try { return JSON.parse(localStorage.getItem(storageKey())) ?? []; } catch { return []; }
};

// All active pawns with a ready WhatsApp message each. The shop opens them one by one and presses Send.
export default function PawnStatements() {
  const { book, base } = usePawnBook();
  const { t, language } = useLanguage();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [type, setType] = useState('month');
  const [month, setMonth] = useState(todayDhaka().slice(0, 7));
  const [messageLanguage, setMessageLanguage] = useState(language);
  const [opened, setOpened] = useState(readOpened);
  const query = useQuery({ queryKey: ['pawns', 'statements', book, search, page], queryFn: () => listStatements({ search, page, book }), placeholderData: keepPreviousData, retry: false });
  const rows = query.data?.data ?? [];

  const markOpened = (id) => setOpened((list) => {
    const next = list.includes(id) ? list : [...list, id];
    try { localStorage.setItem(storageKey(), JSON.stringify(next)); } catch { /* storage blocked */ }
    return next;
  });

  return (
    <PageContainer>
      <PageHeader title={t('pawnStatements')} actions={<Link className="text-primary-dark underline" to={`${base}`}>{t('pawnBack')}</Link>} />
      <Card>
        <div className="mb-3 flex flex-wrap gap-2">
          <input className={control} maxLength={80} value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder={t('pawnSearch')} aria-label={t('pawnSearch')} />
          <select className={control} value={type} onChange={(e) => setType(e.target.value)} aria-label={t('pawnStType')}>
            <option value="month">{t('pawnStMonthly')}</option>
            <option value="full">{t('pawnStFull')}</option>
          </select>
          {type === 'month' && <input type="month" className={control} value={month} onChange={(e) => setMonth(e.target.value)} aria-label={t('pawnWaMonth')} />}
          <select className={control} value={messageLanguage} onChange={(e) => setMessageLanguage(e.target.value)} aria-label={t('pawnWaLanguage')}>
            <option value="bn">বাংলা</option>
            <option value="en">English</option>
          </select>
        </div>
        <p className="mb-3 text-xs text-muted">{t('pawnWaHint')}</p>
        <State query={query} empty={!rows.length}>
          <ul className="divide-y divide-line">
            {rows.map((row) => {
              const { pawn, summary } = row;
              const message = buildStatement(row, messageLanguage, type === 'month' ? month : '');
              const link = whatsappLink(pawn.contactMobile, message);
              return (
                <li key={pawn._id} className="py-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="text-sm">
                      <p className="font-semibold">{pawn.customer.name} · {pawn.contactMobile}</p>
                      <p><Link className="text-primary-dark underline" to={`${base}/${pawn._id}`}>{pawn.ticketNo}</Link> · {t('pawnBalTotal')}: {money(summary.totalOutstanding, language)}</p>
                      {opened.includes(pawn._id) && <p className="text-xs text-muted">{t('pawnStOpened')}</p>}
                    </div>
                    {link
                      ? <a className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-on-primary" href={link} target="_blank" rel="noopener noreferrer" onClick={() => markOpened(pawn._id)}>{t('pawnStSend')}</a>
                      : <p role="alert" className="max-w-xs text-xs text-danger">{t('pawnWaBad')}</p>}
                  </div>
                  <details className="mt-1 text-sm">
                    <summary className="cursor-pointer text-muted">{t('pawnStPreview')}</summary>
                    <pre className="mt-1 whitespace-pre-wrap font-sans">{message}</pre>
                  </details>
                </li>
              );
            })}
          </ul>
        </State>
        <Pager page={page} pages={query.data?.pagination.pages} onPage={setPage} />
      </Card>
    </PageContainer>
  );
}
