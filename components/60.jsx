"use client";
import { useMemo, useState,} from "react";

export default function SixtyPercent({ user, evaluationType = "all" }) {
  const [rows, setRows] = useState([
    { code: "1.1.1", desc: "BSC akatinni fizikaale diru mixo qixxessa", A: 1, B: 1, weight: 10 },
    { code: "1.1.2", desc: "Yanna agadhitino Faynashaale diru mixo qixxeessa", A: 1, B: 1, weight: 10 },
    { code: "1.1.3", desc: "Qixxabino mixo dirunni wirro la'a (kalassa)", A: 1, B: 1, weight: 5 },
    { code: "1.1.4", desc: "Yanna agadhitinota giddo loosu harunsonna keeno assa", A: 4, B: 4, weight: 5 },
    { code: "1.1.5", desc: "Yanna agadhitinota bocu boci ripoorite (jeefishsha)", A: 4, B: 4, weight: 9 },
    { code: "1.1.6", desc: "Yanna agadhitinota mixote jeefishshi haruniso keennona", A: 4, B: 4, weight: 4 },
    { code: "1.1.7", desc: "Uurrinshate tajete amadooshshe tekinoloojete", A: 100, B: 97, weight: 2 },

    { code: "1.2.1", desc: "Woshamaanchimmate uurrinsha mixo ejensete", A: 2, B: 2, weight: 5 },
    { code: "1.2.2", desc: "Bocu bocunni woshammanchimmate uurrinsha", A: 4, B: 4, weight: 5 },
    { code: "1.2.3", desc: "Zonnate/Woraddate mixo Ejensete", A: 1, B: 1, weight: 5 },
    { code: "1.2.4", desc: "Zonnate/woraddate ledo mixote gumulsha", A: 2, B: 1, weight: 3 },
    { code: "1.2.5", desc: "Zonnate/Quchummate yannilaancho loosu", A: 4, B: 4, weight: 4 },
    { code: "1.2.6", desc: "Ejensete ,Woraddatenna Quchummate ogeeyera", A: 150, B: 200, weight: 2 },

    { code: "1.3.1", desc: "Bajeettete horoonisira harunsanna keena assa", A: 4, B: 4, weight: 7 },
    { code: "1.3.2", desc: "Sekiterete baajeette garunni illachinshoonni", A: 100, B: 100, weight: 6 },
    { code: "1.3.3", desc: "Looso harinsanni bajeette horoonsira", A: 4, B: 4, weight: 6 },
    { code: "1.3.4", desc: "Looso harinsanni bajeette horoonsira (soorisha)", A: 100, B: 100, weight: 5 },
    { code: "1.3.5", desc: "Kaapitale pirojekite fizikale loosa", A: 4, B: 4, weight: 3 },
    { code: "1.3.6", desc: "Kaapitaale pirojekite baajeette horoonsira", A: 4, B: 4, weight: 3 },

    { code: "1.4.1", desc: "Haanju ashaari loossa harisa", A: 20, B: 20, weight: 0.4 },
    { code: "1.4.2", desc: "Anga ajjino dagoomira galtanno", A: 1, B: 1, weight: 0.2 },
    { code: "1.4.3", desc: "Amanna anna hoogginoriranna baxxino", A: 500, B: 678, weight: 0.4 },
  ]);

  const [directorateCompetencies, setDirectorateCompetencies] = useState([
    { code: 1, text: "Owaante aanno gari owaatamaanote hasatto bade afe wonshanna uurrinsha qansootaho shqishshanno owaante gumaame, mallaada nookitanna rakkinota ikkitara loosino loossa. ", weight: 20, value: null },
    { code: 2, text: "Tuqu sokko jeefisate wolootu milla ledo halamatenni  loosate noosi hasattonna gaamote miillasi irkisanno gari.", weight: 15, value: null },
    { code: 3, text: "Uurrinshanita sokko, ajuujanna srnya bade afenna hateenni loosenna gale wolootaho lawisha ikkasinna umisi hasattonni rorse uurrinshate hasattora balaxo aasi deerra.", weight: 15, value: null },
    { code: 4, text: "Gumulshu taje, ripoorte, tumote dawaro, qaaleguwae WKL islanchimmatenni qixxeesse amadanna xa'minanni woyte shiqisha.", weight: 10, value: null },
    { code: 5, text: "Loosu kifilesinni xaaddino mixo qixxesire, jiro ragunni horonsire gumulatenni luphi yino guma marekisiise uurinshate lalichima sufe agarsiisanno deerri.", weight: 15, value: null },
    { code: 6, text: "Loososi haaro tekinooloojenni irkkisate noosi wona'lishshina shiqqinosi IKOTE/ICT/ uduunne ragunni horonsirasi deerri. ", weight: 15, value: null },
    { code: 7, text: "Gumulshshu filqqishsha/tumote dawaro yannatenni aanna adhate noosi kakkaooshshi.", weight: 10, value: null },
  ]);

  const [teamCompetencies, setTeamCompetencies] = useState([
    { code: 1, text: "Owaante aanno gari owaatamaanote hasatto bade afe wonshanna uurrinsha qansootaho shqishshanno owaante gumaame, mallaada nookitanna rakkinota ikkitara loosino loossa. ", weight: 20, value: null },
    { code: 2, text: "Tuqu sokko jeefisate wolootu milla ledo halamatenni  loosate noosi hasattonna gaamote miillasi irkisanno gari.", weight: 15, value: null },
    { code: 3, text: "Uurrinshanita sokko, ajuujanna srnya bade afenna hateenni loosenna gale wolootaho lawisha ikkasinna umisi hasattonni rorse uurrinshate hasattora balaxo aasi deerra.", weight: 15, value: null },
    { code: 4, text: "Gumulshu taje, ripoorte, tumote dawaro, qaaleguwae WKL islanchimmatenni qixxeesse amadanna xa'minanni woyte shiqisha.", weight: 10, value: null },
    { code: 5, text: "Loosu kifilesinni xaaddino mixo qixxesire, jiro ragunni horonsire gumulatenni luphi yino guma marekisiise uurinshate lalichima sufe agarsiisanno deerri.", weight: 15, value: null },
    { code: 6, text: "Loososi haaro tekinooloojenni irkkisate noosi wona'lishshina shiqqinosi IKOTE/ICT/ uduunne ragunni horonsirasi deerri. ", weight: 15, value: null },
    { code: 7, text: "Gumulshshu filqqishsha/tumote dawaro yannatenni aanna adhate noosi kakkaooshshi.", weight: 10, value: null },
  ]);

  const [saving, setSaving] = useState(false);

  const metrics = useMemo(() => {
    let total = 0;
    const computed = rows.map((r) => {
      const A = Number(r.A) || 0;
      const B = Number(r.B) || 0;
      const C = Number(r.weight) || 0;
      const D = A > 0 ? (B / A) * 100 : 0;
      const E = (D * C / 100) * 0.6;
      total += E;
      return { D, E };
    });
    return { computed, total };
  }, [rows]);

  const directorateMetrics = useMemo(() => {
    const sum = directorateCompetencies.reduce((acc, r) => {
      if (r.value) acc += r.weight * r.value;
      return acc;
    }, 0);
    const raw = sum / 4;
    const fin = raw * 0.15;
    return { rawTotal: raw, final: fin };
  }, [directorateCompetencies]);

  const teamMetrics = useMemo(() => {
    const sum = teamCompetencies.reduce((acc, r) => {
      if (r.value) acc += r.weight * r.value;
      return acc;
    }, 0);
    const raw = sum / 4;
    const fin = raw * 0.15;
    return { rawTotal: raw, final: fin };
  }, [teamCompetencies]);

  const handleChange = (idx, field, value) => {
    setRows((prev) => {
      const next = [...prev];
      next[idx] = { ...next[idx], [field]: value === "" ? "" : Number(value) };
      return next;
    });
  };

  const handleDirectorateChange = (idx, value) => {
    setDirectorateCompetencies((prev) => {
      const next = [...prev];
      next[idx] = { ...next[idx], value };
      return next;
    });
  };

  const handleTeamChange = (idx, value) => {
    setTeamCompetencies((prev) => {
      const next = [...prev];
      next[idx] = { ...next[idx], value };
      return next;
    });
  };

  const handleSave = async () => {
    if (!user?.id) {
      alert("User not found. Please login again.");
      return;
    }

    try {
      setSaving(true);

      if (evaluationType === "sixty") {
        // Save 60% evaluation
        const sixtyPercentData = {
          userId: user.id,
          totalResult: metrics.total,
          rows: rows.map((r, i) => ({
            ...r,
            D: metrics.computed[i]?.D,
            E: metrics.computed[i]?.E,
          }))
        };

        const r1 = await fetch('/api/evaluations/sixty-percent', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(sixtyPercentData),
        });
        if (!r1.ok) throw new Error('Failed to save 60% evaluation');
      } else if (evaluationType === "directorate") {
        // Save Directorate competency evaluation
        const directorateData = {
          userId: user.id,
          type: 'directorate',
          rawTotal: directorateMetrics.rawTotal,
          finalResult: directorateMetrics.final,
          competencies: directorateCompetencies
        };

        const r2 = await fetch('/api/evaluations/competency', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(directorateData),
        });
        if (!r2.ok) throw new Error('Failed to save directorate evaluation');
      } else if (evaluationType === "team") {
        // Save Team competency evaluation
        const teamData = {
          userId: user.id,
          type: 'team',
          rawTotal: teamMetrics.rawTotal,
          finalResult: teamMetrics.final,
          competencies: teamCompetencies
        };

        const r3 = await fetch('/api/evaluations/competency', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(teamData),
        });
        if (!r3.ok) throw new Error('Failed to save team evaluation');
      } else if (evaluationType === "all") {
        // Save all three in parallel
        const sixtyPercentData = {
          userId: user.id,
          totalResult: metrics.total,
          rows: rows.map((r, i) => ({
            ...r,
            D: metrics.computed[i]?.D,
            E: metrics.computed[i]?.E,
          }))
        };

        const directorateData = {
          userId: user.id,
          type: 'directorate',
          rawTotal: directorateMetrics.rawTotal,
          finalResult: directorateMetrics.final,
          competencies: directorateCompetencies
        };

        const teamData = {
          userId: user.id,
          type: 'team',
          rawTotal: teamMetrics.rawTotal,
          finalResult: teamMetrics.final,
          competencies: teamCompetencies
        };

        const [r1, r2, r3] = await Promise.all([
          fetch('/api/evaluations/sixty-percent', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(sixtyPercentData),
          }),
          fetch('/api/evaluations/competency', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(directorateData),
          }),
          fetch('/api/evaluations/competency', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(teamData),
          }),
        ]);

        if (!r1.ok) throw new Error('Failed to save 60% evaluation');
        if (!r2.ok) throw new Error('Failed to save directorate evaluation');
        if (!r3.ok) throw new Error('Failed to save team evaluation');
      }
      fetch("/api/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: user.name, email:user.email, task: "director submit employ result" }),
      });
      alert("Evaluation saved successfully!");
    } catch (error) {
      console.error("Error saving evaluation:", error);
      alert("Error saving evaluation");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ padding: 12 }}>
      <h2>Hallanyu Gumullanchi / Ogeesi Mixo Gumullo Keenno (60%)</h2>

      <table style={{ borderCollapse: "collapse", width: "100%", textAlign: "center" }}>
        <thead>
          <tr>
            <th style={th}>A.K.</th>
            <th style={th}>Qara qara Timotanna Loosa</th>
            <th style={th}>A (Planned)</th>
            <th style={th}>B (Achieved)</th>
            <th style={th}>C (Weight %)</th>
            <th style={th}>D = (B/A)×100</th>
            <th style={th}>E = D×C/100 × (60/100)</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={r.code}>
              <td style={td}>{r.code}</td>
              <td style={{ ...td, textAlign: "left" }}>{r.desc}</td>
              <td style={td}>
                <input
                  type="number"
                  value={r.A}
                  onChange={(e) => handleChange(i, "A", e.target.value)}
                  style={inp}
                />
              </td>
              <td style={td}>
                <input
                  type="number"
                  value={r.B}
                  onChange={(e) => handleChange(i, "B", e.target.value)}
                  style={inp}
                />
              </td>
              <td style={td}>{r.weight}</td>
              <td style={td}>{metrics.computed[i]?.D.toFixed(2)}</td>
              <td style={td}>{metrics.computed[i]?.E.toFixed(2)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h3 style={{ marginTop: 12 }}>
        Total Result: <span>{metrics.total.toFixed(2)}</span>
      </h3>

      <div style={{ marginTop: 24 }}>
        <h2>Directorate (15%)</h2>
        <DTevaluation 
          rows={directorateCompetencies} 
          metrics={directorateMetrics}
          onChange={handleDirectorateChange}
        />
      </div>

      <div style={{ marginTop: 24 }}>
        <h2>Team (15%)</h2>
        <DTevaluation 
          rows={teamCompetencies} 
          metrics={teamMetrics}
          onChange={handleTeamChange}
        />
      </div>

      <div style={{ marginTop: 24, textAlign: "center" }}>
        <button 
          onClick={handleSave}
          disabled={saving}
          style={{
            padding: "12px 24px",
            fontSize: "16px",
            backgroundColor: saving ? "#ccc" : "#007bff",
            color: "white",
            border: "none",
            borderRadius: "4px",
            cursor: saving ? "not-allowed" : "pointer"
          }}
        >
          {saving ? "Saving..." : "Save Evaluation"}
        </button>
      </div>
    </div>
  );
}

function DTevaluation({ rows, metrics, onChange }) {
  return (
    <div style={{ padding: 12 }}>
      <table style={{ borderCollapse: "collapse", width: "100%", textAlign: "center" }}>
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
                    name={`r${r.code}-${Math.random().toString(36).slice(2)}`}
                    value={opt}
                    checked={r.value === opt}
                    onChange={() => onChange(i, opt)}
                  />
                </td>
              ))}
              <td style={td}></td>
            </tr>
          ))}
        </tbody>
      </table>

      <p style={{ fontWeight: "bold", marginTop: 12 }}>
        Final Result (15%): <span>{metrics.final.toFixed(2)}</span>
      </p>
      <p>
        Raw Total: <span>{metrics.rawTotal.toFixed(2)}</span>
      </p>
    </div>
  );
}

const th = { border: "1px solid black", padding: 5, background: "#f0f0f0" };
const td = { border: "1px solid black", padding: 5, textAlign: "center" };
const inp = { width: 80, textAlign: "center" };
