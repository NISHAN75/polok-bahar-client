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
import { listEmployees, listOptions } from '../../services/employee.service.js';
import { control, Pager, State } from '../inventory/shared.jsx';
import OptionsManager from './OptionsManager.jsx';
import { formatDate, STATUSES, TYPES } from './shared.jsx';

export default function Employees() {
  const { t, language } = useLanguage();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [text, setText] = useState('');
  const [filters, setFilters] = useState({ search: '', department: '', status: '', employmentType: '', from: '', to: '', sort: 'createdAt', page: 1 });
  const [managing, setManaging] = useState(false);
  const query = useQuery({
    queryKey: ['employees', filters],
    queryFn: () => listEmployees({ ...filters, order: ['name', 'employeeId'].includes(filters.sort) ? 'asc' : 'desc' }),
    placeholderData: keepPreviousData, retry: false,
  });
  const options = useQuery({ queryKey: ['employeeOptions'], queryFn: listOptions });
  const can = (action) => user.permissions.includes(`employees:${action}`);
  const set = (key) => (e) => setFilters((f) => ({ ...f, [key]: e.target.value, page: 1 }));

  useEffect(() => {
    const timer = setTimeout(() => setFilters((f) => (f.search === text ? f : { ...f, search: text, page: 1 })), 300);
    return () => clearTimeout(timer);
  }, [text]);

  const rows = (query.data?.data ?? []).map((e) => ({
    id: e._id,
    employeeId: e.employeeId,
    photo: e.photo ? <img src={e.photo} alt="" className="h-10 w-10 rounded object-cover" /> : <ImageOff className="text-muted" aria-hidden="true" />,
    name: <Link className="text-primary-dark underline" to={`/employees/${e._id}`}>{e.name}</Link>,
    mobile: e.mobile,
    department: e.department?.name ?? '-',
    designation: e.designation?.name ?? '-',
    joiningDate: formatDate(e.joiningDate, language),
    status: t(`emp_${e.status}`),
    actions: (
      <span className="flex gap-3">
        <Link className="text-primary-dark underline" to={`/employees/${e._id}`}>{t('empView')}</Link>
        {can('edit') && <Link className="text-primary-dark underline" to={`/employees/${e._id}/edit`}>{t('empEditShort')}</Link>}
      </span>
    ),
  }));
  const columns = [['employeeId', 'empId'], ['photo', 'image'], ['name', 'empName'], ['mobile', 'empMobile'], ['department', 'empDepartment'], ['designation', 'empDesignation'], ['joiningDate', 'empJoining'], ['status', 'status'], ['actions', 'empActions']].map(([key, label]) => ({ key, label: t(label) }));

  return (
    <PageContainer>
      <PageHeader title={t('employees')} actions={(
        <div className="flex flex-wrap gap-2">
          {can('manage') && <Button variant="secondary" onClick={() => setManaging(true)}>{t('empOptions')}</Button>}
          {can('create') && <Button onClick={() => navigate('/employees/new')}>{t('empNew')}</Button>}
        </div>
      )} />
      <Card>
        <div className="mb-3 flex flex-wrap items-end gap-2">
          <input className={control} maxLength={80} value={text} onChange={(e) => setText(e.target.value)} placeholder={t('empSearch')} aria-label={t('empSearch')} />
          <select className={control} value={filters.department} onChange={set('department')} aria-label={t('empDepartment')}>
            <option value="">{t('empAllDepartments')}</option>
            {options.data?.filter((o) => o.kind === 'department').map((o) => <option key={o._id} value={o._id}>{o.name}</option>)}
          </select>
          <select className={control} value={filters.status} onChange={set('status')} aria-label={t('status')}>
            <option value="">{t('empAllStatuses')}</option>
            {STATUSES.map((s) => <option key={s} value={s}>{t(`emp_${s}`)}</option>)}
          </select>
          <select className={control} value={filters.employmentType} onChange={set('employmentType')} aria-label={t('empType')}>
            <option value="">{t('empAllTypes')}</option>
            {TYPES.map((s) => <option key={s} value={s}>{t(`emp_${s}`)}</option>)}
          </select>
          {[['from', 'empFrom'], ['to', 'empTo']].map(([key, label]) => (
            <label key={key} className="text-xs text-muted">{t(label)}
              <input type="date" className={`${control} block text-ink`} value={filters[key]} onChange={set(key)} />
            </label>
          ))}
          <select className={control} value={filters.sort} onChange={set('sort')} aria-label={t('empSort')}>
            {[['createdAt', 'empSortNew'], ['name', 'empName'], ['employeeId', 'empId'], ['joiningDate', 'empJoining']].map(([value, label]) => <option key={value} value={value}>{t('empSort')}: {t(label)}</option>)}
          </select>
        </div>
        <State query={query} empty={!rows.length}><Table columns={columns} rows={rows} /></State>
        <Pager page={filters.page} pages={query.data?.pagination.pages} onPage={(page) => setFilters((f) => ({ ...f, page }))} />
      </Card>
      {managing && <OptionsManager options={options.data ?? []} onClose={() => setManaging(false)} />}
    </PageContainer>
  );
}
