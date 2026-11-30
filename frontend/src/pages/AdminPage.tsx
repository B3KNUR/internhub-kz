import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { errorKey } from '../api/errorKey';
import { createVacancy, deleteVacancy, getVacancies, updateVacancy } from '../api/vacancies';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { EmptyState, ErrorState, LoadingState } from '../components/States';
import { useToast } from '../components/ToastProvider';
import { VacancyForm } from '../components/VacancyForm';
import { VerifiedBadge } from '../components/VerifiedBadge';
import { useAsync } from '../hooks/useAsync';
import type { Vacancy, VacancyInput } from '../types';
import { formatDate } from '../utils/formatDate';

const COLUMNS = ['title', 'major', 'employer', 'location', 'deadline', 'verified'] as const;

/** Which form is open: a new vacancy, an existing one, or none. */
type Editing = Vacancy | 'new' | null;

export function AdminPage() {
  const { t, i18n } = useTranslation();
  const showToast = useToast();
  const load = useCallback(() => getVacancies(), []);
  const vacancies = useAsync(load);
  const [editing, setEditing] = useState<Editing>(null);
  const [deleting, setDeleting] = useState<Vacancy | null>(null);
  const [busy, setBusy] = useState(false);

  const editedVacancy = editing === 'new' ? null : editing;

  const submit = async (input: VacancyInput) => {
    setBusy(true);
    try {
      if (editedVacancy) {
        const updated = await updateVacancy(editedVacancy.id, input);
        vacancies.update((list) => list.map((item) => (item.id === updated.id ? updated : item)));
        showToast('toast.updated');
      } else {
        const created = await createVacancy(input);
        vacancies.update((list) => [created, ...list]);
        showToast('toast.created');
      }
      setEditing(null);
    } catch (error) {
      // The form stays open, so nothing the admin typed is lost
      showToast(errorKey(error), 'error');
    } finally {
      setBusy(false);
    }
  };

  const confirmDelete = async (vacancy: Vacancy) => {
    setBusy(true);
    try {
      await deleteVacancy(vacancy.id);
      vacancies.update((list) => list.filter((item) => item.id !== vacancy.id));
      if (editedVacancy?.id === vacancy.id) {
        setEditing(null);
      }
      showToast('toast.deleted');
    } catch (error) {
      showToast(errorKey(error), 'error');
    } finally {
      setDeleting(null);
      setBusy(false);
    }
  };

  const renderTable = () => {
    if (vacancies.loading) {
      return <LoadingState />;
    }
    if (vacancies.error || !vacancies.data) {
      return <ErrorState error={vacancies.error} onRetry={vacancies.reload} />;
    }
    if (vacancies.data.length === 0) {
      return <EmptyState message={t('admin.empty')} />;
    }
    return (
      <div className="card overflow-x-auto p-0">
        <table className="w-full min-w-[48rem] text-left text-sm">
          <thead className="border-b text-muted">
            <tr>
              {COLUMNS.map((column) => (
                <th key={column} scope="col" className="px-4 py-3 font-medium">
                  {t(`fields.${column}`)}
                </th>
              ))}
              <th scope="col" className="px-4 py-3 text-right font-medium">
                {t('admin.actions')}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {vacancies.data.map((vacancy) => (
              <tr key={vacancy.id}>
                <td className="px-4 py-3 font-medium">
                  <Link to={`/vacancies/${vacancy.id}`} className="hover:text-primary">
                    {vacancy.title}
                  </Link>
                </td>
                <td className="px-4 py-3">{t(`majors.${vacancy.major}`)}</td>
                <td className="px-4 py-3">{vacancy.employer}</td>
                <td className="px-4 py-3">{vacancy.location}</td>
                <td className="whitespace-nowrap px-4 py-3">{formatDate(vacancy.deadline, i18n.language)}</td>
                <td className="px-4 py-3">
                  {vacancy.verified ? <VerifiedBadge /> : <span className="text-muted">{t('common.no')}</span>}
                </td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      className="btn btn-secondary"
                      disabled={busy}
                      onClick={() => setEditing(vacancy)}
                    >
                      {t('admin.edit')}
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary text-danger"
                      disabled={busy}
                      onClick={() => setDeleting(vacancy)}
                    >
                      {t('admin.delete')}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="page-title">{t('admin.title')}</h1>
        <button
          type="button"
          className="btn btn-primary"
          disabled={editing === 'new' || !vacancies.data}
          onClick={() => setEditing('new')}
        >
          {t('admin.add')}
        </button>
      </div>
      {editing && (
        <VacancyForm
          // A new key resets the form when the admin switches to another vacancy
          key={editedVacancy?.id ?? 'new'}
          vacancy={editedVacancy}
          submitting={busy}
          onSubmit={submit}
          onCancel={() => setEditing(null)}
        />
      )}
      {renderTable()}
      {deleting && (
        <ConfirmDialog
          title={t('admin.deleteTitle')}
          message={t('admin.deleteMessage', { title: deleting.title })}
          confirmLabel={t('admin.delete')}
          busy={busy}
          onConfirm={() => confirmDelete(deleting)}
          onCancel={() => setDeleting(null)}
        />
      )}
    </div>
  );
}
