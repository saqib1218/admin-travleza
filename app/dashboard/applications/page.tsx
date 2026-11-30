"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "../../../utils/api";

type Application = {
  id: number;
  tracking_id: string;
  full_name: string;
  email: string;
  phone: string;
  destination: string;
  visa_type: string;
  status: string;
  travellers: { firstName?: string; lastName?: string }[];
  created_at: string;
};

const STATUSES = [
  { value: "submitted", label: "Submitted" },
  { value: "in_review", label: "In review" },
  { value: "processing", label: "Processing" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
];

const statusStyles: Record<string, string> = {
  submitted: "bg-blue-100 text-blue-800",
  in_review: "bg-amber-100 text-amber-800",
  processing: "bg-purple-100 text-purple-800",
  approved: "bg-green-100 text-green-800",
  rejected: "bg-red-100 text-red-800",
};

const destFlags: Record<string, string> = {
  Turkey: "🇹🇷",
  "Saudi Arabia": "🇸🇦",
  "United Kingdom": "🇬🇧",
};

export default function ApplicationsPage() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<number | null>(null);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    apiFetch("/applications?limit=100")
      .then((res) => res.json())
      .then((data) => setApplications(data.applications || []))
      .catch(() => setApplications([]))
      .finally(() => setLoading(false));
  }, []);

  async function updateStatus(id: number, status: string) {
    setSaving(id);
    try {
      const res = await apiFetch(`/applications/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        setApplications((apps) =>
          apps.map((a) => (a.id === id ? { ...a, status } : a))
        );
      }
    } finally {
      setSaving(null);
    }
  }

  async function remove(id: number) {
    const res = await apiFetch(`/applications/${id}`, { method: "DELETE" });
    if (res.ok) setApplications((apps) => apps.filter((a) => a.id !== id));
  }

  const filtered =
    filter === "all"
      ? applications
      : applications.filter((a) => a.destination === filter);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0B2545]">Applications</h1>
          <p className="mt-1 text-[13px] text-[#5B6B7C]">
            Review visa applications and update their status.
          </p>
        </div>
        <div className="relative">
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="h-10 appearance-none rounded-lg border border-gray-200 bg-white pl-3.5 pr-9 text-[13px] font-medium text-[#0B2545] outline-none focus:border-[#0B2545]"
          >
            <option value="all">All destinations</option>
            <option value="Turkey">🇹🇷 Turkey</option>
            <option value="Saudi Arabia">🇸🇦 Saudi Arabia</option>
            <option value="United Kingdom">🇬🇧 United Kingdom</option>
          </select>
          <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-gray-400">
            ▼
          </span>
        </div>
      </div>

      <div className="mt-6 overflow-x-auto rounded-xl border border-gray-200 bg-white">
        <table className="min-w-full divide-y divide-gray-200 text-sm">
          <thead className="bg-[#F5F7FA]">
            <tr>
              {[
                "Tracking ID",
                "Traveller",
                "Contact",
                "Destination",
                "Visa type",
                "Travellers",
                "Status",
                "Submitted",
                "Actions",
              ].map((h) => (
                <th
                  key={h}
                  className="whitespace-nowrap px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wide text-[#5B6B7C]"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {filtered.map((app) => (
              <tr key={app.id} className="hover:bg-[#F5F7FA]/60">
                <td className="whitespace-nowrap px-4 py-3.5 font-mono text-[12px] text-[#0B2545]">
                  {app.tracking_id}
                </td>
                <td className="whitespace-nowrap px-4 py-3.5 text-[13px] font-semibold text-[#0B2545]">
                  {app.full_name}
                </td>
                <td className="px-4 py-3.5 text-[12px] text-[#5B6B7C]">
                  <div>{app.email}</div>
                  <div className="mt-0.5">{app.phone}</div>
                </td>
                <td className="whitespace-nowrap px-4 py-3.5 text-[13px] text-[#0B2545]">
                  {destFlags[app.destination] || ""} {app.destination}
                </td>
                <td className="whitespace-nowrap px-4 py-3.5 text-[13px] capitalize text-[#0B2545]">
                  {app.visa_type}
                </td>
                <td className="whitespace-nowrap px-4 py-3.5 text-[13px] text-[#0B2545]">
                  {Array.isArray(app.travellers) && app.travellers.length
                    ? app.travellers.length
                    : 1}
                </td>
                <td className="whitespace-nowrap px-4 py-3.5">
                  <select
                    value={app.status}
                    disabled={saving === app.id}
                    onChange={(e) => updateStatus(app.id, e.target.value)}
                    className={`appearance-none rounded-full border-0 px-2.5 py-1 pr-6 text-[11px] font-semibold capitalize outline-none disabled:opacity-50 ${
                      statusStyles[app.status] || "bg-gray-100 text-gray-700"
                    }`}
                  >
                    {STATUSES.map((s) => (
                      <option key={s.value} value={s.value}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="whitespace-nowrap px-4 py-3.5 text-[12px] text-[#5B6B7C]">
                  {new Date(app.created_at).toLocaleDateString()}
                </td>
                <td className="whitespace-nowrap px-4 py-3.5">
                  <div className="flex items-center gap-2">
                    <Link
                      href={`/dashboard/applications/${app.id}`}
                      className="rounded-md border border-gray-200 px-2.5 py-1 text-[11px] font-semibold text-[#0B2545] hover:border-[#0B2545]"
                    >
                      View
                    </Link>
                    <button
                      onClick={() => remove(app.id)}
                      className="rounded-md border border-red-200 px-2.5 py-1 text-[11px] font-semibold text-red-500 hover:bg-red-50"
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {!loading && filtered.length === 0 && (
              <tr>
                <td
                  colSpan={9}
                  className="px-4 py-10 text-center text-[13px] text-[#5B6B7C]"
                >
                  No applications found.
                </td>
              </tr>
            )}
            {loading && (
              <tr>
                <td
                  colSpan={9}
                  className="px-4 py-10 text-center text-[13px] text-[#5B6B7C]"
                >
                  Loading...
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
