import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Headphones,
  Info,
  MessageCircle,
  Phone,
  RotateCcw,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { ALL_DISTRICTS } from '../data/bdConfig';
import type {
  ComplaintItem,
  DataSource,
  PageId,
  PlatformSettings,
  ReturnLoadTrip,
  SupportTicket,
  UserProfile,
} from '../types';
import { formatBDT, formatBanglaDate, toBanglaDigits } from '../utils/format';
import { TransportSubNav } from './TransportHubPages';

interface DeliveryInfoPageProps {
  settings: PlatformSettings;
  onNavigate: (page: PageId) => void;
}

export const DeliveryInfoPage: React.FC<DeliveryInfoPageProps> = ({ settings, onNavigate }) => {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="border-b border-slate-200 pb-6 space-y-1">
        <div className="flex items-center gap-2 text-blue-700 text-xs font-semibold">
          <Info className="w-4 h-4" aria-hidden="true" />
          <span>ডেলিভারি ও COD নীতিমালা</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">ডেলিভারি তথ্য ও চার্জ</h1>
        <p className="text-sm text-slate-600">
          সারা দেশের ৬৪ জেলায় পণ্য ডেলিভারি, ক্যাশ অন ডেলিভারি (COD) এবং ট্রাক পার্সেলের নিয়মাবলি
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-2">
          <p className="text-xs font-semibold text-blue-700">সাধারণ ডেলিভারি চার্জ</p>
          <p className="text-2xl font-bold text-slate-900 tabular-nums">
            {formatBDT(settings.standardDeliveryFee)}
          </p>
          <p className="text-xs text-slate-600 leading-relaxed">
            সারাদেশের জেলা সদরে কুরিয়ার বা মিনি পার্সেলের প্রাথমিক ডেলিভারি ফি
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-2">
          <p className="text-xs font-semibold text-blue-700">ফ্রি ডেলিভারি সীমা</p>
          <p className="text-2xl font-bold text-slate-900 tabular-nums">
            {formatBDT(settings.freeDeliveryThreshold)}+
          </p>
          <p className="text-xs text-slate-600 leading-relaxed">
            এই পরিমাণের বেশি পাইকারি অর্ডারে স্ট্যান্ডার্ড ডেলিভারি চার্জ মওকুফ করা হয়
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-2">
          <p className="text-xs font-semibold text-blue-700">ক্যাশ অন ডেলিভারি (COD)</p>
          <p className="text-2xl font-bold text-slate-900">
            {settings.codEnabled ? 'সক্রিয় আছে' : 'সাময়িক বন্ধ'}
          </p>
          <p className="text-xs text-slate-600 leading-relaxed">
            পণ্য হাতে পেয়ে যাচাই করে ডেলিভারি কর্মীর কাছে নগদ অর্থ পরিশোধের সুবিধা
          </p>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <h2 className="text-lg font-bold text-slate-900">ডেলিভারির সময়সীমা ও শর্তাবলি</h2>
        <ul className="space-y-3 text-sm text-slate-700">
          <li className="flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-blue-700 shrink-0 mt-1" aria-hidden="true" />
            <span>
              <strong>ঢাকা ও আশপাশ:</strong> ২৪ ঘণ্টার মধ্যে ডেলিভারি। ভারী পাইকারি মালামালের
              জন্য পিকআপ ভ্যান বুকিং করা যায়।
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-blue-700 shrink-0 mt-1" aria-hidden="true" />
            <span>
              <strong>বিভাগীয় ও জেলা শহর:</strong> ২৪–৪৮ ঘণ্টার মধ্যে কুরিয়ার বা মিনি ট্রাকে পণ্য
              পৌঁছানো হয়।
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-blue-700 shrink-0 mt-1" aria-hidden="true" />
            <span>
              <strong>রিটার্ন ও যাচাইকরণ:</strong> পণ্য গ্রহণের সময় পরিমাণ ও প্যাকেজিং যাচাই করে
              কোনো ত্রুটি থাকলে সাথে সাথে অভিযোগ পেজ থেকে অভিযোগ জানানো যায়।
            </span>
          </li>
        </ul>

        <div className="flex flex-wrap gap-3 pt-3 border-t border-slate-100">
          <button
            type="button"
            onClick={() => onNavigate('transport')}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
          >
            <Truck className="w-4 h-4" aria-hidden="true" />
            <span>ট্রাক ও পরিবহন বুক করুন</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('return-load')}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
          >
            <span>রিটার্ন-লোড ছাড় দেখুন</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
};

