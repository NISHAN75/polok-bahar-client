import { Link } from 'react-router-dom';
import Card from '../../components/ui/Card.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { useLanguage } from '../../hooks/useLanguage.js';
import { money } from '../../utils/money.js';
import { Panel, usePanel } from './shared.jsx';

const MODULE = { sale: 'sales', cancel: 'sales', stockIn: 'inventory', stockOut: 'inventory', rate: 'goldRate', employee: 'employees' };

export default function Activities() {
  const { t, language } = useLanguage();
  const { can } = useAuth();
  const query = usePanel('recent-activities');
  return (
    <Card title={t('dashRecent')}>
      <Panel query={query} height="h-64">
        {(rows) => (rows.length ? (
          <ul className="divide-y divide-line text-sm">
            {rows.map((row) => {
              const text = [t(`dashAct_${row.type}`), row.name?.[language], row.metal === 'silver' && t('metal_silver'), row.ref, row.amount !== undefined && money(row.amount, language)].filter(Boolean).join(' · ');
              return (
                <li key={row.id} className="py-2">
                  {can(MODULE[row.type]) ? <Link className="break-words text-primary-dark underline" to={row.link}>{text}</Link> : <span className="break-words">{text}</span>}
                  <p className="text-xs text-muted">{new Date(row.at).toLocaleString(language === 'bn' ? 'bn-BD' : 'en-GB', { timeZone: 'Asia/Dhaka' })}</p>
                </li>
              );
            })}
          </ul>
        ) : <p className="text-sm text-muted">{t('dashNone')}</p>)}
      </Panel>
    </Card>
  );
}
