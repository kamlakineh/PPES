"use client";
import { useState, useEffect } from "react";

export default function SubmitPage() {
  const [news, setNews] = useState("");
  const [forWho, setForWho] = useState("");
  const [newsList, setNewsList] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const [editModal, setEditModal] = useState(null); // {id, news, forWho}
  const [deleteModal, setDeleteModal] = useState(null); // {id, news}

  useEffect(() => {
    const load = async () => {
      const res = await fetch("/api/news");
      const data = await res.json();
      setNewsList(data);
      setIsLoading(false);
    };
    load();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = await fetch("/api/news", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ news, forWho }),
    });
    const created = await res.json();
    setNewsList((prev) => [created, ...prev]);
    setNews("");
    setForWho("");
  };

  const handleEdit = async () => {
    const res = await fetch("/api/news", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editModal),
    });
    const updated = await res.json();
    setNewsList((prev) => prev.map((n) => (n.id === updated.id ? updated : n)));
    setEditModal(null);
  };

  const handleDelete = async () => {
    await fetch("/api/news", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: deleteModal.id }),
    });
    setNewsList((prev) => prev.filter((n) => n.id !== deleteModal.id));
    setDeleteModal(null);
  };

  if (isLoading) return <div>Loading...</div>;

  return (
    <div className="p-6">
      <div className=" fixed top-[20px] right-[20px] z-100 rounded-[50%] overflow-hidden">
        <img src="/logo.jpg" width={50} height={50} />
      </div>
      <h1 className="text-2xl font-bold mb-4">Submit News</h1>

      {/* Submit Form */}
      <form onSubmit={handleSubmit} className="flex flex-col gap-3 max-w-md">
        <textarea
          className="border p-2 rounded"
          placeholder="Enter news"
          value={news}
          onChange={(e) => setNews(e.target.value)}
        />
        <input
          className="border p-2 rounded"
          placeholder="For who?"
          value={forWho}
          onChange={(e) => setForWho(e.target.value)}
        />
        <button className="bg-blue-600 text-white p-2 rounded" type="submit">
          Submit
        </button>
      </form>

      {/* News List */}
      <h1 className="text-2xl font-bold my-4">All News</h1>
      <ul className="space-y-3">
        {newsList.length === 0 ? (
          <li>No news yet</li>
        ) : (
          newsList.map((item) => (
            <li
              key={item.id}
              className="border p-3 rounded flex flex-col gap-2"
            >
              <p className="font-semibold">{item.news}</p>
              <p className="text-sm text-gray-600">For: {item.forWho}</p>
              <p className="text-xs text-gray-400">
                {new Date(item.createdAt).toLocaleString()}
              </p>

              <div className="flex gap-2">
                <button
                  className="bg-yellow-500 text-white px-3 py-1 rounded"
                  onClick={() =>
                    setEditModal({
                      id: item.id,
                      news: item.news,
                      forWho: item.forWho,
                    })
                  }
                >
                  Edit
                </button>
                <button
                  className="bg-red-600 text-white px-3 py-1 rounded"
                  onClick={() =>
                    setDeleteModal({ id: item.id, news: item.news })
                  }
                >
                  Delete
                </button>
              </div>
            </li>
          ))
        )}
      </ul>

      {/* Edit Modal */}
      {editModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded shadow-lg w-96">
            <h2 className="text-xl font-bold mb-4">Edit News</h2>
            <textarea
              className="border p-2 rounded w-full mb-2"
              value={editModal.news}
              onChange={(e) =>
                setEditModal({ ...editModal, news: e.target.value })
              }
            />
            <input
              className="border p-2 rounded w-full mb-4"
              value={editModal.forWho}
              onChange={(e) =>
                setEditModal({ ...editModal, forWho: e.target.value })
              }
            />
            <div className="flex justify-end gap-2">
              <button
                className="px-4 py-2 bg-gray-300 rounded"
                onClick={() => setEditModal(null)}
              >
                Cancel
              </button>
              <button
                className="px-4 py-2 bg-blue-600 text-white rounded"
                onClick={handleEdit}
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Modal */}
      {deleteModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded shadow-lg w-80 text-center">
            <h2 className="text-xl font-bold mb-4">Confirm Delete</h2>
            <p className="mb-4">Are you sure you want to delete this news?</p>
            <div className="flex justify-center gap-4">
              <button
                className="px-6 py-2 bg-gray-300 rounded"
                onClick={() => setDeleteModal(null)}
              >
                Cancel
              </button>
              <button
                className="px-6 py-2 bg-red-600 text-white rounded"
                onClick={handleDelete}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
