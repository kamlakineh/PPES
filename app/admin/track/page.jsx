"use client";
import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";

export default function Track() {
  const [trackList, setTrackList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const loadTracks = async () => {
      const res = await fetch("/api/track");
      const data = await res.json();
      setTrackList(data);
      setLoading(false);
    };
    loadTracks();
  }, []);

  const handleDelete = async (id) => {
    if (!confirm("Are you sure to delete this record?")) return;

    await fetch("/api/track", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });

    setTrackList((prev) => prev.filter((t) => t.id !== id));
  };

  // Filter trackList by search (name or email)
  const filteredList = trackList.filter(
    (item) =>
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.email.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <div>Loading...</div>;

  return (
    <div className="p-6">
      <div className=" fixed top-[20px] right-[20px] z-100 rounded-[50%] overflow-hidden">
        <img src="/logo.jpg" width={50} height={50} />
      </div>
      <h1 className="text-2xl font-bold mb-4">Track System</h1>

      {/* Search input */}
      <div className="mb-4">
        <input
          type="text"
          className="border p-2 rounded w-full max-w-sm"
          placeholder="Search by name or email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {filteredList.length === 0 ? (
        <p className="text-gray-500">No track records found</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse border border-gray-300">
            <thead>
              <tr className="bg-gray-100">
                <th className="border px-4 py-2">Name</th>
                <th className="border px-4 py-2">Task</th>
                <th className="border px-4 py-2">Email</th>
                <th className="border px-4 py-2">Ip</th>
                <th className="border px-4 py-2">Date</th>
                <th className="border px-4 py-2">Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredList.map((item) => (
                <tr key={item.id} className="hover:bg-gray-50">
                  <td className="border px-4 py-2">{item.name}</td>
                  <td className="border px-4 py-2">{item.task}</td>
                  <td className="border px-4 py-2">{item.email}</td>
                  <td className="border px-4 py-2">{item.ip}</td>
                  <td className="border px-4 py-2">
                    {new Date(item.date).toLocaleString()}
                  </td>
                  <td className="border px-4 py-2">
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => handleDelete(item.id)}
                    >
                      Delete
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
