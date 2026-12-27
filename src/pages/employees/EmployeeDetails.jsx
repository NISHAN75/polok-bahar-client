import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ImageOff } from 'lucide-react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import PageContainer from '../../components/common/PageContainer.jsx';
import PageHeader from '../../components/common/PageHeader.jsx';
import Button from '../../components/ui/Button.jsx';
import Card from '../../components/ui/Card.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { useLanguage } from '../../hooks/useLanguage.js';
import { getEmployee, setEmployeeStatus } from '../../services/employee.service.js';
import { control, State } from '../inventory/shared.jsx';
import { ErrorText } from '../purchases/common.jsx';
import { formatDate, STATUSES } from './shared.jsx';
import UserLink from './UserLink.jsx';

function Section({ title, rows }) {
  const { t } = useLanguage();
  return (
    <Card title={t(title)}>
      <dl className="grid gap-3 text-sm sm:grid-cols-2">
        {rows.map(([label, value]) => <div key={label}><dt className="text-muted">{t(label)}</dt><dd className="whitespace-pre-line break-words font-medium">{value || '-'}</dd></div>)}
      </dl>
    </Card>
  );
}

export default function EmployeeDetails() {
  const { id } = useParams();
  const { t, language } = useLanguage();
  const { user } = useAuth();
  const navigate = useNavigate();
  const notice = useLocation().state?.notice;
  const client = useQueryClient();
  const query = useQuery({ queryKey: ['employee', id], queryFn: () => getEmployee(id), retry: false });
  const change = useMutation({ mutationFn: setEmployeeStatus, onSuccess: () => ['employee', 'employees'].forEach((key) => client.invalidateQueries({ queryKey: [key] })) });
  const e = query.data;
  const can = (action) => user.permissions.includes(`employees:${action}`);
  const setStatus = (status) => {
    if (window.confirm(`${t('empStatusAsk')} ${t(`emp_${status}`)}`)) change.mutate({ id, status });
  };
  const date = (value) => formatDate(value, language);

  return (
    <PageContainer>
      <PageHeader title={e?.name ?? t('employees')} subtitle={e?.employeeId} actions={e && (
        <div className="flex flex-wrap gap-2">
          {can('manage') && (
            <select className={control} value={e.status} disabled={change.isPending} onChange={(event) => setStatus(event.target.value)} aria-label={t('status')}>
              {STATUSES.map((s) => <option key={s} value={s}>{t(`emp_${s}`)}</option>)}
            </select>
          )}
          {can('edit') && <Button onClick={() => navigate(`/employees/${id}/edit`)}>{t('empEdit')}</Button>}
        </div>
      )} />
      {notice && <p role="status" className="rounded-lg bg-tint p-2 text-sm">{t(notice)}</p>}
      <ErrorText error={change.error} />
      <State query={query}>
        {e && (
          <div className="space-y-5">
            <Card>
              <div className="flex flex-wrap items-center gap-4">
                {e.photo ? <img src={e.photo} alt={e.name} className="h-32 w-32 rounded-lg object-cover" /> : <ImageOff className="h-32 w-32 p-10 text-muted" aria-hidden="true" />}
                <div>
                  <p className="text-lg font-semibold">{e.name}</p>
                  <p className="text-sm text-muted">{e.designation?.name} · {e.department?.name}</p>
                  <span className="mt-2 inline-block rounded-full bg-tint px-3 py-1 text-sm font-semibold">{t(`emp_${e.status}`)}</span>
                </div>
              </div>
            </Card>
            <Section title="empBasic" rows={[['empGender', t(`emp_${e.gender}`)], ['empBirth', date(e.dateOfBirth)], ['empMobile', e.mobile], ['empEmail', e.email], ['empPresent', e.presentAddress], ['empPermanent', e.permanentAddress]]} />
            <Section title="empJob" rows={[['empDepartment', e.department?.name], ['empDesignation', e.designation?.name], ['empJoining', date(e.joiningDate)], ['empType', t(`emp_${e.employmentType}`)]]} />
            <Section title="empEmergency" rows={[['empContactName', e.emergencyContact.name], ['empRelationship', e.emergencyContact.relationship], ['empContactPhone', e.emergencyContact.phone]]} />
            <Section title="empAdditional" rows={[['empNotes', e.notes], ['empCreatedBy', e.createdBy?.name], ['empCreatedAt', date(e.createdAt)], ['empUpdatedBy', e.updatedBy?.name], ['empUpdatedAt', date(e.updatedAt)]]} />
            {can('manage') && <UserLink employee={e} />}
          </div>
        )}
      </State>
    </PageContainer>
  );
}
