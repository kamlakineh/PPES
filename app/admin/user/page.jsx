"use client";
import { useMemo, useState } from "react";

export default function Users({ users, setUsers }) {
  const [search, setSearch] = useState("");
  const filtered = useMemo(
    () =>
      users.filter((u) => {
        const q = search.trim().toLowerCase();
        return (
          q === "" ||
          (u.name || "").toLowerCase().includes(q) ||
          (u.email || "").toLowerCase().includes(q) ||
          (u.position || "").toLowerCase().includes(q) ||
          (u.directorate || "").toLowerCase().includes(q)
        );
      }),
    [users, search]
  );

  const updateUser = async (id, patch) => {
    const res = await fetch(`/api/users/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      const updated = await res.json();
      setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
    } else {
      const err = await res.json();
      alert(err.error || "Update failed");
    }
  };

  const deleteUser = async (id) => {
    if (!confirm("Delete this user?")) return;
    const res = await fetch(`/api/users/${id}`, { method: "DELETE" });
    if (res.ok) setUsers((prev) => prev.filter((u) => u.id !== id));
    else alert((await res.json()).error || "Delete failed");
  };

  return (
    <div className="space-y-3">
      <div className=" fixed top-[20px] right-[20px] z-100 rounded-[50%] overflow-hidden">
        <img src="/logo.jpg" width={50} height={50} />
      </div>
      <h2 className="text-xl font-semibold">Users</h2>
      <input
        className="border p-2 w-full"
        placeholder="search by name, email, position or directorate"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />
      <div className="overflow-auto">
        <table className="border-collapse border border-black w-full text-sm text-center">
          <thead>
            <tr className="bg-gray-300">
              <th className="border px-2 py-1">Name</th>
              <th className="border px-2 py-1">Email</th>
              <th className="border px-2 py-1">Position</th>
              <th className="border px-2 py-1">Directorate</th>
              <th className="border px-2 py-1">Team</th>
              <th className="border px-2 py-1">Action</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td className="border px-2 py-2" colSpan={6}>
                  No users
                </td>
              </tr>
            ) : (
              filtered.map((u) => (
                <tr key={u.id}>
                  <td className="border px-2 py-1">
                    <input
                      className="w-full border"
                      value={u.name || ""}
                      onChange={(e) =>
                        setUsers((prev) =>
                          prev.map((x) =>
                            x.id === u.id ? { ...x, name: e.target.value } : x
                          )
                        )
                      }
                    />
                  </td>
                  <td className="border px-2 py-1">{u.email}</td>
                  <td className="border px-2 py-1">
                    <select
                      className="w-full border"
                      value={u.position || ""}
                      onChange={(e) =>
                        setUsers((prev) =>
                          prev.map((x) =>
                            x.id === u.id
                              ? { ...x, position: e.target.value }
                              : x
                          )
                        )
                      }
                    >
                      <option value="">(none)</option>
                      <option value="employee">Employee</option>
                      <option value="director">Director</option>
                      <option value="deputy">Deputy</option>
                      <option value="head-office">Head Office</option>
                    </select>
                  </td>
                  <td className="border px-2 py-1">
                    <input
                      className="w-full border"
                      value={u.directorate || ""}
                      onChange={(e) =>
                        setUsers((prev) =>
                          prev.map((x) =>
                            x.id === u.id
                              ? { ...x, directorate: e.target.value }
                              : x
                          )
                        )
                      }
                    />
                  </td>
                  <td className="border px-2 py-1">
                    <input
                      className="w-full border"
                      value={u.team || ""}
                      onChange={(e) =>
                        setUsers((prev) =>
                          prev.map((x) =>
                            x.id === u.id ? { ...x, team: e.target.value } : x
                          )
                        )
                      }
                    />
                  </td>
                  <td className="border px-2 py-1">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        className="bg-blue-600 hover:bg-blue-800 text-white px-3 py-1 rounded"
                        onClick={() =>
                          updateUser(u.id, {
                            name: u.name,
                            position: u.position,
                            directorate: u.directorate,
                            team: u.team,
                          })
                        }
                      >
                        Save
                      </button>
                      <button
                        className="bg-red-600 hover:bg-red-800 text-white px-3 py-1 rounded"
                        onClick={() => deleteUser(u.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
