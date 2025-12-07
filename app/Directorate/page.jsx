"use client";
import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts";

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [newsList, setNewsList] = useState([]);
  const [reports, setReports] = useState({ pro: 0, not: 0 });
  const [reportsmonth, setReportsmonth] = useState({
    value1: 0,
    value2: 0,
    value3: 0,
    value4: 0,
  });
  const weekProgressData = [
    { name: "Completed", value: reports.pro, color: "#3b82f6" },
    { name: "Remaining", value: reports.not, color: "#e5e7eb" },
  ];
  const julyProgressData = [
    { name: "week 1", value: reportsmonth.value1 },
    { name: "week 2", value: reportsmonth.value2 },
    { name: "week 3", value: reportsmonth.value3 },
    { name: "week 4", value: reportsmonth.value4 },
  ];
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
  useEffect(() => {
    if (user) {
      const loadNews = async () => {
        const res = await fetch("/api/news");
        const data = await res.json();
        console.log("Fetched News Data:", data); // Debugging line
        const filterData = data.filter(
          (item) => item.forWho === user.directorate
        );
        setNewsList(filterData);
      };
      loadNews();
    }
  }, []);
  useEffect(() => {
    const fetchWeekPlans = async () => {
      if (!user) return;
      try {
        const res = await fetch(`/api/week-report/lastcome?userId=${user.id}`);
        if (res.ok) {
          const record = await res.json();
          const totalProgress = record?.tasks.reduce(
            (sum, t) => sum + t.progress,
            0
          );
          const totalNotComplete = record?.tasks.reduce(
            (sum, t) => sum + t.notCompleteTask,
            0
          );
          const dif = totalProgress + totalNotComplete;
          const pro100 = (totalProgress * 100) / dif;
          setReports({ pro: pro100 || 0, not: 100 - pro100 || 0 });
        }
      } catch (error) {
        console.error("Error fetching week plans:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchWeekPlans();
  }, [user]);
  useEffect(() => {
    const fetchWeekPlans = async () => {
      if (!user) return;
      try {
        const res = await fetch(`/api/week-report/last4?userId=${user.id}`);
        if (res.ok) {
          const records = await res.json();
          const calcul = (tasks) => {
            const totalProgress = tasks?.reduce(
              (sum, t) => sum + t.progress,
              0
            );
            const totalNotComplete = tasks?.reduce(
              (sum, t) => sum + t.notCompleteTask,
              0
            );

            if (totalProgress + totalNotComplete === 0) return 0;
            return (
              (totalProgress * 100) /
              (totalProgress + totalNotComplete)
            ).toFixed(2);
          };
          setReportsmonth({
            value1: calcul(records[0]?.tasks) || 0,
            value2: calcul(records[1]?.tasks) || 0,
            value3: calcul(records[2]?.tasks) || 0,
            value4: calcul(records[3]?.tasks) || 0,
          });
        }
      } catch (error) {
        console.error("Error fetching week plans:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchWeekPlans();
  }, [user]);

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center">
        <div className="text-lg">Loading Dashboard...</div>
      </div>
    );
  }
  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
      <div className=" fixed top-[20px] right-[20px] z-100 rounded-[50%] overflow-hidden">
        <img src="/logo.jpg" width={50} height={50} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Week Progress */}
        <Card>
          <CardHeader>
            <CardTitle>week progress</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-center">
              <div className="relative w-48 h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={weekProgressData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {weekProgressData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-600">
                      {Number(reports.pro.toFixed(2))}%
                    </div>
                    <div className="text-sm text-gray-500">
                      {Number(reports.not.toFixed(2))}%
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* July Progress */}
        <Card>
          <CardHeader>
            <CardTitle>Month progress</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={julyProgressData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis domain={[0, 100]} />
                <Bar dataKey="value" fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* New Notifications */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {newsList.map((item) => (
          <Card key={item.id} className="relative">
            <span className="absolute top-3 right-3 bg-red-500 text-white px-2 py-1 rounded-full">
              new
            </span>
            <CardHeader>
              <CardTitle>
                <p className="text-sm text-gray-400 mb-1">
                  {item.forWho} {new Date(item.createdAt).toLocaleString()}
                </p>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-900 mb-1 font-bold">
                {item.news}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
