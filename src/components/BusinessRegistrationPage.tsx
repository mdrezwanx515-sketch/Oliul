import React, { useEffect, useState } from 'react';
import { Building2, CheckCircle2, Edit3, PackagePlus, Store } from 'lucide-react';
import { DIVISIONS_WITH_DISTRICTS } from '../data/bdConfig';
import { BusinessRegistration, PageId, ProductCategory, Shop } from '../types';
import { formatBanglaDate, toBanglaDigits } from '../utils/format';

interface RegisterBusinessPayload {
  businessName: string;
  ownerName: string;
  phone: string;
  businessType: Shop['businessType'];
  category: Exclude<ProductCategory, 'সব পণ্য'>;
  division: string;
  district: string;
  address: string;
  tradeLicense: string;
}

interface BusinessRegistrationPageProps {
  registration: BusinessRegistration | null;
  onRegisterBusiness: (payload: RegisterBusinessPayload) => Promise<void>;
  onNavigate: (page: PageId) => void;
}

const CATEGORIES: Exclude<ProductCategory, 'সব পণ্য'>[] = [
  'বস্ত্র ও হ্যান্ডলুম',
  'কৃষি ও খাদ্য',
  'চামড়াজাত পণ্য',
  'প্যাকেজিং',
  'সিরামিক ও হোমওয়্যার',
];

const BUSINESS_TYPES: Shop['businessType'][] = ['পাইকারি', 'উৎপাদক', 'খুচরা ও পরিবেশক'];
const DIVISIONS = Object.keys(DIVISIONS_WITH_DISTRICTS);

