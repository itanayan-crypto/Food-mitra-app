import React, { useState, useEffect } from "react";
import { useProfile, useUpdateProfile, useChangePassword, useActivityLogs } from "../api/hooks";
import { User, Key, ClipboardList, CheckCircle, AlertCircle, Save, KeyRound } from "lucide-react";
export default function ProfileSettingsView() {
  const {
    data: profile,
    isLoading,
    refetch
  } = useProfile();
  const {
    data: logs
  } = useActivityLogs();
  const updateProfileMutation = useUpdateProfile();
  const changePasswordMutation = useChangePassword();

  // Profile fields state
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [restaurantImage, setRestaurantImage] = useState("");
  const [restaurantImagePreview, setRestaurantImagePreview] = useState("");

  // Password fields state
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [profileSuccess, setProfileSuccess] = useState("");
  const [profileError, setProfileError] = useState("");
  const [pwSuccess, setPwSuccess] = useState("");
  const [pwError, setPwError] = useState("");
  useEffect(() => {
    if (profile) {
      setName(profile.name);
      setPhone(profile.phone || "");
      setBusinessName(profile.businessName || "");
      setRestaurantImage(profile.restaurant?.image || "");
    }
  }, [profile]);

  useEffect(() => {
    if (restaurantImage instanceof File) {
      const objectUrl = URL.createObjectURL(restaurantImage);
      setRestaurantImagePreview(objectUrl);
      return () => URL.revokeObjectURL(objectUrl);
    }
    setRestaurantImagePreview(restaurantImage || "");
  }, [restaurantImage]);
  const handleProfileSubmit = e => {
    e.preventDefault();
    setProfileSuccess("");
    setProfileError("");
    const formData = new FormData();
    formData.append("name", name);
    formData.append("phone", phone);
    formData.append("businessName", businessName);
    if (restaurantImage instanceof File) {
      formData.append("restaurantImage", restaurantImage);
    } else {
      formData.append("restaurantImage", restaurantImage);
    }
    updateProfileMutation.mutate(formData, {
      onSuccess: res => {
        if (res.success) {
          setProfileSuccess("Profile updated successfully!");
          refetch();
        } else {
          setProfileError(res.message || "Failed to update profile");
        }
      },
      onError: err => {
        setProfileError(err.response?.data?.message || "An error occurred");
      }
    });
  };
  const handlePasswordSubmit = e => {
    e.preventDefault();
    setPwSuccess("");
    setPwError("");
    if (newPassword !== confirmPassword) {
      setPwError("New passwords do not match.");
      return;
    }
    changePasswordMutation.mutate({
      oldPassword,
      newPassword
    }, {
      onSuccess: res => {
        if (res.success) {
          setPwSuccess("Password changed successfully!");
          setOldPassword("");
          setNewPassword("");
          setConfirmPassword("");
        } else {
          setPwError(res.message || "Failed to change password");
        }
      },
      onError: err => {
        setPwError(err.response?.data?.message || "An error occurred");
      }
    });
  };
  return <div className="space-y-6 text-xs text-neutral-200">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight">Profile Settings</h1>
        <p className="text-xs text-neutral-400">Update your account credentials, security preferences and track activities.</p>
      </div>

      {isLoading ? <div className="flex items-center justify-center p-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500"></div>
        </div> : <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column: Profile Info & Password Edit */}
          <div className="lg:col-span-2 space-y-6">
            {/* Card 1: Core profile information */}
            <form onSubmit={handleProfileSubmit} className="bg-neutral-900 border border-neutral-800 p-6 rounded-2xl space-y-4">
              <div className="flex items-center space-x-2 text-emerald-400 border-b border-neutral-800 pb-3">
                <User className="w-4 h-4" />
                <span className="font-bold text-xs uppercase tracking-wider">Account Contact Details</span>
              </div>

              {profileSuccess && <div className="p-2.5 bg-emerald-900/30 border border-emerald-500/40 rounded-xl text-emerald-200 flex items-center space-x-2 text-[11px]">
                  <CheckCircle className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>{profileSuccess}</span>
                </div>}

              {profileError && <div className="p-2.5 bg-red-900/30 border border-red-500/40 rounded-xl text-red-200 flex items-center space-x-2 text-[11px]">
                  <AlertCircle className="w-3.5 h-3.5 text-red-400 shrink-0" />
                  <span>{profileError}</span>
                </div>}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-neutral-400 mb-1.5 uppercase tracking-wider text-[10px]">Merchant Name</label>
                  <input type="text" required value={name} onChange={e => setName(e.target.value)} className="w-full bg-neutral-950 border border-neutral-800 focus:border-emerald-500 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none transition-colors" />
                </div>
                <div>
                  <label className="block font-semibold text-neutral-400 mb-1.5 uppercase tracking-wider text-[10px]">Contact Mobile</label>
                  <input type="tel" required value={phone} onChange={e => setPhone(e.target.value)} className="w-full bg-neutral-950 border border-neutral-800 focus:border-emerald-500 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none transition-colors" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-neutral-400 mb-1.5 uppercase tracking-wider text-[10px]">Merchant Email Address (Readonly)</label>
                  <input type="email" disabled value={profile?.email || ""} className="w-full bg-neutral-950/40 border border-neutral-800 rounded-xl px-4 py-2.5 text-xs text-neutral-500 focus:outline-none transition-colors font-semibold" />
                </div>
                <div>
                  <label className="block font-semibold text-neutral-400 mb-1.5 uppercase tracking-wider text-[10px]">Business Brand name</label>
                  <input type="text" required value={businessName} onChange={e => setBusinessName(e.target.value)} className="w-full bg-neutral-950 border border-neutral-800 focus:border-emerald-500 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none transition-colors" />
                </div>
              </div>
              <div>
                <label className="block font-semibold text-neutral-400 mb-1.5 uppercase tracking-wider text-[10px]">Restaurant Photo</label>
                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                  <div className="w-full sm:w-40 h-32 rounded-2xl overflow-hidden bg-neutral-950 border border-neutral-800">
                    <img src={restaurantImagePreview || "https://via.placeholder.com/320x240?text=Restaurant+Photo"} alt="Restaurant" className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 space-y-2">
                    <input id="restaurantImageUpload" type="file" accept="image/*" className="hidden" onChange={e => {
                      const file = e.target.files?.[0];
                      if (file) setRestaurantImage(file);
                    }} />
                    <label htmlFor="restaurantImageUpload" className="inline-flex items-center justify-center px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer transition-colors">
                      Upload new photo
                    </label>
                    {restaurantImage && typeof restaurantImage === "string" && <p className="text-[10px] text-neutral-500 truncate">{restaurantImage}</p>}
                    {restaurantImage && restaurantImage instanceof File && <p className="text-[10px] text-neutral-500 truncate">{restaurantImage.name}</p>}
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button type="submit" disabled={updateProfileMutation.isPending} className="flex items-center space-x-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-4 py-2.5 rounded-xl transition-all shadow-md">
                  <Save className="w-3.5 h-3.5" />
                  <span>Update Profile Info</span>
                </button>
              </div>
            </form>

            {/* Card 2: Password reset */}
            <form onSubmit={handlePasswordSubmit} className="bg-neutral-900 border border-neutral-800 p-6 rounded-2xl space-y-4">
              <div className="flex items-center space-x-2 text-emerald-400 border-b border-neutral-800 pb-3">
                <KeyRound className="w-4 h-4" />
                <span className="font-bold text-xs uppercase tracking-wider">Change Password Node</span>
              </div>

              {pwSuccess && <div className="p-2.5 bg-emerald-900/30 border border-emerald-500/40 rounded-xl text-emerald-200 flex items-center space-x-2 text-[11px]">
                  <CheckCircle className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>{pwSuccess}</span>
                </div>}

              {pwError && <div className="p-2.5 bg-red-900/30 border border-red-500/40 rounded-xl text-red-200 flex items-center space-x-2 text-[11px]">
                  <AlertCircle className="w-3.5 h-3.5 text-red-400 shrink-0" />
                  <span>{pwError}</span>
                </div>}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block font-semibold text-neutral-400 mb-1.5 uppercase tracking-wider text-[10px]">Old Password</label>
                  <input type="password" required value={oldPassword} onChange={e => setOldPassword(e.target.value)} className="w-full bg-neutral-950 border border-neutral-800 focus:border-emerald-500 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none transition-colors" />
                </div>
                <div>
                  <label className="block font-semibold text-neutral-400 mb-1.5 uppercase tracking-wider text-[10px]">New Password</label>
                  <input type="password" required value={newPassword} onChange={e => setNewPassword(e.target.value)} className="w-full bg-neutral-950 border border-neutral-800 focus:border-emerald-500 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none transition-colors" />
                </div>
                <div>
                  <label className="block font-semibold text-neutral-400 mb-1.5 uppercase tracking-wider text-[10px]">Confirm New Password</label>
                  <input type="password" required value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} className="w-full bg-neutral-950 border border-neutral-800 focus:border-emerald-500 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none transition-colors" />
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button type="submit" disabled={changePasswordMutation.isPending} className="flex items-center space-x-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-4 py-2.5 rounded-xl transition-all shadow-md">
                  <Key className="w-3.5 h-3.5" />
                  <span>Update Password</span>
                </button>
              </div>
            </form>
          </div>

          {/* Right Column: Security Activity logs */}
          <div className="space-y-4">
            <div className="bg-neutral-900 border border-neutral-800 p-5 rounded-2xl space-y-4">
              <div className="flex items-center space-x-2 text-emerald-400 border-b border-neutral-800 pb-3">
                <ClipboardList className="w-4 h-4" />
                <span className="font-bold text-xs uppercase tracking-wider">Security Activity Log</span>
              </div>

              <div className="space-y-4 max-h-[360px] overflow-y-auto pr-1">
                {logs && logs.length > 0 ? logs.map((log, idx) => <div key={idx} className="space-y-1 p-2.5 bg-neutral-950 rounded-xl border border-neutral-800/60 text-[11px]">
                      <div className="flex justify-between items-center text-[10px] text-neutral-500">
                        <span className="font-bold text-emerald-400 uppercase tracking-wide font-mono">{log.action}</span>
                        <span>{new Date(log.createdAt).toLocaleDateString()}</span>
                      </div>
                      <p className="text-neutral-300 font-medium leading-relaxed">{log.description}</p>
                      {log.ipAddress && <p className="text-[9px] text-neutral-600 font-mono">IP: {log.ipAddress}</p>}
                    </div>) : <p className="text-xs text-neutral-500">No activity logged.</p>}
              </div>
            </div>
          </div>
        </div>}
    </div>;
}