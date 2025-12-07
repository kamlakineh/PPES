"use client";
import { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";

export default function ActiveUserChart() {
  const [totalUsers, setTotalUsers] = useState(0);
  const [activeUsers, setActiveUsers] = useState(0);
  const [loginPercent, setLoginPercent] = useState(0);
  const [activityData, setActivityData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const userRes = await fetch("/api/users");
        const users = await userRes.json();
        setTotalUsers(users.length);

        const trackRes = await fetch("/api/track");
        const tracks = await trackRes.json();

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const todayTracks = tracks.filter((t) => {
          const d = new Date(t.date);
          return d >= today;
        });

        const loggedIn = todayTracks.filter(
          (t) => t.task.toLowerCase() === "login"
        ).length;

        setActiveUsers(loggedIn);

        const percent = users.length > 0 ? (loggedIn / users.length) * 100 : 0;
        setLoginPercent(percent);

        const activityCount = {};
        todayTracks.forEach((t) => {
          const task = t.task || "Other";
          activityCount[task] = (activityCount[task] || 0) + 1;
        });

        const formatted = Object.keys(activityCount).map((task) => ({
          task,
          count: activityCount[task],
        }));

        setActivityData(formatted);
      } catch (err) {
        console.error("Error loading data:", err);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  if (loading) return <div>Loading...</div>;

  const chartData = [
    { name: "Active", value: activeUsers, color: "green" },
    { name: "Inactive", value: totalUsers - activeUsers, color: "gray" },
  ];

  return (
    <div className="p-4 flex">
      <div className=" fixed top-[20px] right-[20px] z-100 rounded-[50%] overflow-hidden">
        <img src="/logo.jpg" width={50} height={50} />
      </div>
      <div className="flex flex-col items-center justify-center">
        <h2 className="text-lg font-semibold mb-4">Active Users Today</h2>
        <div className="relative w-100 h-60 bg-gray-100">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                innerRadius={80}
                outerRadius={100}
                paddingAngle={2}
                dataKey="value"
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <p className="text-2xl font-bold text-blue-600">
              {loginPercent.toFixed(1)}%
            </p>
            <p className="text-sm text-gray-600">
              {activeUsers} / {totalUsers} users
            </p>
          </div>
        </div>
      </div>

      <div className="bg-gray-100 ml-[10px] flex flex-col items-center justify-center">
        <h2 className="text-lg font-semibold mb-4">Activities Breakdown</h2>
        <div style={{ width: 600, height: 400 }}>
          <ResponsiveContainer>
            <BarChart
              data={activityData}
              margin={{ top: 5, right: 20, left: 0, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="task" className="text-[10px]" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="count" fill="#4299e1" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
