import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, useParams } from 'react-router-dom';
import { z } from 'zod';
import ImagePicker from '../../components/common/ImagePicker.jsx';
import PageContainer from '../../components/common/PageContainer.jsx';
import PageHeader from '../../components/common/PageHeader.jsx';
import Button from '../../components/ui/Button.jsx';
import Card from '../../components/ui/Card.jsx';
import Input from '../../components/ui/Input.jsx';
import { useLanguage } from '../../hooks/useLanguage.js';
import { getEmployee, listOptions, saveEmployee } from '../../services/employee.service.js';
import { State } from '../inventory/shared.jsx';
import { ErrorText } from '../purchases/common.jsx';
import { Field, GENDERS, TYPES } from './shared.jsx';

// Bangla digits are accepted; the server has the final say.
const MOBILE = /^\+?[0-9০-৯][0-9০-৯ ()-]{5,29}$/;
const text = z.string().trim();
const required = text.min(1, 'empRequired');
const phone = text.regex(MOBILE, 'empBadMobile');
const schema = z.object({
  name: required, gender: required, dateOfBirth: required, mobile: phone,
  email: text.refine((v) => !v || /^\S+@\S+\.\S+$/.test(v), 'empBadEmail'),
  presentAddress: required, permanentAddress: required,
  designation: required, department: required, joiningDate: required, employmentType: required,
  emergencyContact: z.object({ name: required, relationship: required, phone }),
  notes: text,
}).refine((v) => !v.dateOfBirth || !v.joiningDate || v.joiningDate > v.dateOfBirth, { path: ['joiningDate'], message: 'empBadJoining' });

const values = (e) => ({
  ...Object.fromEntries(['name', 'gender', 'dateOfBirth', 'mobile', 'email', 'presentAddress', 'permanentAddress', 'joiningDate', 'employmentType', 'notes'].map((f) => [f, e?.[f] ?? ''])),
  department: e?.department?._id ?? '',
  designation: e?.designation?._id ?? '',
  emergencyContact: { name: e?.emergencyContact?.name ?? '', relationship: e?.emergencyContact?.relationship ?? '', phone: e?.emergencyContact?.phone ?? '' },
});

function Fields({ employee, options }) {
  const { t } = useLanguage();
  const client = useQueryClient();
  const navigate = useNavigate();
  const [file, setFile] = useState(undefined);
  const { register, handleSubmit, formState: { errors } } = useForm({ resolver: zodResolver(schema), defaultValues: values(employee) });
  const save = useMutation({
    mutationFn: saveEmployee,
    onSuccess: (saved) => {
      ['employees', 'employee'].forEach((key) => client.invalidateQueries({ queryKey: [key] }));
      navigate(`/employees/${saved._id}`, { replace: true, state: { notice: saved.imageFailed ? 'imageError' : 'empSaved' } });
    },
  });
  const submit = (body) => save.mutate({ id: employee?._id, file, body });
  const shared = save.error?.response?.status === 409;

  const error = (name) => {
    const found = name.split('.').reduce((at, key) => at?.[key], errors);
    return found && t(found.message);
  };
  const input = (name, label, props) => <Input label={t(label)} error={error(name)} {...props} {...register(name)} />;
  const area = (name, label, max) => <Field as="textarea" rows={3} maxLength={max} label={t(label)} error={error(name)} {...register(name)} />;
  const select = (name, label, choices) => (
    <Field label={t(label)} error={error(name)} {...register(name)}>
      <option value="">{t('empSelect')}</option>
      {choices.map(([value, shown]) => <option key={value} value={value}>{shown}</option>)}
    </Field>
  );
  // A disabled option stays selectable only for the employee who already has it.
  const choices = (kind) => options.filter((o) => o.kind === kind && (o.isActive || o._id === employee?.[kind]?._id)).map((o) => [o._id, o.name]);
  const grid = 'grid gap-3 sm:grid-cols-2';

  return (
    <form className="space-y-5" noValidate onSubmit={handleSubmit(submit)}>
      <Card title={t('empBasic')}>
        <div className="mb-3"><ImagePicker value={employee?.photo} onChange={(next) => setFile(next)} /></div>
        <div className={grid}>
          {input('name', 'empName', { maxLength: 120 })}
          {select('gender', 'empGender', GENDERS.map((g) => [g, t(`emp_${g}`)]))}
          {input('dateOfBirth', 'empBirth', { type: 'date' })}
          {input('mobile', 'empMobile', { maxLength: 30, inputMode: 'tel' })}
          {input('email', 'empEmail', { type: 'email', maxLength: 254 })}
          <span />
          {area('presentAddress', 'empPresent', 300)}
          {area('permanentAddress', 'empPermanent', 300)}
        </div>
      </Card>
      <Card title={t('empJob')}>
        <div className={grid}>
          {select('department', 'empDepartment', choices('department'))}
          {select('designation', 'empDesignation', choices('designation'))}
          {input('joiningDate', 'empJoining', { type: 'date' })}
          {select('employmentType', 'empType', TYPES.map((x) => [x, t(`emp_${x}`)]))}
        </div>
        {!choices('designation').length && <p className="mt-2 text-sm text-muted">{t('empNoDesignation')}</p>}
      </Card>
      <Card title={t('empEmergency')}>
        <div className={grid}>
          {input('emergencyContact.name', 'empContactName', { maxLength: 120 })}
          {input('emergencyContact.relationship', 'empRelationship', { maxLength: 60 })}
          {input('emergencyContact.phone', 'empContactPhone', { maxLength: 30, inputMode: 'tel' })}
        </div>
      </Card>
      <Card title={t('empAdditional')}>{area('notes', 'empNotes', 1000)}</Card>
      {shared ? (
        <div role="alert" className="space-y-2 text-sm text-danger">
          <p>{t('empSharedMobile')}: {save.error.response.data.message.split('used by: ')[1]}</p>
          <Button variant="secondary" disabled={save.isPending} onClick={handleSubmit((body) => submit({ ...body, allowSharedMobile: true }))}>{t('empSaveAnyway')}</Button>
        </div>
      ) : <ErrorText error={save.error} />}
      <div className="flex justify-end gap-2">
        <Button variant="secondary" onClick={() => navigate(-1)}>{t('cancel')}</Button>
        <Button type="submit" disabled={save.isPending}>{t(save.isPending ? 'loading' : 'save')}</Button>
      </div>
    </form>
  );
}

export default function EmployeeForm() {
  const { id } = useParams();
  const { t } = useLanguage();
  const options = useQuery({ queryKey: ['employeeOptions'], queryFn: listOptions });
  const employee = useQuery({ queryKey: ['employee', id], queryFn: () => getEmployee(id), enabled: !!id, retry: false });
  const waiting = id && !employee.data ? employee : options;

  return (
    <PageContainer>
      <PageHeader title={t(id ? 'empEdit' : 'empNew')} subtitle={employee.data?.employeeId} />
      <State query={waiting}>
        {options.data && (!id || employee.data) && <Fields key={id ?? 'new'} employee={employee.data} options={options.data} />}
      </State>
    </PageContainer>
  );
}
