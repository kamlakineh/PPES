"use client";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default function QuarterReport({ user }) {
  const [goals, setGoals] = useState([]);
  const [reports, setReports] = useState([]);
  const [selectedQuarter, setSelectedQuarter] = useState("all");
  const [loading, setLoading] = useState(false);
  const [editedResults, setEditedResults] = useState({}); // store edits

  useEffect(() => {
    fetchGoals();
    fetchReports();
  }, [user]);

  const fetchGoals = async () => {
    try {
      const res = await fetch("/api/goals");
      if (res.ok) setGoals(await res.json());
    } catch (err) {
      console.error("Error fetching goals:", err);
    }
  };

  const fetchReports = async () => {
    if (!user?.directorate) return;
    try {
      setLoading(true);
      const res = await fetch("/api/reports");
      if (res.ok) setReports(await res.json());
    } catch (err) {
      console.error("Error fetching reports:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (itemId, value) => {
    setEditedResults((prev) => ({ ...prev, [itemId]: value }));
  };

  // Save all edited rows at once
  const handleSaveAll = async () => {
    try {
      const savePromises = Object.entries(editedResults).map(
        async ([id, value]) => {
          const item = getDisplayData().find((i) => i.id.toString() === id);
          if (!item) return;

          const resultValue = value === "" ? null : parseFloat(value);

          if (item.hasReport || item.reportId) {
            // Update existing report
            return fetch(`/api/reports/${item.reportId}`, {
              method: "PUT",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ resultThis: resultValue }),
            });
          } else {
            // Create new report
            const selectedGoal = goals.find((g) => g.id === item.goalId);
            const selectedSubtask = item.subtaskId
              ? selectedGoal?.subtasks?.find((s) => s.id === item.subtaskId)
              : null;

            return fetch("/api/reports", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                goalId: item.goalId,
                subtaskId: item.subtaskId,
                strategicGoal: selectedGoal?.strategicGoal || "",
                goalWeight: selectedGoal?.weight || null,
                subTaskGoal: selectedSubtask?.subTaskGoal || null,
                subWeight: selectedSubtask?.subWeight || null,
                goalthis: selectedSubtask?.goalthis || null,
                who: selectedSubtask?.who || user?.directorate || "",
                resultThis: resultValue,
                q1: selectedSubtask?.q1 || null,
                q2: selectedSubtask?.q2 || null,
                q3: selectedSubtask?.q3 || null,
                q4: selectedSubtask?.q4 || null,
              }),
            });
          }
        }
      );

      await Promise.all(savePromises);
      setEditedResults({});
      fetchReports(); // refresh table
    } catch (error) {
      console.error("Error saving all results:", error);
    }
  };

  const getDisplayData = () => {
    const displayData = [];
    goals.forEach((goal) => {
      if (goal.subtasks && goal.subtasks.length > 0) {
        goal.subtasks.forEach((subtask) => {
          if (subtask.who === user?.directorate) {
            const existingReport = reports.find(
              (r) => r.goalId === goal.id && r.subtaskId === subtask.id
            );

            if (existingReport) {
              displayData.push({
                id: existingReport.id,
                goalId: goal.id,
                subtaskId: subtask.id,
                strategicGoal: goal.strategicGoal,
                goalWeight: goal.weight,
                subTaskGoal: subtask.subTaskGoal,
                subWeight: subtask.subWeight,
                goalthis: subtask.goalthis,
                who: subtask.who,
                q1: existingReport.q1 || subtask.q1,
                q2: existingReport.q2 || subtask.q2,
                q3: existingReport.q3 || subtask.q3,
                q4: existingReport.q4 || subtask.q4,
                resultThis: existingReport.resultThis,
                hasReport: true,
                reportId: existingReport.id,
              });
            } else {
              displayData.push({
                id: `goal-${goal.id}-sub-${subtask.id}`,
                goalId: goal.id,
                subtaskId: subtask.id,
                strategicGoal: goal.strategicGoal,
                goalWeight: goal.weight,
                subTaskGoal: subtask.subTaskGoal,
                subWeight: subtask.subWeight,
                goalthis: subtask.goalthis,
                who: subtask.who,
                q1: subtask.q1,
                q2: subtask.q2,
                q3: subtask.q3,
                q4: subtask.q4,
                resultThis: null,
                hasReport: false,
                reportId: null,
              });
            }
          }
        });
      } else {
        const existingReport = reports.find(
          (r) =>
            r.goalId === goal.id && !r.subtaskId && r.who === user?.directorate
        );
        if (existingReport) {
          displayData.push({
            id: existingReport.id,
            goalId: goal.id,
            subtaskId: null,
            strategicGoal: goal.strategicGoal,
            goalWeight: goal.weight,
            subTaskGoal: null,
            subWeight: null,
            goalthis: null,
            who: existingReport.who,
            q1: existingReport.q1,
            q2: existingReport.q2,
            q3: existingReport.q3,
            q4: existingReport.q4,
            resultThis: existingReport.resultThis,
            hasReport: true,
            reportId: existingReport.id,
          });
        }
      }
    });
    return displayData;
  };

  const getFilteredData = () => {
    const allData = getDisplayData();
    if (selectedQuarter === "all") return allData;
    return allData.filter((item) => {
      const quarterValue = item[selectedQuarter];
      return (
        quarterValue !== null &&
        quarterValue !== undefined &&
        quarterValue !== ""
      );
    });
  };

  if (!user?.directorate) {
    return (
      <div className="text-center text-gray-500">
        Please select a directorate
      </div>
    );
  }

  const filteredData = getFilteredData();

  return (
    <div className="space-y-4">
      {/* Quarter Selection */}
      <div className="flex gap-2">
        {["all", "q1", "q2", "q3", "q4"].map((q) => (
          <Button
            key={q}
            variant={selectedQuarter === q ? "default" : "outline"}
            onClick={() => setSelectedQuarter(q)}
          >
            {q === "all" ? "All Quarters" : q.toUpperCase()}
          </Button>
        ))}
      </div>

      {/* Table */}
      {loading ? (
        <div className="text-center">Loading...</div>
      ) : filteredData.length === 0 ? (
        <div className="text-center text-gray-500">
          {selectedQuarter === "all"
            ? "No data available"
            : `No data available for ${selectedQuarter.toUpperCase()}`}
        </div>
      ) : (
        <div className="border rounded-lg overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-gray-100">
                <TableHead>Strategic Goal</TableHead>
                <TableHead>Sub Task Goal</TableHead>
                <TableHead>Goal Weight</TableHead>
                <TableHead>Sub Weight</TableHead>
                <TableHead>Goal This</TableHead>
                <TableHead>Who</TableHead>
                <TableHead>Q1</TableHead>
                <TableHead>Q2</TableHead>
                <TableHead>Q3</TableHead>
                <TableHead>Q4</TableHead>
                <TableHead>Result This</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredData.map((item) => (
                <TableRow key={item.id} className="hover:bg-gray-50">
                  <TableCell title={item.strategicGoal}>
                    {item.strategicGoal}
                  </TableCell>
                  <TableCell title={item.subTaskGoal || ""}>
                    {item.subTaskGoal || ""}
                  </TableCell>
                  <TableCell>{item.goalWeight || ""}</TableCell>
                  <TableCell>{item.subWeight || ""}</TableCell>
                  <TableCell>{item.goalthis || ""}</TableCell>
                  <TableCell>{item.who || ""}</TableCell>
                  <TableCell>{item.q1 || ""}</TableCell>
                  <TableCell>{item.q2 || ""}</TableCell>
                  <TableCell>{item.q3 || ""}</TableCell>
                  <TableCell>{item.q4 || ""}</TableCell>
                  <TableCell>
                    <Input
                      type="number"
                      step="0.01"
                      value={editedResults[item.id] ?? item.resultThis ?? ""}
                      onChange={(e) =>
                        handleInputChange(item.id, e.target.value)
                      }
                      className="w-20"
                      placeholder="Enter result"
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {/* Single Save Button */}
      {Object.keys(editedResults).length > 0 && (
        <div className="flex justify-end mt-4">
          <Button onClick={handleSaveAll} className="bg-green-500 text-white">
            Save All
          </Button>
        </div>
      )}
    </div>
  );
}
