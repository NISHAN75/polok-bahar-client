import { useQuery } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';
import PageContainer from '../../components/common/PageContainer.jsx';
import PageHeader from '../../components/common/PageHeader.jsx';
import Button from '../../components/ui/Button.jsx';
import { useLanguage } from '../../hooks/useLanguage.js';
import { getPawn } from '../../services/pawn.service.js';
import { State } from '../inventory/shared.jsx';
import PawnMessage from './PawnMessage.jsx';
import PawnPayments from './PawnPayments.jsx';
import PawnReturns from './PawnReturns.jsx';
import PawnSettle from './PawnSettle.jsx';
import PawnTicket from './PawnTicket.jsx';

export default function PawnDetails() {
  const { id } = useParams();
  const { t } = useLanguage();
  const query = useQuery({ queryKey: ['pawn', id], queryFn: () => getPawn(id), retry: false });
  const pawn = query.data;

  return (
    <PageContainer>
      <PageHeader title={pawn?.ticketNo ?? t('pawnTitle')} actions={(
        <div className="flex items-center gap-3">
          <Link className="text-primary-dark underline" to="/pawn">{t('pawnBack')}</Link>
          {pawn && <Button onClick={() => window.print()}>{t('pawnPrint')}</Button>}
        </div>
      )} />
      <State query={query}>
        {pawn && (
          <div className="space-y-4">
            <PawnPayments pawnId={id} />
            <PawnSettle pawn={pawn} />
            <PawnReturns pawn={pawn} />
            <PawnMessage pawn={pawn} />
            <PawnTicket pawn={pawn} />
          </div>
        )}
      </State>
    </PageContainer>
  );
}