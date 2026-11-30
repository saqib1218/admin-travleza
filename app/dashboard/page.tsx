"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "../../utils/api";

type Application = {
  id: number;
  status: string;
  payment_status: string;
  destination: string;
  created_at: string;
};

type Package = {
  id: number;
  destination: string;
  price: string;
  is_active: boolean;
};

const destinations = ["Turkey", "Saudi Arabia", "United Kingdom"];
const destFlags: Record<string, string> = {
  Turkey: "🇹🇷",
  "Saudi Arabia": "🇸🇦",
  "United Kingdom": "🇬🇧",
};

const statusColors: Record<string, string> = {
  submitted: "#3B82F6",
  in_review: "#F59E0B",
  processing: "#8B5CF6",
  approved: "#22C55E",
  rejected: "#EF4444",
};

function revenueFor(dest: string, apps: Application[], packages: Package[]) {
  const paid = apps.filter(
    (a) => a.destination === dest && a.payment_status === "paid"
  ).length;
  const pkg =
    packages.find((p) => p.destination === dest && p.is_active) ||
    packages.find((p) => p.destination === "all" && p.is_active);
  const price = pkg ? Number(pkg.price) : 0;
  return paid * price;
}

export default function DashboardPage() {
  const [apps, setApps] = useState<Application[]>([]);
  const [packages, setPackages] = useState<Package[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      apiFetch("/applications?limit=100")
        .then((res) => res.json())
        .then((data) => setApps(data.applications || [])),
      apiFetch("/packages")
        .then((res) => res.json())
        .then((data) => setPackages(data.packages || [])),
    ])
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const stats = [
    { label: "Total applications", value: apps.length },
    {
      label: "Submitted",
      value: apps.filter((a) => a.status === "submitted").length,
    },
    {
      label: "In review",
      value: apps.filter((a) => a.status === "in_review").length,
    },
    {
      label: "Approved",
      value: apps.filter((a) => a.status === "approved").length,
    },
    {
      label: "Rejected",
      value: apps.filter((a) => a.status === "rejected").length,
    },
  ];

  const revenue = destinations.map((d) => ({
    dest: d,
    amount: revenueFor(d, apps, packages),
    paid: apps.filter(
      (a) => a.destination === d && a.payment_status === "paid"
    ).length,
  }));
  const totalRevenue = revenue.reduce((s, r) => s + r.amount, 0);
  const maxRevenue = Math.max(...revenue.map((r) => r.amount), 1);

  const byStatus = Object.keys(statusColors).map((s) => ({
    status: s,
    count: apps.filter((a) => a.status === s).length,
  }));
  const maxStatus = Math.max(...byStatus.map((s) => s.count), 1);

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#0B2545]">Dashboard</h1>
          <p className="mt-1 text-[13px] text-[#5B6B7C]">
            Overview of visa applications across all destinations.
          </p>
        </div>
        <Link
          href="/dashboard/applications"
          className="rounded-lg bg-[#F4A261] px-4 py-2.5 text-[13px] font-semibold text-[#0B2545] transition-opacity hover:opacity-90"
        >
          View applications
        </Link>
      </div>

      {/* Stat cards */}
      <div className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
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

      {/* Revenue chart */}
      <div className="mt-6 rounded-xl border border-gray-200 bg-white p-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-[15px] font-bold text-[#0B2545]">
              Revenue by destination
            </h2>
            <p className="mt-0.5 text-[12px] text-[#5B6B7C]">
              Paid applications × destination package price.
            </p>
          </div>
          <p className="text-2xl font-bold text-[#0B2545]">
            ${totalRevenue.toLocaleString()}
          </p>
        </div>

        <div className="mt-6 flex h-56 items-end gap-8 border-b border-gray-100 px-2">
          {revenue.map((r) => (
            <div
              key={r.dest}
              className="flex flex-1 flex-col items-center justify-end"
            >
              <p className="mb-1.5 text-[11px] font-semibold text-[#0B2545]">
                {r.amount ? `$${r.amount.toLocaleString()}` : "—"}
              </p>
              <div
                className="w-full max-w-[90px] rounded-t-lg bg-[#F4A261] transition-all"
                style={{
                  height: `${Math.max((r.amount / maxRevenue) * 170, 4)}px`,
                }}
              />
            </div>
          ))}
        </div>
        <div className="mt-2 flex gap-8 px-2">
          {revenue.map((r) => (
            <div key={r.dest} className="flex-1 text-center">
              <p className="text-[12px] font-medium text-[#0B2545]">
                {destFlags[r.dest]} {r.dest}
              </p>
              <p className="text-[11px] text-[#5B6B7C]">{r.paid} paid</p>
            </div>
          ))}
        </div>
      </div>

      {/* Status distribution */}
      <div className="mt-6 rounded-xl border border-gray-200 bg-white p-6">
        <h2 className="text-[15px] font-bold text-[#0B2545]">
          Applications by status
        </h2>
        <div className="mt-5 flex flex-col gap-3">
          {byStatus.map((s) => (
            <div key={s.status} className="flex items-center gap-3">
              <p className="w-24 shrink-0 text-[12px] font-medium capitalize text-[#5B6B7C]">
                {s.status.replace("_", " ")}
              </p>
              <div className="h-6 flex-1 overflow-hidden rounded-md bg-gray-50">
                <div
                  className="h-full rounded-md transition-all"
                  style={{
                    width: `${(s.count / maxStatus) * 100}%`,
                    backgroundColor: statusColors[s.status],
                    minWidth: s.count ? "20px" : "0",
                  }}
                />
              </div>
              <p className="w-8 shrink-0 text-right text-[12px] font-bold text-[#0B2545]">
                {s.count}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
