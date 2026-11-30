export const MAJORS = ['PHILOLOGY', 'LAW', 'INFORMATION_SYSTEMS', 'ECONOMICS', 'JOURNALISM'] as const;

export type Major = (typeof MAJORS)[number];

export type Role = 'STUDENT' | 'ADMIN';

export function isMajor(value: unknown): value is Major {
  return MAJORS.includes(value as Major);
}

export interface Session {
  token: string;
  role: Role;
  fullName: string;
}

export interface Profile {
  id: number;
  fullName: string;
  email: string;
  major: Major;
  role: Role;
}

export interface VacancyInput {
  title: string;
  major: Major;
  employer: string;
  location: string;
  description: string;
  requirements: string;
  experienceRequired: boolean;
  verified: boolean;
  pay: string;
  /** ISO date, for example 2026-12-31 */
  deadline: string;
  applyUrl: string;
}

export interface Vacancy extends VacancyInput {
  id: number;
  createdAt: string;
}

export interface VacancyFilters {
  major: Major | null;
  noExperience: boolean;
  verifiedOnly: boolean;
}
