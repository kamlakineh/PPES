// app/deputy/DeputyLayoutClient.jsx
"use client";
import { Sidebardeputy } from "@/components/sidebarDeputy";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export function DeputyLayoutClient({ children }) {
  const router = useRouter();
  const [authorized, setAuthorized] = useState(null);

  useEffect(() => {
    let cancelled = false;
    async function verify() {
      const token = sessionStorage.getItem("authToken");
      if (!token) {
        if (!cancelled) {
          setAuthorized(false);
          router.replace("/");
        }
        return;
      }

      try {
        const res = await fetch("/api/auth/me", {
          cache: "no-store",
          headers: { Authorization: `Bearer ${token}` },
        });

        if (!res.ok) {
          sessionStorage.removeItem("authToken");
          if (!cancelled) {
            setAuthorized(false);
            router.replace("/");
          }
          return;
        }

        if (!cancelled) setAuthorized(true);
      } catch {
        if (!cancelled) {
          sessionStorage.removeItem("authToken");
          setAuthorized(false);
          router.replace("/");
        }
      }
    }

    verify();
    return () => {
      cancelled = true;
    };
  }, [router]);

  if (authorized === null) {
    return (
      <div className="flex items-center justify-center h-screen">
        <span className="text-gray-600">Checking authentication...</span>
      </div>
    );
  }

  if (authorized === false) return null;

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebardeputy />
      <main className="flex-1 overflow-auto">{children}</main>
    </div>
  );
}
