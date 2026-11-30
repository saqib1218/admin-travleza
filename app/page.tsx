"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { getToken } from "../utils/api";

export default function AdminHomePage() {
  const router = useRouter();

  useEffect(() => {
    router.replace(getToken() ? "/dashboard" : "/login");
  }, [router]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F5F7FA]">
      <p className="text-sm text-[#5B6B7C]">Loading...</p>
    </div>
  );
}
