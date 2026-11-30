import {
  useId,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react';
import { useTranslation } from 'react-i18next';
import { MAJORS } from '../types';

interface FieldProps {
  label: string;
  /** Translation key of the validation message, if the value is invalid. */
  error?: string;
}

interface ControlProps {
  id: string;
  'aria-invalid': boolean;
  'aria-describedby': string | undefined;
}

function Field({ label, error, children }: FieldProps & { children: (props: ControlProps) => ReactNode }) {
  const { t } = useTranslation();
  const id = useId();
  const errorId = `${id}-error`;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      {children({ id, 'aria-invalid': Boolean(error), 'aria-describedby': error ? errorId : undefined })}
      {error && (
        <p id={errorId} className="text-sm text-danger">
          {t(error)}
        </p>
      )}
    </div>
  );
}

export function TextField({ label, error, ...input }: FieldProps & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <Field label={label} error={error}>
      {(control) => <input className="input" {...input} {...control} />}
    </Field>
  );
}

export function TextAreaField({
  label,
  error,
  ...textarea
}: FieldProps & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <Field label={label} error={error}>
      {(control) => <textarea className="input" rows={4} {...textarea} {...control} />}
    </Field>
  );
}

type MajorFieldProps = FieldProps &
  SelectHTMLAttributes<HTMLSelectElement> & {
    /** Text of the first option, which has an empty value. */
    placeholder: string;
  };

export function MajorField({ label, error, placeholder, ...select }: MajorFieldProps) {
  const { t } = useTranslation();
  return (
    <Field label={label} error={error}>
      {(control) => (
        <select className="input" {...select} {...control}>
          <option value="">{placeholder}</option>
          {MAJORS.map((major) => (
            <option key={major} value={major}>
              {t(`majors.${major}`)}
            </option>
          ))}
        </select>
      )}
    </Field>
  );
}

interface CheckboxProps {
  label: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (checked: boolean) => void;
}

export function Checkbox({ label, checked, disabled, onChange }: CheckboxProps) {
  return (
    <label className="flex cursor-pointer items-center gap-2 text-sm">
      <input
        type="checkbox"
        className="h-4 w-4 accent-primary"
        checked={checked}
        disabled={disabled}
        onChange={(event) => onChange(event.target.checked)}
      />
      {label}
    </label>
  );
}

export function Toggle({ label, checked, onChange }: CheckboxProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      className="flex items-center gap-3 self-start text-sm font-medium"
      onClick={() => onChange(!checked)}
    >
      <span
        aria-hidden="true"
        className={`flex h-6 w-11 items-center rounded-full p-0.5 transition ${
          checked ? 'bg-primary' : 'bg-border'
        }`}
      >
        <span className={`h-5 w-5 rounded-full bg-surface transition ${checked ? 'translate-x-5' : ''}`} />
      </span>
      {label}
    </button>
  );
}
