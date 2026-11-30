import type { Vacancy, VacancyFilters, VacancyInput } from '../types';
import { apiRequest } from './client';

export function getVacancies(filters?: VacancyFilters) {
  const params = new URLSearchParams();
  if (filters?.major) {
    params.set('major', filters.major);
  }
  if (filters?.noExperience) {
    params.set('noExperience', 'true');
  }
  if (filters?.verifiedOnly) {
    params.set('verifiedOnly', 'true');
  }
  const query = params.toString();
  return apiRequest<Vacancy[]>(query ? `/vacancies?${query}` : '/vacancies');
}

export const getVacancy = (id: string) => apiRequest<Vacancy>(`/vacancies/${encodeURIComponent(id)}`);

export const getSavedVacancies = () => apiRequest<Vacancy[]>('/me/saved', { authenticated: true });

export const saveVacancy = (id: number) =>
  apiRequest(`/me/saved/${id}`, { method: 'POST', authenticated: true });

export const removeSavedVacancy = (id: number) =>
  apiRequest(`/me/saved/${id}`, { method: 'DELETE', authenticated: true });

export const createVacancy = (vacancy: VacancyInput) =>
  apiRequest<Vacancy>('/admin/vacancies', { method: 'POST', body: vacancy, authenticated: true });

export const updateVacancy = (id: number, vacancy: VacancyInput) =>
  apiRequest<Vacancy>(`/admin/vacancies/${id}`, { method: 'PUT', body: vacancy, authenticated: true });

export const deleteVacancy = (id: number) =>
  apiRequest(`/admin/vacancies/${id}`, { method: 'DELETE', authenticated: true });
