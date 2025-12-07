"use client";
import { useEffect, useState } from "react";
import Users from "./user/page";
import Track from "./track/page";
import Settings from "./setting/page";
import Passwords from "./Resetpassword/page";
import Dashboard from "./Dashboard/page";
import Register from "./Register/page";

export default function AdminPage() {
  const [me, setMe] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [active, setActive] = useState("Dashboard");

  useEffect(() => {
    const load = async () => {
      try {
        const token =
          typeof window !== "undefined"
            ? sessionStorage.getItem("authToken")
            : null;
        const resMe = await fetch("/api/auth/me", {
          cache: "no-store",
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        if (resMe.ok) {
          const meData = await resMe.json();
          setMe(meData);
          if (meData.position !== "admin") {
            alert("Access denied. Admin only.");
            return;
          }
        }
        const res = await fetch("/api/users");
        if (res.ok) setUsers(await res.json());
      } catch (e) {
        console.error("Failed to load", e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) return <div className="p-6">Loading...</div>;
  if (!me || me.position !== "admin")
    return <div className="p-6 text-red-600">Admin access required.</div>;

  return (
    <div className="min-h-screen flex">
      <aside className="w-64 bg-gray-200 fixed border-r p-4 space-y-2 h-screen">
        <h1 className="text-lg font-bold mb-3">Admin</h1>
        <NavItem
          label="Dashboard"
          active={active === "Dashboard"}
          onClick={() => setActive("Dashboard")}
        />
        <NavItem
          label="Register"
          active={active === "register"}
          onClick={() => setActive("register")}
        />
        <NavItem
          label="Users"
          active={active === "users"}
          onClick={() => setActive("users")}
        />
        <NavItem
          label="Passwords"
          active={active === "passwords"}
          onClick={() => setActive("passwords")}
        />
        <NavItem
          label="Track"
          active={active === "track"}
          onClick={() => setActive("track")}
        />
        <NavItem
          label="Control"
          active={active === "Contral"}
          onClick={() => setActive("Contral")}
        />
        <NavItem
          label="Settings"
          active={active === "settings"}
          onClick={() => setActive("settings")}
        />
      </aside>
      <main className="flex-1 p-6 ml-65">
        {active === "Dashboard" && <Dashboard />}
        {active === "register" && (
          <Register users={users} setUsers={setUsers} />
        )}
        {active === "users" && <Users users={users} setUsers={setUsers} />}
        {active === "passwords" && <Passwords />}
        {active === "track" && <Track />}
        {active === "settings" && <Settings />}
        {active === "Contral" && <ToggleSettings />}
      </main>
    </div>
  );
}
function NavItem({ label, active, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`w-full text-left px-3 py-2 rounded ${
        active ? "bg-gray-800 text-white" : "hover:bg-gray-200"
      }`}
    >
      {label}
    </button>
  );
}

function ToggleSettings() {
  const [settings, setSettings] = useState({
    evaluation: false,
    ownEvaluation: false,
  });

  useEffect(() => {
    // Initial fetch
    fetch("/api/settings")
      .then((res) => res.json())
      .then((data) => setSettings(data));

    // Set up SSE connection for real-time updates
    const eventSource = new EventSource("/api/settings/stream");

    eventSource.onmessage = (event) => {
      const data = JSON.parse(event.data);
      setSettings(data);
    };

    return () => eventSource.close();
  }, []);

  const handleToggle = async (field) => {
    try {
      const newValue = !settings[field];
      const updatedSettings = { ...settings, [field]: newValue };

      const response = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedSettings),
      });

      if (response.ok) {
        // Don't manually set state here - let SSE handle it
        console.log(`${field} toggled to ${newValue}`);
      } else {
        const errorData = await response.json();
        console.error(
          "Failed to update settings:",
          errorData.error || "Unknown error"
        );
      }
    } catch (error) {
      console.error("Error updating settings:", error);
    }
  };

  return (
    <div className="space-y-4 p-4">
      <button
        className={`px-4 mx-[45px] py-2 rounded ${
          settings.evaluation ? "bg-green-500" : "bg-gray-400"
        }`}
        onClick={() => handleToggle("evaluation")}
      >
        Evaluation {settings.evaluation ? "ON" : "OFF"}
      </button>

      <button
        className={`px-4 py-2 rounded ${
          settings.ownEvaluation ? "bg-blue-500" : "bg-gray-400"
        }`}
        onClick={() => handleToggle("ownEvaluation")}
      >
        Own Evaluation {settings.ownEvaluation ? "ON" : "OFF"}
      </button>
    </div>
  );
}
