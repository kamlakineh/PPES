import { Sidebarheadoffice } from "@/components/sidebarHeadoffice";
export const metadata = {
  title: "Head",
  description: "Head management dashboard",
};
export default function DirectorateLayout({ children }) {
  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebarheadoffice />
      <main className="flex-1 overflow-auto">{children}</main>
    </div>
  );
}
