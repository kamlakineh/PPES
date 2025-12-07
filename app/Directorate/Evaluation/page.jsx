"use client";
import Result from "../../../components/result";
import SixtyPercent from "../../../components/60";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { X, Download } from "lucide-react";

export default function Report() {
  const [isopen, setIsopen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [employees, setEmployees] = useState([]);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [modalType, setModalType] = useState(null); // 'submit' or 'detail'
  const [settings, setSettings] = useState({
    evaluation: false,
    ownEvaluation: false,
  });

  useEffect(() => {
    const eventSource = new EventSource("/api/settings/stream");

    eventSource.onmessage = (event) => {
      const data = JSON.parse(event.data);
      setSettings(data);
    };

    return () => eventSource.close();
  }, []);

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
    const fetchEmployees = async () => {
      if (!user?.position) return;

      try {
        setLoading(true);
        const res = await fetch("/api/users");
        if (res.ok) {
          const allUsers = await res.json();
          const filteredEmployees = allUsers.filter(
            (u) =>
              u.position === "employee" && u.directorate === user.directorate
          );

          // Fetch evaluation data for each employee
          const employeesWithData = await Promise.all(
            filteredEmployees.map(async (employee) => {
              const evalData = await getEvaluationData(employee.id);
              return { ...employee, evaluationData: evalData };
            })
          );

          setEmployees(employeesWithData);
        }
      } catch (error) {
        console.error("Error fetching employees:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchEmployees();
  }, [user]);

  const getEvaluationData = async (employeeId) => {
    try {
      // Fetch sixty percent evaluation
      const sixtyResponse = await fetch(
        `/api/evaluations/sixty-percent?userId=${employeeId}`
      );
      const sixtyData = await sixtyResponse.json();

      // Fetch competency evaluations
      const competencyResponse = await fetch(
        `/api/evaluations/competency?userId=${employeeId}`
      );
      const competencyData = await competencyResponse.json();

      const directorate = competencyData.find(
        (c) => c.type === "directorate" && c.userId === employeeId
      );
      const team = competencyData.find(
        (c) => c.type === "team" && c.userId === employeeId
      );

      // Fetch employee's own result
      const ownResultResponse = await fetch(
        `/api/evaluations/own-result?userId=${employeeId}`
      );
      const ownResultData = ownResultResponse.ok
        ? await ownResultResponse.json()
        : null;

      return {
        plan60: sixtyData.length > 0 ? sixtyData[0].totalResult : null,
        directorate15: directorate ? directorate.finalResult : null,
        own10: ownResultData ? ownResultData.finalResult : null,
        team15: team ? team.finalResult : null,
        hasData: sixtyData.length > 0 || directorate || team || ownResultData,
      };
    } catch (error) {
      console.error("Error fetching evaluation data:", error);
      return {
        plan60: null,
        directorate15: null,
        own10: null,
        team15: null,
        hasData: false,
      };
    }
  };

  const handleSubmitClick = (employee) => {
    setSelectedEmployee(employee);
    setModalType("submit");
    setIsopen(true);
  };

  const handleDetailClick = (employee) => {
    setSelectedEmployee(employee);
    setModalType("detail");
    setIsopen(true);
  };

  const handleCloseModal = () => {
    setIsopen(false);
    setSelectedEmployee(null);
    setModalType(null);
  };

  const handleEvaluationSaved = async () => {
    // After evaluation is saved, refetch employees to update the table
    const res = await fetch("/api/users");
    if (res.ok) {
      const allUsers = await res.json();
      const filteredEmployees = allUsers.filter(
        (u) => u.position === "employee" && u.directorate === user.directorate
      );

      const employeesWithData = await Promise.all(
        filteredEmployees.map(async (employee) => {
          const evalData = await getEvaluationData(employee.id);
          return { ...employee, evaluationData: evalData };
        })
      );

      setEmployees(employeesWithData);
    }
  };

  const calculateTotal = (evalData) => {
    const plan60 = evalData.plan60 || 0;
    const directorate15 = evalData.directorate15 || 0;
    const own10 = evalData.own10 || 0;
    const team15 = evalData.team15 || 0;
    return plan60 + directorate15 + own10 + team15;
  };

  const exportToPDF = async (employee) => {
    try {
      // Fetch detailed data for the employee
      const [sixtyResponse, competencyResponse, ownResultResponse] =
        await Promise.all([
          fetch(`/api/evaluations/sixty-percent?userId=${employee.id}`),
          fetch(`/api/evaluations/competency?userId=${employee.id}`),
          fetch(`/api/evaluations/own-result?userId=${employee.id}`),
        ]);
      fetch("/api/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: user.name,
          email: user.email,
          task: "export result of employ by director",
        }),
      });
      const sixtyData = await sixtyResponse.json();
      const competencyData = await competencyResponse.json();
      const ownResultData = ownResultResponse.ok
        ? await ownResultResponse.json()
        : null;

      const competencyList = Array.isArray(competencyData)
        ? competencyData
        : [];
      const directorate = competencyList.find(
        (c) => c.type === "directorate" && c.userId === employee.id
      );
      const team = competencyList.find(
        (c) => c.type === "team" && c.userId === employee.id
      );
      const sixtyPercent =
        Array.isArray(sixtyData) && sixtyData.length > 0 ? sixtyData[0] : null;

      const total = calculateTotal(employee.evaluationData);

      // Create a new window for PDF generation
      const printWindow = window.open("", "_blank");

      const htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <title>Employee Evaluation Results - ${
            employee?.name || "Unknown"
          }</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            .header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #333; padding-bottom: 20px; }
            .section { margin-bottom: 30px; }
            .section h3 { color: #2563eb; border-bottom: 1px solid #ddd; padding-bottom: 10px; }
            .score-summary { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; margin-bottom: 20px; }
            .score-item { text-align: center; padding: 15px; background: #f8fafc; border-radius: 8px; }
            .score-value { font-size: 24px; font-weight: bold; color: #2563eb; }
            .total-score { text-align: center; margin: 30px 0; padding: 20px; background: linear-gradient(135deg, #3b82f6, #8b5cf6); color: white; border-radius: 12px; }
            .total-score h2 { margin: 0 0 10px 0; }
            .total-score .score { font-size: 48px; font-weight: bold; margin: 10px 0; }
            table { width: 100%; border-collapse: collapse; margin-top: 15px; }
            th, td { border: 1px solid #ddd; padding: 12px; text-align: left; }
            th { background-color: #f1f5f9; font-weight: bold; }
            .no-data { text-align: center; color: #6b7280; font-style: italic; padding: 20px; }
            .footer { margin-top: 40px; text-align: center; color: #6b7280; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>Employee Evaluation Results</h1>
            <h2>${employee?.name || "Unknown"}</h2>
            <p><strong>Directorate:</strong> ${
              employee?.directorate || "N/A"
            } | <strong>Team:</strong> ${employee?.team || "N/A"}</p>
            <p><strong>Date:</strong> ${new Date().toLocaleDateString()}</p>
          </div>

          <div class="section">
            <h3>60% Performance Evaluation</h3>
            ${
              sixtyPercent
                ? `
              <div class="score-summary">
                <div class="score-item">
                  <div>Raw Score</div>
                  <div class="score-value">${
                    sixtyPercent.totalResult?.toFixed(2) || "0.00"
                  }</div>
                </div>
                <div class="score-item">
                  <div>Weight</div>
                  <div class="score-value">60%</div>
                </div>
                <div class="score-item">
                  <div>Final Result</div>
                  <div class="score-value">${
                    sixtyPercent.totalResult?.toFixed(2) || "0.00"
                  }%</div>
                </div>
              </div>
              ${
                sixtyPercent.rows && sixtyPercent.rows.length > 0
                  ? `
                <table>
                  <thead>
                    <tr>
                      <th>Description</th>
                      <th>Weight</th>
                      <th>Score</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${sixtyPercent.rows
                      .map(
                        (row) => `
                      <tr>
                        <td>${row.description || row.text || "N/A"}</td>
                        <td>${row.weight || 0}%</td>
                        <td>${row.value || row.score || 0}</td>
                      </tr>
                    `
                      )
                      .join("")}
                  </tbody>
                </table>
              `
                  : '<div class="no-data">No detailed results available</div>'
              }
            `
                : '<div class="no-data">No 60% evaluation data available</div>'
            }
          </div>

          <div class="section">
            <h3>15% Directorate Evaluation</h3>
            ${
              directorate
                ? `
              <div class="score-summary">
                <div class="score-item">
                  <div>Raw Score</div>
                  <div class="score-value">${
                    directorate.rawTotal?.toFixed(2) || "0.00"
                  }</div>
                </div>
                <div class="score-item">
                  <div>Weight</div>
                  <div class="score-value">15%</div>
                </div>
                <div class="score-item">
                  <div>Final Result</div>
                  <div class="score-value">${
                    directorate.finalResult?.toFixed(2) || "0.00"
                  }%</div>
                </div>
              </div>
              ${
                directorate.competencies && directorate.competencies.length > 0
                  ? `
                <table>
                  <thead>
                    <tr>
                      <th>Competency</th>
                      <th>Weight</th>
                      <th>Score</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${directorate.competencies
                      .map(
                        (comp) => `
                      <tr>
                        <td>${comp.text || comp.description || "N/A"}</td>
                        <td>${comp.weight || 0}%</td>
                        <td>${comp.value || 0}</td>
                      </tr>
                    `
                      )
                      .join("")}
                  </tbody>
                </table>
              `
                  : '<div class="no-data">No competency details available</div>'
              }
            `
                : '<div class="no-data">No directorate evaluation data available</div>'
            }
          </div>

          <div class="section">
            <h3>15% Team Evaluation</h3>
            ${
              team
                ? `
              <div class="score-summary">
                <div class="score-item">
                  <div>Raw Score</div>
                  <div class="score-value">${
                    team.rawTotal?.toFixed(2) || "0.00"
                  }</div>
                </div>
                <div class="score-item">
                  <div>Weight</div>
                  <div class="score-value">15%</div>
                </div>
                <div class="score-item">
                  <div>Final Result</div>
                  <div class="score-value">${
                    team.finalResult?.toFixed(2) || "0.00"
                  }%</div>
                </div>
              </div>
              ${
                team.competencies && team.competencies.length > 0
                  ? `
                <table>
                  <thead>
                    <tr>
                      <th>Competency</th>
                      <th>Weight</th>
                      <th>Score</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${team.competencies
                      .map(
                        (comp) => `
                      <tr>
                        <td>${comp.text || comp.description || "N/A"}</td>
                        <td>${comp.weight || 0}%</td>
                        <td>${comp.value || 0}</td>
                      </tr>
                    `
                      )
                      .join("")}
                  </tbody>
                </table>
              `
                  : '<div class="no-data">No competency details available</div>'
              }
            `
                : '<div class="no-data">No team evaluation data available</div>'
            }
          </div>

          <div class="section">
            <h3>10% Own Result</h3>
            ${
              ownResultData
                ? `
              <div class="score-summary">
                <div class="score-item">
                  <div>Raw Score</div>
                  <div class="score-value">${
                    ownResultData.rawTotal?.toFixed(2) || "0.00"
                  }</div>
                </div>
                <div class="score-item">
                  <div>Weight</div>
                  <div class="score-value">10%</div>
                </div>
                <div class="score-item">
                  <div>Final Result</div>
                  <div class="score-value">${
                    ownResultData.finalResult?.toFixed(2) || "0.00"
                  }%</div>
                </div>
              </div>
              ${
                ownResultData.competencies &&
                ownResultData.competencies.length > 0
                  ? `
                <table>
                  <thead>
                    <tr>
                      <th>Competency</th>
                      <th>Weight</th>
                      <th>Score</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${ownResultData.competencies
                      .map(
                        (comp) => `
                      <tr>
                        <td>${comp.text || comp.description || "N/A"}</td>
                        <td>${comp.weight || 0}%</td>
                        <td>${comp.value || 0}</td>
                      </tr>
                    `
                      )
                      .join("")}
                  </tbody>
                </table>
              `
                  : '<div class="no-data">No competency details available</div>'
              }
              <p><em>Note: This is the employee's self-evaluation score.</em></p>
            `
                : '<div class="no-data">No own evaluation data available</div>'
            }
          </div>

          <div class="total-score">
            <h2>Total Evaluation Score</h2>
            <div class="score">${total.toFixed(2)}%</div>
            <p>Combined score from all evaluation components (60% + 15% + 15% + 10%)</p>
          </div>

          <div class="footer">
            <p>Generated on ${new Date().toLocaleString()}</p>
            <p>Employee Dashboard System - Directorate View</p>
          </div>
        </body>
        </html>
      `;

      printWindow.document.write(htmlContent);
      printWindow.document.close();

      // Wait for content to load then print
      printWindow.onload = function () {
        printWindow.print();
        printWindow.close();
      };
    } catch (error) {
      console.error("Error generating PDF:", error);
      alert("Error generating PDF. Please try again.");
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className=" fixed top-[20px] right-[20px] z-100 rounded-[50%] overflow-hidden">
        <img src="/logo.jpg" width={50} height={50} />
      </div>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Evaluation</h1>
      </div>
      <div>
        <div>
          {settings.evaluation ? (
            <div>
              <div className="border-t border-black"></div>
              {loading ? (
                <div className="text-center py-8">Loading employees...</div>
              ) : (
                <table className="border-collapse border border-black w-full text-sm text-center">
                  <thead>
                    <tr className="bg-gray-300">
                      <th
                        className="border border-black px-4 py-2 w-100"
                        rowSpan="2"
                      >
                        Name
                      </th>
                      <th
                        className="border border-black px-4 py-2 w-100"
                        rowSpan="2"
                      >
                        Team
                      </th>
                      <th
                        className="border border-black px-4 py-2 w-28"
                        rowSpan="2"
                      >
                        Plan(60%)
                      </th>
                      <th
                        className="border border-black px-4 py-2 w-28"
                        rowSpan="2"
                      >
                        Directorate(15%)
                      </th>
                      <th
                        className="border border-black px-4 py-2 w-28"
                        rowSpan="2"
                      >
                        Own(10%)
                      </th>
                      <th
                        className="border border-black px-4 py-2 w-28"
                        rowSpan="2"
                      >
                        Team(15%)
                      </th>
                      <th
                        className="border border-black px-4 py-2 w-28"
                        rowSpan="2"
                      >
                        Total(100%)
                      </th>
                      <th className="border border-black px-4 py-2" rowSpan="2">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {employees.length === 0 ? (
                      <tr>
                        <td
                          colSpan="8"
                          className="border border-black px-2 py-4 text-center"
                        >
                          No employees found in your directorate
                        </td>
                      </tr>
                    ) : (
                      employees.map((employee) => {
                        const evalData = employee.evaluationData;
                        const total = calculateTotal(evalData);

                        return (
                          <tr key={employee.id}>
                            <td className="border border-black px-2 py-1">
                              {employee.name}
                            </td>
                            <td className="border border-black px-2 py-1">
                              {employee.team || "N/A"}
                            </td>
                            <td className="border border-black px-2 py-1">
                              {evalData.plan60
                                ? evalData.plan60.toFixed(2)
                                : ""}
                            </td>
                            <td className="border border-black px-2 py-1">
                              {evalData.directorate15
                                ? evalData.directorate15.toFixed(2)
                                : ""}
                            </td>
                            <td className="border border-black px-2 py-1">
                              {evalData.own10 ? evalData.own10.toFixed(2) : ""}
                            </td>
                            <td className="border border-black px-2 py-1">
                              {evalData.team15
                                ? evalData.team15.toFixed(2)
                                : ""}
                            </td>
                            <td className="border border-black px-2 py-1">
                              {total > 0 ? total.toFixed(2) : ""}
                            </td>
                            <td className="border border-black px-2 py-1">
                              {evalData.hasData ? (
                                <button
                                  onClick={() => handleDetailClick(employee)}
                                  className="text-[15px] font-bold rounded-4xl bg-blue-600 text-white p-3 m-1"
                                >
                                  Detail
                                </button>
                              ) : (
                                <button
                                  onClick={() => handleSubmitClick(employee)}
                                  className="text-[15px] font-bold rounded-4xl bg-green-600 text-white p-3 m-1"
                                >
                                  Submit
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              )}
            </div>
          ) : (
            <div>not submit time</div>
          )}
        </div>
      </div>
      {/* Modal for Employee Evaluation */}
      {isopen && selectedEmployee && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-50">
          <div className="bg-white rounded-lg p-6 max-w-6xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">
                {modalType === "submit"
                  ? "Submit Evaluation"
                  : "View Evaluation"}{" "}
                for {selectedEmployee.name}
              </h2>
              <Button onClick={handleCloseModal} variant="outline" size="sm">
                <X className="h-4 w-4" />
              </Button>
            </div>

            <div className="mb-4">
              <p>
                <strong>Directorate:</strong> {selectedEmployee.directorate}
              </p>
              <p>
                <strong>Team:</strong> {selectedEmployee.team || "N/A"}
              </p>
              <p>
                <strong>Position:</strong> {selectedEmployee.position}
              </p>
            </div>

            {modalType === "submit" ? (
              <SixtyPercent
                user={selectedEmployee}
                onSave={handleEvaluationSaved}
              />
            ) : (
              <>
                <Result user={selectedEmployee} canEdit={true} />

                {/* Export Button for Detail View */}
                <div className="mt-8 text-center">
                  <Button
                    onClick={() => exportToPDF(selectedEmployee)}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 text-lg"
                    size="lg"
                  >
                    <Download className="w-5 h-5 mr-2" />
                    Export Employee Results to PDF
                  </Button>
                  <p className="text-sm text-gray-600 mt-2">
                    Download a complete PDF report of all evaluation results
                    (60% + 15% + 15% + 10%)
                  </p>
                </div>
              </>
            )}

            {modalType === "team" && (
              <div>
                <h3 className="text-lg font-semibold mb-4">
                  Team Evaluation (15%)
                </h3>
                <SixtyPercent user={selectedEmployee} evaluationType="team" />
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
