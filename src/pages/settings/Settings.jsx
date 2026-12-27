import { useQuery } from '@tanstack/react-query';
import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import PageContainer from '../../components/common/PageContainer.jsx';
import PageHeader from '../../components/common/PageHeader.jsx';
import Card from '../../components/ui/Card.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { useLanguage } from '../../hooks/useLanguage.js';
import { useUnsavedWarning } from '../../hooks/useUnsavedWarning.js';
import { getSettings } from '../../services/settings.service.js';
import { State } from '../inventory/shared.jsx';
import ApiStatus from './ApiStatus.jsx';
import { SECTIONS } from './fields.js';
import SettingsForm from './SettingsForm.jsx';
import ShopLogo from './ShopLogo.jsx';

const TABS = [['general', 'setGeneral'], ['invoice', 'setInvoice'], ['regional', 'setRegional'], ['weight', 'setWeight'], ['inventory', 'setInventory'], ['notifications', 'setNotifications'], ['security', 'setSecurity'], ['history', 'setHistory']];
const WEIGHT_RULES = ['setRuleAna', 'setRuleRoti', 'setRulePoint', 'setRuleTotal', 'setRuleGram', 'setRuleStone'];
// Change history stores raw section and field names; these turn them into translation keys.
const SECTION_LABELS = { general: 'setGeneral', invoice: 'setInvoice', regional: 'setRegional', display: 'setWeight', inventory: 'setInventory' };
const FIELD_LABELS = { logo: 'setLogo', ...Object.fromEntries(Object.values(SECTIONS).flat().map(([name, label]) => [name, label])) };
const link = 'block text-primary-dark underline';

export default function Settings() {
  const { t, language } = useLanguage();
  const { user, can } = useAuth();
  const [tab, setTab] = useState('general');
  const [dirty, setDirty] = useState(false);
  const onDirty = useCallback((value) => setDirty(value), []);
  const query = useQuery({ queryKey: ['settings'], queryFn: getSettings, retry: false, refetchOnWindowFocus: false });
  const data = query.data;
  const canManage = user.permissions.includes('settings:manage');
  useUnsavedWarning(dirty, t('setUnsaved'));

  const open = (next) => {
    if (next === tab || (dirty && !window.confirm(t('setUnsaved')))) return;
    setDirty(false);
    setTab(next);
  };
  const form = (section) => <SettingsForm key={section} section={section} values={data[section]} canManage={canManage} onDirty={onDirty} />;

  return (
    <PageContainer>
      <PageHeader title={t('settings')} subtitle={canManage ? undefined : t('setViewOnly')} />
      <div className="flex flex-col gap-4 md:flex-row md:items-start">
        <nav className="flex gap-1 overflow-x-auto md:w-52 md:shrink-0 md:flex-col">
          {TABS.map(([key, label]) => (
            <button key={key} type="button" aria-current={tab === key ? 'page' : undefined} onClick={() => open(key)}
              className={`whitespace-nowrap rounded-lg px-3 py-2 text-left text-sm ${tab === key ? 'bg-primary font-semibold text-on-primary' : 'hover:bg-tint'}`}>{t(label)}</button>
          ))}
        </nav>
        <div className="min-w-0 flex-1 space-y-4">
          <State query={query}>
            {data && (
              <>
                {tab === 'general' && <>{form('general')}<ShopLogo logo={data.logo} canManage={canManage} /></>}
                {tab === 'invoice' && form('invoice')}
                {tab === 'regional' && <><Card><p className="text-sm">{t('setFixedRegional')}</p></Card>{form('regional')}</>}
                {tab === 'weight' && <><Card title={t('setWeightRules')}><ul className="space-y-1 text-sm">{WEIGHT_RULES.map((key) => <li key={key}>{t(key)}</li>)}</ul></Card>{form('display')}</>}
                {tab === 'inventory' && form('inventory')}
                {tab === 'notifications' && <Card><p className="text-sm">{t('setNoNotifications')}</p></Card>}
                {tab === 'security' && (
                  <>
                    <Card>
                      <div className="space-y-2 text-sm">
                        <Link className={link} to="/profile">{t('profile')}</Link>
                        {can('employees') && <Link className={link} to="/employees">{t('employees')}</Link>}
                        <p className="text-muted">{t('setNoUserPages')}</p>
                      </div>
                    </Card>
                    <ApiStatus />
                  </>
                )}
                {tab === 'history' && (
                  <Card>
                    {data.history.length ? (
                      <ul className="divide-y divide-line text-sm">
                        {data.history.map((h, i) => (
                          <li key={i} className="py-2">
                            <b>{h.by}</b> · {new Date(h.at).toLocaleString(language === 'bn' ? 'bn-BD' : 'en-GB', { timeZone: 'Asia/Dhaka' })}
                            <span className="block break-words text-muted">{t(SECTION_LABELS[h.section] ?? h.section)}: {h.fields.map((field) => t(FIELD_LABELS[field] ?? field)).join(', ')}</span>
                          </li>
                        ))}
                      </ul>
                    ) : <p className="text-sm text-muted">{t('setNoHistory')}</p>}
                  </Card>
                )}
              </>
            )}
          </State>
        </div>
      </div>
    </PageContainer>
  );
}
