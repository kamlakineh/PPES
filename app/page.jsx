"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function AuthPage() {
  const router = useRouter();
  const [form, setForm] = useState({ email: "", password: "" });
  const [changePasswordForm, setChangePasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [loading, setLoading] = useState(false);
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [userToken, setUserToken] = useState(null);
  const [userData, setUserData] = useState(null);
  const [passwordStrength, setPasswordStrength] = useState({
    level: "",
    color: "",
    text: "",
  });

  useEffect(() => {
    fetch("/api/admin/bootstrap", { cache: "no-store" }).catch(() => {});
  }, []);

  const checkPasswordStrength = (password) => {
    if (password.length < 8) {
      return {
        level: "weak",
        color: "red",
        text: "Password must be at least 8 characters",
      };
    }

    let score = 0;
    let feedback = [];

    // Length check
    if (password.length >= 8) score += 1;
    if (password.length >= 12) score += 1;

    // Character variety checks
    if (/[a-z]/.test(password)) score += 1;
    if (/[A-Z]/.test(password)) score += 1;
    if (/[0-9]/.test(password)) score += 1;
    if (/[^A-Za-z0-9]/.test(password)) score += 1;

    // Determine strength level
    if (score < 3) {
      return { level: "weak", color: "red", text: "Weak password" };
    } else if (score < 5) {
      return {
        level: "medium",
        color: "yellow",
        text: "Medium strength password",
      };
    } else {
      return { level: "strong", color: "green", text: "Strong password" };
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();

    if (changePasswordForm.newPassword !== changePasswordForm.confirmPassword) {
      alert("New passwords do not match");
      return;
    }

    if (changePasswordForm.newPassword.length < 8) {
      alert("Password must be at least 8 characters long");
      return;
    }

    if (passwordStrength.level === "weak") {
      alert("Please choose a stronger password");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/users/change-password/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${userToken}`,
        },
        body: JSON.stringify({
          email: form.email,
          currentPassword: changePasswordForm.currentPassword,
          newPassword: changePasswordForm.newPassword,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to change password");

      alert("Password changed successfully! Accessing system...");

      // Redirect to appropriate dashboard based on user position
      if (userData && userData.position === "head-office") {
        router.replace("/headoffice");
      } else if (userData && userData.position === "admin") {
        router.replace("/admin");
      } else if (userData && userData.position === "employee") {
        router.replace("/employ");
      } else if (userData && userData.position === "deputy") {
        router.replace("/deputy");
      } else if (userData && userData.position === "director") {
        router.replace("/Directorate");
      } else {
        router.replace("/");
      }
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="bg-white p-8 rounded-lg shadow-lg w-full max-w-lg">
        <div className="flex flex-col items-center">
          <img src="logo.jpg" width={150} height={150} />
        </div>

        {showChangePassword ? (
          // Password Change Form
          <div>
            <h1 className="text-2xl font-bold text-gray-800 text-center mb-6">
              Change Password
            </h1>
            <p className="text-gray-600 text-sm text-center mb-6">
              You must change your password before accessing the system.
              Password must be at least 8 characters with mixed case, numbers,
              and special characters. After changing, you will be automatically
              logged in.
            </p>

            <form onSubmit={handlePasswordChange} className="space-y-4">
              <div>
                <label className="block text-gray-600 text-sm font-medium">
                  Current Password
                </label>
                <input
                  type="password"
                  className="mt-1 w-full border border-gray-300 rounded p-2 focus:outline-none focus:border-gray-500"
                  placeholder="Enter current password"
                  value={changePasswordForm.currentPassword}
                  onChange={(e) =>
                    setChangePasswordForm((p) => ({
                      ...p,
                      currentPassword: e.target.value,
                    }))
                  }
                  required
                />
              </div>

              <div>
                <label className="block text-gray-600 text-sm font-medium">
                  New Password
                </label>
                <input
                  type="password"
                  className="mt-1 w-full border border-gray-300 rounded p-2 focus:outline-none focus:border-gray-500"
                  placeholder="Enter new password (minimum 8 characters)"
                  value={changePasswordForm.newPassword}
                  onChange={(e) => {
                    const newPassword = e.target.value;
                    setChangePasswordForm((p) => ({ ...p, newPassword }));
                    setPasswordStrength(checkPasswordStrength(newPassword));
                  }}
                  required
                  minLength={8}
                />
                {changePasswordForm.newPassword && (
                  <div className="mt-2">
                    <div className="flex items-center space-x-2">
                      <div className="flex-1 bg-gray-200 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full transition-all duration-300 ${
                            passwordStrength.color === "red"
                              ? "bg-red-500"
                              : passwordStrength.color === "yellow"
                              ? "bg-yellow-500"
                              : passwordStrength.color === "green"
                              ? "bg-green-500"
                              : "bg-gray-300"
                          }`}
                          style={{
                            width:
                              passwordStrength.level === "weak"
                                ? "33%"
                                : passwordStrength.level === "medium"
                                ? "66%"
                                : passwordStrength.level === "strong"
                                ? "100%"
                                : "0%",
                          }}
                        ></div>
                      </div>
                      <span
                        className={`text-xs font-medium ${
                          passwordStrength.color === "red"
                            ? "text-red-600"
                            : passwordStrength.color === "yellow"
                            ? "text-yellow-600"
                            : passwordStrength.color === "green"
                            ? "text-green-600"
                            : "text-gray-500"
                        }`}
                      >
                        {passwordStrength.text}
                      </span>
                    </div>
                    <div className="mt-1 text-xs text-gray-500">
                      <p>Password requirements:</p>
                      <ul className="list-disc list-inside ml-2">
                        <li>At least 8 characters long</li>
                        <li>Include uppercase and lowercase letters</li>
                        <li>Include numbers and special characters</li>
                      </ul>
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-gray-600 text-sm font-medium">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  className="mt-1 w-full border border-gray-300 rounded p-2 focus:outline-none focus:border-gray-500"
                  placeholder="Confirm new password"
                  value={changePasswordForm.confirmPassword}
                  onChange={(e) =>
                    setChangePasswordForm((p) => ({
                      ...p,
                      confirmPassword: e.target.value,
                    }))
                  }
                  required
                  minLength={8}
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gray-700 text-white py-2 px-4 rounded hover:bg-gray-800 text-center block disabled:opacity-50"
              >
                {loading ? "Changing Password..." : "Change Password"}
              </button>
            </form>
          </div>
        ) : (
          // Login Form
          <form
            className="space-y-4"
            onSubmit={async (e) => {
              e.preventDefault();
              setLoading(true);
              try {
                const res = await fetch("/api/auth/login", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    email: form.email,
                    password: form.password,
                  }),
                });
                const data = await res.json();
                if (!res.ok) throw new Error(data.error || "Login failed");

                if (data.token) {
                  try {
                    sessionStorage.setItem("authToken", data.token);
                  } catch {}
                }
                if (data) {
                  fetch("/api/track", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      name: data.user.name,
                      email: data.user.email,
                      task: "login",
                    }),
                  });
                }

                // Check if user is active
                if (!data.user.active) {
                  alert(
                    "Your account is not active. Please contact administrator."
                  );
                  return;
                }

                // Check if user needs to change password
                if (data.user.newpassword) {
                  setUserToken(data.token);
                  setUserData(data.user);
                  setShowChangePassword(true);
                  return;
                }

                if (data.user && data.user.position === "head-office") {
                  router.replace("/headoffice");
                } else if (data.user && data.user.position === "admin") {
                  router.replace("/admin");
                } else if (data.user && data.user.position === "employee") {
                  router.replace("/employ");
                } else if (data.user && data.user.position === "deputy") {
                  router.replace("/deputy");
                } else if (data.user && data.user.position === "director") {
                  router.replace("/Directorate");
                } else {
                  router.replace("/");
                }
              } catch (err) {
                alert(err.message);
                setForm((p) => ({ ...p, email: "", password: "" }));
              } finally {
                setLoading(false);
              }
            }}
          >
            <div>
              <label className="block text-gray-600 text-sm font-medium">
                Email
              </label>
              <input
                type="email"
                className="mt-1 w-full border border-gray-300 rounded p-2 focus:outline-none focus:border-gray-500"
                placeholder="Enter your email"
                value={form.email}
                onChange={(e) =>
                  setForm((p) => ({ ...p, email: e.target.value }))
                }
              />
            </div>

            <div>
              <label className="block text-gray-600 text-sm font-medium">
                Password
              </label>
              <input
                type="password"
                className="mt-1 w-full border border-gray-300 rounded p-2 focus:outline-none focus:border-gray-500"
                placeholder="Enter your password"
                value={form.password}
                onChange={(e) =>
                  setForm((p) => ({ ...p, password: e.target.value }))
                }
              />
            </div>

            <button
              disabled={loading}
              className="w-full bg-gray-700 text-white py-2 px-4 rounded hover:bg-gray-800 text-center block"
            >
              {loading ? "Logging in..." : "Login"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
