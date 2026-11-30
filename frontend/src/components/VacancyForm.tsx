import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { isMajor, type Major, type Vacancy, type VacancyInput } from '../types';
import { collectErrors, required, webUrl, type FieldErrors } from '../utils/validation';
import { MajorField, TextAreaField, TextField, Toggle, Checkbox } from './FormFields';

type FormValues = Omit<VacancyInput, 'major'> & { major: Major | '' };

const EMPTY_VALUES: FormValues = {
  title: '',
  major: '',
  employer: '',
  location: '',
  description: '',
  requirements: '',
  experienceRequired: false,
  verified: false,
  pay: '',
  deadline: '',
  applyUrl: '',
};

function toFormValues(vacancy: Vacancy): FormValues {
  const { id: _id, createdAt: _createdAt, ...values } = vacancy;
  return values;
}

function validate(values: FormValues): FieldErrors<FormValues> {
  return {
    title: required(values.title),
    major: required(values.major),
    employer: required(values.employer),
    location: required(values.location),
    description: required(values.description),
    requirements: required(values.requirements),
    pay: required(values.pay),
    deadline: required(values.deadline),
    applyUrl: webUrl(values.applyUrl),
  };
}

interface VacancyFormProps {
  /** The vacancy being edited, or null to add a new one. */
  vacancy: Vacancy | null;
  submitting: boolean;
  onSubmit: (input: VacancyInput) => void;
  onCancel: () => void;
}

export function VacancyForm({ vacancy, submitting, onSubmit, onCancel }: VacancyFormProps) {
  const { t } = useTranslation();
  const [values, setValues] = useState<FormValues>(() => (vacancy ? toFormValues(vacancy) : EMPTY_VALUES));
  const [errors, setErrors] = useState<FieldErrors<FormValues>>({});
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    formRef.current?.querySelector('input')?.focus({ preventScroll: true });
  }, []);

  const setValue = <K extends keyof FormValues>(field: K, value: FormValues[K]) => {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  /** Props shared by every text-like control. */
  const bind = (field: Exclude<keyof FormValues, 'major' | 'experienceRequired' | 'verified'>) => ({
    label: t(`fields.${field}`),
    value: values[field],
    error: errors[field],
    onChange: (event: { target: { value: string } }) => setValue(field, event.target.value),
  });

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const failed = collectErrors(validate(values));
    setErrors(failed ?? {});
    if (!failed && values.major) {
      onSubmit({ ...values, major: values.major });
    }
  };

  return (
    <form ref={formRef} noValidate className="card flex flex-col gap-5" onSubmit={handleSubmit}>
      <h2 className="text-xl font-semibold">{t(vacancy ? 'admin.editTitle' : 'admin.addTitle')}</h2>
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField {...bind('title')} maxLength={200} />
        <MajorField
          label={t('fields.major')}
          placeholder={t('register.chooseMajor')}
          value={values.major}
          error={errors.major}
          onChange={(event) => setValue('major', isMajor(event.target.value) ? event.target.value : '')}
        />
        <TextField {...bind('employer')} maxLength={200} />
        <TextField {...bind('location')} maxLength={100} placeholder={t('admin.locationHint')} />
      </div>
      <TextAreaField {...bind('description')} maxLength={4000} />
      <TextAreaField {...bind('requirements')} maxLength={4000} />
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField {...bind('pay')} maxLength={100} placeholder={t('admin.payHint')} />
        <TextField {...bind('deadline')} type="date" />
      </div>
      <TextField {...bind('applyUrl')} type="url" maxLength={500} placeholder="https://" />
      <Checkbox
        label={t('fields.experienceRequired')}
        checked={values.experienceRequired}
        onChange={(checked) => setValue('experienceRequired', checked)}
      />
      <Toggle
        label={t('fields.verified')}
        checked={values.verified}
        onChange={(checked) => setValue('verified', checked)}
      />
      {Object.values(errors).some(Boolean) && (
        <p role="alert" className="text-sm text-danger">
          {t('validation.checkFields')}
        </p>
      )}
      <div className="flex justify-end gap-3">
        <button type="button" className="btn btn-secondary" onClick={onCancel} disabled={submitting}>
          {t('common.cancel')}
        </button>
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {t(vacancy ? 'admin.saveChanges' : 'admin.create')}
        </button>
      </div>
    </form>
  );
}
