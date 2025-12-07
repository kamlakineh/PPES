
export const metadata = {
    title: "Admin",
    description: "Admin management dashboard",
  };
  export default function EmployLayout({ children }) {
    return (
      <div className="flex h-screen bg-gray-50">
        <main className="flex-1 overflow-auto">{children}</main>
      </div>
    );
  }