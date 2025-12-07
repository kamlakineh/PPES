// app/deputy/layout.jsx (server component)
import { DeputyLayoutClient } from "./DeputyLayoutClient";

export const metadata = {
  title: "Deputy Dashboard",
  description: "Deputy management dashboard",
  icons: {
    icon: "/logo.jpg", // shows on the browser tab (favicon)
    shortcut: "/logo.jpg", // Windows shortcuts
    apple: "/logo.jpg",
  },
};

export default function DirectorateLayout({ children }) {
  return <DeputyLayoutClient>{children}</DeputyLayoutClient>;
}
