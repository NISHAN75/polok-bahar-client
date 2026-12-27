import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import Button from '../../components/ui/Button.jsx';
import Modal from '../../components/ui/Modal.jsx';
import { useLanguage } from '../../hooks/useLanguage.js';
import { saveOption } from '../../services/employee.service.js';
import { control } from '../inventory/shared.jsx';
import { ErrorText } from '../purchases/common.jsx';

export default function OptionsManager({ options, onClose }) {
  const { t } = useLanguage();
  const client = useQueryClient();
  const [kind, setKind] = useState('department');
  const [name, setName] = useState('');
  const save = useMutation({
    mutationFn: saveOption,
    onSuccess: (_, sent) => {
      if (!sent.id) setName('');
      ['employeeOptions', 'employees', 'employee'].forEach((key) => client.invalidateQueries({ queryKey: [key] }));
    },
  });
  const rename = (o) => {
    const next = window.prompt(t('empRename'), o.name)?.trim();
    if (next && next !== o.name) save.mutate({ id: o._id, name: next });
  };

  return (
    <Modal title={t('empOptions')} onClose={onClose}>
      <div className="space-y-3">
        <select className={`${control} w-full`} value={kind} onChange={(e) => { setKind(e.target.value); save.reset(); }} aria-label={t('empOptions')}>
          <option value="department">{t('empDepartment')}</option>
          <option value="designation">{t('empDesignation')}</option>
        </select>
        <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); if (name.trim()) save.mutate({ kind, name: name.trim() }); }}>
          <input className={`${control} min-w-0 flex-1`} maxLength={80} value={name} onChange={(e) => setName(e.target.value)} placeholder={t('empNewName')} aria-label={t('empNewName')} />
          <Button type="submit" disabled={save.isPending || !name.trim()}>{t('empAdd')}</Button>
        </form>
        <ErrorText error={save.error} />
        <ul className="divide-y divide-line text-sm">
          {options.filter((o) => o.kind === kind).map((o) => (
            <li key={o._id} className="flex items-center gap-2 py-2">
              <span className={`flex-1 break-words ${o.isActive ? '' : 'text-muted line-through'}`}>{o.name}</span>
              <Button variant="secondary" disabled={save.isPending} onClick={() => rename(o)}>{t('empEditShort')}</Button>
              <Button variant="secondary" disabled={save.isPending} onClick={() => save.mutate({ id: o._id, isActive: !o.isActive })}>{t(o.isActive ? 'empDisable' : 'empEnable')}</Button>
            </li>
          ))}
        </ul>
        <div className="flex justify-end"><Button variant="secondary" onClick={onClose}>{t('close')}</Button></div>
      </div>
    </Modal>
  );
}
