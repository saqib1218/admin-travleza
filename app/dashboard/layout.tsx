import ProtectedRoute from "../../components/ProtectedRoute";
import Sidebar from "../../components/Sidebar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ProtectedRoute>
      <div className="flex min-h-screen bg-[#F5F7FA]">
        <Sidebar />
        <main className="flex-1 overflow-x-hidden px-8 py-8">{children}</main>
      </div>
    </ProtectedRoute>
  );
}
