import React, { useState } from 'react';
import { ArrowLeft, CheckCircle2, KeyRound, LogIn, ShieldAlert, UserPlus, Eye, EyeOff } from 'lucide-react';
import { ALL_DISTRICTS } from '../data/bdConfig';
import type { PageId } from '../types';
import { api } from '../utils/api';

interface LoginPageProps {
  onLogin: (payload: { phone: string; password: string }) => Promise<void>;
  onNavigate: (page: PageId) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onLogin, onNavigate }) => {
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone.trim() || !password) {
      setError('অনুগ্রহ করে মোবাইল নম্বর এবং পাসওয়ার্ড দিন।');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      await onLogin({ phone: phone.trim(), password });
      onNavigate('account');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'সাইন ইন করতে সমস্যা হয়েছে');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-lg mx-auto px-4 sm:px-6 py-10">
      <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-blue-700">
            <LogIn className="w-5 h-5" aria-hidden="true" />
            <span className="text-xs font-semibold">ক্রেতা ও বিক্রেতা লগইন</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900">আপনার অ্যাকাউন্টে প্রবেশ করুন</h1>
          <p className="text-sm text-slate-600">
            নিবন্ধিত মোবাইল নম্বর ও পাসওয়ার্ড দিয়ে আপনার অর্ডার, বুকিং ও বিক্রেতা প্যানেল পরিচালনা করুন
          </p>
        </div>

        {error && (
          <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-4 py-2.5">
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-slate-700">মোবাইল নম্বর *</span>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="01XXXXXXXXX"
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
            />
          </label>

          <label className="block space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-700">পাসওয়ার্ড *</span>
              <button
                type="button"
                onClick={() => onNavigate('forgot-password')}
                className="text-xs font-semibold text-blue-700 hover:underline cursor-pointer"
              >
                পাসওয়ার্ড ভুলে গেছেন?
              </button>
            </div>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="পাসওয়ার্ড লিখুন"
                className="w-full px-3.5 py-2.5 pr-12 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'পাসওয়ার্ড লুকান' : 'পাসওয়ার্ড দেখুন'}
                className="absolute inset-y-0 right-0 px-3 flex items-center text-slate-500 hover:text-blue-700"
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </label>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 px-5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
          >
            {submitting ? 'যাচাই করা হচ্ছে...' : 'লগইন করুন'}
          </button>
        </form>

        <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs">
          <span className="text-slate-600">নতুন ব্যবসায়ী বা ক্রেতা?</span>
          <button
            type="button"
            onClick={() => onNavigate('auth-register')}
            className="font-semibold text-blue-700 hover:underline cursor-pointer"
          >
            নতুন অ্যাকাউন্ট তৈরি করুন
          </button>
        </div>
      </div>
    </div>
  );
};

interface RegisterAccountPageProps {
  onRegister: (payload: {
    name: string;
    phone: string;
    email: string;
    district: string;
    role: string;
    accountType: 'buyer' | 'seller';
    password: string;
  }) => Promise<void>;
  onNavigate: (page: PageId) => void;
}

