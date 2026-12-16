import { useState, useEffect } from "react";
import axios from "axios";
import {
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Pencil,
  LogOut,
  X,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
} from "lucide-react";
import { API_BASE } from "../App";

export default function Profile({ user, onUpdateProfile, onLogout }) {
  const [isEditing, setIsEditing] = useState(false);
  const [tempUser, setTempUser] = useState({
    name: user?.name || "",
    email: user?.email || "",
  });

  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  });

  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", message: "" });
  const [passwordError, setPasswordError] = useState("");

  useEffect(() => {
    if (user) {
      setTempUser({ name: user.name || "", email: user.email || "" });
    }
  }, [user]);

  const getAuthHeaders = () => {
    const token = localStorage.getItem("token") || sessionStorage.getItem("token");
    return { Authorization: `Bearer ${token}` };
  };

  const showToast = (type, message) => {
    setFeedback({ type, message });
    setTimeout(() => setFeedback({ type: "", message: "" }), 4000);
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!tempUser.name.trim() || !tempUser.email.trim()) {
      showToast("error", "Name and email are required.");
      return;
    }

    setLoading(true);
    try {
      const res = await axios.put(
        `${API_BASE}/user/profile`,
        { name: tempUser.name.trim(), email: tempUser.email.trim() },
        { headers: getAuthHeaders() }
      );

      if (res.data?.success && res.data?.user) {
        onUpdateProfile(res.data.user);
        setIsEditing(false);
        showToast("success", "Profile updated successfully.");
      }
    } catch (err) {
      showToast(
        "error",
        err.response?.data?.message || "Failed to update profile."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCancelEdit = () => {
    setTempUser({ name: user?.name || "", email: user?.email || "" });
    setIsEditing(false);
  };

  const closePasswordModal = () => {
    if (loading) return;
    setShowPasswordModal(false);
    setPasswordData({ currentPassword: "", newPassword: "", confirmPassword: "" });
    setShowPasswords({ current: false, new: false, confirm: false });
    setPasswordError("");
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPasswordError("");

    const { currentPassword, newPassword, confirmPassword } = passwordData;

    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordError("All password fields are required.");
      return;
    }
    if (newPassword.length < 8) {
      setPasswordError("New password must be at least 8 characters long.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError("New password and confirmation do not match.");
      return;
    }

    setLoading(true);
    try {
      const res = await axios.put(
        `${API_BASE}/user/password`,
        { currentPassword, newPassword },
        { headers: getAuthHeaders() }
      );

      if (res.data?.success) {
        closePasswordModal();
        showToast("success", "Password changed successfully.");
      }
    } catch (err) {
      setPasswordError(
        err.response?.data?.message || "Failed to change password."
      );
    } finally {
      setLoading(false);
    }
  };

  const initial = user?.name ? user.name.charAt(0).toUpperCase() : "U";

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Feedback Banner */}
      {feedback.message && (
        <div
          className={`p-4 rounded-2xl backdrop-blur-md border flex items-center gap-3 text-sm font-semibold shadow-sm ${
            feedback.type === "success"
              ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-900"
              : "bg-rose-500/15 border-rose-500/30 text-rose-900"
          }`}
        >
          {feedback.type === "success" ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}

      {/* Profile Header Card */}
      <div className="glass-panel rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row items-center gap-6">
        <div className="w-20 h-20 rounded-3xl bg-gradient-to-tr from-indigo-600 via-violet-600 to-teal-500 text-white text-3xl font-extrabold flex items-center justify-center shadow-lg shadow-indigo-500/25 shrink-0">
          {initial}
        </div>
        <div className="text-center sm:text-left min-w-0">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 truncate tracking-tight">
            {user?.name || "User"}
          </h1>
          <p className="text-sm text-slate-500 truncate mt-0.5">
            {user?.email || ""}
          </p>
          <span className="inline-flex items-center gap-1.5 mt-3 px-3.5 py-1 rounded-full text-xs font-bold bg-indigo-500/10 text-indigo-700 border border-indigo-500/20">
            <ShieldCheck className="w-3.5 h-3.5 text-teal-600" />
            Verified Workspace Account
          </span>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Personal Information Card */}
        <div className="glass-panel rounded-3xl p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-2xl bg-indigo-500/10 text-indigo-600 flex items-center justify-center">
                <User className="w-5 h-5" />
              </div>
              <h2 className="text-base font-bold text-slate-900">
                Personal Information
              </h2>
            </div>

            {!isEditing && (
              <button
                onClick={() => setIsEditing(true)}
                disabled={loading}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-white/75 hover:bg-white text-slate-800 border border-white shadow-2xs transition cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5 text-indigo-600" />
                Edit
              </button>
            )}
          </div>

          {isEditing ? (
            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                  Full Name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    disabled={loading}
                    value={tempUser.name}
                    onChange={(e) =>
                      setTempUser((prev) => ({ ...prev, name: e.target.value }))
                    }
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-2xl bg-white/80 border border-white focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    disabled={loading}
                    value={tempUser.email}
                    onChange={(e) =>
                      setTempUser((prev) => ({ ...prev, email: e.target.value }))
                    }
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-2xl bg-white/80 border border-white focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                  />
                </div>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 py-2.5 px-4 bg-gradient-to-r from-indigo-600 to-teal-500 hover:from-indigo-700 hover:to-teal-600 disabled:opacity-60 text-white text-sm font-bold rounded-2xl shadow-md shadow-indigo-500/20 transition cursor-pointer"
                >
                  {loading ? "Saving..." : "Save Changes"}
                </button>
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  disabled={loading}
                  className="py-2.5 px-4 bg-white/75 hover:bg-white text-slate-700 border border-white text-sm font-bold rounded-2xl transition cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-3.5">
              <div className="p-4 rounded-2xl bg-white/60 border border-white/80">
                <p className="text-xs font-semibold text-slate-500">Full Name</p>
                <p className="text-sm font-bold text-slate-900 mt-1">
                  {user?.name}
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-white/60 border border-white/80">
                <p className="text-xs font-semibold text-slate-500">Email Address</p>
                <p className="text-sm font-bold text-slate-900 mt-1">
                  {user?.email}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Account Security Card */}
        <div className="glass-panel rounded-3xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2.5 mb-6">
              <div className="w-9 h-9 rounded-2xl bg-teal-500/10 text-teal-600 flex items-center justify-center">
                <Lock className="w-5 h-5" />
              </div>
              <h2 className="text-base font-bold text-slate-900">
                Account Security
              </h2>
            </div>

            <div className="p-4 rounded-2xl bg-white/60 border border-white/80 flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-bold text-slate-900">Password</p>
                <p className="text-xs text-slate-500 mt-0.5">
                  Update your password regularly to keep your account secure
                </p>
              </div>
              <button
                onClick={() => setShowPasswordModal(true)}
                disabled={loading}
                className="px-4 py-2 bg-white/85 hover:bg-white text-slate-800 border border-white text-xs font-bold rounded-xl shadow-2xs shrink-0 transition cursor-pointer"
              >
                Change
              </button>
            </div>
          </div>

          <button
            onClick={onLogout}
            disabled={loading}
            className="w-full mt-6 py-3 px-4 bg-rose-500/10 hover:bg-rose-500/20 text-rose-700 border border-rose-500/20 text-sm font-bold rounded-2xl flex items-center justify-center gap-2 transition cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Sign Out of Account
          </button>
        </div>
      </div>

      {/* Change Password Modal */}
      {showPasswordModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-md p-4">
          <div className="bg-white/90 backdrop-blur-2xl rounded-3xl shadow-2xl border border-white w-full max-w-md overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200/60">
              <h3 className="text-lg font-extrabold text-slate-900">Change Password</h3>
              <button
                onClick={closePasswordModal}
                className="p-1.5 rounded-xl bg-slate-100/80 text-slate-500 hover:bg-slate-200/80 hover:text-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handlePasswordSubmit} className="p-6 space-y-4">
              {passwordError && (
                <div className="p-3 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-700 text-xs font-semibold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{passwordError}</span>
                </div>
              )}

              {/* Current Password */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  Current Password
                </label>
                <div className="relative">
                  <input
                    type={showPasswords.current ? "text" : "password"}
                    required
                    value={passwordData.currentPassword}
                    onChange={(e) =>
                      setPasswordData((prev) => ({
                        ...prev,
                        currentPassword: e.target.value,
                      }))
                    }
                    placeholder="Enter current password"
                    className="w-full pl-4 pr-10 py-2.5 rounded-2xl bg-white/80 border border-slate-200/80 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setShowPasswords((prev) => ({
                        ...prev,
                        current: !prev.current,
                      }))
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                  >
                    {showPasswords.current ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              {/* New Password */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  New Password
                </label>
                <div className="relative">
                  <input
                    type={showPasswords.new ? "text" : "password"}
                    required
                    value={passwordData.newPassword}
                    onChange={(e) =>
                      setPasswordData((prev) => ({
                        ...prev,
                        newPassword: e.target.value,
                      }))
                    }
                    placeholder="At least 8 characters"
                    className="w-full pl-4 pr-10 py-2.5 rounded-2xl bg-white/80 border border-slate-200/80 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setShowPasswords((prev) => ({ ...prev, new: !prev.new }))
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                  >
                    {showPasswords.new ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              {/* Confirm New Password */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  Confirm New Password
                </label>
                <div className="relative">
                  <input
                    type={showPasswords.confirm ? "text" : "password"}
                    required
                    value={passwordData.confirmPassword}
                    onChange={(e) =>
                      setPasswordData((prev) => ({
                        ...prev,
                        confirmPassword: e.target.value,
                      }))
                    }
                    placeholder="Re-enter new password"
                    className="w-full pl-4 pr-10 py-2.5 rounded-2xl bg-white/80 border border-slate-200/80 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setShowPasswords((prev) => ({
                        ...prev,
                        confirm: !prev.confirm,
                      }))
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                  >
                    {showPasswords.confirm ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 py-2.5 px-4 bg-gradient-to-r from-indigo-600 to-teal-500 hover:from-indigo-700 hover:to-teal-600 disabled:opacity-60 text-white text-sm font-bold rounded-2xl shadow-md shadow-indigo-500/20 transition cursor-pointer"
                >
                  {loading ? "Updating..." : "Update Password"}
                </button>
                <button
                  type="button"
                  onClick={closePasswordModal}
                  disabled={loading}
                  className="py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-bold rounded-2xl transition cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}