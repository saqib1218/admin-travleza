"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "../../../utils/api";

type Package = {
  id: number;
  name: string;
  destination: string;
  price: string;
  processing_time: string;
  description: string;
  is_active: boolean;
};

const empty = {
  name: "",
  destination: "all",
  price: "",
  processingTime: "",
  description: "",
};

export default function PackagesPage() {
  const [packages, setPackages] = useState<Package[]>([]);
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function load() {
    const res = await apiFetch("/packages");
    const data = await res.json();
    setPackages(data.packages || []);
    setLoading(false);
  }

  useEffect(() => {
    load().catch(() => setLoading(false));
  }, []);

  function set(k: string, v: string) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  function startEdit(p: Package) {
    setEditing(p.id);
    setForm({
      name: p.name,
      destination: p.destination,
      price: String(p.price),
      processingTime: p.processing_time,
      description: p.description,
    });
  }

  function cancelEdit() {
    setEditing(null);
    setForm(empty);
    setError("");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const res = await apiFetch(
        editing ? `/packages/${editing}` : "/packages",
        {
          method: editing ? "PATCH" : "POST",
          body: JSON.stringify({
            name: form.name,
            destination: form.destination,
            price: form.price,
            processingTime: form.processingTime,
            description: form.description,
          }),
        }
      );
      if (!res.ok) {
        const data = await res.json();
        setError(data.message || "Could not save package.");
        return;
      }
      cancelEdit();
      await load();
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(p: Package) {
    await apiFetch(`/packages/${p.id}`, {
      method: "PATCH",
      body: JSON.stringify({ isActive: !p.is_active }),
    });
    load();
  }

  async function remove(id: number) {
    await apiFetch(`/packages/${id}`, { method: "DELETE" });
    load();
  }

  const inputCls =
    "h-10 w-full rounded-lg border border-gray-200 bg-white px-3 text-[13px] text-[#0B2545] outline-none focus:border-[#0B2545]";
  const labelCls = "mb-1 block text-[12px] font-semibold text-[#0B2545]";

  return (
    <div>
      <h1 className="text-2xl font-bold text-[#0B2545]">Packages</h1>
      <p className="mt-1 text-[13px] text-[#5B6B7C]">
        Manage the service packages shown to applicants.
      </p>

      <div className="mt-7 grid gap-6 lg:grid-cols-[1fr_1.6fr]">
        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="flex h-fit flex-col gap-4 rounded-xl border border-gray-200 bg-white p-5"
        >
          <h2 className="text-[15px] font-bold text-[#0B2545]">
            {editing ? "Edit package" : "Add package"}
          </h2>
          <div>
            <label className={labelCls}>Name</label>
            <input
              required
              value={form.name}
              onChange={(e) => set("name", e.target.value)}
              className={inputCls}
              placeholder="Standard processing"
            />
          </div>
          <div>
            <label className={labelCls}>Destination</label>
            <select
              value={form.destination}
              onChange={(e) => set("destination", e.target.value)}
              className={inputCls}
            >
              <option value="all">All destinations</option>
              <option value="Turkey">Turkey</option>
              <option value="Saudi Arabia">Saudi Arabia</option>
              <option value="United Kingdom">United Kingdom</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Price (USD)</label>
              <input
                required
                type="number"
                min="0"
                value={form.price}
                onChange={(e) => set("price", e.target.value)}
                className={inputCls}
                placeholder="25000"
              />
            </div>
            <div>
              <label className={labelCls}>Processing time</label>
              <input
                value={form.processingTime}
                onChange={(e) => set("processingTime", e.target.value)}
                className={inputCls}
                placeholder="3–5 working days"
              />
            </div>
          </div>
          <div>
            <label className={labelCls}>Description</label>
            <textarea
              value={form.description}
              onChange={(e) => set("description", e.target.value)}
              className="min-h-[80px] w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-[13px] text-[#0B2545] outline-none focus:border-[#0B2545]"
              placeholder="What's included..."
            />
          </div>
          {error && (
            <p className="rounded-lg bg-red-50 px-3.5 py-2.5 text-[12px] font-medium text-red-600">
              {error}
            </p>
          )}
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={saving}
              className="h-10 flex-1 rounded-lg bg-[#F4A261] text-[13px] font-semibold text-[#0B2545] transition-opacity hover:opacity-90 disabled:opacity-60"
            >
              {saving ? "Saving..." : editing ? "Save changes" : "Add package"}
            </button>
            {editing && (
              <button
                type="button"
                onClick={cancelEdit}
                className="h-10 rounded-lg border border-gray-200 px-4 text-[13px] font-semibold text-[#0B2545] hover:border-[#0B2545]"
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        {/* List */}
        <div className="flex flex-col gap-3">
          {packages.map((p) => (
            <div
              key={p.id}
              className="flex items-center justify-between gap-4 rounded-xl border border-gray-200 bg-white px-5 py-4"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <p className="truncate text-[14px] font-semibold text-[#0B2545]">
                    {p.name}
                  </p>
                  {!p.is_active && (
                    <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-semibold text-gray-500">
                      Inactive
                    </span>
                  )}
                </div>
                <p className="mt-1 text-[12px] text-[#5B6B7C]">
                  {p.destination === "all" ? "All destinations" : p.destination}
                  {p.processing_time ? ` · ${p.processing_time}` : ""}
                </p>
                {p.description && (
                  <p className="mt-1 line-clamp-1 text-[12px] text-[#5B6B7C]">
                    {p.description}
                  </p>
                )}
              </div>
              <div className="flex shrink-0 items-center gap-3">
                <p className="text-[14px] font-bold text-[#0B2545]">
                  ${Number(p.price).toLocaleString()}
                </p>
                <button
                  onClick={() => startEdit(p)}
                  className="rounded-md border border-gray-200 px-2.5 py-1 text-[11px] font-semibold text-[#0B2545] hover:border-[#0B2545]"
                >
                  Edit
                </button>
                <button
                  onClick={() => toggleActive(p)}
                  className="rounded-md border border-gray-200 px-2.5 py-1 text-[11px] font-semibold text-[#0B2545] hover:border-[#0B2545]"
                >
                  {p.is_active ? "Disable" : "Enable"}
                </button>
                <button
                  onClick={() => remove(p.id)}
                  className="rounded-md border border-red-200 px-2.5 py-1 text-[11px] font-semibold text-red-500 hover:bg-red-50"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
          {!loading && packages.length === 0 && (
            <div className="rounded-xl border border-dashed border-gray-300 bg-white px-5 py-10 text-center text-[13px] text-[#5B6B7C]">
              No packages yet. Add your first one.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