export const BusinessRegistrationPage: React.FC<BusinessRegistrationPageProps> = ({
  registration,
  onRegisterBusiness,
  onNavigate,
}) => {
  const [isEditing, setIsEditing] = useState(!registration);
  const [businessName, setBusinessName] = useState(registration?.businessName ?? '');
  const [ownerName, setOwnerName] = useState(registration?.ownerName ?? '');
  const [phone, setPhone] = useState(registration?.phone ?? '');
  const [businessType, setBusinessType] = useState<Shop['businessType']>(
    registration?.businessType ?? 'পাইকারি'
  );
  const [category, setCategory] = useState<Exclude<ProductCategory, 'সব পণ্য'>>(
    registration?.category ?? 'বস্ত্র ও হ্যান্ডলুম'
  );
  const [division, setDivision] = useState(registration?.division ?? 'ঢাকা');
  const [district, setDistrict] = useState(registration?.district ?? 'ঢাকা');
  const [address, setAddress] = useState(registration?.address ?? '');
  const [tradeLicense, setTradeLicense] = useState(registration?.tradeLicense ?? '');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (registration) {
      setBusinessName(registration.businessName);
      setOwnerName(registration.ownerName);
      setPhone(registration.phone);
      setBusinessType(registration.businessType);
      setCategory(registration.category);
      setDivision(registration.division);
      setDistrict(registration.district);
      setAddress(registration.address);
      setTradeLicense(registration.tradeLicense);
      setIsEditing(false);
    } else {
      setIsEditing(true);
    }
  }, [registration]);

  const availableDistricts = DIVISIONS_WITH_DISTRICTS[division] ?? ['ঢাকা'];

  const handleDivisionChange = (newDiv: string) => {
    setDivision(newDiv);
    const list = DIVISIONS_WITH_DISTRICTS[newDiv] ?? [];
    if (list.length > 0) {
      setDistrict(list[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!businessName.trim() || !ownerName.trim() || !phone.trim() || !address.trim()) {
      setError('অনুগ্রহ করে ব্যবসার নাম, মালিকের নাম, মোবাইল নম্বর এবং ঠিকানা পূরণ করুন।');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      await onRegisterBusiness({
        businessName: businessName.trim(),
        ownerName: ownerName.trim(),
        phone: phone.trim(),
        businessType,
        category,
        division,
        district,
        address: address.trim(),
        tradeLicense: tradeLicense.trim(),
      });
      setIsEditing(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ব্যবসা নিবন্ধনে সমস্যা হয়েছে');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="border-b border-slate-200 pb-6 space-y-1">
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">ব্যবসা নিবন্ধন</h1>
        <p className="text-sm text-slate-600">
          আপনার দোকান, আড়ত বা কারখানা DFH ব্যবসায়ী BD সার্ভার ডাটাবেসে নিবন্ধন করে বাস্তব ব্যবসায়িক পরিচিতি চালু করুন
        </p>
      </div>

      {registration && !isEditing ? (
        <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
            <div className="flex items-start gap-3">
              <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-semibold text-blue-700">
                  {registration.status} · বাস্তব তথ্য
                </p>
                <h2 className="text-xl font-bold text-slate-900 mt-0.5">
                  {registration.businessName}
                </h2>
                <p className="text-xs text-slate-500 font-mono mt-0.5">
                  নিবন্ধন আইডি: {registration.id} · তারিখ: {formatBanglaDate(registration.registeredAt)}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsEditing(true)}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors self-start cursor-pointer"
            >
              <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>তথ্য পরিবর্তন করুন</span>
            </button>
          </div>

          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4 text-sm">
            <div>
              <dt className="text-xs text-slate-500">মালিকের নাম</dt>
              <dd className="font-semibold text-slate-900 mt-0.5">{registration.ownerName}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">যোগাযোগ নম্বর</dt>
              <dd className="font-semibold text-slate-900 tabular-nums mt-0.5">
                {toBanglaDigits(registration.phone)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">ব্যবসার ধরন ও ক্যাটাগরি</dt>
              <dd className="font-semibold text-slate-900 mt-0.5">
                {registration.businessType} · {registration.category}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">ট্রেড লাইসেন্স নম্বর</dt>
              <dd className="font-semibold text-slate-900 mt-0.5">{registration.tradeLicense}</dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-xs text-slate-500">অবস্থান ও ঠিকানা</dt>
              <dd className="font-semibold text-slate-900 mt-0.5">
                {registration.address}, {registration.district} ({registration.division} বিভাগ)
              </dd>
            </div>
          </dl>

          <div className="pt-4 border-t border-slate-200 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onNavigate('shops')}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors cursor-pointer"
            >
              <Store className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>দোকান তালিকায় দেখুন</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('marketplace')}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
            >
              <PackagePlus className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>মার্কেটপ্লেসে যান</span>
            </button>
          </div>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center shrink-0">
              <Building2 className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                {registration ? 'ব্যবসার তথ্য হালনাগাদ করুন' : 'নতুন ব্যবসায়িক নিবন্ধন ফর্ম'}
              </h2>
              <p className="text-xs text-slate-500">
                নিবন্ধনের সাথে সাথেই আপনার দোকান সার্ভার ডাটাবেসে সংরক্ষিত হয়ে “দোকান খুঁজুন” ডিরেক্টরিতে যুক্ত হবে
              </p>
            </div>
          </div>

          {error && (
            <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-4 py-2.5">
              {error}
            </p>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-700">প্রতিষ্ঠান / দোকানের নাম *</span>
              <input
                type="text"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                placeholder="যেমন: পদ্মা ট্রেডার্স অ্যান্ড কোং"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-700">স্বত্বাধিকারী / মালিকের নাম *</span>
              <input
                type="text"
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                placeholder="যেমন: মো. মাহবুবুর রহমান"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-700">ব্যবসায়িক মোবাইল নম্বর *</span>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="01XXXXXXXXX"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-700">ট্রেড লাইসেন্স নম্বর (ঐচ্ছিক)</span>
              <input
                type="text"
                value={tradeLicense}
                onChange={(e) => setTradeLicense(e.target.value)}
                placeholder="যেমন: TRAD/DSCC/004512"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-700">ব্যবসার ধরন</span>
              <select
                value={businessType}
                onChange={(e) => setBusinessType(e.target.value as Shop['businessType'])}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-700"
              >
                {BUSINESS_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-700">প্রধান পণ্যের ক্যাটাগরি</span>
              <select
                value={category}
                onChange={(e) =>
                  setCategory(e.target.value as Exclude<ProductCategory, 'সব পণ্য'>)
                }
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-700"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-700">বিভাগ</span>
              <select
                value={division}
                onChange={(e) => handleDivisionChange(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-700"
              >
                {DIVISIONS.map((div) => (
                  <option key={div} value={div}>
                    {div}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-700">জেলা</span>
              <select
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-700"
              >
                {availableDistricts.map((dist) => (
                  <option key={dist} value={dist}>
                    {dist}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1.5 sm:col-span-2">
              <span className="text-xs font-semibold text-slate-700">দোকান বা কারখানার পূর্ণ ঠিকানা *</span>
              <textarea
                rows={2}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="মার্কেটের নাম, দোকান নং, রোড ও থানা..."
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
              />
            </label>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
            {registration && (
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="px-4 py-2.5 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
              >
                বাতিল
              </button>
            )}
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
            >
              {submitting
                ? 'সংরক্ষণ হচ্ছে...'
                : registration
                ? 'তথ্য সংরক্ষণ করুন'
                : 'ব্যবসা নিবন্ধন সম্পন্ন করুন'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
};
