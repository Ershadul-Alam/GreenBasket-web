export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_SERVER_BASE_URI || "http://localhost:8000"
).replace(/\/+$/, "");

export function normalizeRole(role) {
  if (!role) return "customer";
  const lower = String(role).toLowerCase();
  if (lower === "admin") return "admin";
  if (lower === "storemanager" || lower === "store_manager" || lower === "manager") {
    return "storeManager";
  }
  return "customer";
}

export function getDashboardPath(role) {
  const normalized = normalizeRole(role);
  if (normalized === "admin") return "/dashboard/admin";
  if (normalized === "storeManager") return "/dashboard/manager";
  return "/dashboard/customer";
}

export function formatCurrency(value, currency = "USD") {
  const num = Number(value) || 0;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(num);
}

export function formatDate(value) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

/**
 * Centralized API client that attaches the active BetterAuth session token
 * without clearing valid sessions on ordinary network errors.
 */
export async function apiFetch(path, options = {}, token = null) {
  const url = path.startsWith("http")
    ? path
    : `${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;

  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(url, {
      ...options,
      headers,
      credentials: "include",
    });
  } catch {
    const err = new Error("Unable to reach the server. Please check your connection and try again.");
    err.status = 0;
    throw err;
  }

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const err = new Error(payload?.message || payload?.error || `Request failed (${response.status})`);
    err.status = response.status;
    err.payload = payload;
    throw err;
  }

  return payload;
}
