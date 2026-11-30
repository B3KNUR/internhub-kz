import { useTranslation } from 'react-i18next';
import { Link, Navigate } from 'react-router-dom';
import { register } from '../api/auth';
import { homePathFor, useAuth } from '../auth/AuthContext';
import { AuthForm } from '../components/AuthForm';
import { MajorField, TextField } from '../components/FormFields';
import { useAuthForm } from '../hooks/useAuthForm';
import { isMajor, type Major } from '../types';
import { email, newPassword, required } from '../utils/validation';

export function RegisterPage() {
  const { t } = useTranslation();
  const { session } = useAuth();
  const form = useAuthForm({
    initialValues: { fullName: '', email: '', password: '', major: '' },
    validate: (values) => ({
      fullName: required(values.fullName),
      email: email(values.email),
      password: newPassword(values.password),
      major: required(values.major),
    }),
    // Validation has already ensured that a major is selected
    submit: (values) => register({ ...values, major: values.major as Major }),
    errorOverrides: { 409: 'errors.emailTaken' },
  });

  if (session) {
    return <Navigate to={homePathFor(session.role)} replace />;
  }

  return (
    <AuthForm
      title={t('register.title')}
      submitLabel={t('register.submit')}
      submitting={form.submitting}
      error={form.submitErrorKey && t(form.submitErrorKey)}
      onSubmit={form.handleSubmit}
      footer={
        <>
          {t('register.haveAccount')}{' '}
          <Link to="/login" className="font-medium text-primary">
            {t('header.logIn')}
          </Link>
        </>
      }
    >
      <TextField
        label={t('fields.fullName')}
        autoComplete="name"
        maxLength={100}
        value={form.values.fullName}
        error={form.fieldErrors.fullName}
        onChange={(event) => form.setValue('fullName', event.target.value)}
      />
      <TextField
        label={t('fields.email')}
        type="email"
        autoComplete="email"
        maxLength={254}
        value={form.values.email}
        error={form.fieldErrors.email}
        onChange={(event) => form.setValue('email', event.target.value)}
      />
      <TextField
        label={t('fields.password')}
        type="password"
        autoComplete="new-password"
        value={form.values.password}
        error={form.fieldErrors.password}
        onChange={(event) => form.setValue('password', event.target.value)}
      />
      <MajorField
        label={t('fields.major')}
        placeholder={t('register.chooseMajor')}
        value={form.values.major}
        error={form.fieldErrors.major}
        onChange={(event) => form.setValue('major', isMajor(event.target.value) ? event.target.value : '')}
      />
    </AuthForm>
  );
}
