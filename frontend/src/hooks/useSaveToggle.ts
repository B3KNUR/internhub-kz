import { useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { errorKey } from '../api/errorKey';
import { getSavedVacancies, removeSavedVacancy, saveVacancy } from '../api/vacancies';
import { useAuth } from '../auth/AuthContext';
import { useToast } from '../components/ToastProvider';
import { useAsync } from './useAsync';

/** State behind the "Save" buttons on the vacancy list and detail pages. */
export function useSaveToggle() {
  const { session } = useAuth();
  const navigate = useNavigate();
  const showToast = useToast();
  const isStudent = session?.role === 'STUDENT';

  const loadSavedIds = useCallback(async () => {
    const saved = isStudent ? await getSavedVacancies() : [];
    return new Set(saved.map((vacancy) => vacancy.id));
  }, [isStudent]);

  const savedIds = useAsync(loadSavedIds);
  const [pendingId, setPendingId] = useState<number | null>(null);

  const toggle = async (id: number) => {
    if (!isStudent) {
      navigate('/login');
      return;
    }
    const wasSaved = savedIds.data?.has(id) ?? false;
    setPendingId(id);
    try {
      await (wasSaved ? removeSavedVacancy(id) : saveVacancy(id));
      savedIds.update((ids) => {
        const next = new Set(ids);
        if (wasSaved) {
          next.delete(id);
        } else {
          next.add(id);
        }
        return next;
      });
      // If the saved list never loaded there is nothing to update, so fetch it again
      if (savedIds.error) {
        savedIds.reload();
      }
      showToast(wasSaved ? 'toast.removed' : 'toast.saved');
    } catch (error) {
      showToast(errorKey(error), 'error');
    } finally {
      setPendingId(null);
    }
  };

  return {
    /** Admins cannot save vacancies, so they get no button. */
    available: session?.role !== 'ADMIN',
    isSaved: (id: number) => savedIds.data?.has(id) ?? false,
    isBusy: (id: number) => savedIds.loading || pendingId === id,
    toggle,
  };
}
