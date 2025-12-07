"use client";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function Result({ user, canEdit = false }) {
  const [evaluations, setEvaluations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingRow, setEditingRow] = useState(null);
  const [saving, setSaving] = useState(false);
  const [feedbackLoading, setFeedbackLoading] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [isApproved, setIsApproved] = useState(false);

  useEffect(() => {
    if (user?.id) {
      fetchEvaluations();
    }
  }, [user]);

  useEffect(() => {
    const fetchFeedback = async () => {
      if (!user?.id) return;
      try {
        const res = await fetch(`/api/evaluations/feedback?userId=${user.id}`);
        if (res.ok) {
          const data = await res.json();
          if (data) {
            setFeedback(data.feedback || "");
            setIsApproved(Boolean(data.isApproved));
          }
        }
      } catch (e) {
        console.error("Failed to fetch feedback", e);
      }
    };
    fetchFeedback();
  }, [user]);

  const fetchEvaluations = async () => {
    try {
      setLoading(true);
      const sixtyResponse = await fetch(
        `/api/evaluations/sixty-percent?userId=${user.id}`
      );
      const sixtyData = await sixtyResponse.json();
      const competencyResponse = await fetch(
        `/api/evaluations/competency?userId=${user.id}`
      );
      const competencyData = await competencyResponse.json();
      const competencyList = Array.isArray(competencyData)
        ? competencyData
        : Array.isArray(competencyData?.data)
        ? competencyData.data
        : [];

      const deputy = competencyList.find(
        (c) => c.type === "deputy" && c.userId === user.id
      );
      const team = competencyList.find(
        (c) => c.type === "team" && c.userId === user.id
      );

      let ownResult = null;
      if (user.position === "director") {
        try {
          const ownResultResponse = await fetch(
            `/api/evaluations/own-result?userId=${user.id}`
          );
          if (ownResultResponse.ok) {
            ownResult = await ownResultResponse.json();
          }
        } catch (error) {
          console.error("Error fetching own result:", error);
        }
      }
      const isDirectorEvaluation =
        deputy !== undefined || user.position === "director";
      const firstSixty =
        Array.isArray(sixtyData) && sixtyData.length > 0 ? sixtyData[0] : null;

      const combinedOne = {
        id: firstSixty?.id ?? `${user.id}-summary`,
        userId: user.id,
        userName: user.name,
        directorate: user.directorate,
        team: user.team,
        createdAt: firstSixty?.createdAt ?? new Date().toISOString(),
        sixtyPercent: firstSixty
          ? {
              totalResult: firstSixty.totalResult,
              rows: firstSixty.rows ?? [],
            }
          : { totalResult: null, rows: [] },

        deputyEvaluation: deputy
          ? {
              id: deputy.id,
              rawTotal: deputy.rawTotal,
              finalResult: deputy.finalResult,
              competencies: deputy.competencies ?? [],
            }
          : null,
        teamEvaluation: team
          ? {
              id: team.id,
              rawTotal: team.rawTotal,
              finalResult: team.finalResult,
              competencies: team.competencies ?? [],
            }
          : null,
        ownResult: ownResult,
        isDirectorEvaluation: isDirectorEvaluation,
      };

      setEvaluations([combinedOne]);
    } catch (error) {
      console.error("Error fetching evaluations:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (evaluation) => {
    setEditingRow({ ...evaluation });
  };

  const handleSave = async () => {
    if (!editingRow) return;

    try {
      setSaving(true);

      // Update sixty percent evaluation
      if (editingRow.sixtyPercent) {
        await fetch(`/api/evaluations/sixty-percent/${editingRow.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            totalResult: editingRow.sixtyPercent.totalResult,
            rows: editingRow.sixtyPercent.rows,
          }),
        });
      }

      // Update deputy evaluation
      if (editingRow.deputyEvaluation) {
        const deputyMetrics = computeCompetencyMetrics(
          editingRow.deputyEvaluation,
          0.15
        );
        await fetch(
          `/api/evaluations/competency/${editingRow.deputyEvaluation.id}`,
          {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              rawTotal: deputyMetrics.rawTotal,
              finalResult: deputyMetrics.finalResult,
              competencies: editingRow.deputyEvaluation.competencies,
            }),
          }
        );
      }

      // Update team evaluation
      if (editingRow.teamEvaluation) {
        const teamMetrics = computeCompetencyMetrics(
          editingRow.teamEvaluation,
          0.15
        );
        await fetch(
          `/api/evaluations/competency/${editingRow.teamEvaluation.id}`,
          {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              rawTotal: teamMetrics.rawTotal,
              finalResult: teamMetrics.finalResult,
              competencies: editingRow.teamEvaluation.competencies,
            }),
          }
        );
      }

      setEditingRow(null);
      fetchEvaluations();
    } catch (error) {
      console.error("Error saving evaluation:", error);
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setEditingRow(null);
  };

  const handleInputChange = (field, value) => {
    if (editingRow) {
      setEditingRow((prev) => ({
        ...prev,
        [field]: value,
      }));
    }
  };

  const handleCompetencyChange = (type, field, value) => {
    if (editingRow) {
      setEditingRow((prev) => ({
        ...prev,
        [`${type}Evaluation`]: {
          ...prev[`${type}Evaluation`],
          [field]: value,
        },
      }));
    }
  };

  const handleDeputyCompetencyChange = (field, value) => {
    if (editingRow) {
      setEditingRow((prev) => ({
        ...prev,
        deputyEvaluation: {
          ...prev.deputyEvaluation,
          [field]: value,
        },
      }));
    }
  };

  const computeCompetencyMetrics = (competencyEval, weightFactor = 0.15) => {
    if (!competencyEval || !Array.isArray(competencyEval.competencies)) {
      return { rawTotal: 0, finalResult: 0 };
    }
    const sum = competencyEval.competencies.reduce((acc, r) => {
      const weight = Number(r.weight) || 0;
      const value = Number(r.value) || 0;
      if (value) acc += weight * value;
      return acc;
    }, 0);
    const rawTotal = sum / 4;
    const finalResult = rawTotal * weightFactor;
    return { rawTotal, finalResult };
  };

  const handleAccept = async () => {
    if (!user?.id) return;
    try {
      setFeedbackLoading(true);
      const res = await fetch("/api/evaluations/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user.id,
          feedback,
          isApproved: true,
          approvedBy: user.name || "employee",
        }),
      });
      if (res.ok) {
        setIsApproved(true);
      }
    } catch (e) {
      console.error("Error accepting evaluation", e);
    } finally {
      setFeedbackLoading(false);
    }
  };

  const handleSubmitFeedback = async () => {
    if (!user?.id) return;
    try {
      setFeedbackLoading(true);
      const res = await fetch("/api/evaluations/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user.id,
          feedback,
          isApproved,
        }),
      });
      if (!res.ok) {
        console.error("Failed to submit feedback");
      }
    } catch (e) {
      console.error("Error submitting feedback", e);
    } finally {
      setFeedbackLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ padding: 20, textAlign: "center" }}>
        Loading evaluations...
      </div>
    );
  }

  if (evaluations.length === 0) {
    return (
      <div style={{ padding: 20, textAlign: "center" }}>
        No evaluations found.
      </div>
    );
  }

  return (
    <div style={{ padding: 20 }}>
      <div className="flex justify-between items-center mb-4">
        <h1 style={{ marginBottom: 20 }}>
          {evaluations[0]?.isDirectorEvaluation
            ? "Director Evaluation Results"
            : "Employee Evaluation Results"}
        </h1>
        {canEdit &&
          (editingRow ? (
            <div className="flex gap-2">
              <Button onClick={handleSave} disabled={saving}>
                {saving ? "Saving..." : "Save Changes"}
              </Button>
              <Button onClick={handleCancel} variant="outline">
                Cancel
              </Button>
            </div>
          ) : (
            <Button onClick={() => handleEdit(evaluations[0])}>
              Edit Evaluation
            </Button>
          ))}
      </div>

      {/* Approval/Feedback banner */}
      <div className="mb-4">
        {isApproved ? (
          <div className="p-3 rounded bg-green-100 text-green-800 font-medium">
            Accepted
          </div>
        ) : (
          <div></div>
        )}
        {canEdit && (
          <div className="mt-2 p-3 rounded border border-gray-200 text-sm bg-white">
            <div className="font-semibold mb-1">
              {evaluations[0]?.isDirectorEvaluation
                ? "Director feedback"
                : "Employee feedback"}
            </div>
            <div className="whitespace-pre-wrap text-gray-800">
              {feedback || "No feedback provided."}
            </div>
          </div>
        )}
      </div>

      {evaluations.map((evaluation) => (
        <div
          key={evaluation.id}
          style={{
            marginBottom: 30,
            border: "1px solid #ddd",
            padding: 20,
            borderRadius: 8,
          }}
        >
          <h2>Evaluation by {evaluation.userName}</h2>
          <p>
            <strong>Directorate:</strong> {evaluation.directorate}
          </p>
          <p>
            <strong>Date:</strong>{" "}
            {new Date(evaluation.createdAt).toLocaleDateString()}
          </p>

          <div style={{ marginTop: 20 }}>
            <h3>60% Performance Evaluation</h3>
            <p>
              <strong>Total Result:</strong>
              {editingRow?.id === evaluation.id ? (
                <Input
                  type="number"
                  step="0.01"
                  value={editingRow.sixtyPercent.totalResult || ""}
                  onChange={(e) =>
                    handleInputChange("sixtyPercent", {
                      ...editingRow.sixtyPercent,
                      totalResult: parseFloat(e.target.value) || 0,
                    })
                  }
                  style={{
                    width: 100,
                    display: "inline-block",
                    marginLeft: 10,
                  }}
                />
              ) : (
                evaluation.sixtyPercent.totalResult?.toFixed(2)
              )}
            </p>

            <table
              style={{
                borderCollapse: "collapse",
                width: "100%",
                marginTop: 10,
              }}
            >
              <thead>
                <tr>
                  <th style={th}>Code</th>
                  <th style={th}>Description</th>
                  <th style={th}>Planned</th>
                  <th style={th}>Achieved</th>
                  <th style={th}>Weight</th>
                  <th style={th}>Percentage</th>
                  <th style={th}>Result</th>
                </tr>
              </thead>
              <tbody>
                {evaluation.sixtyPercent.rows.map((row) => (
                  <tr key={row.id}>
                    <td style={td}>{row.code}</td>
                    <td style={{ ...td, textAlign: "left" }}>
                      {row.description}
                    </td>
                    <td style={td}>{row.planned}</td>
                    <td style={td}>{row.achieved}</td>
                    <td style={td}>{row.weight}</td>
                    <td style={td}>{row.percentage?.toFixed(2)}</td>
                    <td style={td}>{row.result?.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {evaluation.deputyEvaluation && (
            <div style={{ marginTop: 20 }}>
              <h3>Deputy Competency Evaluation (15%)</h3>
              {!canEdit && (
                <div style={{ margin: "10px 0" }}>
                  <textarea
                    value={feedback}
                    onChange={(e) => setFeedback(e.target.value)}
                    placeholder="Write feedback for your deputy..."
                    style={{
                      width: "100%",
                      minHeight: 80,
                      border: "1px solid #ccc",
                      borderRadius: 6,
                      padding: 8,
                    }}
                  />
                  <div style={{ marginTop: 8, display: "flex", gap: 8 }}>
                    <Button
                      onClick={handleSubmitFeedback}
                      disabled={feedbackLoading}
                      variant="outline"
                    >
                      {feedbackLoading ? "Submitting..." : "Submit Feedback"}
                    </Button>
                    <Button
                      onClick={handleAccept}
                      disabled={feedbackLoading || isApproved}
                    >
                      {isApproved ? "Accepted ✓" : "Accept Result"}
                    </Button>
                  </div>
                </div>
              )}
              {(() => {
                const metrics =
                  editingRow?.id === evaluation.id
                    ? computeCompetencyMetrics(
                        editingRow.deputyEvaluation,
                        0.15
                      )
                    : computeCompetencyMetrics(
                        evaluation.deputyEvaluation,
                        0.15
                      );
                return (
                  <div>
                    <p>
                      <strong>Raw Total:</strong> {metrics.rawTotal.toFixed(2)}
                    </p>
                    <p>
                      <strong>Final Result:</strong>{" "}
                      {metrics.finalResult.toFixed(2)}
                    </p>
                  </div>
                );
              })()}

              <table
                style={{
                  borderCollapse: "collapse",
                  width: "100%",
                  marginTop: 10,
                }}
              >
                <thead>
                  <tr>
                    <th style={th}>Code</th>
                    <th style={th}>Competency</th>
                    <th style={th}>Weight</th>
                    <th style={th}>4</th>
                    <th style={th}>3</th>
                    <th style={th}>2</th>
                    <th style={th}>1</th>
                    <th style={th}>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {(editingRow?.id === evaluation.id
                    ? editingRow.deputyEvaluation.competencies
                    : evaluation.deputyEvaluation.competencies
                  ).map((comp) => {
                    const value = comp.value || null;
                    const totalCell = value
                      ? (((comp.weight || 0) * value) / 4).toFixed(2)
                      : "";
                    const onSelect = (v) => {
                      if (editingRow?.id !== evaluation.id) return;
                      const updated =
                        editingRow.deputyEvaluation.competencies.map((c) =>
                          c.id === comp.id ? { ...c, value: v } : c
                        );
                      handleDeputyCompetencyChange("competencies", updated);
                    };
                    return (
                      <tr key={comp.id}>
                        <td style={td}>{comp.code}</td>
                        <td style={{ ...td, textAlign: "left" }}>
                          {comp.description}
                        </td>
                        <td style={td}>{comp.weight}%</td>
                        {[4, 3, 2, 1].map((opt) => (
                          <td style={td} key={opt}>
                            {editingRow?.id === evaluation.id ? (
                              <input
                                type="radio"
                                name={`deputy-${comp.id}`}
                                value={opt}
                                checked={value === opt}
                                onChange={() => onSelect(opt)}
                              />
                            ) : value === opt ? (
                              "✓"
                            ) : (
                              ""
                            )}
                          </td>
                        ))}
                        <td style={td}>{totalCell}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {evaluation.teamEvaluation && (
            <div style={{ marginTop: 20 }}>
              <h3>Team Competency Evaluation (15%)</h3>
              {(() => {
                const metrics =
                  editingRow?.id === evaluation.id
                    ? computeCompetencyMetrics(editingRow.teamEvaluation, 0.15)
                    : computeCompetencyMetrics(evaluation.teamEvaluation, 0.15);
                return (
                  <div>
                    <p>
                      <strong>Raw Total:</strong> {metrics.rawTotal.toFixed(2)}
                    </p>
                    <p>
                      <strong>Final Result:</strong>{" "}
                      {metrics.finalResult.toFixed(2)}
                    </p>
                  </div>
                );
              })()}

              <table
                style={{
                  borderCollapse: "collapse",
                  width: "100%",
                  marginTop: 10,
                }}
              >
                <thead>
                  <tr>
                    <th style={th}>Code</th>
                    <th style={th}>Competency</th>
                    <th style={th}>Weight</th>
                    <th style={th}>4</th>
                    <th style={th}>3</th>
                    <th style={th}>2</th>
                    <th style={th}>1</th>
                    <th style={th}>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {(editingRow?.id === evaluation.id
                    ? editingRow.teamEvaluation.competencies
                    : evaluation.teamEvaluation.competencies
                  ).map((comp) => {
                    const value = comp.value || null;
                    const totalCell = value
                      ? (((comp.weight || 0) * value) / 4).toFixed(2)
                      : "";
                    const onSelect = (v) => {
                      if (editingRow?.id !== evaluation.id) return;
                      const updated =
                        editingRow.teamEvaluation.competencies.map((c) =>
                          c.id === comp.id ? { ...c, value: v } : c
                        );
                      handleCompetencyChange("team", "competencies", updated);
                    };
                    return (
                      <tr key={comp.id}>
                        <td style={td}>{comp.code}</td>
                        <td style={{ ...td, textAlign: "left" }}>
                          {comp.description}
                        </td>
                        <td style={td}>{comp.weight}%</td>
                        {[4, 3, 2, 1].map((opt) => (
                          <td style={td} key={opt}>
                            {editingRow?.id === evaluation.id ? (
                              <input
                                type="radio"
                                name={`team-${comp.id}`}
                                value={opt}
                                checked={value === opt}
                                onChange={() => onSelect(opt)}
                              />
                            ) : value === opt ? (
                              "✓"
                            ) : (
                              ""
                            )}
                          </td>
                        ))}
                        <td style={td}>{totalCell}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {evaluation.ownResult && (
            <div style={{ marginTop: 20 }}>
              <h3>Own Result (10%)</h3>
              <div style={{ marginBottom: 10 }}>
                <p>
                  <strong>Raw Total:</strong>{" "}
                  {evaluation.ownResult.rawTotal?.toFixed(2) || "0.00"}
                </p>
                <p>
                  <strong>Final Result:</strong>{" "}
                  {evaluation.ownResult.finalResult?.toFixed(2) || "0.00"}%
                </p>
                <p>
                  <em>Note: This is the director's self-evaluation score.</em>
                </p>
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

const th = {
  border: "1px solid black",
  padding: 8,
  background: "#f0f0f0",
  textAlign: "center",
};
const td = { border: "1px solid black", padding: 8, textAlign: "center" };
