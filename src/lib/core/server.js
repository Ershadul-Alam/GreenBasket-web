"use server";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { auth } from "../auth";
import { normalizeRole } from "../api";

export const getSession = async () => {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });
    return session;
  } catch {
    return null;
  }
};

export const requireRole = async (allowedRoles) => {
  const session = await getSession();
  if (!session?.user) {
    redirect("/login");
  }
  const roles = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];
  const userRole = normalizeRole(session.user.role);
  if (!roles.map(normalizeRole).includes(userRole)) {
    redirect("/unauthorized");
  }
  return session;
};

export const getToken = async () => {
  const session = await getSession();
  if (!session?.session?.token) {
    return null;
  }
  return session.session.token;
};

export const authFetch = async (url, options = {}) => {
  const token = await getToken();
  const headersObj = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };
  if (token) {
    headersObj.Authorization = `Bearer ${token}`;
  }
  return fetch(url, { ...options, headers: headersObj, cache: "no-store" });
};
