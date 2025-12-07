"use client";
import { useState, useEffect } from "react";
import WeekPlans from "@/components/weekplan";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function Plan() {
  const [goals, setGoals] = useState([]);
  const [filteredGoals, setFilteredGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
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
    const fetchGoals = async () => {
      if (!user) return;
      try {
        setLoading(true);
        const res = await fetch("/api/goals");
        if (!res.ok) {
          throw new Error(`HTTP error! status: ${res.status}`);
        }
        const data = await res.json();

        const filteredGoals = data.map((goal) => ({
          ...goal,
          subtasks:
            goal.subtasks?.filter((s) => s.who === user.directorate) || [],
        }));
        setGoals(filteredGoals);
        setFilteredGoals(filteredGoals);
      } catch (err) {
        console.error("Failed to load goals:", err);
        alert("Failed to load goals. Please refresh the page.");
      } finally {
        setLoading(false);
      }
    };
    fetchGoals();
  }, [user]);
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
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Plan</h1>
      </div>
      <Tabs defaultValue="yearplan">
        <TabsList className="flex gap-x-[30px]">
          <TabsTrigger value="yearplan">Year plan</TabsTrigger>
          <TabsTrigger value="weekplan">Week plan</TabsTrigger>
        </TabsList>
        <TabsContent value="yearplan">
          <div className="border-t border-black my-[10px]"></div>
          <div className="flex items-start justify-between my-[10px] px-[20%]">
            <input
              className=" border-1 bg-gray-200 p-[8px] rounded-4xl"
              placeholder="search"
              value={searchTerm}
              onChange={(e) => {
                const term = e.target.value.toLowerCase();
                setSearchTerm(term);

                if (term === "") {
                  setFilteredGoals(goals);
                } else {
                  const filtered = goals.filter(
                    (goal) =>
                      goal.strategicGoal?.toLowerCase().includes(term) ||
                      goal.subtasks?.some((sub) =>
                        sub.subTaskGoal?.toLowerCase().includes(term)
                      )
                  );
                  setFilteredGoals(filtered);
                }
              }}
            />
            <select className="border-1 bg-gray-200 py-[8px] px-[12px] rounded-4xl">
              <option>year</option>
              <option>first half year</option>
              <option>second half year</option>
            </select>
            <select className="border-1 bg-gray-200 py-[8px] px-[12px] rounded-4xl">
              <option>High</option>
              <option>Medium</option>
              <option>low</option>
            </select>
          </div>
          {goals.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <p>No goals found for your directorate ({user?.directorate}).</p>
              <p className="text-sm mt-2">
                Goals will appear here when they are assigned to your
                directorate.
              </p>
            </div>
          ) : (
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
                </tr>
                <tr className="bg-gray-300">
                  <th className="border border-black px-2 py-1">1Q</th>
                  <th className="border border-black px-2 py-1">2Q</th>
                  <th className="border border-black px-2 py-1">3Q</th>
                  <th className="border border-black px-2 py-1">4Q</th>
                </tr>
              </thead>
              <tbody>
                {filteredGoals.map((goal, gIndex) => {
                  const subtasks = Array.isArray(goal.subtasks)
                    ? goal.subtasks
                    : [];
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
                    </tr>
                  ));
                })}
              </tbody>
            </table>
          )}
        </TabsContent>
        <TabsContent value="weekplan">
          <WeekPlans user={user} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
