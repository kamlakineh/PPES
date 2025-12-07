import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Trash2, Eye } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
export default function WeekPlans({ user }) {
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [taskRows, setTaskRows] = useState([
    {
      id: 1,
      tasks: "",
      date: { Mon: false, Tus: false, Wen: false, Thr: false, Fri: false },
    },
    {
      id: 2,
      tasks: "",
      date: { Mon: false, Tus: false, Wen: false, Thr: false, Fri: false },
    },
  ]);
  const [previousPlans, setPreviousPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [showPlanDetail, setShowPlanDetail] = useState(false);
  const [editingPlan, setEditingPlan] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);
  // Fetch week plans
  useEffect(() => {
    const fetchWeekPlans = async () => {
      if (!user) return;
      try {
        const res = await fetch(`/api/week-plans?userId=${user.id}`);
        if (res.ok) {
          const plans = await res.json();
          setPreviousPlans(plans);
        }
      } catch (error) {
        console.error("Error fetching week plans:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchWeekPlans();
  }, [user]);
  const addTaskRow = () => {
    const newRow = {
      id: Date.now(),
      tasks: "",
      date: { Mon: false, Tus: false, Wen: false, Thr: false, Fri: false },
    };
    setTaskRows([...taskRows, newRow]);
  };
  const removeTaskRow = (id) => {
    setTaskRows(taskRows.filter((row) => row.id !== id));
  };
  const updateTaskText = (rowId, value) => {
    setTaskRows(
      taskRows.map((row) => (row.id === rowId ? { ...row, tasks: value } : row))
    );
  };
  const updateDay = (rowId, day, checked) => {
    setTaskRows(
      taskRows.map((row) =>
        row.id === rowId
          ? { ...row, date: { ...row.date, [day]: checked } }
          : row
      )
    );
  };

  useEffect(() => {
    if (!startDate || !endDate) return;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (start.getDay() !== 1) {
      alert("Start date must be a Monday.");
      return;
    }
    if (end.getDay() !== 5) {
      alert("End date must be a Friday.");
      return;
    }
    const diffDays = Math.round((end - start) / (1000 * 60 * 60 * 24));
    if (diffDays !== 4) {
      alert("Week plan must cover exactly 5 days (Mon–Fri).");
      return;
    }
  }, [startDate, endDate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      alert("Please log in to submit a week plan");
      return;
    }
    setSubmitting(true);
    try {
      const planData = {
        userId: user.id,
        startDate,
        endDate,
        tasks: taskRows.filter((row) => row.tasks.trim() !== ""),
      };
      const res = await fetch("/api/week-plans", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(planData),
      });

      if (res.ok) {
        fetch("/api/notification", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            recid: user.id,
            sender: user.name,
            receiver: user.name,
            task: `Week plan submit by ${user.name}`,
            position: "director",
            directorate: user.directorate,
          }),
        });
        fetch("/api/track", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: user.name,
            email: user.email,
            task: "week plan submit",
          }),
        });
        const newPlan = await res.json();
        setPreviousPlans([newPlan, ...previousPlans]);
        // Reset form
        setStartDate("");
        setEndDate("");
        setTaskRows([
          {
            id: 1,
            tasks: "",
            date: {
              Mon: false,
              Tus: false,
              Wen: false,
              Thr: false,
              Fri: false,
            },
          },
          {
            id: 2,
            tasks: "",
            date: {
              Mon: false,
              Tus: false,
              Wen: false,
              Thr: false,
              Fri: false,
            },
          },
        ]);
        alert("Week plan submitted successfully!");
      } else {
        const error = await res.json();
        alert(`Error submitting plan: ${error.error}`);
      }
    } catch (error) {
      console.error("Error submitting week plan:", error);
      alert("Error submitting week plan. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };
  const handleViewPlan = async (planId) => {
    try {
      const res = await fetch(`/api/week-plans/${planId}`);
      if (res.ok) {
        const plan = await res.json();
        setSelectedPlan(plan);
        setShowPlanDetail(true);
      }
    } catch (error) {
      console.error("Error fetching plan details:", error);
    }
  };

  const getStatusBadge = (status) => {
    const statusColors = {
      Pending: "bg-yellow-100 text-yellow-800",
      Approved: "bg-green-100 text-green-800",
      Rejected: "bg-red-100 text-red-800",
    };
    return (
      <Badge className={statusColors[status] || "bg-gray-100 text-gray-800"}>
        {status}
      </Badge>
    );
  };
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString();
  };
  const handleEditPlan = (plan) => {
    setEditingPlan(plan);
    setShowEditModal(true);
  };
  const handleUpdatePlan = async (e) => {
    e.preventDefault();
    if (!editingPlan) return;
    setSubmitting(true);
    try {
      const res = await fetch(`/api/week-plans/${editingPlan.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          startDate: editingPlan.startDate,
          endDate: editingPlan.endDate,
          tasks: editingPlan.tasks,
        }),
      });
      if (res.ok) {
        const updatedPlan = await res.json();
        setPreviousPlans((prevPlans) =>
          prevPlans.map((plan) =>
            plan.id === editingPlan.id ? updatedPlan : plan
          )
        );
        fetch("/api/track", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: user.name,
            email: user.email,
            task: "week plan edite",
          }),
        });
        setShowEditModal(false);
        setEditingPlan(null);
        alert("Week plan updated successfully!");
      } else {
        const error = await res.json();
        alert(`Error updating plan: ${error.error}`);
      }
    } catch (error) {
      console.error("Error updating week plan:", error);
      alert("Error updating week plan. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };
  const handleDeletePlan = async (planId) => {
    if (
      !confirm(
        "Are you sure you want to delete this plan? This action cannot be undone."
      )
    ) {
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch(`/api/week-plans/${planId}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setPreviousPlans((prevPlans) =>
          prevPlans.filter((plan) => plan.id !== planId)
        );
        fetch("/api/track", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: user.name,
            email: user.email,
            task: "week plan delete",
          }),
        });
        alert("Week plan deleted successfully!");
      } else {
        const error = await res.json();
        alert(`Error deleting plan: ${error.error}`);
      }
    } catch (error) {
      console.error("Error deleting week plan:", error);
      alert("Error deleting week plan. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };
  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }
  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>All List of Weeks plan</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Plan</TableHead>
                <TableHead>Start Date</TableHead>
                <TableHead>End Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {previousPlans.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-gray-500">
                    No week plans found
                  </TableCell>
                </TableRow>
              ) : (
                previousPlans.map((plan) => (
                  <TableRow key={plan.id}>
                    <TableCell className="font-medium">
                      <div>
                        <div>
                          Week {formatDate(plan.startDate)} -{" "}
                          {formatDate(plan.endDate)}
                        </div>
                        {plan.status === "Approved" && plan.feedback && (
                          <div className="text-xs text-blue-600 mt-1">
                            ✓ Approved with feedback
                          </div>
                        )}
                        {plan.status === "Rejected" && plan.feedback && (
                          <div className="text-xs text-red-600 mt-1">
                            ✗ Rejected with feedback
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>{formatDate(plan.startDate)}</TableCell>
                    <TableCell>{formatDate(plan.endDate)}</TableCell>
                    <TableCell>{getStatusBadge(plan.status)}</TableCell>
                    <TableCell>
                      <div className="flex space-x-2">
                        <Button
                          onClick={() => handleViewPlan(plan.id)}
                          variant="outline"
                          size="sm"
                        >
                          <Eye className="h-4 w-4 mr-2" />
                          View
                        </Button>
                        {plan.status === "Pending" && (
                          <Button
                            onClick={() => handleEditPlan(plan)}
                            variant="outline"
                            size="sm"
                            className="bg-blue-50 hover:bg-blue-100"
                          >
                            Edit
                          </Button>
                        )}
                        {plan.status === "Rejected" && (
                          <Button
                            onClick={() => handleDeletePlan(plan.id)}
                            variant="outline"
                            size="sm"
                            className="bg-red-50 hover:bg-red-100 text-red-700"
                            disabled={submitting}
                          >
                            <Trash2 className="h-4 w-4 mr-2" />
                            Delete
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      {/* This Week Plan Form */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Create New Week Plan</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className={`space-y-6`}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="startDate">Start Date</Label>
                <Input
                  id="startDate"
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="endDate">End Date</Label>

                <Input
                  id="endDate"
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label className="text-lg font-semibold">
                  Working Date & Tasks
                </Label>

                <Button
                  type="button"
                  onClick={addTaskRow}
                  variant="outline"
                  size="sm"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add Task
                </Button>
              </div>

              <div className="space-y-4">
                {taskRows.map((row, index) => (
                  <div key={row.id} className="border rounded-lg p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-medium">Task {index + 1}</span>

                      {taskRows.length > 1 && (
                        <Button
                          type="button"
                          onClick={() => removeTaskRow(row.id)}
                          variant="ghost"
                          size="sm"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </div>

                    <div className="grid grid-cols-7 gap-4 items-start">
                      <textarea
                        value={row.tasks}
                        onChange={(e) => updateTaskText(row.id, e.target.value)}
                        className="border rounded p-2 col-span-2 w-[300px] h-[90px]"
                        placeholder="Enter task description..."
                      />

                      {["Mon", "Tus", "Wen", "Thr", "Fri"].map((day) => (
                        <div
                          key={day}
                          className="flex flex-col items-center col-span-1"
                        >
                          <Label className="text-sm font-medium">{day}</Label>

                          <input
                            className="border border-gray-400"
                            type="checkbox"
                            checked={row.date[day]}
                            onChange={(e) =>
                              updateDay(row.id, day, e.target.checked)
                            }
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end">
              <Button
                type="submit"
                className="bg-blue-600 hover:bg-blue-700"
                disabled={submitting}
              >
                {submitting ? "Submitting..." : "Submit Plan"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Plan Detail Modal */}

      {showPlanDetail && selectedPlan && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-4xl w-full mx-4 max-h-[80vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">Week Plan Details</h2>

              <Button
                onClick={() => setShowPlanDetail(false)}
                variant="ghost"
                size="sm"
              >
                ×
              </Button>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="font-medium">Start Date:</Label>

                  <p>{formatDate(selectedPlan.startDate)}</p>
                </div>

                <div>
                  <Label className="font-medium">End Date:</Label>

                  <p>{formatDate(selectedPlan.endDate)}</p>
                </div>

                <div>
                  <Label className="font-medium">Status:</Label>

                  <div className="mt-1">
                    {getStatusBadge(selectedPlan.status)}
                  </div>
                </div>

                <div>
                  <Label className="font-medium">Created:</Label>

                  <p>{formatDate(selectedPlan.createdAt)}</p>
                </div>

                {selectedPlan.approvedBy && (
                  <div>
                    <Label className="font-medium">Approved By:</Label>
                    <p>{selectedPlan.approvedBy}</p>
                  </div>
                )}
                {selectedPlan.approvedAt && (
                  <div>
                    <Label className="font-medium">Approved At:</Label>
                    <p>{formatDate(selectedPlan.approvedAt)}</p>
                  </div>
                )}
              </div>

              {selectedPlan.feedback && (
                <div>
                  <Label className="font-medium">Director Feedback:</Label>
                  <div
                    className={`mt-2 p-3 rounded-lg border-l-4 ${
                      selectedPlan.status === "Approved"
                        ? "bg-blue-50 border-blue-400"
                        : "bg-red-50 border-red-400"
                    }`}
                  >
                    <p
                      className={
                        selectedPlan.status === "Approved"
                          ? "text-blue-800"
                          : "text-red-800"
                      }
                    >
                      {selectedPlan.feedback}
                    </p>
                  </div>
                </div>
              )}

              <div>
                <Label className="font-medium">Tasks:</Label>

                <div className="mt-2 space-y-2">
                  {selectedPlan.tasks.map((task, index) => (
                    <table className="w-full table-fixed" key={task.id}>
                      <thead className="bg-gray-300">
                        <tr className="border border-black">
                          <th className="border border-black w-[200px] px-2 py-1">
                            Task
                          </th>

                          <th className="border border-black px-2 py-1">Mon</th>

                          <th className="border border-black px-2 py-1">Tue</th>

                          <th className="border border-black px-2 py-1">Wed</th>

                          <th className="border border-black px-2 py-1">Thu</th>

                          <th className="border border-black px-2 py-1">Fri</th>
                        </tr>
                      </thead>

                      <tbody>
                        <tr>
                          <td className="border border-black w-[200px] px-2 py-1">
                            <p className="break-words">{task.task}</p>
                          </td>

                          <td className="border border-black px-2 py-1">
                            {task.monday ? "✓" : "✗"}
                          </td>

                          <td className="border border-black px-2 py-1">
                            {task.tuesday ? "✓" : "✗"}
                          </td>

                          <td className="border border-black px-2 py-1">
                            {task.wednesday ? "✓" : "✗"}
                          </td>

                          <td className="border border-black px-2 py-1">
                            {task.thursday ? "✓" : "✗"}
                          </td>

                          <td className="border border-black px-2 py-1">
                            {task.friday ? "✓" : "✗"}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Plan Modal */}
      {showEditModal && editingPlan && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-4xl w-full mx-4 max-h-[80vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">Edit Week Plan</h2>
              <Button
                onClick={() => setShowEditModal(false)}
                variant="ghost"
                size="sm"
              >
                ×
              </Button>
            </div>

            <form onSubmit={handleUpdatePlan} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="editStartDate">Start Date</Label>
                  <Input
                    id="editStartDate"
                    type="date"
                    value={
                      editingPlan.startDate
                        ? editingPlan.startDate.split("T")[0]
                        : ""
                    }
                    onChange={(e) =>
                      setEditingPlan({
                        ...editingPlan,
                        startDate: e.target.value,
                      })
                    }
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="editEndDate">End Date</Label>
                  <Input
                    id="editEndDate"
                    type="date"
                    value={
                      editingPlan.endDate
                        ? editingPlan.endDate.split("T")[0]
                        : ""
                    }
                    onChange={(e) =>
                      setEditingPlan({
                        ...editingPlan,
                        endDate: e.target.value,
                      })
                    }
                    required
                  />
                </div>
              </div>

              <div className="space-y-4">
                <Label className="text-lg font-semibold">Tasks</Label>
                <div className="space-y-4">
                  {editingPlan.tasks.map((task, index) => (
                    <div
                      key={task.id}
                      className="border rounded-lg p-4 space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-medium">Task {index + 1}</span>
                      </div>
                      <div className="grid grid-cols-7 gap-4 items-start">
                        <textarea
                          value={task.task}
                          onChange={(e) => {
                            const updatedTasks = [...editingPlan.tasks];
                            updatedTasks[index] = {
                              ...task,
                              task: e.target.value,
                            };
                            setEditingPlan({
                              ...editingPlan,
                              tasks: updatedTasks,
                            });
                          }}
                          className="border rounded p-2 col-span-2 w-[300px] h-[90px]"
                          placeholder="Enter task description..."
                        />
                        {[
                          "monday",
                          "tuesday",
                          "wednesday",
                          "thursday",
                          "friday",
                        ].map((day) => (
                          <div
                            key={day}
                            className="flex flex-col items-center col-span-1"
                          >
                            <Label className="text-sm font-medium capitalize">
                              {day.slice(0, 3)}
                            </Label>
                            <input
                              className="border border-gray-400"
                              type="checkbox"
                              checked={task[day]}
                              onChange={(e) => {
                                const updatedTasks = [...editingPlan.tasks];
                                updatedTasks[index] = {
                                  ...task,
                                  [day]: e.target.checked,
                                };
                                setEditingPlan({
                                  ...editingPlan,
                                  tasks: updatedTasks,
                                });
                              }}
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end space-x-2">
                <Button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  variant="outline"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="bg-blue-600 hover:bg-blue-700"
                  disabled={submitting}
                >
                  {submitting ? "Updating..." : "Update Plan"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