interface ReturnLoadPageProps {
  trips: ReturnLoadTrip[];
  onCreateReturnLoad: (payload: {
    fromDistrict: string;
    currentArea?: string;
    toDistrict: string;
    returnArea?: string;
    vehicleLabel: string;
    vehicleNumber?: string;
    capacityKg: number;
    availableDate: string;
    discountedFare: number;
    driverName?: string;
    driverPhone: string;
    notes?: string;
  }) => Promise<void>;
  onBookReturnLoad: (tripId: string) => Promise<void>;
  onNavigate?: (page: PageId) => void;
}

export const ReturnLoadPage: React.FC<ReturnLoadPageProps> = ({
  trips,
  onCreateReturnLoad,
  onBookReturnLoad,
  onNavigate,
}) => {
  const [sourceFilter, setSourceFilter] = useState<'all' | DataSource>('all');
  const [filterFrom, setFilterFrom] = useState('সব জেলা');
  const [filterTo, setFilterTo] = useState('সব জেলা');
  const [minKg, setMinKg] = useState('0');

  const [fromDistrict, setFromDistrict] = useState('চট্টগ্রাম');
  const [currentArea, setCurrentArea] = useState('');
  const [toDistrict, setToDistrict] = useState('ঢাকা');
  const [returnArea, setReturnArea] = useState('');
  const [vehicleLabel, setVehicleLabel] = useState('কাভার্ড ভ্যান (৫ টন)');
  const [vehicleNumber, setVehicleNumber] = useState('');
  const [capacityKg, setCapacityKg] = useState('3500');
  const [availableDate, setAvailableDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [discountedFare, setDiscountedFare] = useState('7500');
  const [driverName, setDriverName] = useState('');
  const [driverPhone, setDriverPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const realCount = trips.filter((t) => t.dataSource === 'real').length;
  const demoCount = trips.filter((t) => t.dataSource === 'demo').length;

  const filteredTrips = useMemo(() => {
    const minCapacity = Number(minKg) || 0;
    return trips.filter((t) => {
      if (sourceFilter !== 'all' && t.dataSource !== sourceFilter) return false;
      if (filterFrom !== 'সব জেলা' && t.fromDistrict !== filterFrom) return false;
      if (filterTo !== 'সব জেলা' && t.toDistrict !== filterTo) return false;
      if (t.capacityKg < minCapacity) return false;
      return true;
    });
  }, [trips, sourceFilter, filterFrom, filterTo, minKg]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!driverPhone.trim() || Number(discountedFare) <= 0) {
      setError('ড্রাইভারের মোবাইল নম্বর এবং সঠিক ছাড়কৃত ভাড়া দিন।');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      await onCreateReturnLoad({
        fromDistrict,
        currentArea: currentArea.trim() || undefined,
        toDistrict,
        returnArea: returnArea.trim() || undefined,
        vehicleLabel,
        vehicleNumber: vehicleNumber.trim() || undefined,
        capacityKg: Number(capacityKg) || 1000,
        availableDate,
        discountedFare: Number(discountedFare),
        driverName: driverName.trim() || undefined,
        driverPhone: driverPhone.trim(),
        notes: notes.trim() || undefined,
      });
      setCurrentArea('');
      setReturnArea('');
      setVehicleNumber('');
      setDriverName('');
      setDriverPhone('');
      setNotes('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ট্রিপ যোগ করতে সমস্যা হয়েছে');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {onNavigate && <TransportSubNav currentPage="return-load" onNavigate={onNavigate} />}

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-blue-700 text-xs font-semibold">
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>সাশ্রয়ী ফিরতি গাড়ি সেবা (পণ্য খালাসের পর খালি গাড়ি)</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">ফিরতি গাড়ি খুঁজুন (রিটার্ন-লোড)</h1>
          <p className="text-sm text-slate-600">
            মাল নামানোর পর খালি থাকা ট্রাক-পিকআপ ড্রাইভাররা এখানে অবস্থান ও গন্তব্য জানাতে পারেন এবং দেশের যেকোনো ব্যবসায়ী কম ভাড়ায় বুকিং নিতে পারেন
          </p>
        </div>

        <div className="inline-flex bg-slate-100 p-1 rounded-lg self-start">
          <button
            type="button"
            onClick={() => setSourceFilter('all')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
              sourceFilter === 'all' ? 'bg-white text-slate-900 font-semibold shadow-sm' : 'text-slate-600'
            }`}
          >
            সব ({toBanglaDigits(trips.length)})
          </button>
          <button
            type="button"
            onClick={() => setSourceFilter('real')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
              sourceFilter === 'real' ? 'bg-white text-blue-800 font-semibold shadow-sm' : 'text-slate-600'
            }`}
          >
            বাস্তব ({toBanglaDigits(realCount)})
          </button>
          <button
            type="button"
            onClick={() => setSourceFilter('demo')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
              sourceFilter === 'demo' ? 'bg-white text-slate-900 font-semibold shadow-sm' : 'text-slate-600'
            }`}
          >
            ডেমো ({toBanglaDigits(demoCount)})
          </button>
        </div>
      </div>

      {/* Search Bar for Businesses Anywhere in BD */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
        <label className="block space-y-1">
          <span className="text-xs font-semibold text-slate-700">বর্তমান জেলা (যেখান থেকে উঠবে)</span>
          <select
            value={filterFrom}
            onChange={(e) => setFilterFrom(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
          >
            <option value="সব জেলা">সব জেলা</option>
            {ALL_DISTRICTS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </label>

        <label className="block space-y-1">
          <span className="text-xs font-semibold text-slate-700">ফিরতি গন্তব্য জেলা</span>
          <select
            value={filterTo}
            onChange={(e) => setFilterTo(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
          >
            <option value="সব জেলা">সব জেলা</option>
            {ALL_DISTRICTS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </label>

        <label className="block space-y-1">
          <span className="text-xs font-semibold text-slate-700">ন্যূনতম ক্ষমতা (কেজি)</span>
          <input
            type="number"
            min={0}
            step={100}
            value={minKg}
            onChange={(e) => setMinKg(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg tabular-nums"
          />
        </label>

        <button
          type="button"
          onClick={() => {
            setFilterFrom('সব জেলা');
            setFilterTo('সব জেলা');
            setMinKg('0');
            setSourceFilter('all');
          }}
          className="px-4 py-2 text-xs font-semibold text-blue-800 bg-blue-50 border border-blue-200 hover:bg-blue-100 rounded-lg cursor-pointer"
        >
          ফিল্টার রিসেট করুন
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Trips List */}
        <div className="lg:col-span-7 space-y-4">
          {filteredTrips.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-600">
              {sourceFilter === 'real'
                ? 'এখনো কোনো বাস্তব রিটার্ন-লোড ট্রিপ যুক্ত করা হয়নি।'
                : 'নির্বাচিত রুটে কোনো রিটার্ন-লোড ট্রিপ পাওয়া যায়নি।'}
            </div>
          ) : (
            filteredTrips.map((trip) => (
              <div
                key={trip.id}
                className="bg-white border border-slate-200 rounded-xl p-5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-mono font-bold text-slate-900">{trip.id}</span>
                    <span aria-hidden="true">·</span>
                    <span
                      className={
                        trip.dataSource === 'real'
                          ? 'font-semibold text-blue-700'
                          : 'text-slate-500'
                      }
                    >
                      {trip.dataSource === 'real' ? 'বাস্তব ট্রিপ' : 'ডেমো নমুনা'}
                    </span>
                  </div>
                  <span
                    className={`text-xs font-semibold ${
                      trip.status === 'বুকড' ? 'text-slate-500' : 'text-blue-700'
                    }`}
                  >
                    {trip.status}
                  </span>
                </div>

                <p className="text-lg font-bold text-slate-900">
                  {trip.fromDistrict}
                  {trip.currentArea ? ` (${trip.currentArea})` : ''} → {trip.toDistrict}
                  {trip.returnArea ? ` (${trip.returnArea})` : ''}
                </p>

                <p className="text-xs text-slate-600 tabular-nums">
                  {trip.vehicleLabel}
                  {trip.vehicleNumber ? ` (${trip.vehicleNumber})` : ''} · খালি ধারণক্ষমতা:{' '}
                  {toBanglaDigits(trip.capacityKg)} কেজি · তারিখ: {formatBanglaDate(trip.availableDate)}
                </p>

                {trip.notes && <p className="text-xs text-slate-500">{trip.notes}</p>}

                <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-base font-bold text-blue-700 tabular-nums">
                      ছাড়কৃত ভাড়া: {formatBDT(trip.discountedFare)}
                    </p>
                    <p className="text-xs text-slate-500 tabular-nums">
                      {trip.driverName ? `${trip.driverName} · ` : 'ড্রাইভার: '}
                      {toBanglaDigits(trip.driverPhone)}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <a
                      href={`tel:${trip.driverPhone.replace(/-/g, '')}`}
                      className="inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold text-blue-800 bg-blue-50 hover:bg-blue-100 rounded-lg"
                    >
                      <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>কল</span>
                    </a>
                    {trip.dataSource === 'real' ? (
                      <button
                        type="button"
                        disabled={trip.status === 'বুকড'}
                        onClick={() => void onBookReturnLoad(trip.id)}
                        className="px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:bg-slate-300 rounded-lg cursor-pointer"
                      >
                        {trip.status === 'বুকড' ? 'বুকিং সম্পন্ন' : 'রিটার্ন-লোড বুক করুন'}
                      </button>
                    ) : (
                      <span className="text-xs text-slate-500">ডেমো প্রদর্শনী (বাস্তব ট্রিপ যোগ করুন)</span>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Add Empty Return Truck Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4"
        >
          <div>
            <h2 className="text-lg font-bold text-slate-900">ফিরতি খালি গাড়ির তথ্য পোস্ট করুন (বাস্তব)</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              পণ্য খালাস করার পর ড্রাইভার বা গাড়ির মালিক বর্তমান এলাকা, গন্তব্য ও খালি ক্ষমতা জানান
            </p>
          </div>

          {error && (
            <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          <div className="grid grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">বর্তমান জেলা</span>
              <select
                value={fromDistrict}
                onChange={(e) => setFromDistrict(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
              >
                {ALL_DISTRICTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">বর্তমান এলাকা / ঘাট</span>
              <input
                type="text"
                value={currentArea}
                onChange={(e) => setCurrentArea(e.target.value)}
                placeholder="যেমন: খাতুনগঞ্জ / সাভার"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">গন্তব্য জেলা</span>
              <select
                value={toDistrict}
                onChange={(e) => setToDistrict(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
              >
                {ALL_DISTRICTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">গন্তব্য এলাকা</span>
              <input
                type="text"
                value={returnArea}
                onChange={(e) => setReturnArea(e.target.value)}
                placeholder="যেমন: তেজগাঁও / যাত্রাবাড়ী"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">গাড়ির ধরন</span>
              <select
                value={vehicleLabel}
                onChange={(e) => setVehicleLabel(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
              >
                <option value="পিকআপ ভ্যান (১ টন)">পিকআপ ভ্যান (১ টন)</option>
                <option value="মিনি ট্রাক (৩ টন)">মিনি ট্রাক (৩ টন)</option>
                <option value="কাভার্ড ভ্যান (৫ টন)">কাভার্ড ভ্যান (৫ টন)</option>
                <option value="বড় ট্রাক (৭–১০ টন)">বড় ট্রাক (৭–১০ টন)</option>
              </select>
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">গাড়ির নম্বর</span>
              <input
                type="text"
                value={vehicleNumber}
                onChange={(e) => setVehicleNumber(e.target.value)}
                placeholder="ঢাকা মেট্রো-ট-..."
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">খালি ধারণক্ষমতা (কেজি)</span>
              <input
                type="number"
                min={100}
                value={capacityKg}
                onChange={(e) => setCapacityKg(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg tabular-nums"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">ছাড়কৃত ভাড়া (৳)</span>
              <input
                type="number"
                min={500}
                value={discountedFare}
                onChange={(e) => setDiscountedFare(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg tabular-nums"
              />
            </label>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">তারিখ</span>
              <input
                type="date"
                value={availableDate}
                onChange={(e) => setAvailableDate(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">ড্রাইভারের নাম</span>
              <input
                type="text"
                value={driverName}
                onChange={(e) => setDriverName(e.target.value)}
                placeholder="নাম"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">মোবাইল *</span>
              <input
                type="tel"
                value={driverPhone}
                onChange={(e) => setDriverPhone(e.target.value)}
                placeholder="01XXXXXXXXX"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </label>
          </div>

          <label className="block space-y-1">
            <span className="text-xs font-semibold text-slate-700">অতিরিক্ত তথ্য (যদি থাকে)</span>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="যেমন: দুপুর ২টার পর খালি হবে, ত্রিপল আছে"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </label>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-lg cursor-pointer"
          >
            {submitting ? 'যুক্ত হচ্ছে...' : 'রিটার্ন-লোড ট্রিপ প্রকাশ করুন'}
          </button>
        </form>
      </div>
    </div>
  );
};

interface ComplaintPageProps {
  complaints: ComplaintItem[];
  userProfile: UserProfile;
  onCreateComplaint: (payload: {
    complainantName: string;
    phone: string;
    subject: string;
    orderOrBookingId: string;
    details: string;
  }) => Promise<void>;
}

export const ComplaintPage: React.FC<ComplaintPageProps> = ({
  complaints,
  userProfile,
  onCreateComplaint,
}) => {
  const [name, setName] = useState(
    userProfile.name !== 'অতিথি ব্যবসায়ী' ? userProfile.name : ''
  );
  const [phone, setPhone] = useState(userProfile.phone);
  const [subject, setSubject] = useState('পণ্যের মান বা পরিমাণ সংক্রান্ত');
  const [orderOrBookingId, setOrderOrBookingId] = useState('');
  const [details, setDetails] = useState('');
  const [error, setError] = useState('');
  const [submittedNotice, setSubmittedNotice] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !details.trim()) {
      setError('আপনার নাম, মোবাইল নম্বর এবং অভিযোগের বিবরণ লিখুন।');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      await onCreateComplaint({
        complainantName: name.trim(),
        phone: phone.trim(),
        subject,
        orderOrBookingId: orderOrBookingId.trim() || 'প্রযোজ্য নয়',
        details: details.trim(),
      });
      setDetails('');
      setOrderOrBookingId('');
      setSubmittedNotice(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'অভিযোগ জমা দেওয়া যায়নি');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="border-b border-slate-200 pb-6 space-y-1">
        <div className="flex items-center gap-2 text-blue-700 text-xs font-semibold">
          <AlertTriangle className="w-4 h-4" aria-hidden="true" />
          <span>ক্রেতা ও বিক্রেতা সুরক্ষা ডেস্ক</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">অভিযোগ দাখিল ও নিষ্পত্তি</h1>
        <p className="text-sm text-slate-600">
          অর্ডার, ডেলিভারি, পণ্যের মান বা পরিবহন সংক্রান্ত যেকোনো অভিযোগ সরাসরি অ্যাডমিন টিমের কাছে পাঠান
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 space-y-4"
        >
          <h2 className="text-lg font-bold text-slate-900">নতুন অভিযোগ ফর্ম</h2>

          {error && (
            <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              {error}
            </p>
          )}
          {submittedNotice && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 flex items-center gap-2 text-xs text-blue-800">
              <CheckCircle2 className="w-4 h-4 text-blue-700 shrink-0" aria-hidden="true" />
              <span>আপনার অভিযোগ ডাটাবেসে নথিভুক্ত হয়েছে।</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">আপনার নাম *</span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">মোবাইল নম্বর *</span>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="01XXXXXXXXX"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">অভিযোগের বিষয়</span>
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
              >
                <option value="পণ্যের মান বা পরিমাণ সংক্রান্ত">পণ্যের মান বা পরিমাণ সংক্রান্ত</option>
                <option value="ডেলিভারি বিলম্ব বা ক্ষতিগ্রস্ত পণ্য">ডেলিভারি বিলম্ব বা ক্ষতিগ্রস্ত পণ্য</option>
                <option value="COD বা পেমেন্ট সংক্রান্ত">COD বা পেমেন্ট সংক্রান্ত</option>
                <option value="পরিবহন ও ভাড়া সংক্রান্ত">পরিবহন ও ভাড়া সংক্রান্ত</option>
              </select>
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">অর্ডার বা বুকিং আইডি (যদি থাকে)</span>
              <input
                type="text"
                value={orderOrBookingId}
                onChange={(e) => setOrderOrBookingId(e.target.value)}
                placeholder="যেমন: DFH-123456"
                className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg"
              />
            </label>
          </div>

          <label className="block space-y-1">
            <span className="text-xs font-semibold text-slate-700">বিস্তারিত বিবরণ *</span>
            <textarea
              rows={4}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="সমস্যার বিস্তারিত লিখুন..."
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </label>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 px-5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-lg cursor-pointer"
          >
            {submitting ? 'জমা হচ্ছে...' : 'অভিযোগ জমা দিন'}
          </button>
        </form>

        <div className="lg:col-span-6 space-y-4">
          <h2 className="text-lg font-bold text-slate-900">
            আমার দাখিলকৃত অভিযোগসমূহ ({toBanglaDigits(complaints.length)})
          </h2>
          {complaints.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-sm text-slate-600">
              এখনো কোনো অভিযোগ দাখিল করা হয়নি।
            </div>
          ) : (
            complaints.map((cmp) => (
              <div
                key={cmp.id}
                className="bg-white border border-slate-200 rounded-xl p-5 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-slate-900">{cmp.id}</span>
                  <span className="text-xs font-semibold text-blue-700">{cmp.status}</span>
                </div>
                <p className="text-sm font-bold text-slate-900">{cmp.subject}</p>
                <p className="text-xs text-slate-600">{cmp.details}</p>
                {cmp.adminNote && (
                  <p className="text-xs text-blue-800 bg-blue-50 rounded-lg p-2.5">
                    অ্যাডমিন নোট: {cmp.adminNote}
                  </p>
                )}
                <p className="text-xs text-slate-400">
                  রেফারেন্স: {cmp.orderOrBookingId} · {formatBanglaDate(cmp.createdAt)}
                </p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

interface CustomerSupportPageProps {
  tickets: SupportTicket[];
  settings: PlatformSettings;
  userProfile: UserProfile;
  onCreateTicket: (payload: {
    name: string;
    phone: string;
    topic: string;
    message: string;
  }) => Promise<void>;
  onNavigate: (page: PageId) => void;
}

export const CustomerSupportPage: React.FC<CustomerSupportPageProps> = ({
  tickets,
  settings,
  userProfile,
  onCreateTicket,
  onNavigate,
}) => {
  const [name, setName] = useState(
    userProfile.name !== 'অতিথি ব্যবসায়ী' ? userProfile.name : ''
  );
  const [phone, setPhone] = useState(userProfile.phone);
  const [topic, setTopic] = useState('পাইকারি অর্ডার সহায়তা');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const whatsappUrl = `https://wa.me/${settings.supportWhatsapp}?text=${encodeURIComponent(
    'আসসালামু আলাইকুম, DFH ব্যবসায়ী BD কাস্টমার সাপোর্টের সহায়তা প্রয়োজন।'
  )}`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !message.trim()) {
      setError('আপনার নাম, মোবাইল নম্বর এবং প্রশ্ন লিখুন।');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      await onCreateTicket({
        name: name.trim(),
        phone: phone.trim(),
        topic,
        message: message.trim(),
      });
      setMessage('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'বার্তা পাঠানো যায়নি');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="border-b border-slate-200 pb-6 space-y-1">
        <div className="flex items-center gap-2 text-blue-700 text-xs font-semibold">
          <Headphones className="w-4 h-4" aria-hidden="true" />
          <span>২৪/৭ ব্যবসায়ী সহায়তা ডেস্ক</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">গ্রাহক সহায়তা (Customer Support)</h1>
        <p className="text-sm text-slate-600">
          ফোন, হোয়াটসঅ্যাপ অথবা সহায়তা টিকিটের মাধ্যমে সরাসরি আমাদের দলের সাথে কথা বলুন
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
          <Phone className="w-6 h-6 text-blue-700" aria-hidden="true" />
          <h2 className="text-base font-bold text-slate-900">সরাসরি হেল্পলাইন</h2>
          <p className="text-lg font-bold text-slate-900 tabular-nums">
            {toBanglaDigits(settings.supportPhone)}
          </p>
          <p className="text-xs text-slate-600">শনি – বৃহস্পতি (সকাল ৯টা – রাত ৮টা)</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
          <MessageCircle className="w-6 h-6 text-blue-700" aria-hidden="true" />
          <h2 className="text-base font-bold text-slate-900">হোয়াটসঅ্যাপ সাপোর্ট</h2>
          <p className="text-sm text-slate-600">তাৎক্ষণিক কোটেশন ও ডেলিভারি সহায়তার জন্য</p>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg"
          >
            <span>হোয়াটসঅ্যাপে চ্যাট করুন</span>
          </a>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
          <AlertTriangle className="w-6 h-6 text-blue-700" aria-hidden="true" />
          <h2 className="text-base font-bold text-slate-900">অভিযোগ বা রিফান্ড</h2>
          <p className="text-sm text-slate-600">কোনো অর্ডার বা পরিবহনে সমস্যা হলে অভিযোগ জানান</p>
          <button
            type="button"
            onClick={() => onNavigate('complaint')}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
          >
            <span>অভিযোগ পেজে যান</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 space-y-4"
        >
          <h2 className="text-lg font-bold text-slate-900">সহায়তা টিকিট পাঠান</h2>

          {error && (
            <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">আপনার নাম *</span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">মোবাইল নম্বর *</span>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="01XXXXXXXXX"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </label>
          </div>

          <label className="block space-y-1">
            <span className="text-xs font-semibold text-slate-700">বিষয়</span>
            <select
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
            >
              <option value="পাইকারি অর্ডার সহায়তা">পাইকারি অর্ডার সহায়তা</option>
              <option value="বিক্রেতা অ্যাকাউন্ট ও পণ্য অনুমোদন">বিক্রেতা অ্যাকাউন্ট ও পণ্য অনুমোদন</option>
              <option value="ট্রাক ও রিটার্ন-লোড পরিবহন">ট্রাক ও রিটার্ন-লোড পরিবহন</option>
              <option value="সাধারণ জিজ্ঞাসা">সাধারণ জিজ্ঞাসা</option>
            </select>
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-semibold text-slate-700">আপনার বার্তা *</span>
            <textarea
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="কিভাবে সহায়তা করতে পারি তা লিখুন..."
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </label>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 px-5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-lg cursor-pointer"
          >
            {submitting ? 'পাঠানো হচ্ছে...' : 'সহায়তা অনুরোধ পাঠান'}
          </button>
        </form>

        <div className="lg:col-span-6 space-y-4">
          <h2 className="text-lg font-bold text-slate-900">
            সাম্প্রতিক সহায়তা অনুরোধ ({toBanglaDigits(tickets.length)})
          </h2>
          {tickets.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-sm text-slate-600">
              আপনার কোনো সহায়তা টিকিট এখনো জমা হয়নি।
            </div>
          ) : (
            tickets.map((t) => (
              <div
                key={t.id}
                className="bg-white border border-slate-200 rounded-xl p-5 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-slate-900">{t.id}</span>
                  <span className="text-xs font-semibold text-blue-700">{t.status}</span>
                </div>
                <p className="text-sm font-bold text-slate-900">{t.topic}</p>
                <p className="text-xs text-slate-600">{t.message}</p>
                <p className="text-xs text-slate-400">{formatBanglaDate(t.createdAt)}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
