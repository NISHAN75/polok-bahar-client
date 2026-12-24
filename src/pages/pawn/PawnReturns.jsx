import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import Button from '../../components/ui/Button.jsx';
import Card from '../../components/ui/Card.jsx';
import Input from '../../components/ui/Input.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { useLanguage } from '../../hooks/useLanguage.js';
import { getReturns, returnGold } from '../../services/pawn.service.js';
import { gramsText } from '../../utils/weight.js';
import { State, Weight } from '../inventory/shared.jsx';
import { ErrorText } from '../purchases/common.jsx';
import { todayDhaka } from './pawnSchema.js';
import { dmy, pointsToWeight } from './pawnUtils.js';

const weightOf = (points) => ({ ...pointsToWeight(points), grams: gramsText(points) });

// Hand the gold back (only after settlement) and see the history of returns.
export default function PawnReturns({ pawn }) {
  const { t } = useLanguage();
  const { user } = useAuth();
  const client = useQueryClient();
  const [selected, setSelected] = useState([]);
  const [date, setDate] = useState(todayDhaka());
  const [receivedBy, setReceivedBy] = useState('');
  const [note, setNote] = useState('');
  const [needItem, setNeedItem] = useState(false);
  const query = useQuery({ queryKey: ['pawn-returns', pawn._id], queryFn: () => getReturns(pawn._id), retry: false });
  const save = useMutation({
    mutationFn: () => returnGold({ id: pawn._id, date, itemIds: selected, receivedBy, note }),
    onSuccess: () => {
      setSelected([]); setReceivedBy(''); setNote('');
      ['pawn-returns', 'pawn', 'pawns'].forEach((key) => client.invalidateQueries({ queryKey: [key] }));
    },
  });

  const data = query.data;
  const canReturn = pawn.status === 'settled' && user.permissions.includes('pawn:manage');
  const toggle = (id) => { setNeedItem(false); setSelected((list) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id])); };
  const submit = () => (selected.length ? save.mutate() : setNeedItem(true));

  return (
    <Card>
      <h3 className="mb-3 font-semibold">{t('pawnReturnTitle')}</h3>
      {pawn.status === 'active' && <p className="text-sm text-muted">{t('pawnReturnFirst')}</p>}
      {pawn.status !== 'active' && (
        <State query={query}>
          {data && (
            <div className="space-y-4">
              {pawn.status === 'returned' && <p role="status" className="text-sm font-semibold">{t('pawnAllReturned')}</p>}
              <ul className="space-y-2">
                {data.items.map((item) => (
                  <li key={item._id} className="flex flex-wrap items-center gap-3 text-sm">
                    {canReturn && !item.returned
                      ? <input type="checkbox" id={`ret-${item._id}`} checked={selected.includes(item._id)} onChange={() => toggle(item._id)} />
                      : <span className="w-4" />}
                    <label htmlFor={`ret-${item._id}`} className="font-medium">{item.name}</label>
                    <Weight value={weightOf(item.points)} />
                    {item.returned && <span className="rounded bg-tint px-2 py-0.5 text-xs">{t('pawnReturnedTag')}</span>}
                  </li>
                ))}
              </ul>

              {canReturn && (
                <div className="space-y-3 rounded-lg border border-line p-3">
                  <p className="text-sm">{t('pawnReturnSelect')}</p>
                  <div className="grid gap-3 sm:grid-cols-3">
                    <Input type="date" label={t('pawnReturnDate')} min={pawn.settlement?.date} value={date} onChange={(e) => setDate(e.target.value)} />
                    <Input label={t('pawnReceivedBy')} maxLength={120} placeholder={pawn.customer.name} value={receivedBy} onChange={(e) => setReceivedBy(e.target.value)} />
                    <Input label={t('pawnPayNote')} maxLength={300} value={note} onChange={(e) => setNote(e.target.value)} />
                  </div>
                  {needItem && <p role="alert" className="text-sm text-danger">{t('pawnReturnNeedItem')}</p>}
                  <ErrorText error={save.error} />
                  <Button disabled={save.isPending} onClick={submit}>{t(save.isPending ? 'pawnPaySaving' : 'pawnReturnSave')}</Button>
                </div>
              )}

              {data.returns.length > 0 && (
                <div>
                  <h4 className="mb-1 text-sm font-semibold">{t('pawnReturnHistory')}</h4>
                  <ul className="space-y-1 text-sm">
                    {data.returns.map((r) => (
                      <li key={r._id}>
                        {dmy(r.date)} · {r.items.map((i) => i.name).join(', ')} · {t('pawnReceivedBy')}: {r.receivedBy}
                        {r.note && ` · ${r.note}`} · {t('pawnBy')} {r.createdBy || '-'}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </State>
      )}
    </Card>
  );
}