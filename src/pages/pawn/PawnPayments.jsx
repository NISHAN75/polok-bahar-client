import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import Card from '../../components/ui/Card.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { useLanguage } from '../../hooks/useLanguage.js';
import { getLedger } from '../../services/pawn.service.js';
import { State } from '../inventory/shared.jsx';
import PawnAdjust from './PawnAdjust.jsx';
import PawnBalance from './PawnBalance.jsx';
import PawnPeriods from './PawnPeriods.jsx';
import PaymentEditModal from './PaymentEditModal.jsx';
import PaymentForm from './PaymentForm.jsx';
import PaymentHistory from './PaymentHistory.jsx';

// Balance, "receive payment" form and payment history for one pawn.
export default function PawnPayments({ pawnId }) {
  const { t } = useLanguage();
  const { user } = useAuth();
  const [editing, setEditing] = useState(null);
  const query = useQuery({ queryKey: ['pawn-ledger', pawnId], queryFn: () => getLedger(pawnId), retry: false });
  const ledger = query.data;
  const active = ledger?.pawn.status === 'active';

  return (
    <Card>
      <h3 className="mb-3 font-semibold">{t('pawnPayments')}</h3>
      <State query={query}>
        {ledger && (
          <div className="space-y-4">
            <PawnBalance pawn={ledger.pawn} summary={ledger.summary} />
            <PawnAdjust pawn={ledger.pawn} summary={ledger.summary} adjustments={ledger.adjustments} canEdit={active && user.permissions.includes('pawn:editPayment')} />
            <PawnPeriods periods={ledger.periods} />
            {active && user.permissions.includes('pawn:manage') && <PaymentForm pawnId={pawnId} />}
            {!active && <p className="text-sm text-muted">{t('pawnNotActive')}</p>}
            <PaymentHistory pawnId={pawnId} payments={ledger.payments} canEdit={active && user.permissions.includes('pawn:editPayment')} onEdit={setEditing} />
          </div>
        )}
      </State>
      {editing && <PaymentEditModal key={editing._id} pawnId={pawnId} payment={editing} onClose={() => setEditing(null)} />}
    </Card>
  );
}