export const RegisterAccountPage: React.FC<RegisterAccountPageProps> = ({
  onRegister,
  onNavigate,
}) => {
  const [accountType, setAccountType] = useState<'buyer' | 'seller'>('buyer');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [district, setDistrict] = useState('ঢাকা');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || password.length < 6) {
      setError('পূর্ণ নাম, মোবাইল নম্বর এবং কমপক্ষে ৬ অক্ষরের পাসওয়ার্ড দিন।');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      await onRegister({
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim(),
        district,
        accountType,
        role:
          accountType === 'seller' ? 'দোকান মালিক ও সরবরাহকারী' : 'পাইকারি ও খুচরা ক্রেতা',
        password,
      });
      onNavigate(accountType === 'seller' ? 'seller-dashboard' : 'account');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'নিবন্ধন সম্পন্ন করতে সমস্যা হয়েছে');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto px-4 sm:px-6 py-10">
      <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-blue-700">
            <UserPlus className="w-5 h-5" aria-hidden="true" />
            <span className="text-xs font-semibold">বাস্তব ব্যবসায়ী ও ক্রেতা নিবন্ধন</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900">নতুন অ্যাকাউন্ট খুলুন</h1>
          <p className="text-sm text-slate-600">
            আপনার অ্যাকাউন্ট সার্ভার ডাটাবেসে সংরক্ষিত থাকবে এবং ক্রেতা বা বিক্রেতা প্যানেলে প্রবেশ করতে পারবেন
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setAccountType('buyer')}
            className={`p-3.5 text-left rounded-xl border transition-colors cursor-pointer ${
              accountType === 'buyer'
                ? 'border-blue-700 bg-blue-50/70'
                : 'border-slate-200 bg-white hover:bg-slate-50'
            }`}
          >
            <p className="text-sm font-bold text-slate-900">ক্রেতা অ্যাকাউন্ট</p>
            <p className="text-xs text-slate-600 mt-0.5">পাইকারি পণ্য ক্রয় ও পরিবহন বুকিং</p>
          </button>

          <button
            type="button"
            onClick={() => setAccountType('seller')}
            className={`p-3.5 text-left rounded-xl border transition-colors cursor-pointer ${
              accountType === 'seller'
                ? 'border-blue-700 bg-blue-50/70'
                : 'border-slate-200 bg-white hover:bg-slate-50'
            }`}
          >
            <p className="text-sm font-bold text-slate-900">বিক্রেতা অ্যাকাউন্ট</p>
            <p className="text-xs text-slate-600 mt-0.5">দোকান, স্টক ও অর্ডার পরিচালনা</p>
          </button>
        </div>

        {error && (
          <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-4 py-2.5">
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-700">পূর্ণ নাম *</span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="আপনার নাম"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-700">মোবাইল নম্বর *</span>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="01XXXXXXXXX"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-700">ইমেইল (ঐচ্ছিক)</span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-700">জেলা</span>
              <select
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-700"
              >
                {ALL_DISTRICTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-slate-700">পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর) *</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••"
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
            />
          </label>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 px-5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
          >
            {submitting ? 'অ্যাকাউন্ট তৈরি হচ্ছে...' : 'অ্যাকাউন্ট নিবন্ধন সম্পন্ন করুন'}
          </button>
        </form>

        <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs">
          <span className="text-slate-600">ইতিমধ্যে অ্যাকাউন্ট আছে?</span>
          <button
            type="button"
            onClick={() => onNavigate('login')}
            className="font-semibold text-blue-700 hover:underline cursor-pointer"
          >
            লগইন পেজে যান
          </button>
        </div>
      </div>
    </div>
  );
};

interface ForgotPasswordPageProps {
  onNavigate: (page: PageId) => void;
}

export const ForgotPasswordPage: React.FC<ForgotPasswordPageProps> = ({ onNavigate }) => {
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [demoCodeShown, setDemoCodeShown] = useState('');
  const [step, setStep] = useState<'request' | 'reset' | 'done'>('request');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleRequestCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone.trim()) {
      setError('আপনার নিবন্ধিত মোবাইল নম্বর লিখুন।');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      const res = await api.forgotPassword(phone.trim());
      setDemoCodeShown(res.demoResetCode);
      setNotice(res.message);
      setStep('reset');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'রিসেট কোড তৈরি করা যায়নি');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim() || newPassword.length < 6) {
      setError('রিসেট কোড এবং কমপক্ষে ৬ অক্ষরের নতুন পাসওয়ার্ড দিন।');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      const res = await api.resetPassword({
        phone: phone.trim(),
        code: code.trim(),
        newPassword,
      });
      setNotice(res.message);
      setStep('done');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'পাসওয়ার্ড পরিবর্তন করা যায়নি');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-lg mx-auto px-4 sm:px-6 py-10">
      <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
        <button
          type="button"
          onClick={() => onNavigate('login')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>লগইনে ফিরে যান</span>
        </button>

        <div className="space-y-1">
          <div className="flex items-center gap-2 text-blue-700">
            <KeyRound className="w-5 h-5" aria-hidden="true" />
            <span className="text-xs font-semibold">পাসওয়ার্ড পুনরুদ্ধার</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900">পাসওয়ার্ড রিসেট করুন</h1>
          <p className="text-sm text-slate-600">
            নিবন্ধিত মোবাইল নম্বরে ৬-অঙ্কের যাচাইকরণ কোড দিয়ে নতুন পাসওয়ার্ড সেট করুন
          </p>
        </div>

        <div className="bg-amber-50 border border-amber-200 rounded-lg p-3.5 flex items-start gap-2.5 text-xs text-amber-950">
          <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            সতর্কতা: বর্তমানে লাইভ SMS/OTP গেটওয়ে সংযুক্ত নয়, তাই রিসেট কোডটি প্রিভিউ পরীক্ষণের জন্য
            “ডেমো কোড” হিসেবে স্ক্রিনে দেখানো হয়।
          </span>
        </div>

        {error && (
          <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-4 py-2.5">
            {error}
          </p>
        )}

        {step === 'request' && (
          <form onSubmit={handleRequestCode} className="space-y-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-700">নিবন্ধিত মোবাইল নম্বর *</span>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="01XXXXXXXXX"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
              />
            </label>
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 px-5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
            >
              {submitting ? 'কোড তৈরি হচ্ছে...' : 'রিসেট কোড অনুরোধ করুন'}
            </button>
          </form>
        )}

        {step === 'reset' && (
          <form onSubmit={handleReset} className="space-y-4">
            {demoCodeShown && (
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs text-slate-700 space-y-1">
                <p>{notice}</p>
                <p className="font-semibold">
                  ডেমো রিসেট কোড: <span className="font-mono text-sm text-blue-700">{demoCodeShown}</span>
                </p>
              </div>
            )}

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-700">৬-অঙ্কের কোড *</span>
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="৬-অঙ্কের কোড লিখুন"
                className="w-full px-3.5 py-2.5 text-sm font-mono border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-700">নতুন পাসওয়ার্ড *</span>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="কমপক্ষে ৬ অক্ষর"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
              />
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 px-5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
            >
              {submitting ? 'হালনাগাদ হচ্ছে...' : 'পাসওয়ার্ড পরিবর্তন করুন'}
            </button>
          </form>
        )}

        {step === 'done' && (
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-5 text-center space-y-4">
            <CheckCircle2 className="w-8 h-8 text-blue-700 mx-auto" aria-hidden="true" />
            <p className="text-sm font-semibold text-blue-950">{notice}</p>
            <button
              type="button"
              onClick={() => onNavigate('login')}
              className="px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
            >
              সাইন ইন করুন
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
