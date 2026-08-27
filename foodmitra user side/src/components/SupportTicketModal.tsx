import React, { useState } from 'react';
import { X, LifeBuoy, CheckCircle2, RefreshCw } from 'lucide-react';
import api from '../api/axios';

interface SupportTicketModalProps {
  isOpen: boolean;
  onClose: () => void;
  isLoggedIn: boolean;
  onRequireLogin: () => void;
  theme: 'light' | 'dark' | 'warm';
}

export default function SupportTicketModal({
  isOpen,
  onClose,
  isLoggedIn,
  onRequireLogin,
  theme,
}: SupportTicketModalProps) {
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const isDark = theme === 'dark';

  if (!isLoggedIn) {
    return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
        <div
          className={`w-full max-w-sm rounded-3xl p-6 shadow-2xl border text-center ${
            isDark ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-150'
          }`}
        >
          <LifeBuoy className="w-10 h-10 text-orange-500 mx-auto mb-3" />
          <h3 className="text-lg font-black mb-2">Sign in to raise a ticket</h3>
          <p className="text-xs font-semibold text-slate-500 mb-5">
            Please sign in first so our support team can follow up with you directly.
          </p>
          <div className="flex flex-col gap-2">
            <button
              onClick={() => {
                onClose();
                onRequireLogin();
              }}
              className="w-full py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-sm font-bold cursor-pointer"
            >
              Sign In
            </button>
            <button
              onClick={onClose}
              className="w-full py-2.5 text-xs font-bold rounded-xl border cursor-pointer border-slate-200"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!subject.trim() || !message.trim()) {
      setErrorMsg('Please fill in both the subject and message.');
      return;
    }
    setIsSubmitting(true);
    try {
      await api.post('/support/tickets', { subject, message });
      setSuccessMsg("Ticket raised! Our support team will get back to you soon.");
      setSubject('');
      setMessage('');
      setTimeout(() => {
        setSuccessMsg('');
        onClose();
      }, 2000);
    } catch (err: any) {
      setErrorMsg(err?.response?.data?.message || 'Could not submit your ticket. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div
        className={`w-full max-w-md rounded-3xl p-6 shadow-2xl border relative ${
          isDark ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-150'
        }`}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-slate-500/10 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2 mb-4">
          <LifeBuoy className="w-6 h-6 text-orange-500" />
          <h3 className="text-lg font-black">Raise a Support Ticket</h3>
        </div>

        {errorMsg && (
          <div className="mb-3 p-3 bg-rose-500/10 border-l-4 border-rose-600 rounded-xl text-xs font-semibold text-rose-600">
            {errorMsg}
          </div>
        )}
        {successMsg && (
          <div className="mb-3 p-3 bg-emerald-500/10 border-l-4 border-emerald-600 rounded-xl text-xs font-semibold text-emerald-600 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            <span>{successMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold tracking-wide uppercase">Subject</label>
            <input
              type="text"
              required
              placeholder="e.g. Missing item in my order"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className={`w-full px-4 py-2.5 rounded-xl text-sm border focus:outline-hidden focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all ${
                isDark ? 'bg-slate-800 border-slate-700 placeholder-slate-500' : 'bg-slate-50 border-slate-150 placeholder-slate-400'
              }`}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold tracking-wide uppercase">Message</label>
            <textarea
              required
              rows={4}
              placeholder="Tell us what happened..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className={`w-full px-4 py-2.5 rounded-xl text-sm border resize-none focus:outline-hidden focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all ${
                isDark ? 'bg-slate-800 border-slate-700 placeholder-slate-500' : 'bg-slate-50 border-slate-150 placeholder-slate-400'
              }`}
            />
          </div>
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full mt-1 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-sm font-bold cursor-pointer flex items-center justify-center gap-2"
          >
            {isSubmitting && <RefreshCw className="w-4 h-4 animate-spin" />}
            <span>Submit Ticket</span>
          </button>
        </form>
      </div>
    </div>
  );
}
