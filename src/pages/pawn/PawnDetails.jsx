import { useQuery } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';
import PageContainer from '../../components/common/PageContainer.jsx';
import PageHeader from '../../components/common/PageHeader.jsx';
import Button from '../../components/ui/Button.jsx';
import Card from '../../components/ui/Card.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { useLanguage } from '../../hooks/useLanguage.js';
import { getPawn } from '../../services/pawn.service.js';
import { State } from '../inventory/shared.jsx';
import PawnCancel from './PawnCancel.jsx';
import PawnMessage from './PawnMessage.jsx';
import PawnPayments from './PawnPayments.jsx';
import PawnReturns from './PawnReturns.jsx';
import PawnSettle from './PawnSettle.jsx';
import PawnTicket from './PawnTicket.jsx';
import { usePawnBook } from './usePawnBook.js';

export default function PawnDetails() {
  const { base } = usePawnBook();
  const { id } = useParams();
  const { t } = useLanguage();
  const query = useQuery({ queryKey: ['pawn', id], queryFn: () => getPawn(id), retry: false });
  const pawn = query.data;
  const { user } = useAuth();
  const cancelled = pawn?.status === 'cancelled';
  const canCorrect = pawn?.status === 'active' && user.permissions.includes('pawn:editPayment');

  return (
    <PageContainer>
      <PageHeader title={pawn?.ticketNo ?? t('pawnTitle')} actions={(
        <div className="flex items-center gap-3">
          <Link className="text-primary-dark underline" to={`${base}`}>{t('pawnBack')}</Link>
          {canCorrect && <Link className="text-primary-dark underline" to={`${base}/${id}/edit`}>{t('pawnEditAction')}</Link>}
          {canCorrect && <PawnCancel pawnId={id} />}
          {pawn && !cancelled && <Button onClick={() => window.print()}>{t('pawnPrint')}</Button>}
        </div>
      )} />
      <State query={query}>
        {pawn && (
          <div className="space-y-4">
            {cancelled ? (
              <Card>
                <p className="font-semibold">{t('pawnCancelled')}</p>
                <p className="text-sm">{t('pawnAdjReason')}: {pawn.cancellation?.reason}</p>
                <p className="text-sm text-muted">{pawn.cancellation?.date} · {pawn.cancellation?.by?.name}</p>
              </Card>
            ) : (
              <>
                <PawnPayments pawnId={id} />
                <PawnSettle pawn={pawn} />
                <PawnReturns pawn={pawn} />
                <PawnMessage pawn={pawn} />
                <PawnTicket pawn={pawn} />
              </>
            )}
            {pawn.edits?.length > 0 && (
              <Card>
                <h3 className="mb-2 font-semibold">{t('pawnAdjHistory')}</h3>
                <ul className="space-y-2 text-sm">
                  {pawn.edits.map((entry) => (
                    <li key={entry.at}>
                      <p className="text-muted">{new Date(entry.at).toLocaleString('en-GB', { timeZone: 'Asia/Dhaka' })} · {entry.by?.name} · {entry.reason}</p>
                      {entry.changes.map((change) => <p key={change}>{change}</p>)}
                    </li>
                  ))}
                </ul>
              </Card>
            )}
          </div>
        )}
      </State>
    </PageContainer>
  );
}