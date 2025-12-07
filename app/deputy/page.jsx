"use client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useState, useEffect } from "react";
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
  const [newsList, setNewsList] = useState([]);
  const [approvalData, setApprovalData] = useState({
    total: 0,
    approved: 0,
    percent: 0,
    plansByDirector: [],
    reportsByDirector: [],
  });

  useEffect(() => {
    const loadNews = async () => {
      const res = await fetch("/api/news");
      const data = await res.json();
      setNewsList(data);
    };
    loadNews();
  }, []);

  useEffect(() => {
    const fetchApprovalData = async () => {
      const res = await fetch("/api/deputy/approved-summary");
      const data = await res.json();
      const total = data.totalPlans + data.totalReports;
      const approved = data.approvedPlans + data.approvedReports;
      setApprovalData({
        total,
        approved,
        percent: total > 0 ? ((approved / total) * 100).toFixed(1) : 0,
        plansByDirector: data.plansByDirector,
        reportsByDirector: data.reportsByDirector,
      });
    };
    fetchApprovalData();
  }, []);

  const pieData = [
    {
      name: "Approved",
      value: approvalData.approved,
      color: "orange",
    },
    {
      name: "Not Approved",
      value: approvalData.total - approvalData.approved,
      color: "#e5e7eb",
    },
  ];

  const barData = [
    ...approvalData.plansByDirector.map((d) => ({
      name: d.approvedBy || "Unknown",
      count: d._count._all,
      type: "Plan",
    })),
    ...approvalData.reportsByDirector.map((d) => ({
      name: d.approvedBy || "Unknown",
      count: d._count._all,
      type: "Report",
    })),
  ];

  return (
    <div className="p-6 space-y-6">
      <div className=" fixed top-[20px] right-[20px] z-100 rounded-[50%] overflow-hidden">
        <img src="logo.jpg" width={50} height={50} />
      </div>
      <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Week Progress */}
        <Card>
          <CardHeader>
            <CardTitle>total week approved by director</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-center">
              <div className="relative w-48 h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-600">
                      {approvalData.percent}%
                    </div>
                    <div className="text-sm text-gray-500">
                      {100 - approvalData.percent}%
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Bar Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Approvals by Director (last 7 days)</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={barData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis allowDecimals={false} />
                <Bar dataKey="count" fill="#3b82f6" />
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
