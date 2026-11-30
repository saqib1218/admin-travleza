"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { setSession } from "../../utils/api";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/auth/admin/login`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ email, password }),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || "Login failed. Check your credentials.");
        return;
      }
      setSession(data.accessToken, data.admin);
      router.replace("/dashboard");
    } catch {
      setError("Unable to reach the server. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0B2545] px-5">
      <div className="w-full max-w-sm rounded-2xl bg-white p-8 shadow-xl">
        <h1 className="text-2xl font-extrabold tracking-tight text-[#0B2545]">
          Travelza<span className="text-[#F4A261]">.</span>
        </h1>
        <p className="mt-1 text-[13px] text-[#5B6B7C]">
          Sign in to the admin panel
        </p>

        <form onSubmit={handleSubmit} className="mt-7 flex flex-col gap-4">
          <div>
            <label className="mb-1.5 block text-[12px] font-semibold text-[#0B2545]">
              Email address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-11 w-full rounded-lg border border-gray-200 bg-white px-3.5 text-[13px] text-[#0B2545] outline-none focus:border-[#0B2545]"
              placeholder="admin@travelza.com"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-[12px] font-semibold text-[#0B2545]">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-11 w-full rounded-lg border border-gray-200 bg-white px-3.5 text-[13px] text-[#0B2545] outline-none focus:border-[#0B2545]"
              placeholder="••••••••"
            />
          </div>

          {error && (
            <p className="rounded-lg bg-red-50 px-3.5 py-2.5 text-[12px] font-medium text-red-600">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="mt-1 h-11 rounded-lg bg-[#F4A261] text-[13px] font-semibold text-[#0B2545] transition-opacity hover:opacity-90 disabled:opacity-60"
          >
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>
      </div>
    </div>
  );
}
