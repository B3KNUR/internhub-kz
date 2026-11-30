import type { Major, Profile, Session } from '../types';
import { apiRequest } from './client';

export interface Credentials {
  email: string;
  password: string;
}

export interface Registration extends Credentials {
  fullName: string;
  major: Major;
}

export const login = (credentials: Credentials) =>
  apiRequest<Session>('/auth/login', { method: 'POST', body: credentials });

export const register = (registration: Registration) =>
  apiRequest<Session>('/auth/register', { method: 'POST', body: registration });

export const getProfile = () => apiRequest<Profile>('/me', { authenticated: true });
