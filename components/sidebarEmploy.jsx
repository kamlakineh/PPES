// components/sidebarEmploy.jsx
"use client";
import React from "react";
import io from "socket.io-client";
import Link from "next/link";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Bell,
  LayoutDashboard,
  Calendar,
  FileText,
  Settings,
  LogOut,
} from "lucide-react";
import { cn } from "@/lib/utils";
let socket;

const navigationItems = [
  {
    name: "Dashboard",
    href: "/",
    icon: LayoutDashboard,
  },
  {
    name: "week plan",
    href: "/week-plan",
    icon: Calendar,
  },
  {
    name: "week Report",
    href: "/week-report",
    icon: FileText,
  },
  {
    name: "setting",
    href: "/settings",
    icon: Settings,
  },
];

const employNavigationItems = [
  {
    name: "Dashboard",
    href: "/employ",
    icon: LayoutDashboard,
  },
  {
    name: "week plan",
    href: "/employ/week-plan",
    icon: Calendar,
  },
  {
    name: "week Report",
    href: "/employ/week-report",
    icon: FileText,
  },
  {
    name: "Result",
    href: "/employ/Result",
    icon: FileText,
  },
  {
    name: "setting",
    href: "/employ/settings",
    icon: Settings,
  },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const isEmploySection = pathname.startsWith("/employ");
  const items = isEmploySection ? employNavigationItems : navigationItems;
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
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!user) return;

    const socket = io(undefined, { path: "/api/socketio" });

    socket.on("new-notification", (notification) => {
      if (notification.recid === user.id) {
        setNotifications((prev) => [notification, ...prev]);
        setUnreadCount((prev) => prev + (notification.watch ? 0 : 1));
      }
    });
    return () => socket.disconnect();
  }, [user]);

  useEffect(() => {
    if (user) {
      fetch(`/api/notification/${user.id}`)
        .then((res) => res.json())
        .then((data) => {
          setNotifications(data);
          const unread = data.filter((n) => !n.watch).length;
          setUnreadCount(unread);
        });
    }
  }, [user]);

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
            {user?.position || (isEmploySection ? "Employee" : "")}
          </p>
        </div>
        {/* <Link
          href="/employ/notification"
          size="icon"
          className="h-8 w-8 relative"
        >
          <span className=" absolute top-[-10px] right-[10px] text-[10px] text-red-700 font-bold">
            {unreadCount}
          </span>
          <Bell className="h-4 w-4" />
        </Link> */}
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
