"use client";

import { useEffect, useState } from "react";
import ResultEmployee from "../../../components/resultEmployee";
import OwnResult from "../../../components/ownresult";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Download } from "lucide-react";

export default function EmployEvaluationPage() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeCard, setActiveCard] = useState("summary");
  const [evaluationData, setEvaluationData] = useState({
    sixtyPercent: null,
    directorate: null,
    team: null,
    ownResult: null,
  });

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
          const data = await res.json();
          setUser(data);
        }
      } catch (e) {
        console.error("Failed to load user", e);
      } finally {
        setLoading(false);
      }
    };
    fetchUser();
  }, []);

  useEffect(() => {
    if (user?.id) {
      fetchEvaluationData();
    }
  }, [user]);

  const fetchEvaluationData = async () => {
    try {
      // Fetch sixty percent evaluations
      const sixtyResponse = await fetch(
        `/api/evaluations/sixty-percent?userId=${user.id}`
      );
      const sixtyData = await sixtyResponse.json();

      // Fetch competency evaluations (directorate and team)
      const competencyResponse = await fetch(
        `/api/evaluations/competency?userId=${user.id}`
      );
      const competencyData = await competencyResponse.json();
      const competencyList = Array.isArray(competencyData)
        ? competencyData
        : Array.isArray(competencyData?.data)
        ? competencyData.data
        : [];

      const directorate = competencyList.find(
        (c) =>
          (c.type === "directorate" || c.type === "Directorate") &&
          c.userId === user.id
      );
      const team = competencyList.find(
        (c) => (c.type === "team" || c.type === "Team") && c.userId === user.id
      );

      // Fetch own result
      const ownResultResponse = await fetch(
        `/api/evaluations/own-result?userId=${user.id}`
      );
      const ownResultData = ownResultResponse.ok
        ? await ownResultResponse.json()
        : null;

      setEvaluationData({
        sixtyPercent:
          Array.isArray(sixtyData) && sixtyData.length > 0
            ? sixtyData[0]
            : null,
        directorate: directorate,
        team: team,
        ownResult: ownResultData,
      });
      fetch("/api/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: user.name,
          email: user.email,
          task: "employ watch own all result",
        }),
      });
    } catch (error) {
      console.error("Error fetching evaluation data:", error);
    }
  };

  const getScoreDisplay = (data, type) => {
    if (!data) return "No Data";

    switch (type) {
      case "sixty":
        // For 60% performance, totalResult is already the final score, just multiply by 0.60
        return data.totalResult ? `${data.totalResult.toFixed(2)}%` : "No Data";
      case "directorate":
        // For 15% directorate, finalResult is the raw score, multiply by 0.15
        return data.finalResult ? `${data.finalResult.toFixed(2)}%` : "No Data";
      case "team":
        // For 15% team, finalResult is the raw score, multiply by 0.15
        return data.finalResult ? `${data.finalResult.toFixed(2)}%` : "No Data";
      case "own":
        // For 10% own result, finalResult is already the weighted score
        return data.finalResult ? `${data.finalResult.toFixed(2)}%` : "No Data";
      default:
        return "No Data";
    }
  };

  const getTotalScore = () => {
    let total = 0;
    if (evaluationData.sixtyPercent?.totalResult) {
      total += evaluationData.sixtyPercent.totalResult;
    }
    if (evaluationData.directorate?.finalResult) {
      total += evaluationData.directorate.finalResult;
    }
    if (evaluationData.team?.finalResult) {
      total += evaluationData.team.finalResult;
    }
    if (evaluationData.ownResult?.finalResult) {
      // ownResult.finalResult is already the weighted 10% score
      total += evaluationData.ownResult.finalResult;
    }
    return total.toFixed(2);
  };

  const exportToPDF = () => {
    // Create a new window for PDF generation
    fetch("/api/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: user.name,
        email: user.email,
        task: "employee export own result",
      }),
    });
    const printWindow = window.open("", "_blank");

    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Employee Evaluation Results - ${user?.name || "Unknown"}</title>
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
          <h2>${user?.name || "Unknown"}</h2>
          <p><strong>Directorate:</strong> ${
            user?.directorate || "N/A"
          } | <strong>Team:</strong> ${user?.team || "N/A"}</p>
          <p><strong>Date:</strong> ${new Date().toLocaleDateString()}</p>
        </div>

        <div class="section">
          <h3>60% Performance Evaluation</h3>
          ${
            evaluationData.sixtyPercent
              ? `
            <div class="score-summary">
              <div class="score-item">
                <div>Raw Score</div>
                <div class="score-value">${
                  evaluationData.sixtyPercent.totalResult?.toFixed(2) || "0.00"
                }</div>
              </div>
              <div class="score-item">
                <div>Weight</div>
                <div class="score-value">60%</div>
              </div>
              <div class="score-item">
                <div>Final Result</div>
                <div class="score-value">${getScoreDisplay(
                  evaluationData.sixtyPercent,
                  "sixty"
                )}</div>
              </div>
            </div>
            ${
              evaluationData.sixtyPercent.rows &&
              evaluationData.sixtyPercent.rows.length > 0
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
                  ${evaluationData.sixtyPercent.rows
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
            evaluationData.directorate
              ? `
            <div class="score-summary">
              <div class="score-item">
                <div>Raw Score</div>
                <div class="score-value">${
                  evaluationData.directorate.rawTotal?.toFixed(2) || "0.00"
                }</div>
              </div>
              <div class="score-item">
                <div>Weight</div>
                <div class="score-value">15%</div>
              </div>
              <div class="score-item">
                <div>Final Result</div>
                <div class="score-value">${getScoreDisplay(
                  evaluationData.directorate,
                  "directorate"
                )}</div>
              </div>
            </div>
            ${
              evaluationData.directorate.competencies &&
              evaluationData.directorate.competencies.length > 0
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
                  ${evaluationData.directorate.competencies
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
            evaluationData.team
              ? `
            <div class="score-summary">
              <div class="score-item">
                <div>Raw Score</div>
                <div class="score-value">${
                  evaluationData.team.rawTotal?.toFixed(2) || "0.00"
                }</div>
              </div>
              <div class="score-item">
                <div>Weight</div>
                <div class="score-value">15%</div>
              </div>
              <div class="score-item">
                <div>Final Result</div>
                <div class="score-value">${getScoreDisplay(
                  evaluationData.team,
                  "team"
                )}</div>
              </div>
            </div>
            ${
              evaluationData.team.competencies &&
              evaluationData.team.competencies.length > 0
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
                  ${evaluationData.team.competencies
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
            evaluationData.ownResult
              ? `
            <div class="score-summary">
              <div class="score-item">
                <div>Raw Score</div>
                <div class="score-value">${
                  evaluationData.ownResult.rawTotal?.toFixed(2) || "0.00"
                }</div>
              </div>
              <div class="score-item">
                <div>Weight</div>
                <div class="score-value">10%</div>
              </div>
              <div class="score-item">
                <div>Final Result</div>
                <div class="score-value">${getScoreDisplay(
                  evaluationData.ownResult,
                  "own"
                )}</div>
              </div>
            </div>
            ${
              evaluationData.ownResult.competencies &&
              evaluationData.ownResult.competencies.length > 0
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
                  ${evaluationData.ownResult.competencies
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
            <p><em>Note: This is your self-evaluation. The score is automatically calculated as 10% of your raw total score.</em></p>
          `
              : '<div class="no-data">No own evaluation data available</div>'
          }
        </div>

        <div class="total-score">
          <h2>Total Evaluation Score</h2>
          <div class="score">${getTotalScore()}%</div>
          <p>Combined score from all evaluation components</p>
        </div>

        <div class="footer">
          <p>Generated on ${new Date().toLocaleString()}</p>
          <p>Employee Dashboard System</p>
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
  };

  const renderContent = () => {
    switch (activeCard) {
      case "sixty":
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">60% - Performance Results</h3>
            {evaluationData.sixtyPercent ? (
              <div className="bg-white rounded-lg shadow p-4">
                <div className="grid grid-cols-3 gap-4 mb-4">
                  <div>
                    <span className="font-medium">Raw Score: </span>
                    <span className="text-blue-600 font-bold">
                      {evaluationData.sixtyPercent.totalResult?.toFixed(2)}
                    </span>
                  </div>
                  <div>
                    <span className="font-medium">Weight: </span>
                    <span className="text-purple-600 font-bold">60%</span>
                  </div>
                  <div>
                    <span className="font-medium">Final Result: </span>
                    <span className="text-green-600 font-bold">
                      {getScoreDisplay(evaluationData.sixtyPercent, "sixty")}
                    </span>
                  </div>
                </div>
                {evaluationData.sixtyPercent.rows &&
                evaluationData.sixtyPercent.rows.length > 0 ? (
                  <table className="w-full border-collapse border border-gray-300">
                    <thead>
                      <tr className="bg-gray-100">
                        <th className="border border-gray-300 p-2 text-left">
                          Description
                        </th>
                        <th className="border border-gray-300 p-2 text-center">
                          Weight
                        </th>
                        <th className="border border-gray-300 p-2 text-center">
                          Score
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {evaluationData.sixtyPercent.rows.map((row, index) => (
                        <tr key={index}>
                          <td className="border border-gray-300 p-2">
                            {row.description || row.text}
                          </td>
                          <td className="border border-gray-300 p-2 text-center">
                            {row.weight}%
                          </td>
                          <td className="border border-gray-300 p-2 text-center">
                            {row.value || row.score || 0}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <p className="text-gray-500 text-center py-4">
                    No detailed results available
                  </p>
                )}
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-gray-500 mb-4">
                  No 60% evaluation data available
                </p>
                <Button variant="outline">Add Evaluation</Button>
              </div>
            )}
          </div>
        );

      case "directorate":
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">
              15% - Directorate Evaluation
            </h3>
            {evaluationData.directorate ? (
              <div className="bg-white rounded-lg shadow p-4">
                <div className="grid grid-cols-3 gap-4 mb-4">
                  <div>
                    <span className="font-medium">Raw Score: </span>
                    <span className="text-blue-600 font-bold">
                      {evaluationData.directorate.finalResult?.toFixed(2)}
                    </span>
                  </div>
                  <div>
                    <span className="font-medium">Weight: </span>
                    <span className="text-purple-600 font-bold">15%</span>
                  </div>
                  <div>
                    <span className="font-medium">Final Result: </span>
                    <span className="text-green-600 font-bold">
                      {getScoreDisplay(
                        evaluationData.directorate,
                        "directorate"
                      )}
                    </span>
                  </div>
                </div>
                {evaluationData.directorate.competencies &&
                evaluationData.directorate.competencies.length > 0 ? (
                  <table className="w-full border-collapse border border-gray-300">
                    <thead>
                      <tr className="bg-gray-100">
                        <th className="border border-gray-300 p-2 text-left">
                          Competency
                        </th>
                        <th className="border border-gray-300 p-2 text-center">
                          Weight
                        </th>
                        <th className="border border-gray-300 p-2 text-center">
                          Score
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {evaluationData.directorate.competencies.map(
                        (comp, index) => (
                          <tr key={index}>
                            <td className="border border-gray-300 p-2">
                              {comp.text || comp.description}
                            </td>
                            <td className="border border-gray-300 p-2 text-center">
                              {comp.weight}%
                            </td>
                            <td className="border border-gray-300 p-2 text-center">
                              {comp.value || 0}
                            </td>
                          </tr>
                        )
                      )}
                    </tbody>
                  </table>
                ) : (
                  <p className="text-gray-500 text-center py-4">
                    No competency details available
                  </p>
                )}
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-gray-500 mb-4">
                  No directorate evaluation data available
                </p>
                <Button variant="outline">Add Evaluation</Button>
              </div>
            )}
          </div>
        );

      case "team":
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">15% - Team Evaluation</h3>
            {evaluationData.team ? (
              <div className="bg-white rounded-lg shadow p-4">
                <div className="grid grid-cols-3 gap-4 mb-4">
                  <div>
                    <span className="font-medium">Raw Score: </span>
                    <span className="text-blue-600 font-bold">
                      {evaluationData.team.finalResult?.toFixed(2)}
                    </span>
                  </div>
                  <div>
                    <span className="font-medium">Weight: </span>
                    <span className="text-purple-600 font-bold">15%</span>
                  </div>
                  <div>
                    <span className="font-medium">Final Result: </span>
                    <span className="text-green-600 font-bold">
                      {getScoreDisplay(evaluationData.team, "team")}
                    </span>
                  </div>
                </div>
                {evaluationData.team.competencies &&
                evaluationData.team.competencies.length > 0 ? (
                  <table className="w-full border-collapse border border-gray-300">
                    <thead>
                      <tr className="bg-gray-100">
                        <th className="border border-gray-300 p-2 text-left">
                          Competency
                        </th>
                        <th className="border border-gray-300 p-2 text-center">
                          Weight
                        </th>
                        <th className="border border-gray-300 p-2 text-center">
                          Score
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {evaluationData.team.competencies.map((comp, index) => (
                        <tr key={index}>
                          <td className="border border-gray-300 p-2">
                            {comp.text || comp.description}
                          </td>
                          <td className="border border-gray-300 p-2 text-center">
                            {comp.weight}%
                          </td>
                          <td className="border border-gray-300 p-2 text-center">
                            {comp.value || 0}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <p className="text-gray-500 text-center py-4">
                    No competency details available
                  </p>
                )}
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-gray-500 mb-4">
                  No team evaluation data available
                </p>
                <Button variant="outline">Add Evaluation</Button>
              </div>
            )}
          </div>
        );

      case "own":
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">10% - Own Result</h3>

            {/* Score Summary */}
            {evaluationData.ownResult && (
              <div className="bg-white rounded-lg shadow p-4 mb-4">
                <div className="grid grid-cols-3 gap-4 mb-4">
                  <div>
                    <span className="font-medium">Raw Score: </span>
                    <span className="text-blue-600 font-bold">
                      {evaluationData.ownResult.rawTotal?.toFixed(2)}
                    </span>
                  </div>
                  <div>
                    <span className="font-medium">Weight: </span>
                    <span className="text-purple-600 font-bold">10%</span>
                  </div>
                  <div>
                    <span className="font-medium">Final Result: </span>
                    <span className="text-green-600 font-bold">
                      {getScoreDisplay(evaluationData.ownResult, "own")}
                    </span>
                  </div>
                </div>
                <p className="text-sm text-gray-600">
                  <strong>Note:</strong> This is your self-evaluation. The score
                  is automatically calculated as 10% of your raw total score.
                </p>
              </div>
            )}

            <OwnResult user={user} onSave={fetchEvaluationData} />
          </div>
        );

      default:
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Evaluation Summary</h3>
            <ResultEmployee user={user} canEdit={false} />

            {/* Export Button */}
            <div className="mt-8 text-center">
              <Button
                onClick={exportToPDF}
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 text-lg"
                size="lg"
              >
                <Download className="w-5 h-5 mr-2" />
                Export Results to PDF
              </Button>
              <p className="text-sm text-gray-600 mt-2">
                Download a complete PDF report of all your evaluation results
              </p>
            </div>
          </div>
        );
    }
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="text-center py-8">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="p-6">
        <div className="text-center py-8">No user session found.</div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className=" fixed top-[20px] right-[20px] z-100 rounded-[50%] overflow-hidden">
        <img src="/logo.jpg" width={50} height={50} />
      </div>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">
          Employee Evaluation Dashboard
        </h1>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card
          className={`cursor-pointer transition-all ${
            activeCard === "sixty" ? "ring-2 ring-blue-500 bg-blue-50" : ""
          }`}
          onClick={() => setActiveCard("sixty")}
        >
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-gray-600">
              60% Performance
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {getScoreDisplay(evaluationData.sixtyPercent, "sixty")}
            </div>
            <Badge
              variant={evaluationData.sixtyPercent ? "default" : "secondary"}
              className="mt-2"
            >
              {evaluationData.sixtyPercent ? "Available" : "No Data"}
            </Badge>
          </CardContent>
        </Card>

        <Card
          className={`cursor-pointer transition-all ${
            activeCard === "directorate"
              ? "ring-2 ring-blue-500 bg-blue-50"
              : ""
          }`}
          onClick={() => setActiveCard("directorate")}
        >
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-gray-600">
              15% Directorate
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {getScoreDisplay(evaluationData.directorate, "directorate")}
            </div>
            <Badge
              variant={evaluationData.directorate ? "default" : "secondary"}
              className="mt-2"
            >
              {evaluationData.directorate ? "Available" : "No Data"}
            </Badge>
          </CardContent>
        </Card>

        <Card
          className={`cursor-pointer transition-all ${
            activeCard === "team" ? "ring-2 ring-blue-500 bg-blue-50" : ""
          }`}
          onClick={() => setActiveCard("team")}
        >
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-gray-600">15% Team</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">
              {getScoreDisplay(evaluationData.team, "team")}
            </div>
            <Badge
              variant={evaluationData.team ? "default" : "secondary"}
              className="mt-2"
            >
              {evaluationData.team ? "Available" : "No Data"}
            </Badge>
          </CardContent>
        </Card>

        <Card
          className={`cursor-pointer transition-all ${
            activeCard === "own" ? "ring-2 ring-blue-500 bg-blue-50" : ""
          }`}
          onClick={() => setActiveCard("own")}
        >
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-gray-600">
              10% Own Result
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">
              {getScoreDisplay(evaluationData.ownResult, "own")}
            </div>
            <Badge
              variant={evaluationData.ownResult ? "default" : "secondary"}
              className="mt-2"
            >
              {evaluationData.ownResult ? "Available" : "No Data"}
            </Badge>
          </CardContent>
        </Card>
      </div>

      {/* Total Score Display */}
      <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg p-6 text-white">
        <div className="text-center">
          <h2 className="text-xl font-semibold mb-2">Total Evaluation Score</h2>
          <div className="text-4xl font-bold">{getTotalScore()}%</div>
          <p className="text-blue-100 mt-2">
            Combined score from all evaluation components
          </p>
        </div>
      </div>
      {/* Navigation Tabs */}
      <div className="flex space-x-2 border-b border-gray-200">
        <Button
          variant={activeCard === "summary" ? "default" : "ghost"}
          onClick={() => setActiveCard("summary")}
          className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary"
        >
          Summary
        </Button>
        <Button
          variant={activeCard === "sixty" ? "default" : "ghost"}
          onClick={() => setActiveCard("sixty")}
          className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary"
        >
          60% Performance
        </Button>
        <Button
          variant={activeCard === "directorate" ? "default" : "ghost"}
          onClick={() => setActiveCard("directorate")}
          className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary"
        >
          15% Directorate
        </Button>
        <Button
          variant={activeCard === "team" ? "default" : "ghost"}
          onClick={() => setActiveCard("team")}
          className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary"
        >
          15% Team
        </Button>
        <Button
          variant={activeCard === "own" ? "default" : "ghost"}
          onClick={() => setActiveCard("own")}
          className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary"
        >
          10% Own Result
        </Button>
      </div>

      {/* Content Area */}
      <div className="bg-gray-50 rounded-lg p-6">{renderContent()}</div>
    </div>
  );
}
