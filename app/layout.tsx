import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "TravelZa Admin",
  description: "Admin dashboard for TravelZa.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gray-100 text-gray-900">{children}</body>
    </html>
  );
}
