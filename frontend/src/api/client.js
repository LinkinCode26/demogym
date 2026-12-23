/**
 * Cliente HTTP centralizado.
 * Usa el proxy de Vite en desarrollo (/api) o VITE_API_URL en producción.
 */
const BASE = import.meta.env.VITE_API_URL || "";

export function getToken() {
  return localStorage.getItem("lg_token");
}

export async function api(path, { method = "GET", body } = {}) {
  const res = await fetch(`${BASE}/api${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || `Error ${res.status}`);
  }
  return data;
}

export const fmtARS = (n) =>
  Number(n || 0).toLocaleString("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 0 });

export const fmtDate = (iso) =>
  new Date(iso).toLocaleDateString("es-AR", { day: "2-digit", month: "short", year: "numeric" });

export const REASONS = {
  pago_cuota: "Pago de cuota",
  compra: "Compra en el gym",
  desafio_google: "Desafío: 5 estrellas en Google",
  historia_instagram: "Historia de Instagram",
  otro: "Otro",
};
