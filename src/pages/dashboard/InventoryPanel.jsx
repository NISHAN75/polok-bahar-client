import { usePurityLabel } from '../../components/common/Metal.jsx';
import Card from '../../components/ui/Card.jsx';
import { useLanguage } from '../../hooks/useLanguage.js';
import { formatNumber } from '../../utils/format.js';
import { Weight } from '../inventory/shared.jsx';
import { Panel, usePanel } from './shared.jsx';

export default function InventoryPanel() {
  const purityLabel = usePurityLabel();
  const { t, language } = useLanguage();
  const query = usePanel('inventory-summary');
  const n = (value) => formatNumber(value, language);
  const items = (title, rows) => (
    <Card title={t(title)}>
      {rows.length ? (
        <ul className="divide-y divide-line text-sm">
          {rows.map((item) => (
            <li key={item._id} className="flex justify-between gap-3 py-2">
              <div className="min-w-0">
                <p className="break-words font-medium">{item.name[language]} #{n(item.serial)} · {purityLabel(item.metal, item.purity)}</p>
                <p className="text-xs text-muted">{new Date(item.at).toLocaleString(language === 'bn' ? 'bn-BD' : 'en-GB', { timeZone: 'Asia/Dhaka' })}{item.status !== 'in_stock' && ` · ${t(`dash_${item.status}`)}`}</p>
              </div>
              <div className="shrink-0 text-right"><Weight value={item.weight} /></div>
            </li>
          ))}
        </ul>
      ) : <p className="text-sm text-muted">{t('dashNone')}</p>}
    </Card>
  );

  return (
    <Panel query={query} height="h-64">
      {(data) => (
        <div className="space-y-4">
          {[['gold', data.purities], ['silver', data.silverPurities]].map(([metal, purities]) => (
          <Card key={metal} title={`${t('dashPurity')} (${t(`metal_${metal}`)})`}>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              {purities.map((p) => (
                <div key={p.purity} className="border-l-2 border-accent pl-3">
                  <p className="font-semibold">{p.purity}</p>
                  <p className="text-sm">{n(p.pieces)} {t('dashPcs')}</p>
                  <div className="text-sm"><Weight value={p} /></div>
                </div>
              ))}
            </div>
          </Card>
          ))}
          <p className="text-sm">{['damaged', 'lost', 'reserved'].map((s) => `${t(`dash_${s}`)}: ${n(data.counts[s])}`).join(' · ')}</p>
          <div className="grid gap-4 lg:grid-cols-2">
            {items('dashFlagged', data.flagged)}
            {items('dashAdded', data.added)}
          </div>
        </div>
      )}
    </Panel>
  );
}
