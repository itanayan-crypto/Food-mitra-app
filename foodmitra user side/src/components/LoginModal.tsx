import logo from '../assets/food_mytra_exact.svg';
import React, { useState } from 'react';
import api from '../api/axios';
import { X, Eye, EyeOff, Sparkles, Mail, User, Phone, Lock, CheckCircle2, ShieldCheck, ArrowLeft, RefreshCw } from 'lucide-react';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (user: { name: string; email: string; phone?: string }) => void;
  theme: 'light' | 'dark' | 'warm';
}

export default function LoginModal({ isOpen, onClose, onLoginSuccess, theme }: LoginModalProps) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  // Forgot-password is a real two-step flow now: request a reset token,
  // then submit that token + a new password.
  const [resetStep, setResetStep] = useState<'request' | 'code'>('request');
  const [resetToken, setResetToken] = useState('');
  const [resetNewPassword, setResetNewPassword] = useState('');
  const [resetConfirmPassword, setResetConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Form Fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [rememberMe, setRememberMe] = useState(true);

  // Feedback states
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  if (!isOpen) return null;

  const isDark = theme === 'dark';
  const isWarm = theme === 'warm';

  const resetForm = () => {
    setEmail('');
    setPassword('');
    setConfirmPassword('');
    setFullName('');
    setPhoneNumber('');
    setErrorMsg('');
    setSuccessMsg('');
    setResetStep('request');
    setResetToken('');
    setResetNewPassword('');
    setResetConfirmPassword('');
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setIsLoading(true);

    (async () => {
      try {
        // Call backend customer login endpoint
        const res = await api.post('/auth/customer/login', { email, password });
        if (res.data?.success) {
          const { accessToken, refreshToken, user } = res.data.data;
          localStorage.setItem('fm_access_token', accessToken);
          localStorage.setItem('fm_refresh_token', refreshToken);
          localStorage.setItem('fm_logged_in_user', JSON.stringify(user));
          onLoginSuccess(user);
          setSuccessMsg('Signed in successfully!');
          setIsLoading(false);
          setTimeout(() => {
            onClose();
            resetForm();
          }, 800);
          return;
        }
        setErrorMsg(res.data?.message || 'Login failed');
      } catch (err: any) {
        // Demo fallback
        const isDemoAdmin = email === 'vendor@foodmatrix.com' && password === '123456';
        if (isDemoAdmin) {
          const loggedUser = { name: 'FoodMitra Vendor', email: 'vendor@foodmatrix.com', phone: '+91 9876543210' };
          localStorage.setItem('fm_logged_in_user', JSON.stringify(loggedUser));
          onLoginSuccess(loggedUser);
          setSuccessMsg('Signed in (demo) successfully!');
          setTimeout(() => { onClose(); resetForm(); }, 800);
        } else {
          setErrorMsg(err?.response?.data?.message || '❌ Invalid Email or Password.');
        }
      } finally {
        setIsLoading(false);
      }
    })();
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (password !== confirmPassword) {
      setErrorMsg('❌ Passwords do not match.');
      return;
    }

    setIsLoading(true);
    (async () => {
      try {
        const res = await api.post('/auth/customer/register', { email, password, name: fullName, phone: phoneNumber });
        if (res.data?.success) {
          setSuccessMsg('🎉 Account created successfully! Please sign in.');
          setTimeout(() => {
            setIsSignUp(false);
            setSuccessMsg('');
            setPassword('');
            setConfirmPassword('');
          }, 1500);
          return;
        }
        setErrorMsg(res.data?.message || 'Registration failed');
      } catch (err: any) {
        setErrorMsg(err?.response?.data?.message || 'Registration failed');
      } finally {
        setIsLoading(false);
      }
    })();
  };

  const handleForgotPasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setIsLoading(true);

    (async () => {
      try {
        const res = await api.post('/auth/customer/forgot-password', { email });
        setIsLoading(false);
        setSuccessMsg(
          res.data?.message ||
            '📬 If that email is registered, a reset code has been sent.',
        );
        // Move to step 2: the user enters the token they received (in dev,
        // the token is logged by the backend since no SMTP is configured yet).
        setResetStep('code');
      } catch (err: any) {
        setIsLoading(false);
        setErrorMsg(err?.response?.data?.message || 'Something went wrong. Please try again.');
      }
    })();
  };

  const handleResetPasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (resetNewPassword !== resetConfirmPassword) {
      setErrorMsg("Passwords don't match");
      return;
    }
    if (resetNewPassword.length < 6) {
      setErrorMsg('Password must be at least 6 characters');
      return;
    }

    setIsLoading(true);
    (async () => {
      try {
        const res = await api.post('/auth/customer/reset-password', {
          token: resetToken,
          newPassword: resetNewPassword,
        });
        setIsLoading(false);
        setSuccessMsg(res.data?.message || 'Password reset successfully. Please sign in.');
        setTimeout(() => {
          setIsForgotPassword(false);
          setResetStep('request');
          setResetToken('');
          setResetNewPassword('');
          setResetConfirmPassword('');
          setSuccessMsg('');
        }, 1800);
      } catch (err: any) {
        setIsLoading(false);
        setErrorMsg(err?.response?.data?.message || 'Invalid or expired reset code.');
      }
    })();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      {/* Container Box */}
      <div 
        className={`w-full max-w-5xl rounded-3xl overflow-hidden shadow-2xl flex flex-col md:flex-row max-h-[90vh] border transition-all duration-300 ${
          isDark 
            ? 'bg-slate-900 border-slate-800 text-white shadow-black/80' 
            : isWarm 
              ? 'bg-[#fffdf9] border-amber-200 text-[#451a03] shadow-amber-900/10' 
              : 'bg-white border-slate-100 text-slate-800 shadow-slate-200/50'
        }`}
      >
        {/* Left Side: Brand Panel */}
        <div className="hidden md:flex md:w-5/12 bg-gradient-to-br from-orange-500 to-amber-600 p-8 flex-col justify-between text-white relative overflow-hidden select-none">
          {/* Ambient circle graphics */}
          <div className="absolute -top-16 -left-16 w-56 h-56 bg-white/10 rounded-full blur-xl pointer-events-none" />
          <div className="absolute -bottom-16 -right-16 w-56 h-56 bg-white/10 rounded-full blur-xl pointer-events-none" />

          <div className="flex items-center gap-3 relative z-10">
            <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center border border-white/20 overflow-hidden">
              <img src={logo} alt="FoodMitra logo" className="w-full h-full object-contain" />
            </div>
            <div>
              <span className="text-xl font-black tracking-tight">FoodMitra</span>
              <p className="text-[8px] font-mono tracking-widest text-orange-200 uppercase leading-none">AI Culinary Engine</p>
            </div>
          </div>

          <div className="my-auto py-6 relative z-10 flex flex-col gap-5">
            <div>
              <h2 className="text-2xl lg:text-3xl font-black leading-tight tracking-tight mb-2">Explore Smart Food</h2>
              <p className="text-xs text-orange-50/90 leading-relaxed font-medium">
                Manage your meals, subscribe to premium features, and experience custom emotional culinary recommendation.
              </p>
            </div>

            {/* Feature lists */}
            <div className="flex flex-col gap-2.5">
              {[
                { label: 'AI Mood Food Suggestion', desc: 'Emotion-aware culinary match' },
                { label: 'Group Ordering Platform', desc: 'Sync carts & split bill seamlessly' },
                { label: 'Homemade & Tiffin System', desc: 'Healthy local chefs & kitchen' },
                { label: 'Hyperlocal Rapid Delivery', desc: 'Fresh & warm directly to you' }
              ].map((f, i) => (
                <div key={i} className="flex items-start gap-2.5">
                  <div className="w-6 h-6 rounded-lg bg-white/15 flex items-center justify-center shrink-0 border border-white/10 mt-0.5">
                    <CheckCircle2 className="w-4 h-4 text-amber-200" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold leading-tight">{f.label}</h4>
                    <p className="text-[10px] text-orange-100/70 font-semibold">{f.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="text-[10px] font-semibold text-orange-100/50 flex items-center gap-1 relative z-10">
            <ShieldCheck className="w-4 h-4 text-orange-200/80" />
            <span>Secure Enterprise Authentication Shield</span>
          </div>
        </div>

        {/* Right Side: Interactive Authentication Form */}
        <div className="w-full md:w-7/12 p-6 sm:p-10 flex flex-col justify-between overflow-y-auto max-h-[85vh] md:max-h-none relative">
          
          {/* Close button */}
          <button 
            onClick={onClose}
            className={`absolute top-4 right-4 p-2 rounded-full transition-all border cursor-pointer hover:scale-105 active:scale-95 ${
              isDark 
                ? 'bg-slate-800 border-slate-700 hover:bg-slate-700 text-slate-300' 
                : 'bg-slate-50 border-slate-100 hover:bg-slate-100 text-slate-500'
            }`}
          >
            <X className="w-5 h-5 stroke-[2.5]" />
          </button>

          <div className="my-auto py-2">
            
            {/* Header Messages */}
            <div className="mb-6 text-center md:text-left">
              {isForgotPassword ? (
                <>
                  <h3 className="text-2xl font-black tracking-tight">Forgot Password</h3>
                  <p className={`text-xs font-semibold mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                    Enter your email to receive recovery & security instructions
                  </p>
                </>
              ) : isSignUp ? (
                <>
                  <h3 className="text-2xl font-black tracking-tight">Create Account</h3>
                  <p className={`text-xs font-semibold mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                    Join Nagpur's smart FoodMitra culinary platform
                  </p>
                </>
              ) : (
                <>
                  <h3 className="text-2xl font-black tracking-tight">Welcome Back</h3>
                  <p className={`text-xs font-semibold mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                    Sign in to continue your FoodMitra gourmet journey
                  </p>
                </>
              )}
            </div>

            {/* Error Message */}
            {errorMsg && (
              <div className="mb-4 p-3 bg-rose-500/10 border-l-4 border-rose-600 rounded-xl text-xs font-semibold text-rose-600 animate-slide-down">
                {errorMsg}
              </div>
            )}

            {/* Success Message */}
            {successMsg && (
              <div className="mb-4 p-3 bg-emerald-500/10 border-l-4 border-emerald-600 rounded-xl text-xs font-semibold text-emerald-600 animate-slide-down flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                <span>{successMsg}</span>
              </div>
            )}

            {/* Forms Handler */}
            {isForgotPassword ? (
              resetStep === 'request' ? (
                <form onSubmit={handleForgotPasswordSubmit} className="flex flex-col gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold tracking-wide uppercase">Email Address</label>
                    <div className="relative">
                      <input
                        type="email"
                        required
                        placeholder="you@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className={`w-full pl-10 pr-4 py-2.5 rounded-xl text-sm border focus:outline-hidden focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all ${
                          isDark 
                            ? 'bg-slate-800 border-slate-700 placeholder-slate-500' 
                            : 'bg-slate-50 border-slate-150 placeholder-slate-400'
                        }`}
                      />
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full mt-2 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-sm font-bold shadow-md shadow-orange-500/10 hover:shadow-orange-500/20 cursor-pointer active:scale-98 transition-all flex items-center justify-center gap-2"
                  >
                    {isLoading && <RefreshCw className="w-4 h-4 animate-spin" />}
                    <span>Send Recovery Instructions</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => { setIsForgotPassword(false); setErrorMsg(''); setSuccessMsg(''); }}
                    className={`w-full py-2.5 text-xs font-bold rounded-xl border flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                      isDark 
                        ? 'bg-slate-800 border-slate-700 hover:bg-slate-700 text-slate-300' 
                        : 'bg-slate-100 border-slate-200 hover:bg-slate-200 text-slate-700'
                    }`}
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Back to login</span>
                  </button>
                </form>
              ) : (
                <form onSubmit={handleResetPasswordSubmit} className="flex flex-col gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold tracking-wide uppercase">Reset Code</label>
                    <div className="relative">
                      <input
                        type="text"
                        required
                        placeholder="Paste the code you received"
                        value={resetToken}
                        onChange={(e) => setResetToken(e.target.value)}
                        className={`w-full pl-10 pr-4 py-2.5 rounded-xl text-sm border focus:outline-hidden focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all ${
                          isDark 
                            ? 'bg-slate-800 border-slate-700 placeholder-slate-500' 
                            : 'bg-slate-50 border-slate-150 placeholder-slate-400'
                        }`}
                      />
                      <ShieldCheck className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold tracking-wide uppercase">New Password</label>
                    <div className="relative">
                      <input
                        type="password"
                        required
                        placeholder="At least 6 characters"
                        value={resetNewPassword}
                        onChange={(e) => setResetNewPassword(e.target.value)}
                        className={`w-full pl-10 pr-4 py-2.5 rounded-xl text-sm border focus:outline-hidden focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all ${
                          isDark 
                            ? 'bg-slate-800 border-slate-700 placeholder-slate-500' 
                            : 'bg-slate-50 border-slate-150 placeholder-slate-400'
                        }`}
                      />
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold tracking-wide uppercase">Confirm New Password</label>
                    <div className="relative">
                      <input
                        type="password"
                        required
                        placeholder="Repeat new password"
                        value={resetConfirmPassword}
                        onChange={(e) => setResetConfirmPassword(e.target.value)}
                        className={`w-full pl-10 pr-4 py-2.5 rounded-xl text-sm border focus:outline-hidden focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all ${
                          isDark 
                            ? 'bg-slate-800 border-slate-700 placeholder-slate-500' 
                            : 'bg-slate-50 border-slate-150 placeholder-slate-400'
                        }`}
                      />
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full mt-2 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-sm font-bold shadow-md shadow-orange-500/10 hover:shadow-orange-500/20 cursor-pointer active:scale-98 transition-all flex items-center justify-center gap-2"
                  >
                    {isLoading && <RefreshCw className="w-4 h-4 animate-spin" />}
                    <span>Reset Password</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => { setResetStep('request'); setErrorMsg(''); setSuccessMsg(''); }}
                    className={`w-full py-2.5 text-xs font-bold rounded-xl border flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                      isDark 
                        ? 'bg-slate-800 border-slate-700 hover:bg-slate-700 text-slate-300' 
                        : 'bg-slate-100 border-slate-200 hover:bg-slate-200 text-slate-700'
                    }`}
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Request a new code</span>
                  </button>
                </form>
              )
            ) : isSignUp ? (
              <form onSubmit={handleRegisterSubmit} className="flex flex-col gap-3.5">
                {/* Full Name */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold tracking-wide uppercase">Full Name</label>
                  <div className="relative">
                    <input
                      type="text"
                      required
                      placeholder="John Doe"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className={`w-full pl-10 pr-4 py-2.5 rounded-xl text-sm border focus:outline-hidden focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all ${
                        isDark 
                          ? 'bg-slate-800 border-slate-700 placeholder-slate-500' 
                          : 'bg-slate-50 border-slate-150 placeholder-slate-400'
                      }`}
                    />
                    <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  </div>
                </div>

                {/* Email */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold tracking-wide uppercase">Email Address</label>
                  <div className="relative">
                    <input
                      type="email"
                      required
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className={`w-full pl-10 pr-4 py-2.5 rounded-xl text-sm border focus:outline-hidden focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all ${
                        isDark 
                          ? 'bg-slate-800 border-slate-700 placeholder-slate-500' 
                          : 'bg-slate-50 border-slate-150 placeholder-slate-400'
                      }`}
                    />
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  </div>
                </div>

                {/* Phone Number */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold tracking-wide uppercase">Phone Number</label>
                  <div className="relative">
                    <input
                      type="tel"
                      required
                      placeholder="+91 98765-43210"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      className={`w-full pl-10 pr-4 py-2.5 rounded-xl text-sm border focus:outline-hidden focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all ${
                        isDark 
                          ? 'bg-slate-800 border-slate-700 placeholder-slate-500' 
                          : 'bg-slate-50 border-slate-150 placeholder-slate-400'
                      }`}
                    />
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  </div>
                </div>

                {/* Password and Confirm Password Row */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {/* Password */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold tracking-wide uppercase">Password</label>
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        minLength={6}
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className={`w-full pl-10 pr-10 py-2.5 rounded-xl text-sm border focus:outline-hidden focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all ${
                          isDark 
                            ? 'bg-slate-800 border-slate-700 placeholder-slate-500' 
                            : 'bg-slate-50 border-slate-150 placeholder-slate-400'
                        }`}
                      />
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-orange-500"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {/* Confirm Password */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold tracking-wide uppercase">Confirm</label>
                    <div className="relative">
                      <input
                        type={showConfirmPassword ? 'text' : 'password'}
                        required
                        minLength={6}
                        placeholder="••••••••"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className={`w-full pl-10 pr-10 py-2.5 rounded-xl text-sm border focus:outline-hidden focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all ${
                          isDark 
                            ? 'bg-slate-800 border-slate-700 placeholder-slate-500' 
                            : 'bg-slate-50 border-slate-150 placeholder-slate-400'
                        }`}
                      />
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-orange-500"
                      >
                        {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full mt-2 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-sm font-bold shadow-md shadow-orange-500/10 hover:shadow-orange-500/20 cursor-pointer active:scale-98 transition-all flex items-center justify-center gap-2"
                >
                  {isLoading && <RefreshCw className="w-4 h-4 animate-spin" />}
                  <span>Create FoodMitra Account</span>
                </button>

                <p className="text-center text-xs font-semibold text-slate-500 mt-2">
                  Already have an account?{' '}
                  <button
                    type="button"
                    onClick={() => { setIsSignUp(false); setErrorMsg(''); setSuccessMsg(''); }}
                    className="text-orange-500 hover:underline font-bold"
                  >
                    Sign In
                  </button>
                </p>
              </form>
            ) : (
              <form onSubmit={handleLoginSubmit} className="flex flex-col gap-4">
                {/* Social logins */}
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      onLoginSuccess({ name: 'Google Gourmet', email: 'google.foodie@gmail.com' });
                      onClose();
                    }}
                    className={`py-2 px-4 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 hover:scale-[1.01] active:scale-98 transition-all cursor-pointer ${
                      isDark 
                        ? 'bg-slate-800 border-slate-700 hover:bg-slate-700 text-slate-200' 
                        : 'bg-slate-50 border-slate-150 hover:bg-slate-100 text-slate-600'
                    }`}
                  >
                    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l3.66-2.85z" />
                      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.85c.87-2.6 3.3-4.53 6.16-4.53z" />
                    </svg>
                    <span>Google Login</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      onLoginSuccess({ name: 'Facebook Foodie', email: 'fb.foodie@fb.com' });
                      onClose();
                    }}
                    className={`py-2 px-4 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 hover:scale-[1.01] active:scale-98 transition-all cursor-pointer ${
                      isDark 
                        ? 'bg-slate-800 border-slate-700 hover:bg-slate-700 text-slate-200' 
                        : 'bg-slate-50 border-slate-150 hover:bg-slate-100 text-slate-600'
                    }`}
                  >
                    <svg className="w-4 h-4 shrink-0 fill-blue-600" viewBox="0 0 24 24">
                      <path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1v2h3v3h-3v6.95c4.56-.93 8-4.96 8-9.75z" />
                    </svg>
                    <span>Facebook</span>
                  </button>
                </div>

                <div className="flex items-center my-1 select-none">
                  <div className={`flex-1 h-px ${isDark ? 'bg-slate-800' : 'bg-slate-200'}`} />
                  <span className="text-[10px] font-mono font-bold tracking-widest uppercase mx-3 text-slate-400">Or email credentials</span>
                  <div className={`flex-1 h-px ${isDark ? 'bg-slate-800' : 'bg-slate-200'}`} />
                </div>

                {/* Email address */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold tracking-wide uppercase">Email Address</label>
                  <div className="relative">
                    <input
                      type="email"
                      required
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className={`w-full pl-10 pr-4 py-2.5 rounded-xl text-sm border focus:outline-hidden focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all ${
                        isDark 
                          ? 'bg-slate-800 border-slate-700 placeholder-slate-500 text-white' 
                          : 'bg-slate-50 border-slate-150 placeholder-slate-400 text-slate-800'
                      }`}
                    />
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  </div>
                </div>

                {/* Password input */}
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold tracking-wide uppercase">Password</label>
                    <button
                      type="button"
                      onClick={() => { setIsForgotPassword(true); setResetStep('request'); setErrorMsg(''); setSuccessMsg(''); }}
                      className="text-xs text-orange-500 hover:underline font-bold"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className={`w-full pl-10 pr-10 py-2.5 rounded-xl text-sm border focus:outline-hidden focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all ${
                        isDark 
                          ? 'bg-slate-800 border-slate-700 placeholder-slate-500 text-white' 
                          : 'bg-slate-50 border-slate-150 placeholder-slate-400 text-slate-800'
                      }`}
                    />
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-orange-500"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between select-none">
                  <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="rounded border-slate-300 text-orange-500 focus:ring-orange-500 w-4.5 h-4.5"
                    />
                    <span>Remember me on this browser</span>
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-sm font-bold shadow-md shadow-orange-500/10 hover:shadow-orange-500/20 cursor-pointer active:scale-98 transition-all flex items-center justify-center gap-2"
                >
                  {isLoading && <RefreshCw className="w-4 h-4 animate-spin" />}
                  <span>Sign In to Dashboard</span>
                </button>

                <p className="text-center text-xs font-semibold text-slate-500 mt-2">
                  Don't have an account?{' '}
                  <button
                    type="button"
                    onClick={() => { setIsSignUp(true); setErrorMsg(''); setSuccessMsg(''); }}
                    className="text-orange-500 hover:underline font-bold"
                  >
                    Sign Up
                  </button>
                </p>
              </form>
            )}
          </div>

          {/* Bottom helper credentials overlay */}
          {!isSignUp && !isForgotPassword && (
            <div className={`mt-6 p-3 rounded-2xl border flex flex-col gap-1 ${
              isDark ? 'bg-slate-800/40 border-slate-700/60' : 'bg-orange-50/40 border-orange-100/60'
            }`}>
              <span className="text-[10px] font-mono font-black tracking-wider uppercase text-orange-500">Quick Demo Access</span>
              <p className="text-[11px] leading-relaxed font-medium">
                Use <strong className="font-bold font-mono">vendor@foodmatrix.com</strong> with password <strong className="font-bold font-mono">123456</strong> or click 'Sign Up' to register your custom profile.
              </p>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
