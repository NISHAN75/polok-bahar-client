import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { ImageOff } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import PageContainer from '../../components/common/PageContainer.jsx';
import PageHeader from '../../components/common/PageHeader.jsx';
import Button from '../../components/ui/Button.jsx';
import Card from '../../components/ui/Card.jsx';
import Table from '../../components/ui/Table.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { useLanguage } from '../../hooks/useLanguage.js';
import { listPawns } from '../../services/pawn.service.js';
import { money } from '../../utils/money.js';
import { gramsText } from '../../utils/weight.js';
import { control, Pager, State, Weight } from '../inventory/shared.jsx';
import { todayDhaka } from './pawnSchema.js';
import { daysBetween, daysText, dmy, PAWN_STATUS, pointsToWeight } from './pawnUtils.js';
import { usePawnBook } from './usePawnBook.js';

export default function Pawns() {
  const { book, base } = usePawnBook();
  const { t, language } = useLanguage();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [text, setText] = useState('');
  const [filters, setFilters] = useState({ search: '', status: '', page: 1 });
  const query = useQuery({ queryKey: ['pawns', book, filters], queryFn: () => listPawns({ ...filters, book }), placeholderData: keepPreviousData, retry: false });

  useEffect(() => {
    const timer = setTimeout(() => setFilters((f) => (f.search === text ? f : { ...f, search: text, page: 1 })), 300);
    return () => clearTimeout(timer);
  }, [text]);

  const { page = 1, limit = 20 } = query.data?.pagination ?? {};
  const rows = (query.data?.data ?? []).map((p, index) => {
    const weights = ['gold', 'silver'].map((metal) => [metal, p.items.filter((item) => (item.metal ?? 'gold') === metal).reduce((sum, item) => sum + item.points, 0)]).filter(([, points]) => points);
    return {
      id: p._id,
      sl: ((page - 1) * limit + index + 1).toLocaleString(language === 'bn' ? 'bn-BD' : 'en-GB'),
      image: p.customer.photo
        ? <img src={p.customer.photo} alt="" className="h-10 w-10 min-w-10 rounded object-cover" />
        : <ImageOff className="text-muted" aria-hidden="true" />,
      ticket: <Link className="text-primary-dark underline" to={`${base}/${p._id}`}>{p.ticketNo}</Link>,
      serial: p.serialNo,
      customer: p.customer.name,
      mobile: p.customer.mobile,
      date: dmy(p.pawnDate),
      days: daysText(daysBetween(p.pawnDate, p.settlement?.date ?? p.cancellation?.date ?? todayDhaka()), language), // stops on the settlement date
      weight: weights.map(([metal, points]) => (
        <div key={metal}>
          {metal === 'silver' && <span className="text-xs text-muted">{t('metal_silver')}</span>}
          <Weight value={{ ...pointsToWeight(points), grams: gramsText(points) }} />
        </div>
      )),
      loan: money(p.loanAmount, language),
      status: t(PAWN_STATUS[p.status]),
      actions: p.status === 'active' && user.permissions.includes('pawn:editPayment')
        ? <Link className="text-primary-dark underline" to={`${base}/${p._id}/edit`}>{t('pawnEditAction')}</Link>
        : null,
    };
  });
  const columns = [['sl', 'serial'], ['image', 'image'], ['ticket', 'pawnTicket'], ['serial', 'pawnSerial'], ['customer', 'pawnCustomer'], ['mobile', 'pawnMobile'], 
  ['days', 'pawnDuration'],['date', 'pawnDate'], ['weight', 'pawnWeight'], ['loan', 'pawnLoan'], ['status', 'status'], ['actions', 'pawnActions']]
    .map(([key, label]) => ({ key, label: t(label) }));

  return (
    <PageContainer>
      <PageHeader title={t(book === 2 ? 'pawn2' : 'pawnTitle')} actions={(
        <div className="flex flex-wrap items-center gap-3">
          <Link className="text-primary-dark underline" to={`${base}/statements`}>{t('pawnStatements')}</Link>
          {user.permissions.includes('pawn:manage') && <Button onClick={() => navigate(`${base}/new`)}>{t('pawnNew')}</Button>}
        </div>
      )} />
      <Card>
        <div className="mb-3 flex flex-wrap gap-2">
          <input className={control} maxLength={80} value={text} onChange={(e) => setText(e.target.value)} placeholder={t('pawnSearch')} aria-label={t('pawnSearch')} />
          <select className={control} value={filters.status} onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value, page: 1 }))} aria-label={t('status')}>
            <option value="">{t('all')}</option>
            {Object.entries(PAWN_STATUS).map(([value, label]) => <option key={value} value={value}>{t(label)}</option>)}
          </select>
        </div>
        <State query={query} empty={!rows.length}><Table columns={columns} rows={rows} /></State>
        <Pager page={filters.page} pages={query.data?.pagination.pages} onPage={(page) => setFilters((f) => ({ ...f, page }))} />
      </Card>
    </PageContainer>
  );
}