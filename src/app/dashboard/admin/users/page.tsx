"use client";

import { useCallback, useEffect, useState } from "react";
import { Ban, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/DashboardShell";
import { Pagination } from "@/components/Pagination";
import { apiFetch } from "@/lib/api";
import type { PaginationMeta } from "@/types/marketplace";

interface AdminUserRow {
  id: string;
  name: string;
  email: string;
  role: "admin" | "seller" | "buyer";
  status: "active" | "blocked";
  createdAt?: string;
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>({ total: 0, page: 1, totalPages: 1, limit: 10 });
  const [q, setQ] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const loadUsers = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({ page: String(page), limit: "10" });
      if (q.trim()) params.set("q", q.trim());
      if (roleFilter !== "all") params.set("role", roleFilter);

      const res = await apiFetch<{
        success: boolean;
        data: AdminUserRow[];
        meta: PaginationMeta;
      }>(`/api/admin/users?${params.toString()}`);
      setUsers(res.data);
      setMeta(res.meta);
    } catch {
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }, [page, q, roleFilter]);

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  async function handleRoleChange(id: string, role: string) {
    try {
      await apiFetch(`/api/admin/users/${id}/role`, {
        method: "PATCH",
        body: JSON.stringify({ role }),
      });
      toast.success("Role updated.");
      await loadUsers();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not change role.");
    }
  }

  async function handleStatusToggle(u: AdminUserRow) {
    const nextStatus = u.status === "blocked" ? "active" : "blocked";
    try {
      await apiFetch(`/api/admin/users/${u.id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: nextStatus }),
      });
      toast.success(`User ${nextStatus}.`);
      await loadUsers();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update status.");
    }
  }

  return (
    <DashboardShell
      role="admin"
      title="User Management"
      subtitle="Manage roles, block/unblock accounts, and safeguard active Admins."
    >
      <div className="mb-5 flex flex-wrap gap-3">
        <input
          type="search"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setPage(1);
          }}
          placeholder="Search by name or email..."
          className="w-full sm:w-72 rounded-lg border border-border bg-surface px-3.5 py-2 text-sm outline-none focus:border-accent"
        />
        <select
          value={roleFilter}
          onChange={(e) => {
            setRoleFilter(e.target.value);
            setPage(1);
          }}
          className="rounded-lg border border-border bg-surface px-3.5 py-2 text-sm outline-none focus:border-accent"
        >
          <option value="all">All Roles</option>
          <option value="buyer">Buyers</option>
          <option value="seller">Sellers</option>
          <option value="admin">Admins</option>
        </select>
      </div>

      <div className="rounded-2xl border border-border bg-surface overflow-hidden">
        {loading ? (
          <div className="p-8 text-sm text-muted-foreground">Loading users...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-background text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Registered</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-background/60">
                    <td className="px-4 py-3 font-medium">{u.name}</td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">{u.email}</td>
                    <td className="px-4 py-3">
                      <select
                        value={u.role}
                        onChange={(e) => handleRoleChange(u.id, e.target.value)}
                        className="rounded border border-border bg-background px-2 py-1 font-mono text-xs"
                      >
                        <option value="buyer">buyer</option>
                        <option value="seller">seller</option>
                        <option value="admin">admin</option>
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded px-2 py-0.5 font-mono text-[11px] uppercase ${
                          u.status === "blocked"
                            ? "bg-danger/10 text-danger"
                            : "bg-success/10 text-success"
                        }`}
                      >
                        {u.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">
                      {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : "—"}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleStatusToggle(u)}
                        className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                          u.status === "blocked"
                            ? "border-success/40 text-success hover:bg-success/10"
                            : "border-danger/40 text-danger hover:bg-danger/10"
                        }`}
                      >
                        {u.status === "blocked" ? (
                          <>
                            <CheckCircle2 className="h-3.5 w-3.5" /> Unblock
                          </>
                        ) : (
                          <>
                            <Ban className="h-3.5 w-3.5" /> Block
                          </>
                        )}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="mt-6">
        <Pagination
          page={meta.page}
          totalPages={meta.totalPages}
          total={meta.total}
          limit={meta.limit}
          onPageChange={setPage}
        />
      </div>
    </DashboardShell>
  );
}
