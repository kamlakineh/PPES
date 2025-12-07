"use client";

import { useState, useEffect } from "react";
import { io } from "socket.io-client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Eye, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function Approve() {
  const [previousReports, setPreviousReports] = useState([]);
  const [previousPlans, setPreviousPlans] = useState([]);
  const [selectedReport, setSelectedReport] = useState(null);
  const [showReportDetail, setShowReportDetail] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [showPlanDetail, setShowPlanDetail] = useState(false);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);

  const [feedbackText, setFeedbackText] = useState("");
  const [selectedPlanForFeedback, setSelectedPlanForFeedback] = useState(null);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [reportFeedbackText, setReportFeedbackText] = useState("");
  const [selectedReportForFeedback, setSelectedReportForFeedback] =
    useState(null);
  const [showReportFeedbackModal, setShowReportFeedbackModal] = useState(false);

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
    const fetchWeekPlans = async () => {
      if (!user) return;
      setLoading(true);
      try {
        const res = await fetch(`/api/week-plans`);
        if (res.ok) {
          const plans = await res.json();
          const filtered = plans.filter((t) => t.user.position === "director");
          setPreviousPlans(filtered);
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
    const fetchWeeksReport = async () => {
      if (!user) return;

      setLoading(true);
      try {
        const res = await fetch(`/api/week-report`);
        if (res.ok) {
          const reports = await res.json();
          const filtered = reports.filter(
            (t) => t.user.position === "director"
          );

          setPreviousReports(filtered);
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
    fetch("/api/socketio").catch(() => {});
    const fetchWeeksReport = async () => {
      if (!user) return;

      setLoading(true);
      try {
        const res = await fetch(`/api/week-report`);
        if (res.ok) {
          const reports = await res.json();
          const filtered = reports.filter(
            (t) => t.user.position === "director"
          );

          setPreviousReports(filtered);
        }
      } catch (error) {
        console.error("Error fetching week reports:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchWeeksReport();
  }, [user]);
  // Realtime updates via Socket.IO for both plans and reports
  useEffect(() => {
    if (!user) return;
    const socket = io(undefined, { path: "/api/socketio" });

    const refetchPlans = async () => {
      try {
        const res = await fetch(`/api/week-plans`);
        if (res.ok) {
          const plans = await res.json();
          const filtered = plans.filter((t) => t.user.position === "director");
          setPreviousPlans(filtered);
        }
      } catch (e) {
        console.error("Realtime refetch plans failed", e);
      }
    };

    const refetchReports = async () => {
      try {
        const res = await fetch(`/api/week-report`);
        if (res.ok) {
          const reports = await res.json();
          const filtered = reports.filter(
            (t) => t.user.position === "director"
          );
          setPreviousReports(filtered);
        }
      } catch (e) {
        console.error("Realtime refetch reports failed", e);
      }
    };

    const onPlanCreated = (payload) => {
      if (!payload || !payload.user) return refetchPlans();
      if (
        payload.user.position === "director" &&
        payload.user.directorate === user.directorate
      ) {
        setPreviousPlans((prev) => [
          payload,
          ...prev.filter((p) => p.id !== payload.id),
        ]);
      }
      refetchPlans();
    };
    const onPlanUpdated = (payload) => {
      if (!payload) return refetchPlans();
      setPreviousPlans((prev) =>
        prev.map((p) => (p.id === payload.id ? payload : p))
      );
      if (selectedPlan && payload.id === selectedPlan.id) {
        setSelectedPlan(payload);
      }
      refetchPlans();
    };
    const onPlanDeleted = (payload) => {
      if (!payload || !payload.id) return refetchPlans();
      setPreviousPlans((prev) => prev.filter((p) => p.id !== payload.id));
      if (selectedPlan && payload.id === selectedPlan.id) {
        setShowPlanDetail(false);
        setSelectedPlan(null);
      }
    };

    const onReportCreated = (payload) => {
      if (!payload || !payload.user) return refetchReports();
      if (
        payload.user.position === "director" &&
        payload.user.directorate === user.directorate
      ) {
        setPreviousReports((prev) => [
          payload,
          ...prev.filter((r) => r.id !== payload.id),
        ]);
      }
      refetchReports();
    };
    const onReportUpdated = (payload) => {
      if (!payload) return refetchReports();
      setPreviousReports((prev) =>
        prev.map((r) => (r.id === payload.id ? payload : r))
      );
      if (selectedReport && payload.id === selectedReport.id) {
        setSelectedReport(payload);
      }
      refetchReports();
    };
    const onReportDeleted = (payload) => {
      if (!payload || !payload.id) return refetchReports();
      setPreviousReports((prev) => prev.filter((r) => r.id !== payload.id));
      if (selectedReport && payload.id === selectedReport.id) {
        setShowReportDetail(false);
        setSelectedReport(null);
      }
    };

    socket.on("week-plan:created", onPlanCreated);
    socket.on("week-plan:updated", onPlanUpdated);
    socket.on("week-plan:deleted", onPlanDeleted);

    socket.on("week-report:created", onReportCreated);
    socket.on("week-report:updated", onReportUpdated);
    socket.on("week-report:deleted", onReportDeleted);

    return () => {
      socket.off("week-plan:created", onPlanCreated);
      socket.off("week-plan:updated", onPlanUpdated);
      socket.off("week-plan:deleted", onPlanDeleted);
      socket.off("week-report:created", onReportCreated);
      socket.off("week-report:updated", onReportUpdated);
      socket.off("week-report:deleted", onReportDeleted);
      socket.close();
    };
  }, [user, selectedPlan, selectedReport]);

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

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  const reportApprove = async (
    reportId,
    feedback = "",
    status = "Approved"
  ) => {
    try {
      let res = await fetch(`/api/week-report/${reportId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: status,
          feedback: feedback,
          approvedBy: user.name,
        }),
      });
      fetch("/api/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: user.name,
          email: user.email,
          task: "approve week report by deputy",
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || `Failed to update status (${res.status})`);
      }
    } catch (error) {
      console.error("Error updating report status:", error);
    } finally {
      try {
        const res = await fetch(`/api/week-report`);
        if (res.ok) {
          const reports = await res.json();
          const filtered = reports.filter(
            (t) => t.user.position === "director"
          );
          setPreviousReports(filtered);
        }
      } catch (error) {
        console.error("Error fetching week reports:", error);
      }
    }
  };
  const planApprove = async (planId, feedback = "", status = "Approved") => {
    const newStatus = "Approved";
    try {
      let res = await fetch(`/api/week-plans/${planId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: status,
          feedback: feedback,
          approvedBy: user.name,
        }),
      });
      fetch("/api/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: user.name,
          email: user.email,
          task: "approve week pland by deputy",
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || `Failed to update status (${res.status})`);
      }
    } catch (error) {
      console.error("Error updating report status:", error);
    } finally {
      try {
        const res = await fetch(`/api/week-plans`);
        if (res.ok) {
          const reports = await res.json();
          const filtered = reports.filter(
            (t) => t.user.position === "director"
          );
          setPreviousPlans(filtered);
        }
      } catch (error) {
        console.error("Error fetching week plans:", error);
      }
    }
  };

  const handleApproveWithFeedback = (plan) => {
    setSelectedPlanForFeedback(plan);
    setShowFeedbackModal(true);
  };

  const submitFeedback = async (status = "Approved") => {
    if (selectedPlanForFeedback) {
      await planApprove(selectedPlanForFeedback.id, feedbackText, status);
      setFeedbackText("");
      setSelectedPlanForFeedback(null);
      setShowFeedbackModal(false);
    }
  };

  const handleApproveReportWithFeedback = (report) => {
    setSelectedReportForFeedback(report);
    setShowReportFeedbackModal(true);
  };

  const submitReportFeedback = async (status = "Approved") => {
    if (selectedReportForFeedback) {
      await reportApprove(
        selectedReportForFeedback.id,
        reportFeedbackText,
        status
      );
      setReportFeedbackText("");
      setSelectedReportForFeedback(null);
      setShowReportFeedbackModal(false);
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className=" fixed top-[20px] right-[20px] z-100 rounded-[50%] overflow-hidden">
        <img src="/logo.jpg" width={50} height={50} />
      </div>

      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Approve</h1>
      </div>
      <Tabs defaultValue="plan" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2 max-w-md">
          <TabsTrigger value="plan">Plan approve</TabsTrigger>
          <TabsTrigger value="report">Report approve</TabsTrigger>
        </TabsList>

        <TabsContent value="plan" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Plan Approvals</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Start Date</TableHead>
                    <TableHead>End Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {previousPlans.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={5}
                        className="text-center text-gray-500"
                      >
                        No week plans found
                      </TableCell>
                    </TableRow>
                  ) : (
                    previousPlans.map((plan) => (
                      <TableRow key={plan.id}>
                        <TableCell className="font-medium">
                          {plan.user.name}
                        </TableCell>
                        <TableCell>{formatDate(plan.startDate)}</TableCell>
                        <TableCell>{formatDate(plan.endDate)}</TableCell>
                        <TableCell>
                          {plan.status === "Pending" ? (
                            <button
                              className="bg-gray-300 p-1 border-1 border-gray-400 cursor-pointer rounded-2xl text-white"
                              onClick={() => handleApproveWithFeedback(plan)}
                            >
                              Approve
                            </button>
                          ) : (
                            <span>Approved</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <Button
                            onClick={() => handleViewPlan(plan.id)}
                            variant="outline"
                            size="sm"
                          >
                            <Eye className="h-4 w-4 mr-2" />
                            Detail
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Report Approve Tab */}
        <TabsContent value="report" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Report Approvals</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Start Date</TableHead>
                    <TableHead>End Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {previousReports.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={6}
                        className="text-center text-gray-500"
                      >
                        No week reports found
                      </TableCell>
                    </TableRow>
                  ) : (
                    previousReports.map((report) => (
                      <TableRow key={report.id}>
                        <TableCell className="font-medium">
                          {report.user.name}
                        </TableCell>
                        <TableCell>{formatDate(report.startDate)}</TableCell>
                        <TableCell>{formatDate(report.endDate)}</TableCell>
                        <TableCell>
                          {report.status === "Pending" ? (
                            <button
                              className="bg-gray-300 p-1 border-1 border-gray-400 cursor-pointer rounded-2xl text-white"
                              onClick={() =>
                                handleApproveReportWithFeedback(report)
                              }
                            >
                              Approve
                            </button>
                          ) : (
                            <span>Approved</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <Button
                            onClick={() => handleViewReport(report.id)}
                            variant="outline"
                            size="sm"
                          >
                            <Eye className="h-4 w-4 mr-2" />
                            Detail
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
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
                  <Label className="font-medium">Feedback:</Label>
                  <div className="mt-2 p-3 bg-gray-50 rounded-lg">
                    <p className="text-gray-700">{selectedReport.feedback}</p>
                  </div>
                </div>
              )}

              {selectedReport.status === "Pending" && (
                <div>
                  <Label htmlFor="reportDetailFeedback" className="font-medium">
                    Add Feedback:
                  </Label>
                  <textarea
                    id="reportDetailFeedback"
                    value={reportFeedbackText}
                    onChange={(e) => setReportFeedbackText(e.target.value)}
                    className="w-full border rounded p-2 mt-1 h-24"
                    placeholder="Add feedback for the employee..."
                  />
                  <div className="flex justify-end space-x-2 mt-3">
                    <Button
                      onClick={() => submitReportFeedback("Rejected")}
                      className="bg-red-600 hover:bg-red-700"
                    >
                      Reject Report
                    </Button>
                    <Button
                      onClick={() => submitReportFeedback("Approved")}
                      className="bg-green-600 hover:bg-green-700"
                    >
                      Approve Report
                    </Button>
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
                  <Label className="font-medium">Feedback:</Label>
                  <div className="mt-2 p-3 bg-gray-50 rounded-lg">
                    <p className="text-gray-700">{selectedPlan.feedback}</p>
                  </div>
                </div>
              )}

              {selectedPlan.status === "Pending" && (
                <div>
                  <Label htmlFor="detailFeedback" className="font-medium">
                    Add Feedback:
                  </Label>
                  <textarea
                    id="detailFeedback"
                    value={feedbackText}
                    onChange={(e) => setFeedbackText(e.target.value)}
                    className="w-full border rounded p-2 mt-1 h-24"
                    placeholder="Add feedback for the employee..."
                  />
                  <div className="flex justify-end space-x-2 mt-3">
                    <Button
                      onClick={() => submitFeedback("Rejected")}
                      className="bg-red-600 hover:bg-red-700"
                    >
                      Reject Plan
                    </Button>
                    <Button
                      onClick={() => submitFeedback("Approved")}
                      className="bg-green-600 hover:bg-green-700"
                    >
                      Approve Plan
                    </Button>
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

      {/* Feedback Modal */}
      {showFeedbackModal && selectedPlanForFeedback && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">Approve Week Plan</h2>
              <Button
                onClick={() => setShowFeedbackModal(false)}
                variant="outline"
                size="sm"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            <div className="space-y-4">
              <div>
                <Label className="font-medium">Employee:</Label>
                <p>{selectedPlanForFeedback.user.name}</p>
              </div>
              <div>
                <Label className="font-medium">Week:</Label>
                <p>
                  {formatDate(selectedPlanForFeedback.startDate)} -{" "}
                  {formatDate(selectedPlanForFeedback.endDate)}
                </p>
              </div>
              <div>
                <Label htmlFor="feedback" className="font-medium">
                  Feedback (Optional):
                </Label>
                <textarea
                  id="feedback"
                  value={feedbackText}
                  onChange={(e) => setFeedbackText(e.target.value)}
                  className="w-full border rounded p-2 mt-1 h-24"
                  placeholder="Add feedback for the employee..."
                />
              </div>
              <div className="flex justify-end space-x-2">
                <Button
                  onClick={() => setShowFeedbackModal(false)}
                  variant="outline"
                >
                  Cancel
                </Button>
                <Button
                  onClick={() => submitFeedback("Rejected")}
                  className="bg-red-600 hover:bg-red-700"
                >
                  Reject Plan
                </Button>
                <Button
                  onClick={() => submitFeedback("Approved")}
                  className="bg-green-600 hover:bg-green-700"
                >
                  Approve Plan
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Report Feedback Modal */}
      {showReportFeedbackModal && selectedReportForFeedback && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">Approve Week Report</h2>
              <Button
                onClick={() => setShowReportFeedbackModal(false)}
                variant="outline"
                size="sm"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            <div className="space-y-4">
              <div>
                <Label className="font-medium">Employee:</Label>
                <p>{selectedReportForFeedback.user.name}</p>
              </div>
              <div>
                <Label className="font-medium">Week:</Label>
                <p>
                  {formatDate(selectedReportForFeedback.startDate)} -{" "}
                  {formatDate(selectedReportForFeedback.endDate)}
                </p>
              </div>
              <div>
                <Label htmlFor="reportFeedback" className="font-medium">
                  Feedback (Optional):
                </Label>
                <textarea
                  id="reportFeedback"
                  value={reportFeedbackText}
                  onChange={(e) => setReportFeedbackText(e.target.value)}
                  className="w-full border rounded p-2 mt-1 h-24"
                  placeholder="Add feedback for the employee..."
                />
              </div>
              <div className="flex justify-end space-x-2">
                <Button
                  onClick={() => setShowReportFeedbackModal(false)}
                  variant="outline"
                >
                  Cancel
                </Button>
                <Button
                  onClick={() => submitReportFeedback("Rejected")}
                  className="bg-red-600 hover:bg-red-700"
                >
                  Reject Report
                </Button>
                <Button
                  onClick={() => submitReportFeedback("Approved")}
                  className="bg-green-600 hover:bg-green-700"
                >
                  Approve Report
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
