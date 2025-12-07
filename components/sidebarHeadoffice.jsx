"use client";
import Link from "next/link";
import React from "react";
import { useRouter } from "next/navigation";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Calendar, FileText, Settings, LogOut } from "lucide-react";
import { cn } from "@/lib/utils";

const navigationItems = [
  {
    name: "plan",
    href: "/plan",
    icon: Calendar,
  },
  {
    name: "Report",
    href: "/report",
    icon: FileText,
  },
  {
    name: "setting",
    href: "/settings",
    icon: Settings,
  },
];

const headofficeNavigationItems = [
  {
    name: "plan",
    href: "/headoffice",
    icon: Calendar,
  },
  {
    name: "Report",
    href: "/headoffice/report",
    icon: FileText,
  },
  {
    name: "News",
    href: "/headoffice/newsplan",
    icon: FileText,
  },
  {
    name: "setting",
    href: "/headoffice/settings",
    icon: Settings,
  },
];

export function Sidebarheadoffice() {
  const pathname = usePathname();
  const router = useRouter();
  const isheadofficeSection = pathname.startsWith("/headoffice");
  const items = isheadofficeSection
    ? headofficeNavigationItems
    : navigationItems;
  const [user, setUser] = React.useState(null);
  const [loadingUser, setLoadingUser] = React.useState(true);
  React.useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const token =
          typeof window !== "undefined"
            ? sessionStorage.getItem("authToken")
            : null;
        const res = await fetch("/api/auth/me", {
          cache: "no-store",
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        if (!res.ok) throw new Error("unauth");
        const data = await res.json();
        if (!cancelled) setUser(data);
      } catch (e) {
        // ignore
      } finally {
        if (!cancelled) setLoadingUser(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);
  function getColor(name) {
    if (!name) return "#888"; // default gray
    // 20 distinct colors
    const colors = [
      "#f56565",
      "#ed8936",
      "#ecc94b",
      "#48bb78",
      "#38b2ac",
      "#4299e1",
      "#9f7aea",
      "#f687b3",
      "#c53030",
      "#dd6b20",
      "#d69e2e",
      "#2f855a",
      "#319795",
      "#2b6cb0",
      "#6b46c1",
      "#d53f8c",
      "#718096",
      "#4a5568",
      "#b7791f",
      "#81e6d9",
    ];
    const charCode = name.charCodeAt(0) || 0;
    return colors[charCode % colors.length];
  }

  return (
    <div className="flex h-screen w-64 flex-col bg-white border-r border-gray-200">
      {/* User Profile Section */}
      <div className="flex items-center gap-3 p-6 border-b border-gray-200">
        <div
          className="h-12 w-12 rounded-full overflow-hidden flex items-center justify-center"
          style={{
            backgroundColor: user?.imageUrl
              ? "transparent"
              : getColor(user?.name),
          }}
        >
          {user?.imageUrl ? (
            <img
              src={user.imageUrl}
              alt="User"
              className="h-full w-full object-cover"
            />
          ) : (
            <span className="text-white font-semibold text-lg">
              {user?.name?.charAt(0).toUpperCase() || "U"}
            </span>
          )}
        </div>
        <div className="flex-1">
          <h3 className="font-semibold text-gray-900">
            {user?.name || "User"}
          </h3>
          <p className="text-sm text-gray-500">
            {user?.position || (isheadofficeSection ? "Headoffice" : "")}
          </p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4">
        <ul className="space-y-2">
          {items.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;

            return (
              <li key={item.name}>
                <Link
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                    isActive
                      ? "bg-blue-50 text-blue-700"
                      : "text-gray-700 hover:bg-gray-100"
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {item.name}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Logout Button */}
      <div className="p-4 border-t border-gray-200">
        <Button
          variant="ghost"
          className="w-full justify-start gap-3 text-gray-700 hover:bg-gray-100"
          onClick={async () => {
            try {
              await fetch("/api/auth/logout", { method: "POST" });
            } catch (e) {}
            try {
              sessionStorage.removeItem("authToken");
            } catch {}
            router.replace("/");
            router.refresh();
          }}
        >
          <LogOut className="h-4 w-4" />
          logout
        </Button>
      </div>
    </div>
  );
}
