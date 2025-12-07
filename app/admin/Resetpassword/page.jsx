"use client";
import { useEffect, useState } from "react";

export default function Reset() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/users")
      .then((res) => res.json())
      .then((data) => setUsers(data))
      .finally(() => setLoading(false));
  }, []);

  const handleResetSend = async (userId) => {
    if (!confirm("Reset password and send to user?")) return;
    setLoading(true);
    try {
      const res = await fetch("/api/users/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      alert(`Password reset & sent to user successfully`);
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleActive = async (userId, currentActive) => {
    const action = currentActive ? "deactivate" : "activate";
    if (
      !confirm(`${action.charAt(0).toUpperCase() + action.slice(1)} this user?`)
    )
      return;
    setLoading(true);
    try {
      const res = await fetch("/api/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, active: !currentActive }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");

      // Update local state
      setUsers(
        users.map((user) =>
          user.id === userId ? { ...user, active: !currentActive } : user
        )
      );
      alert(`User ${action}d successfully`);
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <p>Loading...</p>;

  return (
    <div className="p-4">
      <div className=" fixed top-[20px] right-[20px] z-100 rounded-[50%] overflow-hidden">
        <img src="/logo.jpg" width={50} height={50} />
      </div>
      <h1 className="text-xl font-semibold mb-4">Users</h1>
      <table className="border-collapse border w-full">
        <thead>
          <tr className="bg-gray-300">
            <th className="border px-2 py-1">Name</th>
            <th className="border px-2 py-1">Email</th>
            <th className="border px-2 py-1">Status</th>
            <th className="border px-2 py-1">Reset password</th>
            <th className="border px-2 py-1">Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr key={u.id} className="odd:bg-white even:bg-gray-100">
              <td className="border px-2 py-1">{u.name}</td>
              <td className="border px-2 py-1">{u.email}</td>
              <td className="border px-2 py-1">
                <span
                  className={`px-2 py-1 rounded text-xs ${
                    u.active
                      ? "bg-green-100 text-green-800"
                      : "bg-red-100 text-red-800"
                  }`}
                >
                  {u.active ? "Active" : "Inactive"}
                </span>
              </td>
              <td className="border px-2 py-1">********</td>
              <td className="border px-2 py-1">
                <div className="flex gap-2">
                  <button
                    onClick={() => handleResetSend(u.id)}
                    className="bg-blue-500 text-white px-2 py-1 rounded hover:bg-blue-600 text-xs"
                  >
                    Reset & Send
                  </button>
                  <button
                    onClick={() => handleToggleActive(u.id, u.active)}
                    className={`px-2 py-1 rounded text-xs ${
                      u.active
                        ? "bg-red-500 text-white hover:bg-red-600"
                        : "bg-green-500 text-white hover:bg-green-600"
                    }`}
                  >
                    {u.active ? "Deactivate" : "Activate"}
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
