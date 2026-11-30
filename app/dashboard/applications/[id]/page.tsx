"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { apiFetch } from "../../../../utils/api";

type Traveller = Record<string, string>;

type Application = {
  id: number;
  tracking_id: string;
  full_name: string;
  email: string;
  phone: string;
  destination: string;
  visa_type: string;
  status: string;
  payment_status: string;
  travellers: Traveller[];
  created_at: string;
};

const STATUSES = [
  { value: "submitted", label: "Submitted" },
  { value: "in_review", label: "In review" },
  { value: "processing", label: "Processing" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
];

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

const travellerLabels: Record<string, string> = {
  firstName: "First name",
  lastName: "Last name",
  dobMonth: "DOB month",
  dobDay: "DOB day",
  dobYear: "DOB year",
  passportCountry: "Passport country",
  passportNumber: "Passport number",
  expiryMonth: "Expiry month",
  expiryDay: "Expiry day",
  expiryYear: "Expiry year",
  email: "Email",
  phoneCode: "Phone code",
  phone: "Phone",
  liveCountry: "Country of residence",
  address: "Address",
  hajj: "Performing Hajj?",
};

export default function ApplicationDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [app, setApp] = useState<Application | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState("");
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    apiFetch(`/applications/${id}`)
      .then((res) => res.json())
      .then((data) => setApp(data.application || null))
      .catch(() => setApp(null))
      .finally(() => setLoading(false));
  }, [id]);

  async function patch(path: string, body: object, key: string) {
    setSaving(key);
    try {
      const res = await apiFetch(`/applications/${id}/${path}`, {
        method: "PATCH",
        body: JSON.stringify(body),
      });
      if (res.ok) {
        const data = await res.json();
        setApp(data.application);
      }
    } finally {
      setSaving("");
    }
  }

  async function remove() {
    const res = await apiFetch(`/applications/${id}`, { method: "DELETE" });
    if (res.ok) router.replace("/dashboard/applications");
  }

  if (loading) {
    return <p className="text-[13px] text-[#5B6B7C]">Loading...</p>;
  }
  if (!app) {
    return (
      <div>
        <p className="text-[14px] text-[#0B2545]">Application not found.</p>
        <Link
          href="/dashboard/applications"
          className="mt-3 inline-block text-[13px] font-semibold text-[#F4A261]"
        >
          ← Back to applications
        </Link>
      </div>
    );
  }

  const selectCls =
    "h-9 appearance-none rounded-lg border border-gray-200 bg-white pl-3 pr-8 text-[12px] font-semibold text-[#0B2545] outline-none focus:border-[#0B2545] disabled:opacity-50";

  return (
    <div>
      <Link
        href="/dashboard/applications"
        className="text-[12px] font-semibold text-[#5B6B7C] hover:text-[#0B2545]"
      >
        ← Back to applications
      </Link>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0B2545]">{app.full_name}</h1>
          <p className="mt-1 font-mono text-[12px] text-[#5B6B7C]">
            {app.tracking_id}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={app.status}
            disabled={saving === "status"}
            onChange={(e) =>
              patch("status", { status: e.target.value }, "status")
            }
            className={selectCls}
          >
            {STATUSES.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
          {confirming ? (
            <div className="flex items-center gap-2">
              <button
                onClick={remove}
                className="h-9 rounded-lg bg-red-500 px-4 text-[12px] font-semibold text-white hover:bg-red-600"
              >
                Confirm delete
              </button>
              <button
                onClick={() => setConfirming(false)}
                className="h-9 rounded-lg border border-gray-200 px-3 text-[12px] font-semibold text-[#0B2545] hover:border-[#0B2545]"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              onClick={() => setConfirming(true)}
              className="h-9 rounded-lg border border-red-200 px-4 text-[12px] font-semibold text-red-500 hover:bg-red-50"
            >
              Delete
            </button>
          )}
        </div>
      </div>

      {/* Summary cards */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-[11px] font-medium text-[#5B6B7C]">Destination</p>
          <p className="mt-1.5 text-[15px] font-bold text-[#0B2545]">
            {app.destination}
          </p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-[11px] font-medium text-[#5B6B7C]">Visa type</p>
          <p className="mt-1.5 text-[15px] font-bold capitalize text-[#0B2545]">
            {app.visa_type}
          </p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-[11px] font-medium text-[#5B6B7C]">Payment</p>
          <select
            value={app.payment_status}
            disabled={saving === "payment"}
            onChange={(e) =>
              patch(
                "payment",
                { paymentStatus: e.target.value },
                "payment"
              )
            }
            className={`mt-1.5 appearance-none rounded-full border-0 px-2.5 py-1 text-[11px] font-semibold capitalize outline-none disabled:opacity-50 ${
              paymentStyles[app.payment_status] || "bg-gray-100 text-gray-700"
            }`}
          >
            {PAYMENT_STATUSES.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-[11px] font-medium text-[#5B6B7C]">Submitted</p>
          <p className="mt-1.5 text-[15px] font-bold text-[#0B2545]">
            {new Date(app.created_at).toLocaleDateString()}
          </p>
        </div>
      </div>

      {/* Contact */}
      <div className="mt-5 rounded-xl border border-gray-200 bg-white p-5">
        <h2 className="text-[14px] font-bold text-[#0B2545]">Contact</h2>
        <div className="mt-3 grid gap-3 text-[13px] sm:grid-cols-2">
          <div>
            <p className="text-[11px] text-[#5B6B7C]">Email</p>
            <p className="mt-0.5 text-[#0B2545]">{app.email}</p>
          </div>
          <div>
            <p className="text-[11px] text-[#5B6B7C]">Phone</p>
            <p className="mt-0.5 text-[#0B2545]">{app.phone}</p>
          </div>
        </div>
      </div>

      {/* Travellers */}
      <h2 className="mt-7 text-[15px] font-bold text-[#0B2545]">
        Travellers (
        {Array.isArray(app.travellers) && app.travellers.length
          ? app.travellers.length
          : 1}
        )
      </h2>
      <div className="mt-3 flex flex-col gap-3">
        {(Array.isArray(app.travellers) && app.travellers.length
          ? app.travellers
          : [
              {
                firstName: app.full_name,
                email: app.email,
                phone: app.phone,
              },
            ]
        ).map((t, i) => (
          <div
            key={i}
            className="rounded-xl border border-gray-200 bg-white p-5"
          >
            <p className="text-[13px] font-bold text-[#0B2545]">
              {[t.firstName, t.lastName].filter(Boolean).join(" ") ||
                `Traveller ${i + 1}`}
            </p>
            <div className="mt-3 grid gap-x-6 gap-y-2 sm:grid-cols-2 lg:grid-cols-3">
              {Object.entries(t)
                .filter(
                  ([k, v]) => v && travellerLabels[k] && k !== "firstName" && k !== "lastName"
                )
                .map(([k, v]) => (
                  <div key={k}>
                    <p className="text-[10px] font-medium text-[#5B6B7C]">
                      {travellerLabels[k]}
                    </p>
                    <p className="text-[12px] text-[#0B2545]">{v}</p>
                  </div>
                ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
