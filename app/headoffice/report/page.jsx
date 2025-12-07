"use client";
import { useState, useEffect } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";

export default function HeadOfficeReports() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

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

  const filtered = reports.filter((r) => {
    const q = search.trim().toLowerCase();
    return (
      q === "" ||
      (r.who || "").toLowerCase().includes(q) ||
      (r.strategicGoal || "").toLowerCase().includes(q) ||
      (r.subTaskGoal || "").toLowerCase().includes(q)
    );
  });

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
            <td class="border border-black px-2 py-1">${
              item.subWeight ?? ""
            }</td>
            <td class="border border-black px-2 py-1">${
              item.goalthis ?? ""
            }</td>
            <td class="border border-black px-2 py-1">${item.q1 ?? ""}</td>
            <td class="border border-black px-2 py-1">${item.q2 ?? ""}</td>
            <td class="border border-black px-2 py-1">${item.q3 ?? ""}</td>
            <td class="border border-black px-2 py-1">${item.q4 ?? ""}</td>
            <td class="border border-black px-2 py-1">${
              item.resultThis ?? ""
            }</td>
            <td class="border border-black px-2 py-1">${item.who || ""}</td>
          </tr>
        `
      )
      .join("");

    const html = `
      <html>
        <head>
          <title>Head Office - Quarter Reports</title>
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
              <th class="border px-2 py-1">Q1</th>
              <th class="border px-2 py-1">Q2</th>
              <th class="border px-2 py-1">Q3</th>
              <th class="border px-2 py-1">Q4</th>
              <th class="border px-2 py-1">Result</th>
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
          Head Office - Quarter Reports
        </h1>
      </div>

      <div className="flex items-start gap-x-[16px]">
        <input
          className="border bg-gray-100 p-[8px] rounded"
          placeholder="search by directorate, goal, subgoal"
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
            <TableHead>Q1</TableHead>
            <TableHead>Q2</TableHead>
            <TableHead>Q3</TableHead>
            <TableHead>Q4</TableHead>
            <TableHead>Result</TableHead>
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
                <TableCell>{r.q1 ?? ""}</TableCell>
                <TableCell>{r.q2 ?? ""}</TableCell>
                <TableCell>{r.q3 ?? ""}</TableCell>
                <TableCell>{r.q4 ?? ""}</TableCell>
                <TableCell>{r.resultThis ?? ""}</TableCell>
                <TableCell>{r.who || ""}</TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}
