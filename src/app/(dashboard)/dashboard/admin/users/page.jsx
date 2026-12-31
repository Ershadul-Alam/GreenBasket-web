"use client";

import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { toast } from "sonner";
import { apiFetch, formatDate } from "@/lib/api";
import { useApp } from "@/components/providers";

export default function AdminUsersPage() {
  const { sessionToken, sessionLoading } = useApp();
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (sessionLoading || !sessionToken) return;
    const params = new URLSearchParams();
    if (search.trim()) params.set("search", search.trim());
    if (role !== "all") params.set("role", role);
    apiFetch(`/api/users?${params.toString()}`, {}, sessionToken)
      .then((res) => setUsers(res.data || []))
      .catch((err) => toast.error(err.message || "Failed to load users."))
      .finally(() => setLoading(false));
  }, [sessionToken, sessionLoading, search, role]);

  return (
    <div className="w-full space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-2xl font-bold text-[#132A1C]">Users Directory</h2>
        <div className="flex flex-wrap gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#526B5B]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name or email..."
              className="gb-input w-56 pl-9"
            />
          </div>
          <select value={role} onChange={(e) => setRole(e.target.value)} className="gb-input w-40">
            <option value="all">All Roles</option>
            <option value="customer">Customer</option>
            <option value="storeManager">Store Manager</option>
            <option value="admin">Admin</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="h-56 animate-pulse rounded-2xl bg-white" />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[#D6E4DA] bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#D6E4DA] bg-[#F7F9F5] text-xs uppercase text-[#526B5B]">
                <tr>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Store</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDF3EE]">
                {users.map((u) => (
                  <tr key={u._id}>
                    <td className="px-4 py-3 font-semibold text-[#132A1C]">{u.name}</td>
                    <td className="px-4 py-3 text-[#526B5B]">{u.email}</td>
                    <td className="px-4 py-3 capitalize">{u.role}</td>
                    <td className="px-4 py-3">{u.store?.name || "—"}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          u.isActive ? "bg-emerald-100 text-emerald-800" : "bg-red-100 text-red-700"
                        }`}
                      >
                        {u.isActive ? "Active" : "Deactivated"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-[#526B5B]">{formatDate(u.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
