import { useState, useEffect } from "react";
import { io } from "socket.io-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Plus, Trash2, Eye, X } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default function WeekReport({ user }) {
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [taskRows, setTaskRows] = useState([
    {
      id: 1,
      weekendTask: "",
      progress: "",
      notCompleteTask: "",
      whyNotComplete: "",
      respond: "",
    },
  ]);
  const [previousReports, setPreviousReports] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedReport, setSelectedReport] = useState(null);
  const [showReportDetail, setShowReportDetail] = useState(false);
  const [editingReport, setEditingReport] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetch("/api/socketio").catch(() => {});
    const fetchWeeksReport = async () => {
      if (!user) return;

      try {
        const res = await fetch(`/api/week-report?userId=${user.id}`);
        if (res.ok) {
          const reports = await res.json();
          setPreviousReports(reports);
        }
      } catch (error) {
        console.error("Error fetching week reports:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchWeeksReport();
  }, [user]);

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

  useEffect(() => {
    if (!user) return;
    const socket = io(undefined, { path: "/api/socketio" });

    const refetch = async () => {
      try {
        const res = await fetch(`/api/week-report?userId=${user.id}`);
        if (res.ok) {
          const reports = await res.json();
          setPreviousReports(reports);
        }
      } catch (e) {
        console.error("Realtime refetch week reports failed", e);
      }
    };

    const onCreated = (payload) => {
      if (payload && payload.user && payload.user.id === user.id) {
        setPreviousReports((prev) => [
          payload,
          ...prev.filter((r) => r.id !== payload.id),
        ]);
      } else {
        refetch();
      }
    };
    const onUpdated = (payload) => {
      if (payload) {
        setPreviousReports((prev) =>
          prev.map((r) => (r.id === payload.id ? payload : r))
        );
        if (selectedReport && payload.id === selectedReport.id) {
          setSelectedReport(payload);
        }
      } else {
        refetch();
      }
    };
    const onDeleted = (payload) => {
      if (payload && payload.id) {
        setPreviousReports((prev) => prev.filter((r) => r.id !== payload.id));
        if (selectedReport && payload.id === selectedReport.id) {
          setShowReportDetail(false);
          setSelectedReport(null);
        }
      } else {
        refetch();
      }
    };

    socket.on("week-report:created", onCreated);
    socket.on("week-report:updated", onUpdated);
    socket.on("week-report:deleted", onDeleted);

    return () => {
      socket.off("week-report:created", onCreated);
      socket.off("week-report:updated", onUpdated);
      socket.off("week-report:deleted", onDeleted);
      socket.close();
    };
  }, [user, selectedReport]);

  // Add task
  const addTask = () => {
    setTaskRows([
      ...taskRows,
      {
        id: Date.now(),
        weekendTask: "",
        progress: "",
        notCompleteTask: "",
        whyNotComplete: "",
        respond: "",
      },
    ]);
  };

  const removeTaskRow = (id) => {
    setTaskRows(taskRows.filter((row) => row.id !== id));
  };

  // Update task
  const updateTask = (rowId, field, value) => {
    setTaskRows(
      taskRows.map((row) =>
        row.id === rowId ? { ...row, [field]: value } : row
      )
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!user) {
      alert("Please log in to submit a week report");
      return;
    }

    setIsSubmitting(true);

    try {
      const reportData = {
        userId: user.id,
        startDate,
        endDate,
        tasks: taskRows.filter((row) => row.weekendTask.trim() !== ""),
      };

      const res = await fetch("/api/week-report", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(reportData),
      });

      if (res.ok) {
        fetch("/api/track", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: user.name,
            email: user.email,
            task: "report submit",
          }),
        });
        const newReport = await res.json();
        setPreviousReports([newReport, ...previousReports]);
        setStartDate("");
        setEndDate("");
        setTaskRows([
          {
            id: 1,
            weekendTask: "",
            progress: "",
            notCompleteTask: "",
            whyNotComplete: "",
            respond: "",
          },
        ]);
        alert("Week report submitted successfully!");
      } else {
        const error = await res.json();
        alert(`Error submitting report: ${error.error}`);
      }
    } catch (error) {
      console.error("Error submitting report:", error);
      alert("Error submitting report. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleViewReport = async (reportId) => {
    try {
      const res = await fetch(`/api/week-report/${reportId}`);
      if (res.ok) {
        const report = await res.json();
        setSelectedReport(report);
        setShowReportDetail(true);
      }
    } catch (error) {
      console.error("Error fetching report details:", error);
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

  const handleEditReport = (report) => {
    setEditingReport(report);
    setShowEditModal(true);
  };

  const handleUpdateReport = async (e) => {
    e.preventDefault();

    if (!editingReport) return;

    setIsSubmitting(true);

    try {
      const res = await fetch(`/api/week-report/${editingReport.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          startDate: editingReport.startDate,
          endDate: editingReport.endDate,
          tasks: editingReport.tasks,
        }),
      });
      fetch("/api/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: user.name,
          email: user.email,
          task: "edite week report",
        }),
      });

      if (res.ok) {
        const updatedReport = await res.json();
        setPreviousReports((prevReports) =>
          prevReports.map((report) =>
            report.id === editingReport.id ? updatedReport : report
          )
        );
        setShowEditModal(false);
        setEditingReport(null);
        alert("Week report updated successfully!");
      } else {
        const error = await res.json();
        alert(`Error updating report: ${error.error}`);
      }
    } catch (error) {
      console.error("Error updating week report:", error);
      alert("Error updating week report. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteReport = async (reportId) => {
    if (
      !confirm(
        "Are you sure you want to delete this report? This action cannot be undone."
      )
    ) {
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await fetch(`/api/week-report/${reportId}`, {
        method: "DELETE",
      });

      if (res.ok) {
        setPreviousReports((prevReports) =>
          prevReports.filter((report) => report.id !== reportId)
        );
        alert("Week report deleted successfully!");
      } else {
        const error = await res.json();
        alert(`Error deleting report: ${error.error}`);
      }
    } catch (error) {
      console.error("Error deleting week report:", error);
      alert("Error deleting week report. Please try again.");
    } finally {
      setIsSubmitting(false);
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
      {/* All list of weeks report */}
      <Card>
        <CardHeader>
          <CardTitle>All List of Weeks Report</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Report ID</TableHead>
                <TableHead>Start Date</TableHead>
                <TableHead>End Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {previousReports.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center text-gray-500">
                    No week reports found
                  </TableCell>
                </TableRow>
              ) : (
                previousReports.map((report) => (
                  <TableRow key={report.id}>
                    <TableCell className="font-medium">
                      week-{report.user?.name || "Unknown"}
                    </TableCell>
                    <TableCell>{formatDate(report.startDate)}</TableCell>
                    <TableCell>{formatDate(report.endDate)}</TableCell>
                    <TableCell>{getStatusBadge(report.status)}</TableCell>
                    <TableCell>
                      <div className="flex space-x-2">
                        <Button
                          onClick={() => handleViewReport(report.id)}
                          variant="outline"
                          size="sm"
                        >
                          <Eye className="h-4 w-4 mr-2" />
                          Detail
                        </Button>
                        {report.status === "Pending" && (
                          <Button
                            onClick={() => handleEditReport(report)}
                            variant="outline"
                            size="sm"
                            className="bg-blue-50 hover:bg-blue-100"
                          >
                            Edit
                          </Button>
                        )}
                        {report.status === "Rejected" && (
                          <Button
                            onClick={() => handleDeleteReport(report.id)}
                            variant="outline"
                            size="sm"
                            className="bg-red-50 hover:bg-red-100 text-red-700"
                            disabled={isSubmitting}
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

      {/* This week Report */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Create New Week Report</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label className="text-lg font-semibold">Report Tasks</Label>
                <Button
                  type="button"
                  onClick={() => addTask()}
                  variant="outline"
                  size="sm"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add Row
                </Button>
              </div>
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

              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Weekend Task</TableHead>
                    <TableHead>Progress</TableHead>
                    <TableHead>Not Complete Task</TableHead>
                    <TableHead>Why Not Complete</TableHead>
                    <TableHead>Additional Comments</TableHead>
                    <TableHead>Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {taskRows.map((row, index) => (
                    <TableRow key={row.id}>
                      <TableCell>
                        <Textarea
                          className="w-[200px] h-auto"
                          placeholder="Describe tasks..."
                          value={row.weekendTask}
                          onChange={(e) =>
                            updateTask(row.id, "weekendTask", e.target.value)
                          }
                        />
                      </TableCell>
                      <TableCell>
                        <Input
                          className="w-[100px] h-auto"
                          type="number"
                          placeholder="e.g., 85%"
                          value={row.progress}
                          onChange={(e) =>
                            updateTask(row.id, "progress", e.target.value)
                          }
                        />
                      </TableCell>
                      <TableCell>
                        <Input
                          className="w-[100px] h-auto"
                          placeholder="Incomplete tasks..."
                          type="number"
                          value={row.notCompleteTask}
                          onChange={(e) =>
                            updateTask(
                              row.id,
                              "notCompleteTask",
                              e.target.value
                            )
                          }
                        />
                      </TableCell>
                      <TableCell>
                        <Textarea
                          className="w-[200px] h-auto"
                          placeholder="Reasons..."
                          value={row.whyNotComplete}
                          onChange={(e) =>
                            updateTask(row.id, "whyNotComplete", e.target.value)
                          }
                        />
                      </TableCell>
                      <TableCell>
                        <Textarea
                          className="w-[200px] h-auto"
                          placeholder="Additional comments..."
                          value={row.respond}
                          onChange={(e) =>
                            updateTask(row.id, "respond", e.target.value)
                          }
                        />
                      </TableCell>
                      <TableCell>
                        <Button
                          type="button"
                          onClick={() => removeTaskRow(row.id)}
                          variant="ghost"
                          size="sm"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            <div className="flex justify-end">
              <Button
                type="submit"
                className="bg-blue-600 hover:bg-blue-700"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Submitting..." : "Submit Report"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Report Detail Modal */}
      {showReportDetail && selectedReport && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-4xl w-full mx-4 max-h-[80vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">Week Report Details</h2>
              <Button
                onClick={() => setShowReportDetail(false)}
                variant="outline"
                size="sm"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="font-medium">Start Date:</Label>
                  <p>{formatDate(selectedReport.startDate)}</p>
                </div>
                <div>
                  <Label className="font-medium">End Date:</Label>
                  <p>{formatDate(selectedReport.endDate)}</p>
                </div>
                <div>
                  <Label className="font-medium">Status:</Label>
                  <div className="mt-1">
                    {getStatusBadge(selectedReport.status)}
                  </div>
                </div>
                <div>
                  <Label className="font-medium">Created:</Label>
                  <p>{formatDate(selectedReport.createdAt)}</p>
                </div>
                {selectedReport.approvedBy && (
                  <div>
                    <Label className="font-medium">Approved By:</Label>
                    <p>{selectedReport.approvedBy}</p>
                  </div>
                )}
                {selectedReport.approvedAt && (
                  <div>
                    <Label className="font-medium">Approved At:</Label>
                    <p>{formatDate(selectedReport.approvedAt)}</p>
                  </div>
                )}
              </div>

              {selectedReport.feedback && (
                <div>
                  <Label className="font-medium">Director Feedback:</Label>
                  <div
                    className={`mt-2 p-3 rounded-lg border-l-4 ${
                      selectedReport.status === "Approved"
                        ? "bg-blue-50 border-blue-400"
                        : "bg-red-50 border-red-400"
                    }`}
                  >
                    <p
                      className={
                        selectedReport.status === "Approved"
                          ? "text-blue-800"
                          : "text-red-800"
                      }
                    >
                      {selectedReport.feedback}
                    </p>
                  </div>
                </div>
              )}
              <div className="mt-2 space-y-2">
                <Label className="font-medium">Tasks:</Label>
                <div className="mt-2 space-y-2">
                  {selectedReport.tasks && selectedReport.tasks.length > 0 ? (
                    selectedReport.tasks.map((task, index) => (
                      <div key={task.id} className="border rounded-lg p-4">
                        <table className="w-full">
                          <thead className="bg-gray-100">
                            <tr>
                              <th className="border border-gray-300 px-2 py-1 text-left w-[200px] max-w-[200px]">
                                Task
                              </th>
                              <th className="border border-gray-300 px-2 py-1 text-left w-[50px] max-w-[200px]">
                                Progress
                              </th>
                              <th className="border border-gray-300 px-2 py-1 text-left w-[50px] max-w-[200px]">
                                Not Complete Task
                              </th>
                              <th className="border border-gray-300 px-2 py-1 text-left w-[200px] max-w-[200px]">
                                Why Not Complete
                              </th>
                              <th className="border border-gray-300 px-2 py-1 text-left w-[200px] max-w-[200px]">
                                Additional Comments
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            <tr>
                              <td className="border border-gray-300 px-2 py-1 w-[200px] max-w-[200px] h-auto break-words">
                                {task.weekendTask}
                              </td>
                              <td className="border border-gray-300 px-2 py-1 w-[200px] max-w-[50px] h-auto break-words">
                                {task.progress}
                              </td>
                              <td className="border border-gray-300 px-2 py-1 w-[200px] max-w-[50px] h-auto break-words">
                                {task.notCompleteTask}
                              </td>
                              <td className="border border-gray-300 px-2 py-1 w-[200px] max-w-[200px] h-auto break-words">
                                {task.whyNotComplete}
                              </td>
                              <td className="border border-gray-300 px-2 py-1 w-[200px] max-w-[200px] h-auto break-words">
                                {task.respond}
                              </td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    ))
                  ) : (
                    <p className="text-gray-500">
                      No tasks found for this report.
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Report Modal */}
      {showEditModal && editingReport && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-4xl w-full mx-4 max-h-[80vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">Edit Week Report</h2>
              <Button
                onClick={() => setShowEditModal(false)}
                variant="ghost"
                size="sm"
              >
                ×
              </Button>
            </div>

            <form onSubmit={handleUpdateReport} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="editStartDate">Start Date</Label>
                  <Input
                    id="editStartDate"
                    type="date"
                    value={
                      editingReport.startDate
                        ? editingReport.startDate.split("T")[0]
                        : ""
                    }
                    onChange={(e) =>
                      setEditingReport({
                        ...editingReport,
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
                      editingReport.endDate
                        ? editingReport.endDate.split("T")[0]
                        : ""
                    }
                    onChange={(e) =>
                      setEditingReport({
                        ...editingReport,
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
                  {editingReport.tasks.map((task, index) => (
                    <div
                      key={task.id}
                      className="border rounded-lg p-4 space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-medium">Task {index + 1}</span>
                      </div>
                      <div className="grid grid-cols-5 gap-4">
                        <div>
                          <Label className="text-sm font-medium">
                            Weekend Task:
                          </Label>
                          <Textarea
                            value={task.weekendTask}
                            onChange={(e) => {
                              const updatedTasks = [...editingReport.tasks];
                              updatedTasks[index] = {
                                ...task,
                                weekendTask: e.target.value,
                              };
                              setEditingReport({
                                ...editingReport,
                                tasks: updatedTasks,
                              });
                            }}
                            className="w-full h-20"
                            placeholder="Describe tasks..."
                          />
                        </div>
                        <div>
                          <Label className="text-sm font-medium">
                            Progress:
                          </Label>
                          <Textarea
                            value={task.progress}
                            onChange={(e) => {
                              const updatedTasks = [...editingReport.tasks];
                              updatedTasks[index] = {
                                ...task,
                                progress: e.target.value,
                              };
                              setEditingReport({
                                ...editingReport,
                                tasks: updatedTasks,
                              });
                            }}
                            className="w-full h-20"
                            placeholder="e.g., 85%"
                          />
                        </div>
                        <div>
                          <Label className="text-sm font-medium">
                            Not Complete Task:
                          </Label>
                          <Textarea
                            value={task.notCompleteTask}
                            onChange={(e) => {
                              const updatedTasks = [...editingReport.tasks];
                              updatedTasks[index] = {
                                ...task,
                                notCompleteTask: e.target.value,
                              };
                              setEditingReport({
                                ...editingReport,
                                tasks: updatedTasks,
                              });
                            }}
                            className="w-full h-20"
                            placeholder="Incomplete tasks..."
                          />
                        </div>
                        <div>
                          <Label className="text-sm font-medium">
                            Why Not Complete:
                          </Label>
                          <Textarea
                            value={task.whyNotComplete}
                            onChange={(e) => {
                              const updatedTasks = [...editingReport.tasks];
                              updatedTasks[index] = {
                                ...task,
                                whyNotComplete: e.target.value,
                              };
                              setEditingReport({
                                ...editingReport,
                                tasks: updatedTasks,
                              });
                            }}
                            className="w-full h-20"
                            placeholder="Reasons..."
                          />
                        </div>
                        <div>
                          <Label className="text-sm font-medium">
                            Additional Comments:
                          </Label>
                          <Textarea
                            value={task.respond}
                            onChange={(e) => {
                              const updatedTasks = [...editingReport.tasks];
                              updatedTasks[index] = {
                                ...task,
                                respond: e.target.value,
                              };
                              setEditingReport({
                                ...editingReport,
                                tasks: updatedTasks,
                              });
                            }}
                            className="w-full h-20"
                            placeholder="Additional comments..."
                          />
                        </div>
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
                  disabled={isSubmitting}
                >
                  {isSubmitting ? "Updating..." : "Update Report"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
