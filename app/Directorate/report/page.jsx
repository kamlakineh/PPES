"use client";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import WeekReport from "@/components/weekreport";
import QuarterReport from "@/components/QuarterReport";
import { useState, useEffect } from "react";

export default function Report() {
  const [user, setUser] = useState(null);
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const token =
          typeof window !== "undefined"
            ? sessionStorage.getItem("authToken")
            : null;
        const res = await fetch("/api/auth/me", {
          cache: "no-store",
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        if (res.ok) {
          const userData = await res.json();
          setUser(userData);
        }
      } catch (error) {
        console.error("Error fetching user:", error);
      }
    };
    fetchUser();
  }, []);

  return (
    <div className="p-6 space-y-6">
      <div className=" fixed top-[20px] right-[20px] z-100 rounded-[50%] overflow-hidden">
        <img src="/logo.jpg" width={50} height={50} />
      </div>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Report</h1>
      </div>
      <Tabs defaultValue="yreport">
        <TabsList className="flex gap-x-[30px]">
          <TabsTrigger value="yreport">Quarter Report</TabsTrigger>
          <TabsTrigger value="wreport">Week Report</TabsTrigger>
        </TabsList>
        <div className="border-t border-black"></div>
        <TabsContent value="yreport">
          <QuarterReport user={user} />
        </TabsContent>
        <TabsContent value="wreport">
          <WeekReport user={user} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
