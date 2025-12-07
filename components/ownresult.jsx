"use client";
import { useMemo, useState, useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function OwnResult({ user, onSave }) {
  const [rows, setRows] = useState([
    {
      code: 1,
      text: "Owaante aanno gari owaatamaanote hasatto bade afe wonshanna uurrinsha qansootaho shqishshanno owaante gumaame, mallaada nookitanna rakkinota ikkitara loosino loossa. ",
      weight: 20,
      value: null,
    },
    {
      code: 2,
      text: "Tuqu sokko jeefisate wolootu milla ledo halamatenni  loosate noosi hasattonna gaamote miillasi irkisanno gari.",
      weight: 15,
      value: null,
    },
    {
      code: 3,
      text: "Uurrinshanita sokko, ajuujanna srnya bade afenna hateenni loosenna gale wolootaho lawisha ikkasinna umisi hasattonni rorse uurrinshate hasattora balaxo aasi deerra.",
      weight: 15,
      value: null,
    },
    {
      code: 4,
      text: "Gumulshu taje, ripoorte, tumote dawaro, qaaleguwae WKL islanchimmatenni qixxeesse amadanna xa'minanni woyte shiqisha.",
      weight: 10,
      value: null,
    },
    {
      code: 5,
      text: "Loosu kifilesinni xaaddino mixo qixxesire, jiro ragunni horonsire gumulatenni luphi yino guma marekisiise uurinshate lalichima sufe agarsiisanno deerri.",
      weight: 15,
      value: null,
    },
    {
      code: 6,
      text: "Loososi haaro tekinooloojenni irkkisate noosi wona'lishshina shiqqinosi IKOTE/ICT/ uduunne ragunni horonsirasi deerri. ",
      weight: 15,
      value: null,
    },
    {
      code: 7,
      text: "Gumulshu filqqishsha/tumote dawaro yannatenni aanna adhate noosi kakkaooshshi.",
      weight: 10,
      value: null,
    },
  ]);
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);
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
    if (user?.id) {
      fetchExistingData();
    }
  }, [user]);

  const fetchExistingData = async () => {
    try {
      const response = await fetch(
        `/api/evaluations/own-result?userId=${user.id}`
      );
      if (response.ok) {
        const data = await response.json();
        if (data && data.competencies) {
          setRows((prevRows) =>
            prevRows.map((row) => {
              const savedRow = data.competencies.find(
                (c) => c.code === row.code
              );
              return savedRow ? { ...row, value: savedRow.value } : row;
            })
          );
          setSaved(true);
        }
      }
    } catch (error) {
      console.error("Error fetching existing data:", error);
    }
  };

  const { rawTotal, final } = useMemo(() => {
    const sum = rows.reduce((acc, r) => {
      if (r.value) acc += r.weight * r.value;
      return acc;
    }, 0);
    const raw = sum / 4;
    const fin = raw * 0.1;
    return { rawTotal: raw, final: fin };
  }, [rows]);

  const setValue = (idx, v) => {
    setRows((prev) => {
      const next = [...prev];
      next[idx] = { ...next[idx], value: v };
      return next;
    });
  };

  const handleSubmit = async () => {
    if (!user?.id) return;

    setLoading(true);
    try {
      const response = await fetch("/api/evaluations/own-result", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userId: user.id,
          competencies: rows,
          rawTotal,
          finalResult: final,
        }),
      });
      fetch("/api/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: user.name,
          email: user.email,
          task: "submit own result",
        }),
      });

      if (response.ok) {
        setSaved(true);
        if (onSave) onSave();
      } else {
        console.error("Failed to save evaluation");
      }
    } catch (error) {
      console.error("Error saving evaluation:", error);
    } finally {
      setLoading(false);
    }
  };
  const handleNewEvaluation = () => {
    setRows((prev) => prev.map((row) => ({ ...row, value: null })));
    setSaved(false);
  };
  return (
    <div style={{ padding: 12 }}>
      {settings.ownEvaluation ? (
        <div>
          <table
            style={{
              borderCollapse: "collapse",
              width: "100%",
              textAlign: "center",
            }}
          >
            <thead>
              <tr>
                <th style={th}>A.k.</th>
                <th style={th}>Akatu ikkadiima bikkasincho (Competencies)</th>
                <th style={th}>Ayirimo</th>
                <th style={th}>4</th>
                <th style={th}>3</th>
                <th style={th}>2</th>
                <th style={th}>1</th>
                <th style={th}>Total</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={r.code}>
                  <td style={td}>{r.code}</td>
                  <td style={{ ...td, textAlign: "left" }}>{r.text}</td>
                  <td style={td}>{r.weight}%</td>
                  {[4, 3, 2, 1].map((opt) => (
                    <td style={td} key={opt}>
                      <input
                        type="radio"
                        name={`r${r.code}`}
                        value={opt}
                        checked={r.value === opt}
                        onChange={() => setValue(i, opt)}
                      />
                    </td>
                  ))}
                  <td style={td}>
                    {r.value ? (r.weight * r.value).toFixed(2) : ""}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div style={{ marginTop: 20, textAlign: "center" }}>
            <p style={{ fontWeight: "bold", marginBottom: 10 }}>
              Final Result (10%):{" "}
              <span style={{ color: "#2563eb" }}>{final.toFixed(2)}</span>
            </p>
            <p style={{ marginBottom: 20 }}>
              Raw Total: <span>{rawTotal.toFixed(2)}</span>
            </p>

            <Button
              onClick={handleSubmit}
              disabled={loading}
              style={{
                backgroundColor: saved ? "#10b981" : "#2563eb",
                color: "white",
                padding: "10px 20px",
                border: "none",
                borderRadius: "5px",
                cursor: loading ? "not-allowed" : "pointer",
              }}
            >
              {loading
                ? "Saving..."
                : saved
                ? "Saved ✓"
                : "Submit Own Result (10%)"}
            </Button>
            <Button
              onClick={handleNewEvaluation}
              style={{
                backgroundColor: "#f59e0b",
                color: "white",
                padding: "10px 20px",
                border: "none",
                borderRadius: "5px",
                marginLeft: "10px",
                cursor: "pointer",
              }}
            >
              New Evaluation
            </Button>
          </div>
        </div>
      ) : (
        "you can not submit own result now"
      )}
    </div>
  );
}

const th = { border: "1px solid black", padding: 6, background: "#ddd" };
const td = { border: "1px solid black", padding: 6, textAlign: "center" };
