import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useAdminProfile, useUpdateAdminProfile, useChangeAdminPassword } from "../api/hooks";
import { Card, LoadingState, ErrorState } from "../components/Common";

export default function SettingsPage() {
  const { data: profile, isLoading, isError } = useAdminProfile();
  const updateProfile = useUpdateAdminProfile();
  const changePassword = useChangeAdminPassword();

  const [form, setForm] = useState({ name: "", email: "", phone: "" });
  const [pw, setPw] = useState({ currentPassword: "", newPassword: "" });

  useEffect(() => {
    if (profile) setForm({ name: profile.name || "", email: profile.email || "", phone: profile.phone || "" });
  }, [profile]);

  const saveProfile = async (e) => {
    e.preventDefault();
    try {
      await updateProfile.mutateAsync(form);
      toast.success("Profile updated");
    } catch (err) {
      toast.error(err.response?.data?.message || "Update failed");
    }
  };

  const savePassword = async (e) => {
    e.preventDefault();
    try {
      await changePassword.mutateAsync(pw);
      toast.success("Password changed");
      setPw({ currentPassword: "", newPassword: "" });
    } catch (err) {
      toast.error(err.response?.data?.message || "Password change failed");
    }
  };

  if (isLoading) return <LoadingState label="Loading settings..." />;
  if (isError) return <ErrorState message="Check the /admin/profile endpoint." />;

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-lg font-bold text-slate-800">Settings</h1>
        <p className="text-slate-400">Manage your admin account</p>
      </div>

      <Card>
        <h2 className="font-bold text-slate-800 mb-4">Profile</h2>
        <form onSubmit={saveProfile} className="space-y-4">
          <div>
            <label className="block font-semibold text-slate-600 mb-1.5">Name</label>
            <input
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-[#f97316] focus:ring-1 focus:ring-[#f97316] text-slate-700"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-600 mb-1.5">Email</label>
            <input
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-[#f97316] focus:ring-1 focus:ring-[#f97316] text-slate-700"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-600 mb-1.5">Phone</label>
            <input
              value={form.phone}
              onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-[#f97316] focus:ring-1 focus:ring-[#f97316] text-slate-700"
            />
          </div>
          <button type="submit" disabled={updateProfile.isPending} className="bg-[#f97316] hover:bg-[#ea580c] text-white font-bold px-4 py-2.5 rounded-xl disabled:opacity-60">
            Save Profile
          </button>
        </form>
      </Card>

      <Card>
        <h2 className="font-bold text-slate-800 mb-4">Change Password</h2>
        <form onSubmit={savePassword} className="space-y-4">
          <div>
            <label className="block font-semibold text-slate-600 mb-1.5">Current Password</label>
            <input
              type="password"
              value={pw.currentPassword}
              onChange={(e) => setPw((p) => ({ ...p, currentPassword: e.target.value }))}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-[#f97316] focus:ring-1 focus:ring-[#f97316] text-slate-700"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-600 mb-1.5">New Password</label>
            <input
              type="password"
              value={pw.newPassword}
              onChange={(e) => setPw((p) => ({ ...p, newPassword: e.target.value }))}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-[#f97316] focus:ring-1 focus:ring-[#f97316] text-slate-700"
            />
          </div>
          <button type="submit" disabled={changePassword.isPending} className="bg-slate-800 hover:bg-slate-900 text-white font-bold px-4 py-2.5 rounded-xl disabled:opacity-60">
            Update Password
          </button>
        </form>
      </Card>
    </div>
  );
}
