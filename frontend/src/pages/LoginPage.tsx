import { useTranslation } from 'react-i18next';
import { Link, Navigate } from 'react-router-dom';
import { login } from '../api/auth';
import { homePathFor, useAuth } from '../auth/AuthContext';
import { AuthForm } from '../components/AuthForm';
import { TextField } from '../components/FormFields';
import { useAuthForm } from '../hooks/useAuthForm';
import { email, required } from '../utils/validation';

export function LoginPage() {
  const { t } = useTranslation();
  const { session } = useAuth();
  const form = useAuthForm({
    initialValues: { email: '', password: '' },
    validate: (values) => ({ email: email(values.email), password: required(values.password) }),
    submit: login,
    errorOverrides: { 400: 'errors.credentials', 401: 'errors.credentials' },
  });

  // Covers both a successful login and visiting this page while signed in
  if (session) {
    return <Navigate to={homePathFor(session.role)} replace />;
  }

  return (
    <AuthForm
      title={t('login.title')}
      submitLabel={t('login.submit')}
      submitting={form.submitting}
      error={form.submitErrorKey && t(form.submitErrorKey)}
      onSubmit={form.handleSubmit}
      footer={
        <>
          {t('login.noAccount')}{' '}
          <Link to="/register" className="font-medium text-primary">
            {t('header.signUp')}
          </Link>
        </>
      }
    >
      <TextField
        label={t('fields.email')}
        type="email"
        autoComplete="email"
        value={form.values.email}
        error={form.fieldErrors.email}
        onChange={(event) => form.setValue('email', event.target.value)}
      />
      <TextField
        label={t('fields.password')}
        type="password"
        autoComplete="current-password"
        value={form.values.password}
        error={form.fieldErrors.password}
        onChange={(event) => form.setValue('password', event.target.value)}
      />
    </AuthForm>
  );
}
