import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  CheckCircle2,
  ExternalLink,
  FileText,
  Lock,
  LogOut,
  RefreshCw,
  Search,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
  Users,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useShop } from '../context/ShopContext';
import { CATALOG_BRUSHES, INDUSTRIES } from '../data/catalog';
import type { AdminOverviewData, InquiryStatus } from '../types';

type DashboardTab = 'inquiries' | 'users' | 'audit';

const STATUS_BADGE: Record<InquiryStatus, string> = {
  new: 'border-brand-border bg-brand-soft text-brand',
  in_review: 'border-amber-300 bg-amber-50 text-amber-900',
  quoted: 'border-emerald-300 bg-emerald-50 text-emerald-900',
  closed: 'border-slate-300 bg-slate-100 text-slate-800',
};

function formatDate(iso: string | null): string {
  if (!iso) return '—';
  return new Date(iso).toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

export function AdminDashboardPage() {
  const { user, loading, openLoginModal, logout } = useAuth();
  const { showToast } = useShop();

  const [tab, setTab] = useState<DashboardTab>('users');
  const [data, setData] = useState<AdminOverviewData | null>(null);
  const [fetching, setFetching] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | InquiryStatus>('all');
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  const isVerifiedAdmin = Boolean(user?.isAdminVerified);

  // Trigger Google-only login modal automatically when unauthenticated or awaiting admin step-up
  useEffect(() => {
    if (loading) return;
    if (!user || user.pendingAdminVerify) {
      openLoginModal('/admin');
    }
  }, [loading, user, openLoginModal]);

  const loadOverview = useCallback(async () => {
    if (!isVerifiedAdmin) return;
    setFetching(true);
    setFetchError(null);
    try {
      const res = await fetch('/api/admin/overview', {
        credentials: 'include',
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Failed to load dashboard data.');
      }
      setData(json as AdminOverviewData);
    } catch (err) {
      setFetchError(err instanceof Error ? err.message : 'Unable to reach backend API.');
    } finally {
      setFetching(false);
    }
  }, [isVerifiedAdmin]);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  async function handleStatusChange(id: number, status: InquiryStatus) {
    if (!isVerifiedAdmin) return;
    setUpdatingId(id);
    try {
      const res = await fetch(`/api/admin/inquiries/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ status }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Could not update status.');

      setData((prev) =>
        prev
          ? {
              ...prev,
              inquiries: prev.inquiries.map((inq) =>
                inq.id === id ? { ...inq, status } : inq,
              ),
            }
          : prev,
      );
      showToast(`Inquiry status updated to "${status.replace('_', ' ')}".`, 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Status update failed.', 'error');
    } finally {
      setUpdatingId(null);
    }
  }

  const filteredInquiries = useMemo(() => {
    const list = data?.inquiries ?? [];
    const term = searchTerm.trim().toLowerCase();
    return list.filter((item) => {
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      if (!term) return true;
      return [
        item.reference_id,
        item.name,
        item.company || '',
        item.email,
        item.phone_whatsapp || '',
        item.industry || '',
        item.product_name || '',
        item.specifications,
      ]
        .join(' ')
        .toLowerCase()
        .includes(term);
    });
  }, [data?.inquiries, searchTerm, statusFilter]);

  const filteredUsers = useMemo(() => {
    const list = data?.users ?? [];
    const term = searchTerm.trim().toLowerCase();
    if (!term) return list;
    return list.filter((u) =>
      [u.name, u.email, u.auth_provider, u.role]
        .join(' ')
        .toLowerCase()
        .includes(term),
    );
  }, [data?.users, searchTerm]);

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center sm:px-6">
        <p className="text-base font-medium text-slate-700">Verifying session…</p>
      </div>
    );
  }

  // Gate 1: Signed in as standard (non-admin) Google user -> hard deny
  if (user && !user.pendingAdminVerify && !user.isAdminVerified) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 sm:px-6">
        <div className="rounded-3xl border border-red-200 bg-white p-8 text-center shadow-sm">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-red-50 text-red-700">
            <ShieldAlert className="h-7 w-7" />
          </span>
          <h1 className="mt-5 text-2xl font-bold text-ink sm:text-3xl">Access Restricted</h1>
          <p className="mt-3 text-[15px] text-slate-700">
            Signed in as <span className="font-semibold text-ink">{user.email}</span>. Administrator
            privileges are not assigned to this account.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              to="/"
              className="inline-flex h-12 items-center rounded-xl bg-brand px-6 text-sm font-semibold text-white transition hover:bg-brand-hover"
            >
              Return Home
            </Link>
            <button
              type="button"
              onClick={() => void logout()}
              className="inline-flex h-12 items-center rounded-xl border border-line bg-white px-6 text-sm font-semibold text-ink transition hover:border-red-300 hover:text-red-700"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Gate 2: Unauthenticated OR Google admin verified awaiting password step
  if (!isVerifiedAdmin) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 sm:px-6">
        <div className="rounded-3xl border border-line bg-white p-8 text-center shadow-sm">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-brand-soft text-brand">
            <Lock className="h-7 w-7" />
          </span>
          <h1 className="mt-5 text-2xl font-bold text-ink sm:text-3xl">
            Protected Admin Portal
          </h1>
          <p className="mt-3 text-[15px] text-slate-700">
            {user?.pendingAdminVerify
              ? 'Your Google administrator email is verified. Complete the second-step administrator password check to open the dashboard.'
              : 'Sign in with Google to continue. Administrator access requires an authorized Google account and password verification.'}
          </p>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => openLoginModal('/admin')}
              className="inline-flex h-12 items-center gap-2 rounded-xl bg-brand px-6 text-sm font-semibold text-white transition hover:bg-brand-hover"
            >
              <ShieldCheck className="h-4 w-4" />
              {user?.pendingAdminVerify ? 'Enter Admin Password' : 'Sign in with Google'}
            </button>
            <Link
              to="/"
              className="inline-flex h-12 items-center rounded-xl border border-line bg-white px-6 text-sm font-semibold text-ink transition hover:border-brand hover:text-brand"
            >
              Back to Website
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-surface pb-16">
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-8 sm:px-6">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-border bg-brand-soft px-3 py-1 text-xs font-bold uppercase tracking-wider text-brand">
              <ShieldCheck className="h-3.5 w-3.5" /> Verified Administrator Session
            </span>
            <h1 className="mt-2.5 text-3xl font-bold text-ink">
              RK Brush Works — Operations &amp; User Dashboard
            </h1>
            <p className="mt-1 text-sm font-medium text-slate-700">
              Signed in as <span className="font-semibold text-ink">{user?.email}</span> ·{' '}
              {CATALOG_BRUSHES.length} catalog brushes across {INDUSTRIES.length} industries
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={loadOverview}
              disabled={fetching}
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-line bg-white px-4 text-sm font-semibold text-ink transition hover:border-brand hover:text-brand disabled:opacity-50"
            >
              <RefreshCw className={`h-4 w-4 ${fetching ? 'animate-spin' : ''}`} />
              Refresh
            </button>
            <Link
              to="/products"
              className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-line bg-white px-4 text-sm font-semibold text-ink transition hover:border-brand hover:text-brand"
            >
              View Catalogue <ExternalLink className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={() => void logout()}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-4 text-sm font-semibold text-red-700 transition hover:bg-red-100"
            >
              <LogOut className="h-4 w-4" /> Sign Out
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl space-y-8 px-4 pt-8 sm:px-6">
        {fetchError && (
          <div className="rounded-2xl border border-red-300 bg-red-50 p-4 text-sm font-medium text-red-800">
            {fetchError}
          </div>
        )}

        {/* KPI Cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              label: 'Total Registered Users',
              value: data?.stats.totalUsers ?? 0,
              sub: `${data?.stats.newUsers7d ?? 0} joined last 7 days`,
              icon: Users,
            },
            {
              label: 'Google-Linked Accounts',
              value: data?.stats.googleLinkedUsers ?? 0,
              sub: 'Verified Google OAuth links',
              icon: CheckCircle2,
            },
            {
              label: 'Active Logged-In Users',
              value: data?.stats.activeLoggedInUsers ?? 0,
              sub: `${data?.stats.activeSessions ?? 0} active non-expired DB sessions`,
              icon: UserCheck,
            },
            {
              label: 'Quote Inquiries',
              value: data?.stats.totalInquiries ?? 0,
              sub: `${data?.stats.newInquiries ?? 0} new · ${data?.stats.quotedInquiries ?? 0} quoted`,
              icon: FileText,
            },
          ].map(({ label, value, sub, icon: Icon }) => (
            <div key={label} className="rounded-2xl border border-line bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-slate-700">{label}</span>
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-soft text-brand">
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-2 font-heading text-3xl font-bold text-ink">{value}</p>
              <p className="mt-1 text-xs font-medium text-slate-600">{sub}</p>
            </div>
          ))}
        </div>

        {/* Navigation shortcuts across the whole site */}
        <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-line bg-white px-5 py-3.5 shadow-sm">
          <span className="mr-2 text-xs font-bold uppercase tracking-wider text-slate-600">
            Quick Site Views:
          </span>
          {[
            ['Home', '/'],
            [`Products (${CATALOG_BRUSHES.length})`, '/products'],
            [`Industries (${INDUSTRIES.length})`, '/industries'],
            ['Applications', '/applications'],
            ['Compare', '/compare'],
            ['About', '/about'],
            ['Contact', '/contact'],
          ].map(([label, to]) => (
            <Link
              key={to}
              to={to}
              className="rounded-lg border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-ink transition hover:border-brand hover:bg-brand-soft hover:text-brand"
            >
              {label}
            </Link>
          ))}
        </div>

        {/* Tabs & Search */}
        <div className="rounded-2xl border border-line bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line p-4 sm:px-6">
            <div className="flex flex-wrap gap-2">
              {[
                {
                  id: 'users' as const,
                  label: `Users & Sessions (${data?.users.length ?? 0})`,
                },
                {
                  id: 'inquiries' as const,
                  label: `Quotes & Inquiries (${data?.inquiries.length ?? 0})`,
                },
                {
                  id: 'audit' as const,
                  label: `Login Audit Logs (${data?.auditLogs.length ?? 0})`,
                },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`h-10 rounded-xl px-4 text-sm font-semibold transition ${
                    tab === item.id
                      ? 'bg-brand text-white shadow-sm'
                      : 'border border-line bg-surface text-slate-700 hover:border-brand hover:text-brand'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {tab === 'inquiries' && (
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as 'all' | InquiryStatus)}
                  aria-label="Filter inquiries by status"
                  className="h-10 rounded-xl border border-slate-300 bg-white px-3 text-sm font-semibold text-ink outline-none focus:border-brand"
                >
                  <option value="all">All statuses</option>
                  <option value="new">New</option>
                  <option value="in_review">In Review</option>
                  <option value="quoted">Quoted</option>
                  <option value="closed">Closed</option>
                </select>
              )}

              {tab !== 'audit' && (
                <div className="relative">
                  <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-500" />
                  <input
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search records…"
                    className="h-10 w-56 rounded-xl border border-slate-300 bg-white pr-3 pl-9 text-sm text-ink outline-none focus:border-brand"
                  />
                </div>
              )}
            </div>
          </div>

          {tab === 'users' && (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[840px] text-left text-sm">
                <thead className="bg-surface text-xs uppercase tracking-wider text-slate-700">
                  <tr>
                    <th className="px-5 py-3.5">User</th>
                    <th className="px-5 py-3.5">Email</th>
                    <th className="px-5 py-3.5">OAuth Linked</th>
                    <th className="px-5 py-3.5">Session</th>
                    <th className="px-5 py-3.5">Role</th>
                    <th className="px-5 py-3.5">Logins / Last Seen</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {filteredUsers.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-5 py-12 text-center text-slate-600">
                        No registered users recorded yet.
                      </td>
                    </tr>
                  ) : (
                    filteredUsers.map((u) => (
                      <tr key={u.id} className="hover:bg-surface/70">
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2.5">
                            {u.avatar_url ? (
                              <img
                                src={u.avatar_url}
                                alt=""
                                className="h-8 w-8 rounded-full border border-line object-cover"
                              />
                            ) : (
                              <span className="grid h-8 w-8 place-items-center rounded-full bg-brand-soft text-xs font-bold text-brand">
                                {u.name.slice(0, 1).toUpperCase()}
                              </span>
                            )}
                            <span className="font-semibold text-ink">{u.name}</span>
                          </div>
                        </td>
                        <td className="px-5 py-4 font-medium text-slate-700">{u.email}</td>
                        <td className="px-5 py-4">
                          <span className="rounded-full border border-line bg-surface px-2.5 py-1 text-xs font-semibold uppercase text-ink">
                            {u.auth_provider || 'google'}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          {u.active_sessions > 0 ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-800">
                              <Activity className="h-3 w-3" /> Active ({u.active_sessions})
                            </span>
                          ) : (
                            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
                              Signed out
                            </span>
                          )}
                        </td>
                        <td className="px-5 py-4">
                          <span
                            className={`rounded-full px-2.5 py-1 text-xs font-bold uppercase ${
                              u.role === 'admin'
                                ? 'bg-brand text-white'
                                : 'bg-brand-soft text-brand'
                            }`}
                          >
                            {u.role}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-xs font-medium text-slate-700">
                          <div className="font-semibold text-ink">{u.login_count} sign-ins</div>
                          <div className="text-slate-600">
                            {formatDate(u.last_login_at || u.created_at)}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'inquiries' && (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] text-left text-sm">
                <thead className="bg-surface text-xs uppercase tracking-wider text-slate-700">
                  <tr>
                    <th className="px-5 py-3.5">Ref / Date</th>
                    <th className="px-5 py-3.5">Contact</th>
                    <th className="px-5 py-3.5">Industry &amp; Product</th>
                    <th className="px-5 py-3.5">Qty &amp; Specifications</th>
                    <th className="px-5 py-3.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {filteredInquiries.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-5 py-12 text-center text-slate-600">
                        No quote inquiries found yet.
                      </td>
                    </tr>
                  ) : (
                    filteredInquiries.map((inq) => (
                      <tr key={inq.id} className="hover:bg-surface/70">
                        <td className="px-5 py-4 align-top">
                          <div className="font-mono text-xs font-bold text-brand">
                            {inq.reference_id}
                          </div>
                          <div className="mt-1 text-xs font-medium text-slate-600">
                            {formatDate(inq.created_at)}
                          </div>
                        </td>
                        <td className="px-5 py-4 align-top">
                          <div className="font-semibold text-ink">{inq.name}</div>
                          {inq.company && (
                            <div className="text-xs font-medium text-slate-700">
                              {inq.company}
                            </div>
                          )}
                          <div className="mt-1 text-xs text-slate-700">{inq.email}</div>
                          {inq.phone_whatsapp && (
                            <div className="text-xs font-medium text-slate-700">
                              {inq.phone_whatsapp}
                            </div>
                          )}
                        </td>
                        <td className="px-5 py-4 align-top">
                          <div className="font-semibold text-ink">
                            {inq.product_name || 'Custom Inquiry'}
                          </div>
                          <div className="mt-1 text-xs font-medium text-slate-600">
                            {inq.industry || 'Not specified'}
                          </div>
                        </td>
                        <td className="max-w-sm px-5 py-4 align-top">
                          {inq.required_quantity && (
                            <div className="mb-1 text-xs font-semibold text-ink">
                              Qty: {inq.required_quantity}
                            </div>
                          )}
                          <p className="text-xs leading-relaxed text-slate-700">
                            {inq.specifications}
                          </p>
                        </td>
                        <td className="px-5 py-4 align-top">
                          <select
                            value={inq.status}
                            disabled={updatingId === inq.id}
                            onChange={(e) =>
                              handleStatusChange(inq.id, e.target.value as InquiryStatus)
                            }
                            aria-label={`Status for ${inq.reference_id}`}
                            className={`h-9 rounded-lg border px-2.5 text-xs font-bold outline-none ${STATUS_BADGE[inq.status]}`}
                          >
                            <option value="new">New</option>
                            <option value="in_review">In Review</option>
                            <option value="quoted">Quoted</option>
                            <option value="closed">Closed</option>
                          </select>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'audit' && (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[820px] text-left text-sm">
                <thead className="bg-surface text-xs uppercase tracking-wider text-slate-700">
                  <tr>
                    <th className="px-5 py-3.5">Timestamp</th>
                    <th className="px-5 py-3.5">Identifier</th>
                    <th className="px-5 py-3.5">Provider / Outcome</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5">IP Address</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {(data?.auditLogs ?? []).length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-5 py-12 text-center text-slate-600">
                        No login events recorded yet.
                      </td>
                    </tr>
                  ) : (
                    (data?.auditLogs ?? []).map((log) => (
                      <tr key={log.id} className="hover:bg-surface/70">
                        <td className="px-5 py-3.5 text-xs font-medium text-slate-700">
                          {formatDate(log.created_at)}
                        </td>
                        <td className="px-5 py-3.5 font-medium text-ink">{log.identifier}</td>
                        <td className="px-5 py-3.5 text-xs font-semibold text-slate-700">
                          <span className="uppercase">{log.provider}</span> · {log.outcome}
                        </td>
                        <td className="px-5 py-3.5">
                          <span
                            className={`rounded-full px-2.5 py-1 text-xs font-bold ${
                              log.success
                                ? 'bg-emerald-50 text-emerald-800'
                                : 'bg-red-50 text-red-800'
                            }`}
                          >
                            {log.success ? 'Success' : 'Rejected'}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 font-mono text-xs text-slate-700">
                          {log.ip_address || '—'}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
