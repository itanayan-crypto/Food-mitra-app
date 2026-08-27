import React, { useState, useEffect } from "react";
import { useSettings, useUpdateSettings } from "../api/hooks";
import { Save, Store, Clock, Bell, Clipboard, AlertCircle, CheckCircle } from "lucide-react";
export default function StoreSettingsView({
  restaurantId
}) {
  const {
    data: settings,
    isLoading,
    refetch
  } = useSettings(restaurantId);
  const updateSettingsMutation = useUpdateSettings();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [workingHours, setWorkingHours] = useState("");
  const [gstNumber, setGstNumber] = useState("");
  const [fssaiNumber, setFssaiNumber] = useState("");
  const [status, setStatus] = useState("CLOSED");

  // Notifications/Preferences toggles
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [smsNotifications, setSmsNotifications] = useState(true);
  const [autoAcceptOrders, setAutoAcceptOrders] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  useEffect(() => {
    if (settings) {
      setName(settings.name);
      setPhone(settings.phone);
      setAddress(settings.address);
      setWorkingHours(settings.workingHours);
      setGstNumber(settings.gstNumber || "");
      setFssaiNumber(settings.fssaiNumber || "");
      setStatus(settings.status);
      if (settings.settings) {
        setEmailNotifications(settings.settings.emailNotifications);
        setSmsNotifications(settings.settings.smsNotifications);
        setAutoAcceptOrders(settings.settings.autoAcceptOrders);
      }
    }
  }, [settings]);
  const handleSubmit = e => {
    e.preventDefault();
    setSuccessMsg("");
    setErrorMsg("");
    updateSettingsMutation.mutate({
      restaurantId,
      settingsData: {
        name,
        phone,
        address,
        workingHours,
        gstNumber,
        fssaiNumber,
        status,
        emailNotifications,
        smsNotifications,
        autoAcceptOrders
      }
    }, {
      onSuccess: res => {
        if (res.success) {
          setSuccessMsg("Kitchen workspace settings saved successfully!");
          refetch();
        } else {
          setErrorMsg(res.message || "Failed to update settings");
        }
      },
      onError: err => {
        setErrorMsg(err.response?.data?.message || "An error occurred");
      }
    });
  };
  return <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight">Store Settings</h1>
        <p className="text-xs text-neutral-400">Configure your active kitchen hours, status, licenses and alerts.</p>
      </div>

      {isLoading ? <div className="flex items-center justify-center p-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500"></div>
        </div> : <form onSubmit={handleSubmit} className="space-y-6 text-xs text-neutral-200">
          {successMsg && <div className="p-3 bg-emerald-900/30 border border-emerald-500/40 rounded-xl text-emerald-200 flex items-center space-x-2">
              <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{successMsg}</span>
            </div>}

          {errorMsg && <div className="p-3 bg-red-900/30 border border-red-500/40 rounded-xl text-red-200 flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
              <span>{errorMsg}</span>
            </div>}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Side: Kitchen Core Settings Form */}
            <div className="lg:col-span-2 space-y-6">
              {/* Card 1: Core details */}
              <div className="bg-neutral-900 border border-neutral-800 p-6 rounded-2xl space-y-4">
                <div className="flex items-center space-x-2 text-emerald-400 border-b border-neutral-800 pb-3">
                  <Store className="w-4 h-4" />
                  <span className="font-bold text-xs uppercase tracking-wider">Kitchen Identity & Status</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-semibold text-neutral-400 mb-1.5 uppercase tracking-wider text-[10px]">Kitchen Name</label>
                    <input type="text" required value={name} onChange={e => setName(e.target.value)} className="w-full bg-neutral-950 border border-neutral-800 focus:border-emerald-500 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none transition-colors" />
                  </div>
                  <div>
                    <label className="block font-semibold text-neutral-400 mb-1.5 uppercase tracking-wider text-[10px]">Active Status</label>
                    <select value={status} onChange={e => setStatus(e.target.value)} className="w-full bg-neutral-950 border border-neutral-800 focus:border-emerald-500 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none transition-colors cursor-pointer">
                      <option value="OPEN">🟢 OPEN (Ready to accept orders)</option>
                      <option value="CLOSED">🔴 CLOSED (Temporarily offline)</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-semibold text-neutral-400 mb-1.5 uppercase tracking-wider text-[10px]">Kitchen Hotline</label>
                    <input type="tel" required value={phone} onChange={e => setPhone(e.target.value)} className="w-full bg-neutral-950 border border-neutral-800 focus:border-emerald-500 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none transition-colors" />
                  </div>
                  <div>
                    <label className="block font-semibold text-neutral-400 mb-1.5 uppercase tracking-wider text-[10px]">Working Hours Range</label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-neutral-500">
                        <Clock className="w-4 h-4" />
                      </span>
                      <input type="text" required placeholder="e.g. 09:00-22:00" value={workingHours} onChange={e => setWorkingHours(e.target.value)} className="w-full bg-neutral-950 border border-neutral-800 focus:border-emerald-500 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white focus:outline-none transition-colors" />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-neutral-400 mb-1.5 uppercase tracking-wider text-[10px]">Physical Street Address</label>
                  <input type="text" required value={address} onChange={e => setAddress(e.target.value)} className="w-full bg-neutral-950 border border-neutral-800 focus:border-emerald-500 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none transition-colors" />
                </div>
              </div>

              {/* Card 2: Legal Food Credentials */}
              <div className="bg-neutral-900 border border-neutral-800 p-6 rounded-2xl space-y-4">
                <div className="flex items-center space-x-2 text-emerald-400 border-b border-neutral-800 pb-3">
                  <Clipboard className="w-4 h-4" />
                  <span className="font-bold text-xs uppercase tracking-wider">Merchant Credentials & Licenses</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-semibold text-neutral-400 mb-1.5 uppercase tracking-wider text-[10px]">GST Identification Number</label>
                    <input type="text" placeholder="e.g. 09AAACD3302P1Z2" value={gstNumber} onChange={e => setGstNumber(e.target.value.toUpperCase())} className="w-full bg-neutral-950 border border-neutral-800 focus:border-emerald-500 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none transition-colors font-mono" />
                  </div>
                  <div>
                    <label className="block font-semibold text-neutral-400 mb-1.5 uppercase tracking-wider text-[10px]">FSSAI Food License Number</label>
                    <input type="text" placeholder="e.g. 10019051000155" value={fssaiNumber} onChange={e => setFssaiNumber(e.target.value)} className="w-full bg-neutral-950 border border-neutral-800 focus:border-emerald-500 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none transition-colors font-mono" />
                  </div>
                </div>
              </div>
            </div>

            {/* Right Side: Configuration preferences */}
            <div className="space-y-6">
              <div className="bg-neutral-900 border border-neutral-800 p-6 rounded-2xl space-y-5">
                <div className="flex items-center space-x-2 text-emerald-400 border-b border-neutral-800 pb-3">
                  <Bell className="w-4 h-4" />
                  <span className="font-bold text-xs uppercase tracking-wider">Preferences & Alerts</span>
                </div>

                {/* Email Notifications toggle */}
                <div className="flex items-start justify-between">
                  <div className="space-y-0.5">
                    <p className="font-bold text-white">Email Notifications</p>
                    <p className="text-neutral-500 text-[10px]">Receive daily statements and summaries via email</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" checked={emailNotifications} onChange={e => setEmailNotifications(e.target.checked)} className="sr-only peer" />
                    <div className="w-9 h-5 bg-neutral-950 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-neutral-500 after:border-neutral-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-600 peer-checked:after:bg-white"></div>
                  </label>
                </div>

                {/* SMS Notifications toggle */}
                <div className="flex items-start justify-between">
                  <div className="space-y-0.5">
                    <p className="font-bold text-white">SMS Ticket Warnings</p>
                    <p className="text-neutral-500 text-[10px]">Send immediate high-priority SMS alerts on pending tickets</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" checked={smsNotifications} onChange={e => setSmsNotifications(e.target.checked)} className="sr-only peer" />
                    <div className="w-9 h-5 bg-neutral-950 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-neutral-500 after:border-neutral-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-600 peer-checked:after:bg-white"></div>
                  </label>
                </div>

                {/* Auto accept orders toggle */}
                <div className="flex items-start justify-between">
                  <div className="space-y-0.5">
                    <p className="font-bold text-white">Automated Order Accept</p>
                    <p className="text-neutral-500 text-[10px]">Skip manual confirmations; immediately accept incoming orders</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" checked={autoAcceptOrders} onChange={e => setAutoAcceptOrders(e.target.checked)} className="sr-only peer" />
                    <div className="w-9 h-5 bg-neutral-950 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-neutral-500 after:border-neutral-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-600 peer-checked:after:bg-white"></div>
                  </label>
                </div>
              </div>

              <button type="submit" disabled={updateSettingsMutation.isPending} className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-emerald-950/40 transition-all flex items-center justify-center space-x-2">
                <Save className="w-4 h-4" />
                <span>{updateSettingsMutation.isPending ? "Saving changes..." : "Save Settings"}</span>
              </button>
            </div>
          </div>
        </form>}
    </div>;
}