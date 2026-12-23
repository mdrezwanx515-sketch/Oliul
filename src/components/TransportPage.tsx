import React, { useEffect, useMemo, useState } from 'react';
import { Calendar, CheckCircle2, MapPin, Package, Truck, XCircle } from 'lucide-react';
import { ALL_DISTRICTS, VEHICLE_OPTIONS, calculateTransportFare } from '../data/bdConfig';
import { PageId, TransportBooking, UserProfile, VehicleTypeId } from '../types';
import { formatBDT, formatBanglaDate, toBanglaDigits } from '../utils/format';
import { TransportSubNav } from './TransportHubPages';

interface CreateBookingPayload {
  pickupDistrict: string;
  deliveryDistrict: string;
  vehicleType: VehicleTypeId;
  weightKg: number;
  cargoType: string;
  senderName: string;
  receiverPhone: string;
  pickupAddress: string;
  pickupDate: string;
}

interface TransportPageProps {
  bookings: TransportBooking[];
  userProfile: UserProfile;
  onCreateBooking: (payload: CreateBookingPayload) => Promise<TransportBooking>;
  onCancelBooking: (bookingId: string) => Promise<void>;
  onNavigate?: (page: PageId) => void;
}

export const TransportPage: React.FC<TransportPageProps> = ({
  bookings,
  userProfile,
  onCreateBooking,
  onCancelBooking,
  onNavigate,
}) => {
  const resolvedName =
    userProfile.name && userProfile.name !== 'অতিথি ব্যবসায়ী' ? userProfile.name : '';

  const [pickupDistrict, setPickupDistrict] = useState('ঢাকা');
  const [deliveryDistrict, setDeliveryDistrict] = useState('চট্টগ্রাম');
  const [vehicleType, setVehicleType] = useState<VehicleTypeId>('pickup');
  const [weightKg, setWeightKg] = useState(350);
  const [cargoType, setCargoType] = useState('বস্ত্র ও গার্মেন্টস');
  const [senderName, setSenderName] = useState(resolvedName);
  const [receiverPhone, setReceiverPhone] = useState(userProfile.phone);
  const [pickupAddress, setPickupAddress] = useState('');
  const [pickupDate, setPickupDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [latestBookingId, setLatestBookingId] = useState<string | null>(null);

  useEffect(() => {
    if (resolvedName) {
      setSenderName((prev) => prev || resolvedName);
    }
    if (userProfile.phone) {
      setReceiverPhone((prev) => prev || userProfile.phone);
    }
  }, [resolvedName, userProfile.phone]);

  const selectedVehicle = useMemo(
    () => VEHICLE_OPTIONS.find((v) => v.id === vehicleType) ?? VEHICLE_OPTIONS[0],
    [vehicleType]
  );

  const estimatedFare = useMemo(
    () => calculateTransportFare(pickupDistrict, deliveryDistrict, vehicleType, weightKg),
    [pickupDistrict, deliveryDistrict, vehicleType, weightKg]
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!senderName.trim() || !receiverPhone.trim() || !pickupAddress.trim() || !cargoType.trim()) {
      setError('অনুগ্রহ করে প্রেরকের নাম, মোবাইল নম্বর, পণ্যের ধরন এবং পিকআপ ঠিকানা পূরণ করুন।');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      const created = await onCreateBooking({
        pickupDistrict,
        deliveryDistrict,
        vehicleType,
        weightKg,
        cargoType: cargoType.trim(),
        senderName: senderName.trim(),
        receiverPhone: receiverPhone.trim(),
        pickupAddress: pickupAddress.trim(),
        pickupDate,
      });
      setLatestBookingId(created.id);
      setPickupAddress('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'পরিবহন বুকিং সম্পন্ন করতে সমস্যা হয়েছে');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {onNavigate && <TransportSubNav currentPage="transport" onNavigate={onNavigate} />}

      {/* Header */}
      <div className="border-b border-slate-200 pb-6 space-y-1">
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">পণ্য পরিবহন ও ট্রাক বুকিং</h1>
        <p className="text-sm text-slate-600">
          সারা দেশের ৬৪ জেলায় পাইকারি মালামাল পরিবহনের জন্য পিকআপ, মিনি ট্রাক, কাভার্ড ভ্যান ও কুরিয়ার বুকিং করুন
        </p>
      </div>

      {latestBookingId && (
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 text-blue-700 shrink-0" aria-hidden="true" />
            <p className="text-sm font-medium text-blue-950">
              পরিবহন বুকিং সফলভাবে ডাটাবেসে সংরক্ষিত হয়েছে! বুকিং আইডি:{' '}
              <span className="font-mono font-bold">{latestBookingId}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={() => setLatestBookingId(null)}
            className="text-xs font-semibold text-blue-800 hover:underline self-start sm:self-auto cursor-pointer"
          >
            ঠিক আছে
          </button>
        </div>
      )}

      {/* Booking Form + Live Fare Calculator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 space-y-6"
        >
          <h2 className="text-lg font-bold text-slate-900">নতুন পরিবহন বুকিং ফর্ম</h2>

          {error && (
            <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-4 py-2.5">
              {error}
            </p>
          )}

          {/* Route */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-700">পিকআপ জেলা (কোথা থেকে)</span>
              <select
                value={pickupDistrict}
                onChange={(e) => setPickupDistrict(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-700"
              >
                {ALL_DISTRICTS.map((dist) => (
                  <option key={dist} value={dist}>
                    {dist}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-700">ডেলিভারি জেলা (কোথায় যাবে)</span>
              <select
                value={deliveryDistrict}
                onChange={(e) => setDeliveryDistrict(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-700"
              >
                {ALL_DISTRICTS.map((dist) => (
                  <option key={dist} value={dist}>
                    {dist}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {/* Vehicle Selector */}
          <div className="space-y-2">
            <span className="text-xs font-semibold text-slate-700 block">গাড়ি বা সেবার ধরন নির্বাচন করুন</span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {VEHICLE_OPTIONS.map((v) => {
                const active = vehicleType === v.id;
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setVehicleType(v.id)}
                    className={`text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                      active
                        ? 'border-blue-700 bg-blue-50/70'
                        : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-slate-900">{v.label}</span>
                      <Truck
                        className={`w-4 h-4 shrink-0 ${active ? 'text-blue-700' : 'text-slate-400'}`}
                        aria-hidden="true"
                      />
                    </div>
                    <p className="text-xs text-slate-600 mt-1">
                      ধারণক্ষমতা: {v.capacity} · সময়: {v.eta}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Weight & Cargo */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-700">আনুমানিক ওজন (কেজি)</span>
                <span className="text-xs font-bold text-blue-700 tabular-nums">
                  {toBanglaDigits(weightKg)} কেজি
                </span>
              </div>
              <input
                type="number"
                min={5}
                max={5000}
                step={10}
                value={weightKg}
                onChange={(e) => setWeightKg(Math.max(5, Math.min(5000, Number(e.target.value) || 5)))}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-700"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-700">পণ্যের ধরন *</span>
              <input
                type="text"
                value={cargoType}
                onChange={(e) => setCargoType(e.target.value)}
                placeholder="যেমন: চাল, কাপড়ের গাঁট, সিরামিক"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
              />
            </label>
          </div>

          {/* Contact & Pickup Details */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-700">প্রেরকের নাম *</span>
              <input
                type="text"
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-700">যোগাযোগ নম্বর *</span>
              <input
                type="tel"
                value={receiverPhone}
                onChange={(e) => setReceiverPhone(e.target.value)}
                placeholder="01XXXXXXXXX"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-700">পিকআপ তারিখ</span>
              <input
                type="date"
                value={pickupDate}
                onChange={(e) => setPickupDate(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
              />
            </label>
          </div>

          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-slate-700">পিকআপের পূর্ণ ঠিকানা *</span>
            <input
              type="text"
              value={pickupAddress}
              onChange={(e) => setPickupAddress(e.target.value)}
              placeholder="দোকান/গোডাউনের নাম, রোড নম্বর, বাজার..."
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
            />
          </label>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 px-6 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
          >
            {submitting
              ? 'বুকিং সংরক্ষণ হচ্ছে...'
              : `পরিবহন বুকিং নিশ্চিত করুন (${formatBDT(estimatedFare)})`}
          </button>
        </form>

        {/* Live Fare Summary Sidebar */}
        <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="space-y-1">
            <h3 className="text-base font-bold text-slate-900">তাৎক্ষণিক ভাড়া হিসাব</h3>
            <p className="text-xs text-slate-500">রুট ও গাড়ির ধরন অনুযায়ী আনুমানিক খরচ</p>
          </div>

          <dl className="divide-y divide-slate-100 text-sm">
            <div className="py-2.5 flex justify-between gap-2">
              <dt className="text-slate-600">রুট</dt>
              <dd className="font-semibold text-slate-900">
                {pickupDistrict} → {deliveryDistrict}
              </dd>
            </div>
            <div className="py-2.5 flex justify-between gap-2">
              <dt className="text-slate-600">গাড়ি</dt>
              <dd className="font-semibold text-slate-900">{selectedVehicle.label}</dd>
            </div>
            <div className="py-2.5 flex justify-between gap-2">
              <dt className="text-slate-600">পণ্যের ওজন</dt>
              <dd className="font-semibold text-slate-900 tabular-nums">
                {toBanglaDigits(weightKg)} কেজি
              </dd>
            </div>
            <div className="py-2.5 flex justify-between gap-2">
              <dt className="text-slate-600">সম্ভাব্য ডেলিভারি সময়</dt>
              <dd className="font-semibold text-slate-900">{selectedVehicle.eta}</dd>
            </div>
          </dl>

          <div className="pt-3 border-t border-slate-200 flex items-baseline justify-between">
            <span className="text-sm font-semibold text-slate-700">আনুমানিক ভাড়া</span>
            <span className="text-2xl font-bold text-blue-700 tabular-nums">
              {formatBDT(estimatedFare)}
            </span>
          </div>

          <p className="text-xs text-slate-500 leading-relaxed">
            বুকিং নিশ্চিত করার পর আপনার তথ্য সার্ভার ডাটাবেসে সংরক্ষিত হয় এবং যেকোনো সময়
            অ্যাকাউন্ট পেজ থেকে দেখা বা বাতিল করা যায়।
          </p>
        </aside>
      </div>

      {/* Active & Past Bookings List */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold text-slate-900">
          আমার পরিবহন বুকিং ({toBanglaDigits(bookings.length)})
        </h2>

        {bookings.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-sm text-slate-600">
            এখনো কোনো পরিবহন বুকিং করা হয়নি। উপরের ফর্ম থেকে আপনার প্রথম ট্রিপ বুক করুন।
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {bookings.map((booking) => (
              <div
                key={booking.id}
                className="bg-white border border-slate-200 rounded-xl p-5 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-slate-900">{booking.id}</span>
                  <span
                    className={`text-xs font-semibold ${
                      booking.status === 'বাতিল' ? 'text-red-700' : 'text-blue-700'
                    }`}
                  >
                    {booking.status}
                  </span>
                </div>

                <div className="space-y-1 text-sm">
                  <p className="font-bold text-slate-900 flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-blue-700 shrink-0" aria-hidden="true" />
                    <span>
                      {booking.pickupDistrict} → {booking.deliveryDistrict}
                    </span>
                  </p>
                  <p className="text-xs text-slate-600 flex items-center gap-1.5">
                    <Package className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                    <span>
                      {booking.vehicleLabel} · {booking.cargoType} ({toBanglaDigits(booking.weightKg)}{' '}
                      কেজি)
                    </span>
                  </p>
                  <p className="text-xs text-slate-600 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                    <span>পিকআপ তারিখ: {formatBanglaDate(booking.pickupDate)}</span>
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-base font-bold text-slate-900 tabular-nums">
                    {formatBDT(booking.estimatedFare)}
                  </span>
                  {booking.status !== 'বাতিল' && (
                    <button
                      type="button"
                      onClick={() => void onCancelBooking(booking.id)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-red-700 hover:underline cursor-pointer"
                    >
                      <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>বুকিং বাতিল করুন</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
