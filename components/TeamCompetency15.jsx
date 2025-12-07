"use client";
import { useMemo, useState, useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function TeamCompetency15({ user, onSave }) {
  const [competencies, setCompetencies] = useState([
    { code: 1, text: "Owaante aanno gari owaatamaanote hasatto bade afe wonshanna uurrinsha qansootaho shqishshanno owaante gumaame, mallaada nookitanna rakkinota ikkitara loosino loossa. ", weight: 20, value: null },
    { code: 2, text: "Tuqu sokko jeefisate wolootu milla ledo halamatenni  loosate noosi hasattonna gaamote miillasi irkisanno gari.", weight: 15, value: null },
    { code: 3, text: "Uurrinshanita sokko, ajuujanna srnya bade afenna hateenni loosenna gale wolootaho lawisha ikkasinna umisi hasattonni rorse uurrinshate hasattora balaxo aasi deerra.", weight: 15, value: null },
    { code: 4, text: "Gumulshu taje, ripoorte, tumote dawaro, qaaleguwae WKL islanchimmatenni qixxeesse amadanna xa'minanni woyte shiqisha.", weight: 10, value: null },
    { code: 5, text: "Loosu kifilesinni xaaddino mixo qixxesire, jiro ragunni horonsire gumulatenni luphi yino guma marekisiise uurinshate lalichima sufe agarsiisanno deerri.", weight: 15, value: null },
    { code: 6, text: "Loososi haaro tekinooloojenni irkkisate noosi wona'lishshina shiqqinosi IKOTE/ICT/ uduunne ragunni horonsirasi deerri. ", weight: 15, value: null },
    { code: 7, text: "Gumulshu filqqishsha/tumote dawaro yannatenni aanna adhate noosi kakkaooshshi.", weight: 10, value: null },
  ]);

  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [canEdit, setCanEdit] = useState(false);

  useEffect(() => {
    if (user?.id) {
      fetchExistingData();
    }
  }, [user]);

  const fetchExistingData = async () => {
    try {
      const response = await fetch(`/api/evaluations/competency?userId=${user.id}&type=team`);
      if (response.ok) {
        const data = await response.json();
        if (data && data.length > 0) {
          const evaluation = data[0];
          if (evaluation.competencies) {
            setCompetencies(prevCompetencies => 
              prevCompetencies.map(comp => {
                const savedComp = evaluation.competencies.find(c => c.code === comp.code);
                return savedComp ? { ...comp, value: savedComp.value } : comp;
              })
            );
          }
          setSaved(true);
        }
      }
    } catch (error) {
      console.error("Error fetching existing data:", error);
    }
  };

  const { rawTotal, final } = useMemo(() => {
    const sum = competencies.reduce((acc, r) => {
      if (r.value) acc += r.weight * r.value;
      return acc;
    }, 0);
    const raw = sum / 4;
    const fin = raw * 0.15; // 15% for team evaluation
    return { rawTotal: raw, final: fin };
  }, [competencies]);

  const setValue = (idx, v) => {
    if (!canEdit) return;
    setCompetencies((prev) => {
      const next = [...prev];
      next[idx] = { ...next[idx], value: v };
      return next;
    });
  };

  const handleSubmit = async () => {
    if (!user?.id) return;
    
    setSaving(true);
    try {
      const response = await fetch('/api/evaluations/competency', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: user.id,
          type: 'team',
          rawTotal,
          finalResult: final,
          competencies: competencies.map(comp => ({
            code: comp.code,
            text: comp.text,
            weight: comp.weight,
            value: comp.value
          }))
        }),
      });

      if (response.ok) {
        setSaved(true);
        if (onSave) onSave();
      } else {
        console.error('Failed to save evaluation');
      }
    } catch (error) {
      console.error('Error saving evaluation:', error);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Summary Card */}
      <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
        <div className="grid grid-cols-3 gap-4">
          <div>
            <span className="font-medium text-purple-800">Raw Score: </span>
            <span className="text-purple-600 font-bold">{rawTotal.toFixed(2)}</span>
          </div>
          <div>
            <span className="font-medium text-purple-800">Weight: </span>
            <span className="text-purple-600 font-bold">15%</span>
          </div>
          <div>
            <span className="font-medium text-purple-800">Final Result: </span>
            <span className="text-blue-600 font-bold">{final.toFixed(2)}%</span>
          </div>
        </div>
        <p className="text-sm text-purple-700 mt-2">
          <strong>Note:</strong> This is the 15% team competency evaluation. Team members rate each competency from 1 (Poor) to 4 (Excellent).
        </p>
      </div>

      {/* Edit Toggle */}
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold text-gray-900">Team Competency Evaluation (15%)</h3>
        <Button
          variant={canEdit ? "destructive" : "outline"}
          onClick={() => setCanEdit(!canEdit)}
          size="sm"
        >
          {canEdit ? "Cancel Edit" : "Edit Evaluation"}
        </Button>
      </div>

      {/* Competency Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Code</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Competency</th>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Weight</th>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">4 (Excellent)</th>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">3 (Good)</th>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">2 (Average)</th>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">1 (Poor)</th>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Score</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {competencies.map((comp, index) => (
                <tr key={comp.code} className="hover:bg-gray-50">
                  <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">
                    {comp.code}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-900">
                    {comp.text}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-center text-sm text-gray-900">
                    {comp.weight}%
                  </td>
                  {[4, 3, 2, 1].map((rating) => (
                    <td key={rating} className="px-4 py-3 whitespace-nowrap text-center">
                      <input
                        type="radio"
                        name={`team-comp-${comp.code}`}
                        value={rating}
                        checked={comp.value === rating}
                        onChange={() => setValue(index, rating)}
                        disabled={!canEdit}
                        className={`w-4 h-4 ${canEdit ? 'text-blue-600' : 'text-gray-400'}`}
                      />
                    </td>
                  ))}
                  <td className="px-4 py-3 whitespace-nowrap text-center text-sm text-gray-900">
                    {comp.value ? (comp.weight * comp.value / 4).toFixed(2) : ''}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Submit Button */}
      {canEdit && (
        <div className="flex justify-center">
          <Button 
            onClick={handleSubmit} 
            disabled={saving}
            className="px-8 py-3 text-lg bg-purple-600 hover:bg-purple-700"
          >
            {saving ? 'Saving...' : (saved ? 'Saved ✓' : 'Submit 15% Team Evaluation')}
          </Button>
        </div>
      )}

      {/* Status Info */}
      {!canEdit && (
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 text-center">
          <p className="text-gray-600">
            {saved ? "Team evaluation has been completed." : "No team evaluation data available."}
          </p>
          <p className="text-sm text-gray-500 mt-1">
            Click "Edit Evaluation" to modify the team assessment.
          </p>
        </div>
      )}
    </div>
  );
}

