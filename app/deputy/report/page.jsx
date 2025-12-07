"use client";
import { useState, useEffect } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";

export default function DeputyQuarterReports() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDirectorate, setSelectedDirectorate] = useState("all");
  const [search, setSearch] = useState("");

  const [detailOpen, setDetailOpen] = useState(false);
  const [detailDirectorate, setDetailDirectorate] = useState(null);
  const [detailItems, setDetailItems] = useState([]);

  // Fetch all quarter reports
  useEffect(() => {
    const fetchReports = async () => {
      try {
        setLoading(true);
        const res = await fetch(`/api/reports`);
        if (res.ok) {
          const data = await res.json();
          setReports(Array.isArray(data) ? data : []);
        }
      } catch (e) {
        console.error("Error loading quarter reports", e);
      } finally {
        setLoading(false);
      }
    };
    fetchReports();
  }, []);

  const directorateOptions = Array.from(
    new Set(reports.map((r) => r.who).filter(Boolean))
  );

  const filtered = reports.filter((r) => {
    const matchDir =
      selectedDirectorate === "all" || r.who === selectedDirectorate;
    const q = search.trim().toLowerCase();
    const matchText =
      q === "" ||
      (r.strategicGoal || "").toLowerCase().includes(q) ||
      (r.subTaskGoal || "").toLowerCase().includes(q) ||
      (r.who || "").toLowerCase().includes(q);
    return matchDir && matchText;
  });

  const openDetail = (directorate) => {
    const items = reports.filter((r) => r.who === directorate);
    setDetailDirectorate(directorate);
    setDetailItems(items);
    setDetailOpen(true);
  };

  const closeDetail = () => {
    setDetailOpen(false);
    setDetailDirectorate(null);
    setDetailItems([]);
  };

  const exportDetailToPDF = () => {
    const printWindow = window.open("", "_blank");
    const rows = detailItems
      .map(
        (item) => `
          <tr>
            <td class="border border-black px-2 py-1">${
              item.strategicGoal || ""
            }</td>
            <td class="border border-black px-2 py-1">${
              item.subTaskGoal || ""
            }</td>
            <td class="border border-black px-2 py-1">${
              item.goalWeight ?? ""
            }</td>
            <td class="border border-black px-2 py-1">${
              item.subWeight ?? ""
            }</td>
            <td class="border border-black px-2 py-1">${
              item.goalthis ?? ""
            }</td>
            <td class="border border-black px-2 py-1">${
              item.resultThis ?? ""
            }</td>
            <td class="border border-black px-2 py-1">${item.q1 ?? ""}</td>
            <td class="border border-black px-2 py-1">${item.q2 ?? ""}</td>
            <td class="border border-black px-2 py-1">${item.q3 ?? ""}</td>
            <td class="border border-black px-2 py-1">${item.q4 ?? ""}</td>
          </tr>
        `
      )
      .join("");

    const html = `
      <html>
        <head>
          <title>${detailDirectorate || "Directorate"} - Quarter Report</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 16px; }
            h1 { font-size: 20px; margin-bottom: 12px; }
            table { width: 100%; border-collapse: collapse; }
            th, td { font-size: 12px; }
            .border { border: 1px solid #000; }
            .bg { background: #e5e7eb; }
          </style>
        </head>
        <body>
          <h1>Quarter Report - ${detailDirectorate || "Directorate"}</h1>
          <table>
            <thead class="bg">
              <tr>
                <th class="border px-2 py-1">Strategic Goal</th>
                <th class="border px-2 py-1">Sub Task Goal</th>
                <th class="border px-2 py-1">Goal Weight</th>
                <th class="border px-2 py-1">Sub Weight</th>
                <th class="border px-2 py-1">This Goal</th>
                <th class="border px-2 py-1">Result</th>
                <th class="border px-2 py-1">Q1</th>
                <th class="border px-2 py-1">Q2</th>
                <th class="border px-2 py-1">Q3</th>
                <th class="border px-2 py-1">Q4</th>
              </tr>
            </thead>
            <tbody>
              ${rows}
            </tbody>
          </table>
        </body>
      </html>
    `;
    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.onload = function () {
      printWindow.print();
      printWindow.close();
    };
  };

  const exportAllToPDF = () => {
    const printWindow = window.open("", "_blank");
    const rows = filtered
      .map(
        (item) => `
          <tr>
          <td class="border border-black px-2 py-1">${
            item.strategicGoal || ""
          }</td>
          <td class="border border-black px-2 py-1">${
            item.subTaskGoal || ""
          }</td>
          <td class="border border-black px-2 py-1">${
            item.goalWeight ?? ""
          }</td>
          <td class="border border-black px-2 py-1">${item.subWeight ?? ""}</td>
          <td class="border border-black px-2 py-1">${item.goalthis ?? ""}</td>
          <td class="border border-black px-2 py-1">${
            item.resultThis ?? ""
          }</td>
          <td class="border border-black px-2 py-1">${item.q1 ?? ""}</td>
          <td class="border border-black px-2 py-1">${item.q2 ?? ""}</td>
          <td class="border border-black px-2 py-1">${item.q3 ?? ""}</td>
          <td class="border border-black px-2 py-1">${item.q4 ?? ""}</td>
          <td class="border border-black px-2 py-1">${item.who || ""}</td>
              </tr>
        `
      )
      .join("");

    const html = `
      <html>
        <head>
          <title>All Directorate - Quarter Reports</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 16px; }
            h1 { font-size: 20px; margin-bottom: 12px; }
            table { width: 100%; border-collapse: collapse; }
            th, td { font-size: 12px; }
            .border { border: 1px solid #000; }
            .bg { background: #e5e7eb; }
          </style>
        </head>
        <body>
          <h1>Quarter Reports - All Directorates</h1>
          <table>
            <thead class="bg">
              <tr>
              <th class="border px-2 py-1">Strategic Goal</th>
              <th class="border px-2 py-1">Sub Task Goal</th>
                <th class="border px-2 py-1">Goal Weight</th>
                <th class="border px-2 py-1">Sub Weight</th>
                <th class="border px-2 py-1">This Goal</th>
                <th class="border px-2 py-1">Result</th>
                <th class="border px-2 py-1">Q1</th>
                <th class="border px-2 py-1">Q2</th>
                <th class="border px-2 py-1">Q3</th>
                <th class="border px-2 py-1">Q4</th>
                <th class="border px-2 py-1">Directorate</th>
              </tr>
            </thead>
            <tbody>
              ${rows}
            </tbody>
          </table>
        </body>
      </html>
    `;
    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.onload = function () {
      printWindow.print();
      printWindow.close();
    };
  };

  if (loading) {
    return <div className="p-6">Loading...</div>;
  }

  return (
    <div className="p-6 space-y-6">
      <div className=" fixed top-[20px] right-[20px] z-100 rounded-[50%] overflow-hidden">
        <img src="/logo.jpg" width={50} height={50} />
      </div>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">
          Quarter Reports (Deputy)
        </h1>
      </div>
      <Tabs defaultValue="all">
        <TabsList className="w-[40%] flex gap-x-[24px]">
          <TabsTrigger value="all">All Directorate</TabsTrigger>
          <TabsTrigger value="by">By Directorate</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-4">
          <div className="flex items-start gap-x-[16px]">
            <input
              className="border bg-gray-100 p-[8px] rounded"
              placeholder="search by goal, subgoal or directorate"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <Button onClick={exportAllToPDF}>Export PDF</Button>
          </div>
          <Table>
            <TableHeader className="bg-gray-200">
              <TableRow>
                <TableHead>Strategic Goal</TableHead>
                <TableHead>Sub Task Goal</TableHead>
                <TableHead>Goal Wt</TableHead>
                <TableHead>Sub Wt</TableHead>
                <TableHead>This Goal</TableHead>
                <TableHead>Result</TableHead>
                <TableHead>Q1</TableHead>
                <TableHead>Q2</TableHead>
                <TableHead>Q3</TableHead>
                <TableHead>Q4</TableHead>
                <TableHead>Directorate</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={11} className="text-center text-gray-500">
                    No reports
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell>{r.strategicGoal || ""}</TableCell>
                    <TableCell>{r.subTaskGoal || ""}</TableCell>
                    <TableCell>{r.goalWeight ?? ""}</TableCell>
                    <TableCell>{r.subWeight ?? ""}</TableCell>
                    <TableCell>{r.goalthis ?? ""}</TableCell>
                    <TableCell>{r.resultThis ?? ""}</TableCell>
                    <TableCell>{r.q1 ?? ""}</TableCell>
                    <TableCell>{r.q2 ?? ""}</TableCell>
                    <TableCell>{r.q3 ?? ""}</TableCell>
                    <TableCell>{r.q4 ?? ""}</TableCell>
                    <TableCell>{r.who || ""}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TabsContent>

        <TabsContent value="by" className="space-y-4">
          <div className="flex items-center gap-x-[12px]">
            <select
              className="border bg-gray-100 py-[8px] px-[12px] rounded"
              value={selectedDirectorate}
              onChange={(e) => setSelectedDirectorate(e.target.value)}
            >
              <option value="all">All</option>
              {directorateOptions.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
            {selectedDirectorate !== "all" && (
              <Button onClick={() => openDetail(selectedDirectorate)}>
                Detail & Export
              </Button>
            )}
          </div>

          <Table>
            <TableHeader className="bg-gray-200">
              <TableRow>
                <TableHead>Directorate</TableHead>
                <TableHead>Total Items</TableHead>
                <TableHead>Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(selectedDirectorate === "all"
                ? directorateOptions
                : [selectedDirectorate]
              ).map((d) => {
                const count = reports.filter((r) => r.who === d).length;
                return (
                  <TableRow key={d}>
                    <TableCell>{d}</TableCell>
                    <TableCell>{count}</TableCell>
                    <TableCell>
                      <Button onClick={() => openDetail(d)}>Detail</Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TabsContent>
      </Tabs>

      {detailOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/60 z-50">
          <div className="bg-white w-[1000px] p-6 rounded shadow-lg max-h-[90vh] overflow-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-bold">
                {detailDirectorate} - Quarter Report
              </h2>
              <button
                onClick={closeDetail}
                className="text-red-600 font-bold text-lg"
              >
                ✕
              </button>
            </div>
            <div className="mb-4 text-right">
              <Button onClick={exportDetailToPDF}>Export PDF</Button>
            </div>
            <table className="border-collapse border border-black w-full text-sm text-center">
              <thead>
                <tr className="bg-gray-300">
                  <th className="border border-black px-2 py-1">
                    Strategic Goal
                  </th>
                  <th className="border border-black px-2 py-1">
                    Sub Task Goal
                  </th>
                  <th className="border border-black px-2 py-1">Goal Wt</th>
                  <th className="border border-black px-2 py-1">Sub Wt</th>
                  <th className="border border-black px-2 py-1">This Goal</th>
                  <th className="border border-black px-2 py-1">Result</th>
                  <th className="border border-black px-2 py-1">Q1</th>
                  <th className="border border-black px-2 py-1">Q2</th>
                  <th className="border border-black px-2 py-1">Q3</th>
                  <th className="border border-black px-2 py-1">Q4</th>
                </tr>
              </thead>
              <tbody>
                {detailItems.length === 0 ? (
                  <tr>
                    <td className="border border-black px-2 py-2" colSpan="10">
                      No items
                    </td>
                  </tr>
                ) : (
                  detailItems.map((item) => (
                    <tr key={item.id}>
                      <td className="border border-black px-2 py-1">
                        {item.strategicGoal || ""}
                      </td>
                      <td className="border border-black px-2 py-1">
                        {item.subTaskGoal || ""}
                      </td>
                      <td className="border border-black px-2 py-1">
                        {item.goalWeight ?? ""}
                      </td>
                      <td className="border border-black px-2 py-1">
                        {item.subWeight ?? ""}
                      </td>
                      <td className="border border-black px-2 py-1">
                        {item.goalthis ?? ""}
                      </td>
                      <td className="border border-black px-2 py-1">
                        {item.resultThis ?? ""}
                      </td>
                      <td className="border border-black px-2 py-1">
                        {item.q1 ?? ""}
                      </td>
                      <td className="border border-black px-2 py-1">
                        {item.q2 ?? ""}
                      </td>
                      <td className="border border-black px-2 py-1">
                        {item.q3 ?? ""}
                      </td>
                      <td className="border border-black px-2 py-1">
                        {item.q4 ?? ""}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
