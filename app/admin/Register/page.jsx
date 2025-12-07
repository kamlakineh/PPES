"use client";
import { useState } from "react";

export default function Register({ users, setUsers }) {
  const [copied, setCopied] = useState(false);
  const [reg, setReg] = useState({
    name: "",
    email: "",
    password: "",
    address: "",
    phone: "",
    position: "",
    directorate: "",
    team: "",
    image: null,
  });

  const handleNameChange = (e) => {
    const newName = e.target.value;
    const newPassword = Math.random().toString(36).slice(-8); // generate fresh password
    setReg({
      ...reg,
      name: newName,
      password: newPassword,
    });
  };

  const submitRegister = async (e) => {
    e.preventDefault();
    try {
      const fd = new FormData();
      Object.entries(reg).forEach(([k, v]) => {
        if (v !== null && v !== undefined && v !== "") {
          if (k === "image" && v) fd.set("image", v);
          else fd.set(k, v);
        }
      });

      const res = await fetch("/api/auth/register", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Registration failed");

      alert("User registered ✅");
      setReg({
        name: "",
        email: "",
        password: "",
        address: "",
        phone: "",
        position: "",
        directorate: "",
        team: "",
        image: null,
      });

      const list = await fetch("/api/users").then((r) => r.json());
      setUsers(list);
    } catch (e) {
      alert(e.message);
    }
  };

  const handleCopy = async (e) => {
    e.preventDefault();
    try {
      await navigator.clipboard.writeText(reg.password);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch (err) {
      console.error("Failed to copy!", err);
    }
  };

  return (
    <div className="space-y-4">
      <div className=" fixed top-[20px] right-[20px] z-100 rounded-[50%] overflow-hidden">
        <img src="/logo.jpg" width={50} height={50} />
      </div>
      <h2 className="text-xl font-semibold">Register User</h2>
      <form onSubmit={submitRegister} className="space-y-3 border p-4 rounded">
        <div className="grid grid-cols-2 gap-3">
          <input
            className="border p-2"
            placeholder="Full name"
            value={reg.name}
            onChange={handleNameChange}
          />

          <input
            className="border p-2"
            placeholder="Email"
            value={reg.email}
            onChange={(e) => setReg({ ...reg, email: e.target.value })}
          />

          <div className="flex w-full items-center gap-2">
            <input
              className="border p-2"
              type="password"
              placeholder="Password"
              value={reg.password}
              readOnly
            />
            <button
              onClick={handleCopy}
              type="button"
              className="px-3 py-1 bg-blue-500 text-white rounded"
            >
              {copied ? "Copied!" : "Copy"}
            </button>
          </div>

          <input
            className="border p-2"
            placeholder="Address"
            value={reg.address}
            onChange={(e) => setReg({ ...reg, address: e.target.value })}
          />

          <input
            className="border p-2"
            placeholder="Phone"
            value={reg.phone}
            onChange={(e) => setReg({ ...reg, phone: e.target.value })}
          />

          <select
            className="border p-2"
            value={reg.position}
            onChange={(e) => setReg({ ...reg, position: e.target.value })}
          >
            <option value="">(position)</option>
            <option value="employee">Employee</option>
            <option value="director">Director</option>
            <option value="deputy">Deputy</option>
            <option value="head-office">Head Office</option>
          </select>

          <input
            className="border p-2"
            placeholder="Directorate"
            value={reg.directorate}
            onChange={(e) => setReg({ ...reg, directorate: e.target.value })}
          />

          <input
            className="border p-2"
            placeholder="Team"
            value={reg.team}
            onChange={(e) => setReg({ ...reg, team: e.target.value })}
          />

          <input
            className="border p-2"
            type="file"
            accept="image/*"
            onChange={(e) =>
              setReg({ ...reg, image: e.target.files?.[0] || null })
            }
          />
        </div>

        <div className="text-right">
          <button className="bg-black text-white px-4 py-2 rounded">
            Register
          </button>
        </div>
      </form>
    </div>
  );
}
