import { Sidebardir } from "@/components/sidebarDirectorate";
export const metadata = {
  title: "Directorate",
  description: "Directorate management dashboard",
};
export default function DirectorateLayout({ children }) {
  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebardir />
      <main className="flex-1 overflow-auto">{children}</main>
    </div>
  );
}
