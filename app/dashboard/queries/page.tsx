"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "../../../utils/api";

type Query = {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  topic: string;
  message: string;
  status: string;
  created_at: string;
};

const STATUSES = [
  { value: "new", label: "New" },
  { value: "read", label: "Read" },
  { value: "responded", label: "Responded" },
];

const statusStyles: Record<string, string> = {
  new: "bg-blue-100 text-blue-800",
  read: "bg-amber-100 text-amber-800",
  responded: "bg-green-100 text-green-800",
};

export default function QueriesPage() {
  const [queries, setQueries] = useState<Query[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<number | null>(null);
  const [filter, setFilter] = useState("all");
  const [expanded, setExpanded] = useState<number | null>(null);

  async function load() {
    const res = await apiFetch("/queries");
    const data = await res.json();
    setQueries(data.queries || []);
    setLoading(false);
  }

  useEffect(() => {
    load().catch(() => setLoading(false));
  }, []);

  async function updateStatus(id: number, status: string) {
    setSaving(id);
    try {
      const res = await apiFetch(`/queries/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        setQueries((qs) =>
          qs.map((q) => (q.id === id ? { ...q, status } : q))
        );
      }
    } finally {
      setSaving(null);
    }
  }

  async function remove(id: number) {
    const res = await apiFetch(`/queries/${id}`, { method: "DELETE" });
    if (res.ok) setQueries((qs) => qs.filter((q) => q.id !== id));
  }

  const filtered =
    filter === "all" ? queries : queries.filter((q) => q.status === filter);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0B2545]">Queries</h1>
          <p className="mt-1 text-[13px] text-[#5B6B7C]">
            Contact form enquiries from the website.
          </p>
        </div>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="h-10 rounded-lg border border-gray-200 bg-white px-3 text-[13px] font-medium text-[#0B2545] outline-none focus:border-[#0B2545]"
        >
          <option value="all">All</option>
          {STATUSES.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-6 flex flex-col gap-3">
        {filtered.map((q) => {
          const open = expanded === q.id;
          return (
            <div
              key={q.id}
              className="rounded-xl border border-gray-200 bg-white"
            >
              <button
                onClick={() => {
                  setExpanded(open ? null : q.id);
                  if (!open && q.status === "new") updateStatus(q.id, "read");
                }}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="truncate text-[14px] font-semibold text-[#0B2545]">
                      {q.name}
                    </p>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold capitalize ${
                        statusStyles[q.status] || "bg-gray-100 text-gray-700"
                      }`}
                    >
                      {q.status}
                    </span>
                  </div>
                  <p className="mt-1 truncate text-[12px] text-[#5B6B7C]">
                    {q.email} · {q.topic} ·{" "}
                    {new Date(q.created_at).toLocaleDateString()}
                  </p>
                </div>
                <span className="shrink-0 text-[#5B6B7C]">{open ? "−" : "+"}</span>
              </button>

              {open && (
                <div className="border-t border-gray-100 px-5 py-4">
                  <p className="whitespace-pre-wrap text-[13px] leading-relaxed text-[#0B2545]">
                    {q.message}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-3 text-[12px] text-[#5B6B7C]">
                    {q.phone && <span>Phone: {q.phone}</span>}
                    <a
                      href={`mailto:${q.email}`}
                      className="font-semibold text-[#F4A261] hover:underline"
                    >
                      Reply via email
                    </a>
                  </div>
                  <div className="mt-4 flex items-center gap-2">
                    <select
                      value={q.status}
                      disabled={saving === q.id}
                      onChange={(e) => updateStatus(q.id, e.target.value)}
                      className="h-9 rounded-lg border border-gray-200 bg-white px-3 text-[12px] font-semibold text-[#0B2545] outline-none focus:border-[#0B2545] disabled:opacity-50"
                    >
                      {STATUSES.map((s) => (
                        <option key={s.value} value={s.value}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                    <button
                      onClick={() => remove(q.id)}
                      className="h-9 rounded-lg border border-red-200 px-3 text-[12px] font-semibold text-red-500 hover:bg-red-50"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
        {!loading && filtered.length === 0 && (
          <div className="rounded-xl border border-dashed border-gray-300 bg-white px-5 py-10 text-center text-[13px] text-[#5B6B7C]">
            No queries yet.
          </div>
        )}
        {loading && (
          <div className="rounded-xl border border-gray-200 bg-white px-5 py-10 text-center text-[13px] text-[#5B6B7C]">
            Loading...
          </div>
        )}
      </div>
    </div>
  );
}
