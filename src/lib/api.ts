import { supabase } from '@/supabase/client';

/**
 * URL base del backend REST (debe incluir el prefijo /api).
 * Se normaliza para evitar el error clásico de olvidar el esquema:
 * "geoentry-rest.up.railway.app/api" se trataría como ruta relativa.
 */
function resolveBaseUrl(): string {
  const raw = (import.meta.env.VITE_GEONTRY_BACKEND as string | undefined)?.trim();
  if (!raw) {
    if (import.meta.env.DEV) return 'http://localhost:3000/api';
    throw new Error('Falta la variable VITE_GEONTRY_BACKEND (URL del backend, con /api).');
  }
  const withScheme = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  return withScheme.replace(/\/+$/, '');
}

export const API_BASE_URL = resolveBaseUrl();

/**
 * fetch contra el backend con el token de la sesión de Supabase.
 * `path` empieza por "/" (ej. "/devices/user/123").
 */
export async function apiFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;

  const headers = new Headers(init.headers);
  if (init.body !== undefined && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) headers.set('Authorization', `Bearer ${token}`);

  return fetch(`${API_BASE_URL}${path}`, { ...init, headers });
}
