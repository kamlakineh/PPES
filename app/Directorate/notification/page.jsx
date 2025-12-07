"use client";
import { useEffect, useState } from "react";
import io from "socket.io-client";

export default function NotificationFeed() {
  const [notifications, setNotifications] = useState([]);
  const [user, setUser] = useState(null);

  // Load current user
  useEffect(() => {
    let cancelled = false;
    async function loadUser() {
      const token = sessionStorage.getItem("authToken");
      const res = await fetch("/api/auth/me", {
        cache: "no-store",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      const data = await res.json();
      if (!cancelled) setUser(data);
    }
    loadUser();
    return () => (cancelled = true);
  }, []);

  // Load all notifications for user and mark unread as watched
  useEffect(() => {
    if (!user) return;

    async function loadNotifications() {
      const res = await fetch(`/api/notification/${user.id}`, {
        method: "PATCH",
      });
      if (res.ok) {
        const data = await res.json();
        setNotifications(data);
      }
    }
    loadNotifications();

    const socket = io(undefined, { path: "/api/socketio" });

    socket.on("new-notification", (notification) => {
      if (
        notification.position === user.position &&
        notification.directorate === user.directorate
      ) {
        setNotifications((prev) => [notification, ...prev]);
      }
    });

    return () => {
      socket.disconnect();
    };
  }, [user]);

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-4">Notifications</h2>
      <ul className="mt-2 space-y-2">
        {notifications.map((n, index) => (
          <li
            key={index}
            className={`border p-2 rounded ${
              n.watch ? "bg-gray-100" : "bg-yellow-100"
            }`}
          >
            <p>
              <strong>Task:</strong> {n.task}
            </p>
            <p>
              <strong>Date:</strong> {new Date(n.date).toLocaleString()}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
