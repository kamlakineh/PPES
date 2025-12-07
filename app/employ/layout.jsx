import { Sidebar } from "@/components/sidebarEmploy";

export const metadata = {
  title: "Employee",
  description: "Employee management dashboard",
};

export default function EmployLayout({ children }) {
  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      <main className="flex-1 overflow-auto">{children}</main>
    </div>
  );
}


