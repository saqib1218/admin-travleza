"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "../../../utils/api";

type Application = {
  id: number;
  tracking_id: string;
  full_name: string;
  destination: string;
  payment_status: string;
  status: string;
  created_at: string;
};

const PAYMENT_STATUSES = [
  { value: "unpaid", label: "Unpaid" },
  { value: "paid", label: "Paid" },
  { value: "refunded", label: "Refunded" },
];

const paymentStyles: Record<string, string> = {
  unpaid: "bg-gray-100 text-gray-700",
  paid: "bg-green-100 text-green-800",
  refunded: "bg-orange-100 text-orange-800",
};

const destFlags: Record<string, string> = {
  Turkey: "🇹🇷",
  "Saudi Arabia": "🇸🇦",
  "United Kingdom": "🇬🇧",
};

export default function PaymentsPage() {
  const [apps, setApps] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<number | null>(null);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    apiFetch("/applications?limit=100")
      .then((res) => res.json())
      .then((data) => setApps(data.applications || []))
      .catch(() => setApps([]))
      .finally(() => setLoading(false));
  }, []);

  async function updatePayment(id: number, paymentStatus: string) {
    setSaving(id);
    try {
      const res = await apiFetch(`/applications/${id}/payment`, {
        method: "PATCH",
        body: JSON.stringify({ paymentStatus }),
      });
      if (res.ok) {
        setApps((a) =>
          a.map((x) => (x.id === id ? { ...x, payment_status: paymentStatus } : x))
        );
      }
    } finally {
      setSaving(null);
    }
  }

  const filtered =
    filter === "all" ? apps : apps.filter((a) => a.payment_status === filter);

  const stats = [
    { label: "Total", value: apps.length },
    {
      label: "Paid",
      value: apps.filter((a) => a.payment_status === "paid").length,
    },
    {
      label: "Unpaid",
      value: apps.filter((a) => a.payment_status === "unpaid").length,
    },
    {
      label: "Refunded",
      value: apps.filter((a) => a.payment_status === "refunded").length,
    },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold text-[#0B2545]">Payments</h1>
      <p className="mt-1 text-[13px] text-[#5B6B7C]">
        Track payment status across applications.
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-4">
        {stats.map((s) => (
          <div
            key={s.label}
            className="rounded-xl border border-gray-200 bg-white p-5"
          >
            <p className="text-[12px] font-medium text-[#5B6B7C]">{s.label}</p>
            <p className="mt-2 text-3xl font-bold text-[#0B2545]">
              {loading ? "—" : s.value}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-6 flex justify-end">
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="h-10 rounded-lg border border-gray-200 bg-white px-3 text-[13px] font-medium text-[#0B2545] outline-none focus:border-[#0B2545]"
        >
          <option value="all">All payments</option>
          {PAYMENT_STATUSES.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-4 overflow-x-auto rounded-xl border border-gray-200 bg-white">
        <table className="min-w-full divide-y divide-gray-200 text-sm">
          <thead className="bg-[#F5F7FA]">
            <tr>
              {["Tracking ID", "Applicant", "Destination", "Status", "Payment", "Date"].map(
                (h) => (
                  <th
                    key={h}
                    className="whitespace-nowrap px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wide text-[#5B6B7C]"
                  >
                    {h}
                  </th>
                )
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {filtered.map((app) => (
              <tr key={app.id} className="hover:bg-[#F5F7FA]/60">
                <td className="whitespace-nowrap px-4 py-3.5 font-mono text-[12px]">
                  <Link
                    href={`/dashboard/applications/${app.id}`}
                    className="text-[#0B2545] hover:text-[#F4A261]"
                  >
                    {app.tracking_id}
                  </Link>
                </td>
                <td className="whitespace-nowrap px-4 py-3.5 text-[13px] font-semibold text-[#0B2545]">
                  {app.full_name}
                </td>
                <td className="whitespace-nowrap px-4 py-3.5 text-[13px] text-[#0B2545]">
                  {destFlags[app.destination] || ""} {app.destination}
                </td>
                <td className="whitespace-nowrap px-4 py-3.5 text-[12px] capitalize text-[#5B6B7C]">
                  {app.status.replace("_", " ")}
                </td>
                <td className="whitespace-nowrap px-4 py-3.5">
                  <select
                    value={app.payment_status}
                    disabled={saving === app.id}
                    onChange={(e) => updatePayment(app.id, e.target.value)}
                    className={`appearance-none rounded-full border-0 px-2.5 py-1 text-[11px] font-semibold capitalize outline-none disabled:opacity-50 ${
                      paymentStyles[app.payment_status] ||
                      "bg-gray-100 text-gray-700"
                    }`}
                  >
                    {PAYMENT_STATUSES.map((s) => (
                      <option key={s.value} value={s.value}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="whitespace-nowrap px-4 py-3.5 text-[12px] text-[#5B6B7C]">
                  {new Date(app.created_at).toLocaleDateString()}
                </td>
              </tr>
            ))}
            {!loading && filtered.length === 0 && (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-10 text-center text-[13px] text-[#5B6B7C]"
                >
                  No records found.
                </td>
              </tr>
            )}
            {loading && (
              <tr>
                <td
                  colSpan={6}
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
