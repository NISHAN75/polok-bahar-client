import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import Button from '../../components/ui/Button.jsx';
import Card from '../../components/ui/Card.jsx';
import { useLanguage } from '../../hooks/useLanguage.js';
import { linkableUsers, linkEmployeeUser } from '../../services/employee.service.js';
import { control } from '../inventory/shared.jsx';
import { ErrorText } from '../purchases/common.jsx';

export default function UserLink({ employee }) {
  const { t } = useLanguage();
  const client = useQueryClient();
  const [userId, setUserId] = useState('');
  const linked = employee.user;
  const users = useQuery({ queryKey: ['linkableUsers'], queryFn: linkableUsers, enabled: !linked });
  const save = useMutation({
    mutationFn: linkEmployeeUser,
    onSuccess: () => { setUserId(''); ['employee', 'linkableUsers'].forEach((key) => client.invalidateQueries({ queryKey: [key] })); },
  });
  const unlink = () => { if (window.confirm(t('empUnlinkAsk'))) save.mutate({ id: employee._id, userId: null }); };

  return (
    <Card title={t('empAccount')}>
      {linked ? (
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
          <span>{linked.name} ({linked.email}) · {t(`role_${linked.role}`)}{!linked.isActive && ` · ${t('emp_inactive')}`}</span>
          <Button variant="secondary" disabled={save.isPending} onClick={unlink}>{t('empUnlink')}</Button>
        </div>
      ) : (
        <div className="flex flex-wrap gap-2">
          <select className={control} value={userId} onChange={(e) => setUserId(e.target.value)} aria-label={t('empAccount')}>
            <option value="">{t('empNoAccount')}</option>
            {users.data?.map((u) => <option key={u._id} value={u._id}>{u.name} ({u.email})</option>)}
          </select>
          <Button disabled={!userId || save.isPending} onClick={() => save.mutate({ id: employee._id, userId })}>{t('empLink')}</Button>
        </div>
      )}
      <ErrorText error={save.error ?? users.error} />
    </Card>
  );
}
