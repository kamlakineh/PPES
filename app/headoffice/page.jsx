"use client";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { X } from "lucide-react";
import { useEffect, useState } from "react";

export default function Plan() {
  const [createGoals, setCreateGoals] = useState([]);
  const [thisYearGoals, setThisYearGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [editMode, setEditMode] = useState(false);

  // load existing goals for "this year"
  useEffect(() => {
    const fetchGoals = async () => {
      try {
        setLoading(true);
        const res = await fetch("/api/goals");
        if (!res.ok) {
          throw new Error(`HTTP error! status: ${res.status}`);
        }
        const data = await res.json();
        setThisYearGoals(data);
      } catch (err) {
        console.error("Failed to load goals:", err);
        alert("Failed to load goals. Please refresh the page.");
      } finally {
        setLoading(false);
      }
    };
    fetchGoals();
  }, []);

  // ---------- CREATE GOAL ----------
  const addGoalRow = () => {
    setCreateGoals([
      ...createGoals,
      {
        strategicGoal: "",
        weight: null,
        subtasks: [
          {
            subTaskGoal: "",
            subWeight: null,
            resultpast: null,
            goalthis: null,
            q1: null,
            q2: null,
            q3: null,
            q4: null,
            who: "",
          },
        ],
      },
    ]);
  };

  const addSubtaskRow = () => {
    if (createGoals.length === 0) {
      alert("Please add a goal first before adding subtasks.");
      return;
    }
    const newGoals = [...createGoals];
    const lastGoalIndex = createGoals.length - 1;
    newGoals[lastGoalIndex].subtasks.push({
      subTaskGoal: "",
      subWeight: null,
      resultpast: null,
      goalthis: null,
      q1: null,
      q2: null,
      q3: null,
      q4: null,
      who: "",
    });
    setCreateGoals(newGoals);
  };

  const deleteSubtaskRow = (goalIndex, subIndex) => {
    const newGoals = [...createGoals];
    if (newGoals[goalIndex].subtasks.length > 1) {
      newGoals[goalIndex].subtasks.splice(subIndex, 1);
      setCreateGoals(newGoals);
    } else {
      alert("Each goal must have at least one subtask.");
    }
  };

  const handleCreateGoalChange = (goalIndex, field, value) => {
    const newGoals = [...createGoals];
    if (field === "weight") {
      // Convert weight to number or null
      newGoals[goalIndex][field] =
        value === "" ? null : parseFloat(value) || null;
    } else {
      newGoals[goalIndex][field] = value;
    }
    setCreateGoals(newGoals);
  };

  const handleCreateSubtaskChange = (goalIndex, subIndex, field, value) => {
    const newGoals = [...createGoals];
    const floatFields = [
      "subWeight",
      "resultpast",
      "goalthis",
      "q1",
      "q2",
      "q3",
      "q4",
    ];

    if (floatFields.includes(field)) {
      // Convert float fields to number or null
      newGoals[goalIndex].subtasks[subIndex][field] =
        value === "" ? null : parseFloat(value) || null;
    } else {
      newGoals[goalIndex].subtasks[subIndex][field] = value;
    }
    setCreateGoals(newGoals);
  };

  const saveGoals = async () => {
    // Validate goals before saving
    const validGoals = createGoals.filter(
      (goal) =>
        goal.strategicGoal.trim() !== "" &&
        goal.subtasks.some((sub) => sub.subTaskGoal.trim() !== "")
    );

    if (validGoals.length === 0) {
      alert("Please add at least one goal with a strategic goal and subtask.");
      return;
    }

    try {
      setSaving(true);
      const res = await fetch("/api/goals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validGoals),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || `HTTP error! status: ${res.status}`);
      }

      const data = await res.json();
      alert("Goals saved successfully ✅");
      setThisYearGoals([...data, ...thisYearGoals]);
      setCreateGoals([]);
    } catch (err) {
      console.error("Save failed:", err);
      alert(`Failed to save: ${err.message}`);
    } finally {
      setSaving(false);
    }
  };

  // ---------- UPDATE THIS YEAR ----------
  const handleThisYearGoalChange = (goalIndex, field, value) => {
    const newGoals = [...thisYearGoals];
    if (field === "weight") {
      newGoals[goalIndex][field] =
        value === "" ? null : parseFloat(value) || null;
    } else {
      newGoals[goalIndex][field] = value;
    }
    setThisYearGoals(newGoals);
  };

  const handleThisYearSubtaskChange = (goalIndex, subIndex, field, value) => {
    const newGoals = [...thisYearGoals];
    const floatFields = [
      "subWeight",
      "resultpast",
      "goalthis",
      "q1",
      "q2",
      "q3",
      "q4",
    ];

    if (floatFields.includes(field)) {
      newGoals[goalIndex].subtasks[subIndex][field] =
        value === "" ? null : parseFloat(value) || null;
    } else {
      newGoals[goalIndex].subtasks[subIndex][field] = value;
    }
    setThisYearGoals(newGoals);
  };

  const updateGoals = async () => {
    try {
      setUpdating(true);
      const updatePromises = thisYearGoals.map(async (goal) => {
        const res = await fetch(`/api/goals/${goal.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(goal),
        });

        if (!res.ok) {
          const errorData = await res.json();
          throw new Error(
            errorData.error || `HTTP error! status: ${res.status}`
          );
        }

        return res.json();
      });

      await Promise.all(updatePromises);
      alert("Updated successfully ✅");
      setEditMode(false);
    } catch (err) {
      console.error("Update failed:", err);
      alert(`Update failed: ${err.message}`);
    } finally {
      setUpdating(false);
    }
  };

  const exportThisYearToPDF = () => {
    try {
      const printWindow = window.open("", "_blank");

      const rows = (Array.isArray(thisYearGoals) ? thisYearGoals : [])
        .flatMap((goal) => {
          const subs = Array.isArray(goal.subtasks) ? goal.subtasks : [];
          if (subs.length === 0) {
            return [
              `<tr>
                <td class="border px-2 py-1">${goal.strategicGoal || ""}</td>
                <td class="border px-2 py-1">${goal.weight ?? ""}</td>
                <td class="border px-2 py-1"></td>
                <td class="border px-2 py-1"></td>
                <td class="border px-2 py-1"></td>
                <td class="border px-2 py-1"></td>
                <td class="border px-2 py-1"></td>
                <td class="border px-2 py-1"></td>
                <td class="border px-2 py-1"></td>
                <td class="border px-2 py-1"></td>
                <td class="border px-2 py-1"></td>
              </tr>`,
            ];
          }
          return subs.map(
            (sub, idx) => `
            <tr>
              ${
                idx === 0
                  ? `<td class="border px-2 py-1" rowspan="${subs.length}">${
                      goal.strategicGoal || ""
                    }</td>`
                  : ""
              }
              ${
                idx === 0
                  ? `<td class="border px-2 py-1" rowspan="${subs.length}">${
                      goal.weight ?? ""
                    }</td>`
                  : ""
              }
              <td class="border px-2 py-1">${sub.subTaskGoal || ""}</td>
              <td class="border px-2 py-1">${sub.subWeight ?? ""}</td>
              <td class="border px-2 py-1">${sub.resultpast ?? ""}</td>
              <td class="border px-2 py-1">${sub.goalthis ?? ""}</td>
              <td class="border px-2 py-1">${sub.q1 ?? ""}</td>
              <td class="border px-2 py-1">${sub.q2 ?? ""}</td>
              <td class="border px-2 py-1">${sub.q3 ?? ""}</td>
              <td class="border px-2 py-1">${sub.q4 ?? ""}</td>
              <td class="border px-2 py-1">${sub.who || ""}</td>
            </tr>
          `
          );
        })
        .join("");

      const html = `
        <html>
          <head>
            <title>This Year Plan - Head Office</title>
            <style>
              body { font-family: Arial, sans-serif; padding: 16px; }
              h1 { font-size: 20px; margin-bottom: 12px; }
              table { width: 100%; border-collapse: collapse; }
              th, td { font-size: 12px; border: 1px solid #000; }
              thead { background: #e5e7eb; }
            </style>
          </head>
          <body>
            <h1>This Year Plan</h1>
            <table>
              <thead>
                <tr>
                  <th>Strategic Goal</th>
                  <th>Weight</th>
                  <th>Sub Task Goal</th>
                  <th>Weight</th>
                  <th>Past Result</th>
                  <th>This Goal</th>
                  <th>1Q</th>
                  <th>2Q</th>
                  <th>3Q</th>
                  <th>4Q</th>
                  <th>Who</th>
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
    } catch (e) {
      alert("Failed to export. Please try again.");
    }
  };

  // ---------- TABLE RENDER (reuse for both) ----------
  const renderTable = (
    goals,
    onGoalChange,
    onSubtaskChange,
    deletable = false
  ) => {
    // Ensure goals is an array and handle empty state
    if (!Array.isArray(goals) || goals.length === 0) {
      return (
        <div className="text-center py-8 text-gray-500">
          No goals found.{" "}
          {deletable ? "Add a goal to get started." : "No goals available."}
        </div>
      );
    }

    return (
      <table className="border-collapse border border-black w-full text-sm text-center">
        <thead>
          <tr className="bg-gray-300">
            <th rowSpan="2" className="border border-black px-2 py-1">
              Strategic Goal
            </th>
            <th rowSpan="2" className="border border-black px-2 py-1">
              Weight
            </th>
            <th rowSpan="2" className="border border-black px-2 py-1">
              Sub Task Goal
            </th>
            <th rowSpan="2" className="border border-black px-2 py-1">
              Weight
            </th>
            <th rowSpan="2" className="border border-black px-2 py-1">
              Past Result
            </th>
            <th rowSpan="2" className="border border-black px-2 py-1">
              This Goal
            </th>
            <th colSpan="4" className="border border-black px-2 py-1">
              Quarters
            </th>
            <th rowSpan="2" className="border border-black px-2 py-1">
              Who
            </th>
            {deletable && (
              <th rowSpan="2" className="border border-black px-2 py-1">
                Action
              </th>
            )}
          </tr>
          <tr className="bg-gray-300">
            <th className="border border-black px-2 py-1">1Q</th>
            <th className="border border-black px-2 py-1">2Q</th>
            <th className="border border-black px-2 py-1">3Q</th>
            <th className="border border-black px-2 py-1">4Q</th>
          </tr>
        </thead>
        <tbody>
          {goals.map((goal, gIndex) => {
            const subtasks = Array.isArray(goal.subtasks) ? goal.subtasks : [];

            if (subtasks.length === 0) {
              return (
                <tr key={`${gIndex}-0`}>
                  <td className="border border-black">
                    <textarea
                      value={goal.strategicGoal}
                      onChange={(e) =>
                        onGoalChange(gIndex, "strategicGoal", e.target.value)
                      }
                      className="w-[200px] h-[60px] border-black"
                      placeholder="Enter strategic goal..."
                    />
                  </td>
                  <td className="border border-black">
                    <input
                      value={goal.weight || ""}
                      onChange={(e) =>
                        onGoalChange(gIndex, "weight", e.target.value)
                      }
                      className="w-full border"
                      placeholder="Weight"
                      type="number"
                      step="0.01"
                    />
                  </td>
                  <td className="border border-black">
                    <textarea
                      value=""
                      onChange={(e) => {}}
                      className="w-[200px] h-[60px] border"
                      placeholder="No subtasks"
                      disabled
                    />
                  </td>
                  <td className="border border-black">
                    <input value="" className="w-full border" disabled />
                  </td>
                  <td className="border border-black">
                    <input value="" className="w-full border" disabled />
                  </td>
                  <td className="border border-black">
                    <input value="" className="w-full border" disabled />
                  </td>
                  {["q1", "q2", "q3", "q4"].map((q) => (
                    <td key={q} className="border border-black">
                      <input value="" className="w-full border" disabled />
                    </td>
                  ))}
                  <td className="border border-black">
                    <input value="" className="w-full border" disabled />
                  </td>
                  {deletable && (
                    <td className="border border-black">
                      <button
                        onClick={() => deleteSubtaskRow(gIndex, 0)}
                        className="bg-red-500 text-white px-2 py-1 rounded hover:bg-red-700"
                      >
                        Delete
                      </button>
                    </td>
                  )}
                </tr>
              );
            }

            return subtasks.map((sub, sIndex) => (
              <tr key={`${gIndex}-${sIndex}`}>
                {sIndex === 0 && (
                  <>
                    <td
                      rowSpan={subtasks.length}
                      className="border border-black"
                    >
                      <textarea
                        value={goal.strategicGoal}
                        onChange={(e) =>
                          onGoalChange(gIndex, "strategicGoal", e.target.value)
                        }
                        className="w-[200px] h-[60px] border"
                        placeholder="Enter strategic goal..."
                      />
                    </td>
                    <td
                      rowSpan={subtasks.length}
                      className="border border-black"
                    >
                      <input
                        value={goal.weight || ""}
                        onChange={(e) =>
                          onGoalChange(gIndex, "weight", e.target.value)
                        }
                        className="w-full border"
                        placeholder="Weight"
                        type="number"
                        step="0.01"
                      />
                    </td>
                  </>
                )}
                <td className="border border-black">
                  <textarea
                    value={sub.subTaskGoal || ""}
                    onChange={(e) =>
                      onSubtaskChange(
                        gIndex,
                        sIndex,
                        "subTaskGoal",
                        e.target.value
                      )
                    }
                    className="w-[200px] h-[60px] border"
                    placeholder="Enter subtask goal..."
                  />
                </td>
                <td className="border border-black">
                  <input
                    value={sub.subWeight || ""}
                    onChange={(e) =>
                      onSubtaskChange(
                        gIndex,
                        sIndex,
                        "subWeight",
                        e.target.value
                      )
                    }
                    className="w-full border"
                    placeholder="Weight"
                    type="number"
                    step="0.01"
                  />
                </td>
                <td className="border border-black">
                  <input
                    value={sub.resultpast || ""}
                    onChange={(e) =>
                      onSubtaskChange(
                        gIndex,
                        sIndex,
                        "resultpast",
                        e.target.value
                      )
                    }
                    className="w-full border"
                    placeholder="Past result"
                    type="number"
                    step="0.01"
                  />
                </td>
                <td className="border border-black">
                  <input
                    value={sub.goalthis || ""}
                    onChange={(e) =>
                      onSubtaskChange(
                        gIndex,
                        sIndex,
                        "goalthis",
                        e.target.value
                      )
                    }
                    className="w-full border"
                    placeholder="This goal"
                    type="number"
                    step="0.01"
                  />
                </td>
                {["q1", "q2", "q3", "q4"].map((q) => (
                  <td key={q} className="border border-black">
                    <input
                      value={sub[q] || ""}
                      onChange={(e) =>
                        onSubtaskChange(gIndex, sIndex, q, e.target.value)
                      }
                      className="w-full border"
                      placeholder={`Q${q.slice(-1)}`}
                      type="number"
                      step="0.01"
                    />
                  </td>
                ))}
                <td className="border border-black">
                  <input
                    value={sub.who || ""}
                    onChange={(e) =>
                      onSubtaskChange(gIndex, sIndex, "who", e.target.value)
                    }
                    className="w-full border"
                    placeholder="Who"
                  />
                </td>
                {deletable && (
                  <td className="border border-black">
                    <button
                      onClick={() => deleteSubtaskRow(gIndex, sIndex)}
                      className="bg-red-500 text-white px-2 py-1 rounded hover:bg-red-700"
                    >
                      Delete
                    </button>
                  </td>
                )}
              </tr>
            ));
          })}
        </tbody>
      </table>
    );
  };
  const renderTableEdit = (
    goals,
    onGoalChange,
    onSubtaskChange,
    deletable = false
  ) => {
    if (!Array.isArray(goals) || goals.length === 0) {
      return (
        <div className="text-center py-8 text-gray-500">
          No goals found.{" "}
          {deletable ? "Add a goal to get started." : "No goals available."}
        </div>
      );
    }

    return (
      <table className="border-collapse border border-black w-full text-sm text-center">
        <thead>
          <tr className="bg-gray-300">
            <th rowSpan="2" className="border border-black px-2 py-1">
              Strategic Goal
            </th>
            <th rowSpan="2" className="border border-black px-2 py-1">
              Weight
            </th>
            <th rowSpan="2" className="border border-black px-2 py-1">
              Sub Task Goal
            </th>
            <th rowSpan="2" className="border border-black px-2 py-1">
              Weight
            </th>
            <th rowSpan="2" className="border border-black px-2 py-1">
              Past Result
            </th>
            <th rowSpan="2" className="border border-black px-2 py-1">
              This Goal
            </th>
            <th colSpan="4" className="border border-black px-2 py-1">
              Quarters
            </th>
            <th rowSpan="2" className="border border-black px-2 py-1">
              Who
            </th>
            {deletable && (
              <th rowSpan="2" className="border border-black px-2 py-1">
                Action
              </th>
            )}
          </tr>
          <tr className="bg-gray-300">
            <th className="border border-black px-2 py-1">1Q</th>
            <th className="border border-black px-2 py-1">2Q</th>
            <th className="border border-black px-2 py-1">3Q</th>
            <th className="border border-black px-2 py-1">4Q</th>
          </tr>
        </thead>
        <tbody>
          {goals.map((goal, gIndex) => {
            const subtasks = Array.isArray(goal.subtasks) ? goal.subtasks : [];
            return subtasks.map((sub, sIndex) => (
              <tr key={`${gIndex}-${sIndex}`}>
                {sIndex === 0 && (
                  <>
                    <td
                      rowSpan={subtasks.length}
                      className="border border-black"
                    >
                      {goal.strategicGoal}
                    </td>
                    <td
                      rowSpan={subtasks.length}
                      className="border border-black"
                    >
                      {goal.weight}
                    </td>
                  </>
                )}
                <td className="border border-black">{sub.subTaskGoal}</td>
                <td className="border border-black">{sub.subWeight}</td>
                <td className="border border-black">{sub.resultpast}</td>
                <td className="border border-black">{sub.goalthis}</td>
                {["q1", "q2", "q3", "q4"].map((q) => (
                  <td key={q} className="border border-black">
                    {sub[q]}
                  </td>
                ))}
                <td className="border border-black">{sub.who}</td>
                {deletable && (
                  <td className="border border-black">
                    <button
                      onClick={() => deleteSubtaskRow(gIndex, sIndex)}
                      className="bg-red-500 text-white px-2 py-1 rounded hover:bg-red-700"
                    >
                      Delete
                    </button>
                  </td>
                )}
              </tr>
            ));
          })}
        </tbody>
      </table>
    );
  };

  // ---------- RETURN ----------
  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center">
        <div className="text-lg">Loading goals...</div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className=" fixed top-[20px] right-[20px] z-100 rounded-[50%] overflow-hidden">
        <img src="/logo.jpg" width={50} height={50} />
      </div>
      <Tabs defaultValue="thisyear">
        <TabsList className="flex gap-x-[40px]">
          <TabsTrigger value="thisyear">This Year</TabsTrigger>
          <TabsTrigger value="pastyear">Past Year</TabsTrigger>
          <TabsTrigger value="create">Prepare Plan</TabsTrigger>
        </TabsList>

        <TabsContent value="thisyear">
          {renderTableEdit(
            thisYearGoals,
            handleThisYearGoalChange,
            handleThisYearSubtaskChange
          )}
          <div className="mt-4 flex justify-end">
            <button
              onClick={() => setEditMode(true)}
              className="bg-orange-600 hover:bg-blue-800 disabled:bg-gray-400 text-white px-5 py-2 rounded"
            >
              Edit
            </button>
            <button
              onClick={exportThisYearToPDF}
              className="ml-2 bg-blue-600 hover:bg-blue-800 disabled:bg-gray-400 text-white px-5 py-2 rounded"
            >
              Export PDF
            </button>
          </div>
        </TabsContent>

        <TabsContent value="pastyear">
          <div className="text-center py-8 text-gray-500">
            Past year's data will go here.
          </div>
        </TabsContent>

        <TabsContent value="create">
          {renderTable(
            createGoals,
            handleCreateGoalChange,
            handleCreateSubtaskChange,
            true
          )}
          <div className="mt-6 flex justify-end gap-4">
            <button
              onClick={addGoalRow}
              className="bg-black hover:bg-gray-800 text-white px-5 py-2 rounded"
            >
              Add Goal
            </button>
            <button
              onClick={addSubtaskRow}
              className="bg-gray-600 hover:bg-gray-800 text-white px-5 py-2 rounded"
            >
              Add Subtask
            </button>
            <button
              onClick={saveGoals}
              disabled={saving}
              className="bg-green-600 hover:bg-green-800 disabled:bg-gray-400 text-white px-5 py-2 rounded"
            >
              {saving ? "Saving..." : "Save"}
            </button>
          </div>
        </TabsContent>
      </Tabs>
      {editMode && (
        <div className="fixed top-0 right-0 z-50 bg-white/99 w-full p-[100px] h-screen border-black text-black">
          <div className="flex justify-end mb-4">
            <button
              onClick={() => setEditMode(false)}
              className=" p-2 rounded-full bg-gray-300"
            >
              <X className="h-4 w-4 text-black" />
            </button>
          </div>
          {renderTable(
            thisYearGoals,
            handleThisYearGoalChange,
            handleThisYearSubtaskChange,
            false
          )}
          <div className="mt-4 flex justify-end">
            <button
              onClick={updateGoals}
              disabled={updating}
              className="bg-blue-600 hover:bg-blue-800 disabled:bg-gray-400 text-white px-5 py-2 rounded"
            >
              {updating ? "Updating..." : "Update"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
