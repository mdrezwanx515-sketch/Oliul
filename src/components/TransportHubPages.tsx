import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  ClipboardList,
  MapPin,
  Phone,
  Plus,
  RotateCcw,
  Star,
  Truck,
  UserCheck,
  X,
  XCircle,
} from 'lucide-react';
import { ALL_DISTRICTS } from '../data/bdConfig';
import type {
  DataSource,
  DriverProfile,
  PageId,
  ReturnLoadTrip,
  TransportBooking,
} from '../types';
import { formatBDT, formatBanglaDate, toBanglaDigits } from '../utils/format';
import { useLanguage } from '../utils/i18n';

interface TransportSubNavProps {
  currentPage: PageId;
  onNavigate: (page: PageId) => void;
}

export const TransportSubNav: React.FC<TransportSubNavProps> = ({ currentPage, onNavigate }) => {
  const { t } = useLanguage();
  const tabs: { id: PageId; bn: string; en: string }[] = [
    { id: 'transport', bn: 'গাড়ি ভাড়া বুকিং', en: 'Vehicle Rental' },
    { id: 'return-load', bn: 'ফিরতি গাড়ি খুঁজুন', en: 'Find Return Vehicle' },
    { id: 'empty-vehicles', bn: 'খালি গাড়ির তালিকা', en: 'Empty Vehicles' },
    { id: 'driver-profiles', bn: 'গাড়ির মালিক ও ড্রাইভার', en: 'Owners & Drivers' },
    { id: 'vehicle-trips', bn: 'গাড়ি বুকিং ও ট্রিপ', en: 'Bookings & Trips' },
  ];

  return (
    <div className="bg-blue-50/70 border border-blue-200 rounded-xl p-1.5 flex flex-wrap items-center gap-1.5">
      {tabs.map((tab) => {
        const active = currentPage === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onNavigate(tab.id)}
            className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
              active
                ? 'bg-blue-700 text-white font-semibold shadow-xs'
                : 'text-slate-700 hover:bg-white hover:text-blue-800'
            }`}
          >
            {t(tab.bn, tab.en)}
          </button>
        );
      })}
    </div>
  );
};

interface EmptyVehiclesPageProps {
  trips: ReturnLoadTrip[];
  onBookReturnLoad: (tripId: string) => Promise<void>;
  onNavigate: (page: PageId) => void;
}

export const EmptyVehiclesPage: React.FC<EmptyVehiclesPageProps> = ({
  trips,
  onBookReturnLoad,
  onNavigate,
}) => {
  const { t } = useLanguage();
  const [fromFilter, setFromFilter] = useState('সব জেলা');
  const [toFilter, setToFilter] = useState('সব জেলা');
  const [minCapacityKg, setMinCapacityKg] = useState('0');
  const [sourceFilter, setSourceFilter] = useState<'all' | DataSource>('all');
  const [onlyAvailable, setOnlyAvailable] = useState(true);

  const realCount = trips.filter((tr) => tr.dataSource === 'real').length;
  const demoCount = trips.filter((tr) => tr.dataSource === 'demo').length;

  const filteredTrips = useMemo(() => {
    const minKg = Number(minCapacityKg) || 0;
    return trips.filter((trip) => {
      if (sourceFilter !== 'all' && trip.dataSource !== sourceFilter) return false;
      if (onlyAvailable && trip.status !== 'খালি আছে') return false;
      if (fromFilter !== 'সব জেলা' && trip.fromDistrict !== fromFilter) return false;
      if (toFilter !== 'সব জেলা' && trip.toDistrict !== toFilter) return false;
      if (trip.capacityKg < minKg) return false;
      return true;
    });
  }, [trips, sourceFilter, onlyAvailable, fromFilter, toFilter, minCapacityKg]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <TransportSubNav currentPage="empty-vehicles" onNavigate={onNavigate} />

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-blue-700 text-xs font-semibold">
            <Truck className="w-4 h-4" aria-hidden="true" />
            <span>{t('৬৪ জেলার ফিরতি ও খালি গাড়ির লাইভ তালিকা', 'Live Empty Return Vehicles Across 64 Districts')}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
            {t('খালি গাড়ির তালিকা', 'Empty Vehicles List')}
          </h1>
          <p className="text-sm text-slate-600">
            {t(
              'দেশের যেকোনো প্রান্তে পণ্য খালাস করে খালি থাকা ট্রাক, পিকআপ ও কাভার্ড ভ্যান জেলা ও ওজন ক্ষমতা অনুযায়ী খুঁজে বুক করুন।',
              'Search empty trucks, pickups and covered vans available after cargo unloading by district and weight capacity.'
            )}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('return-load')}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>{t('খালি গাড়ির তথ্য পোস্ট করুন', 'Post Empty Return Vehicle')}</span>
        </button>
      </div>

      {/* Search Filters */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
        <label className="block space-y-1">
          <span className="text-xs font-semibold text-slate-700">
            {t('গাড়ির বর্তমান জেলা', 'Current District')}
          </span>
          <select
            value={fromFilter}
            onChange={(e) => setFromFilter(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
          >
            <option value="সব জেলা">{t('সব জেলা', 'All Districts')}</option>
            {ALL_DISTRICTS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </label>

        <label className="block space-y-1">
          <span className="text-xs font-semibold text-slate-700">
            {t('গন্তব্য জেলা', 'Destination District')}
          </span>
          <select
            value={toFilter}
            onChange={(e) => setToFilter(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
          >
            <option value="সব জেলা">{t('সব জেলা', 'All Districts')}</option>
            {ALL_DISTRICTS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </label>

        <label className="block space-y-1">
          <span className="text-xs font-semibold text-slate-700">
            {t('ন্যূনতম ধারণক্ষমতা (কেজি)', 'Min Capacity (kg)')}
          </span>
          <input
            type="number"
            min={0}
            step={100}
            value={minCapacityKg}
            onChange={(e) => setMinCapacityKg(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg tabular-nums"
          />
        </label>

        <button
          type="button"
          onClick={() => setOnlyAvailable((prev) => !prev)}
          className={`px-3 py-2.5 text-xs font-semibold rounded-lg border cursor-pointer ${
            onlyAvailable
              ? 'border-blue-700 bg-blue-700 text-white'
              : 'border-slate-300 bg-white text-slate-700'
          }`}
        >
          {onlyAvailable ? t('শুধু খালি গাড়ি চালু', 'Only Empty Active') : t('সব অবস্থা দেখাচ্ছে', 'Showing All Status')}
        </button>

        <div className="inline-flex bg-slate-100 p-1 rounded-lg justify-between">
          {(['all', 'real', 'demo'] as const).map((src) => (
            <button
              key={src}
              type="button"
              onClick={() => setSourceFilter(src)}
              className={`flex-1 px-2 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                sourceFilter === src
                  ? 'bg-white text-blue-800 font-semibold shadow-sm'
                  : 'text-slate-600'
              }`}
            >
              {src === 'all'
                ? `${t('সব', 'All')} (${toBanglaDigits(trips.length)})`
                : src === 'real'
                ? `${t('বাস্তব', 'Real')} (${toBanglaDigits(realCount)})`
                : `${t('ডেমো', 'Demo')} (${toBanglaDigits(demoCount)})`}
            </button>
          ))}
        </div>
      </div>

      {/* Results */}
      {filteredTrips.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center space-y-3">
          <p className="text-base font-bold text-slate-900">
            {t('নির্বাচিত ফিল্টারে কোনো খালি গাড়ি পাওয়া যায়নি', 'No empty vehicles matched these filters')}
          </p>
          <button
            type="button"
            onClick={() => {
              setFromFilter('সব জেলা');
              setToFilter('সব জেলা');
              setMinCapacityKg('0');
              setSourceFilter('all');
              setOnlyAvailable(false);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-blue-800 bg-blue-50 rounded-lg cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t('সব ফিল্টার রিসেট করুন', 'Reset Filters')}</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredTrips.map((trip) => (
            <article
              key={trip.id}
              className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono font-bold text-slate-800">{trip.id}</span>
                  <span
                    className={`font-semibold ${
                      trip.status === 'খালি আছে' ? 'text-blue-700' : 'text-slate-500'
                    }`}
                  >
                    {trip.status} · {trip.dataSource === 'real' ? t('বাস্তব', 'Real') : t('ডেমো', 'Demo')}
                  </span>
                </div>

                <h2 className="text-lg font-bold text-slate-900">
                  {trip.fromDistrict}
                  {trip.currentArea ? ` (${trip.currentArea})` : ''} → {trip.toDistrict}
                  {trip.returnArea ? ` (${trip.returnArea})` : ''}
                </h2>

                <p className="text-xs text-slate-600 tabular-nums">
                  {trip.vehicleLabel}
                  {trip.vehicleNumber ? ` · ${trip.vehicleNumber}` : ''} · {t('খালি ক্ষমতা', 'Capacity')}:{' '}
                  {toBanglaDigits(trip.capacityKg)} {t('কেজি', 'kg')} · {t('তারিখ', 'Date')}:{' '}
                  {formatBanglaDate(trip.availableDate)}
                </p>

                {trip.notes && <p className="text-xs text-slate-500">{trip.notes}</p>}
              </div>

              <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-base font-bold text-blue-800 tabular-nums">
                    {t('ছাড়কৃত ভাড়া', 'Return Fare')}: {formatBDT(trip.discountedFare)}
                  </p>
                  <p className="text-xs text-slate-500 tabular-nums">
                    {trip.driverName ? `${trip.driverName} · ` : ''}
                    {toBanglaDigits(trip.driverPhone)}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <a
                    href={`tel:${trip.driverPhone.replace(/-/g, '')}`}
                    className="inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold text-blue-800 bg-blue-50 hover:bg-blue-100 rounded-lg"
                  >
                    <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t('কল', 'Call')}</span>
                  </a>
                  {trip.dataSource === 'real' ? (
                    <button
                      type="button"
                      disabled={trip.status === 'বুকড'}
                      onClick={() => void onBookReturnLoad(trip.id)}
                      className="px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:bg-slate-300 rounded-lg cursor-pointer"
                    >
                      {trip.status === 'বুকড' ? t('বুকড', 'Booked') : t('বুক করুন', 'Book Now')}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onNavigate('return-load')}
                      className="px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
                    >
                      {t('বাস্তব ট্রিপ পোস্ট', 'Post Real Trip')}
                    </button>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};

interface DriverProfilesPageProps {
  drivers: DriverProfile[];
  onCreateDriver: (payload: {
    driverName: string;
    ownerName: string;
    phone: string;
    district: string;
    homeArea: string;
    vehicleLabel: string;
    vehicleNumber: string;
    capacityKg: number;
    experienceYears: number;
    preferredRoutes: string;
  }) => Promise<void>;
  onNavigate: (page: PageId) => void;
}

export const DriverProfilesPage: React.FC<DriverProfilesPageProps> = ({
  drivers,
  onCreateDriver,
  onNavigate,
}) => {
  const { t } = useLanguage();
  const [districtFilter, setDistrictFilter] = useState('সব জেলা');
  const [sourceFilter, setSourceFilter] = useState<'all' | DataSource>('all');
  const [showAddForm, setShowAddForm] = useState(false);

  // Form
  const [driverName, setDriverName] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [phone, setPhone] = useState('');
  const [district, setDistrict] = useState('ঢাকা');
  const [homeArea, setHomeArea] = useState('');
  const [vehicleLabel, setVehicleLabel] = useState('কাভার্ড ভ্যান (৫ টন)');
  const [vehicleNumber, setVehicleNumber] = useState('');
  const [capacityKg, setCapacityKg] = useState('5000');
  const [experienceYears, setExperienceYears] = useState('5');
  const [preferredRoutes, setPreferredRoutes] = useState('ঢাকা – চট্টগ্রাম – কুমিল্লা');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const realCount = drivers.filter((d) => d.dataSource === 'real').length;
  const demoCount = drivers.filter((d) => d.dataSource === 'demo').length;

  const filteredDrivers = useMemo(
    () =>
      drivers.filter((d) => {
        if (sourceFilter !== 'all' && d.dataSource !== sourceFilter) return false;
        if (districtFilter !== 'সব জেলা' && d.district !== districtFilter) return false;
        return true;
      }),
    [drivers, sourceFilter, districtFilter]
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!driverName.trim() || !phone.trim() || !vehicleNumber.trim()) {
      setFormError(
        t('ড্রাইভারের নাম, মোবাইল নম্বর এবং গাড়ির নম্বর দিন।', 'Provide driver name, phone and vehicle number.')
      );
      return;
    }
    setSubmitting(true);
    setFormError('');
    try {
      await onCreateDriver({
        driverName: driverName.trim(),
        ownerName: ownerName.trim() || driverName.trim(),
        phone: phone.trim(),
        district,
        homeArea: homeArea.trim() || district,
        vehicleLabel,
        vehicleNumber: vehicleNumber.trim(),
        capacityKg: Math.max(200, Number(capacityKg) || 1000),
        experienceYears: Math.max(1, Number(experienceYears) || 2),
        preferredRoutes: preferredRoutes.trim(),
      });
      setDriverName('');
      setOwnerName('');
      setPhone('');
      setVehicleNumber('');
      setShowAddForm(false);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'নিবন্ধন করা যায়নি');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <TransportSubNav currentPage="driver-profiles" onNavigate={onNavigate} />

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-blue-700 text-xs font-semibold">
            <UserCheck className="w-4 h-4" aria-hidden="true" />
            <span>{t('নিবন্ধিত ট্রাক মালিক ও ড্রাইভার নেটওয়ার্ক', 'Verified Vehicle Owners & Drivers')}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
            {t('গাড়ির মালিক ও ড্রাইভার প্রোফাইল', 'Vehicle Owner & Driver Profiles')}
          </h1>
          <p className="text-sm text-slate-600">
            {t(
              'সারা দেশের অভিজ্ঞ বাণিজ্যিক ড্রাইভার ও গাড়ির মালিকদের গাড়ির ধরন, ধারণক্ষমতা, অভিজ্ঞতা ও রুট দেখুন।',
              'View verified truck owners and drivers, vehicle specs, experience, and preferred routes across Bangladesh.'
            )}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddForm((prev) => !prev)}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>
            {showAddForm
              ? t('ফর্ম বন্ধ করুন', 'Close Form')
              : t('ড্রাইভার / গাড়ির মালিক নিবন্ধন', 'Register Driver / Owner')}
          </span>
        </button>
      </div>

      {showAddForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-white border border-blue-200 rounded-xl p-6 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">
              {t('নতুন গাড়ির মালিক / ড্রাইভার প্রোফাইল যোগ করুন', 'Add Driver / Owner Profile')}
            </h2>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="p-1 text-slate-500 hover:text-slate-900 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {formError && (
            <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              {formError}
            </p>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">{t('ড্রাইভারের নাম *', 'Driver Name *')}</span>
              <input
                type="text"
                value={driverName}
                onChange={(e) => setDriverName(e.target.value)}
                placeholder="যেমন: মো. শফিকুল ইসলাম"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">{t('গাড়ির মালিকের নাম', 'Owner Name')}</span>
              <input
                type="text"
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                placeholder="মালিক বা ট্রান্সপোর্ট এজেন্সি"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">{t('মোবাইল নম্বর *', 'Phone *')}</span>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="01XXXXXXXXX"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">{t('জেলা', 'District')}</span>
              <select
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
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
              <span className="text-xs font-semibold text-slate-700">{t('এলাকা / স্ট্যান্ড', 'Stand / Area')}</span>
              <input
                type="text"
                value={homeArea}
                onChange={(e) => setHomeArea(e.target.value)}
                placeholder="যেমন: তেজগাঁও ট্রাক স্ট্যান্ড"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">{t('গাড়ির ধরন', 'Vehicle Type')}</span>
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
              <span className="text-xs font-semibold text-slate-700">{t('গাড়ির রেজি. নম্বর *', 'Vehicle Plate No *')}</span>
              <input
                type="text"
                value={vehicleNumber}
                onChange={(e) => setVehicleNumber(e.target.value)}
                placeholder="যেমন: ঢাকা মেট্রো-ট-১৪-৮৮২১"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">{t('ধারণক্ষমতা (কেজি)', 'Capacity (kg)')}</span>
              <input
                type="number"
                min={200}
                value={capacityKg}
                onChange={(e) => setCapacityKg(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg tabular-nums"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">{t('অভিজ্ঞতা (বছর)', 'Experience (Years)')}</span>
              <input
                type="number"
                min={1}
                value={experienceYears}
                onChange={(e) => setExperienceYears(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg tabular-nums"
              />
            </label>
          </div>

          <label className="block space-y-1">
            <span className="text-xs font-semibold text-slate-700">{t('নিয়মিত চলাচলের রুট', 'Preferred Routes')}</span>
            <input
              type="text"
              value={preferredRoutes}
              onChange={(e) => setPreferredRoutes(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </label>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 rounded-lg cursor-pointer"
            >
              {t('বাতিল', 'Cancel')}
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-lg cursor-pointer"
            >
              {submitting ? t('সংরক্ষণ হচ্ছে...', 'Saving...') : t('প্রোফাইল প্রকাশ করুন', 'Publish Profile')}
            </button>
          </div>
        </form>
      )}

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <select
          value={districtFilter}
          onChange={(e) => setDistrictFilter(e.target.value)}
          className="px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-lg"
        >
          <option value="সব জেলা">{t('সব জেলা', 'All Districts')}</option>
          {ALL_DISTRICTS.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>

        <div className="inline-flex bg-slate-100 p-1 rounded-lg">
          {(['all', 'real', 'demo'] as const).map((src) => (
            <button
              key={src}
              type="button"
              onClick={() => setSourceFilter(src)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                sourceFilter === src
                  ? 'bg-white text-blue-800 font-semibold shadow-sm'
                  : 'text-slate-600'
              }`}
            >
              {src === 'all'
                ? `${t('সব', 'All')} (${toBanglaDigits(drivers.length)})`
                : src === 'real'
                ? `${t('বাস্তব', 'Real')} (${toBanglaDigits(realCount)})`
                : `${t('ডেমো', 'Demo')} (${toBanglaDigits(demoCount)})`}
            </button>
          ))}
        </div>
      </div>

      {/* Driver Cards */}
      {filteredDrivers.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center text-sm text-slate-600">
          {sourceFilter === 'real'
            ? t('এখনো কোনো বাস্তব ড্রাইভার প্রোফাইল যুক্ত হয়নি।', 'No real driver profiles added yet.')
            : t('কোনো ড্রাইভার পাওয়া যায়নি।', 'No drivers found.')}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredDrivers.map((d) => (
            <article
              key={d.id}
              className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1 font-semibold text-amber-600 tabular-nums">
                    <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" aria-hidden="true" />
                    <span>{toBanglaDigits(d.rating.toFixed(1))}</span>
                  </span>
                  <span className={d.dataSource === 'real' ? 'font-semibold text-blue-700' : 'text-slate-500'}>
                    {d.dataSource === 'real' ? t('বাস্তব প্রোফাইল', 'Real Profile') : t('ডেমো', 'Demo')}
                  </span>
                </div>

                <div>
                  <h2 className="text-lg font-bold text-slate-900">{d.driverName}</h2>
                  <p className="text-xs text-slate-500">
                    {t('মালিক', 'Owner')}: {d.ownerName}
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-100 space-y-1 text-xs text-slate-700">
                  <p>
                    <strong>{t('গাড়ি:', 'Vehicle:')}</strong> {d.vehicleLabel} ({d.vehicleNumber})
                  </p>
                  <p className="tabular-nums">
                    <strong>{t('ধারণক্ষমতা:', 'Capacity:')}</strong> {toBanglaDigits(d.capacityKg)}{' '}
                    {t('কেজি', 'kg')} · {toBanglaDigits(d.experienceYears)} {t('বছরের অভিজ্ঞতা', 'yrs exp.')}
                  </p>
                  <p>
                    <strong>{t('অবস্থান:', 'Location:')}</strong> {d.homeArea}, {d.district}
                  </p>
                  <p className="text-blue-700 font-medium">{d.preferredRoutes}</p>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                <a
                  href={`tel:${d.phone.replace(/-/g, '')}`}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg tabular-nums"
                >
                  <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{toBanglaDigits(d.phone)}</span>
                </a>
                <button
                  type="button"
                  onClick={() => onNavigate('return-load')}
                  className="px-3 py-2 text-xs font-semibold text-blue-800 bg-blue-50 hover:bg-blue-100 rounded-lg cursor-pointer"
                >
                  {t('ফিরতি ট্রিপ দেখুন', 'Return Trips')}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};

interface VehicleTripsPageProps {
  bookings: TransportBooking[];
  returnLoads: ReturnLoadTrip[];
  onCancelBooking: (bookingId: string) => Promise<void>;
  onBookReturnLoad: (tripId: string) => Promise<void>;
  onNavigate: (page: PageId) => void;
}

export const VehicleTripsPage: React.FC<VehicleTripsPageProps> = ({
  bookings,
  returnLoads,
  onCancelBooking,
  onBookReturnLoad,
  onNavigate,
}) => {
  const { t } = useLanguage();
  const realReturnLoads = returnLoads.filter((tr) => tr.dataSource === 'real');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <TransportSubNav currentPage="vehicle-trips" onNavigate={onNavigate} />

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-blue-700 text-xs font-semibold">
            <ClipboardList className="w-4 h-4" aria-hidden="true" />
            <span>{t('সক্রিয় বুকিং ও ট্রিপ ব্যবস্থাপনা', 'Active Bookings & Trip Log')}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
            {t('গাড়ি বুকিং ও ট্রিপসমূহ', 'Vehicle Bookings & Trips')}
          </h1>
          <p className="text-sm text-slate-600">
            {t(
              'আপনার সাধারণ গাড়ি ভাড়া বুকিং এবং ফিরতি রিটার্ন-লোড ট্রিপগুলোর সর্বশেষ অবস্থা একসাথে দেখুন।',
              'Track all your standard transport bookings and return-load trips in one place.'
            )}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onNavigate('transport')}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
          >
            <span>{t('নতুন গাড়ি ভাড়া', 'Book Vehicle')}</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate('return-load')}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-blue-800 bg-blue-50 border border-blue-200 hover:bg-blue-100 rounded-lg cursor-pointer"
          >
            <span>{t('ফিরতি গাড়ি খুঁজুন', 'Find Return Vehicle')}</span>
          </button>
        </div>
      </div>

      {/* Section 1: Standard Transport Bookings */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-slate-900">
          {t('সাধারণ গাড়ি ভাড়া বুকিং', 'Standard Vehicle Bookings')} ({toBanglaDigits(bookings.length)})
        </h2>
        {bookings.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-8 text-center space-y-3">
            <p className="text-sm text-slate-600">
              {t('এখনো কোনো সাধারণ গাড়ি বুকিং করা হয়নি।', 'No standard vehicle bookings yet.')}
            </p>
            <button
              type="button"
              onClick={() => onNavigate('transport')}
              className="px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
            >
              {t('গাড়ি ভাড়া ফর্মে যান', 'Go to Vehicle Rental')}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {bookings.map((b) => (
              <div key={b.id} className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-slate-900">{b.id}</span>
                  <span
                    className={`text-xs font-semibold ${
                      b.status === 'বাতিল' ? 'text-red-700' : 'text-blue-700'
                    }`}
                  >
                    {b.status}
                  </span>
                </div>
                <p className="text-base font-bold text-slate-900 flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-blue-700 shrink-0" aria-hidden="true" />
                  <span>
                    {b.pickupDistrict} → {b.deliveryDistrict}
                  </span>
                </p>
                <p className="text-xs text-slate-600">
                  {b.vehicleLabel} · {b.cargoType} ({toBanglaDigits(b.weightKg)} কেজি)
                </p>
                <p className="text-xs text-slate-500 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{formatBanglaDate(b.pickupDate)}</span>
                </p>
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-base font-bold text-blue-800 tabular-nums">
                    {formatBDT(b.estimatedFare)}
                  </span>
                  {b.status !== 'বাতিল' && (
                    <button
                      type="button"
                      onClick={() => void onCancelBooking(b.id)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-red-700 hover:underline cursor-pointer"
                    >
                      <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{t('বাতিল করুন', 'Cancel')}</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Section 2: Real Return-Load Trips */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-slate-900">
          {t('বাস্তব ফিরতি গাড়ির ট্রিপসমূহ', 'Real Return-Load Trips')} ({toBanglaDigits(realReturnLoads.length)})
        </h2>
        {realReturnLoads.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-8 text-center space-y-3">
            <p className="text-sm text-slate-600">
              {t('এখনো কোনো বাস্তব ফিরতি গাড়ির ট্রিপ পোস্ট করা হয়নি।', 'No real return-load trips posted yet.')}
            </p>
            <button
              type="button"
              onClick={() => onNavigate('return-load')}
              className="px-4 py-2 text-xs font-semibold text-blue-800 bg-blue-50 border border-blue-200 hover:bg-blue-100 rounded-lg cursor-pointer"
            >
              {t('ফিরতি গাড়ি পোস্ট বা খুঁজুন', 'Post or Find Return Vehicle')}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {realReturnLoads.map((trip) => (
              <div key={trip.id} className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono font-bold text-slate-900">{trip.id}</span>
                  <span className="inline-flex items-center gap-1 font-semibold text-blue-700">
                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{trip.status}</span>
                  </span>
                </div>
                <p className="text-base font-bold text-slate-900">
                  {trip.fromDistrict} → {trip.toDistrict}
                </p>
                <p className="text-xs text-slate-600 tabular-nums">
                  {trip.vehicleLabel} · {toBanglaDigits(trip.capacityKg)} কেজি ·{' '}
                  {formatBanglaDate(trip.availableDate)}
                </p>
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-base font-bold text-blue-800 tabular-nums">
                    {formatBDT(trip.discountedFare)}
                  </span>
                  <button
                    type="button"
                    disabled={trip.status === 'বুকড'}
                    onClick={() => void onBookReturnLoad(trip.id)}
                    className="px-3.5 py-1.5 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:bg-slate-300 rounded-lg cursor-pointer"
                  >
                    {trip.status === 'বুকড' ? t('বুকড', 'Booked') : t('ট্রিপ বুক করুন', 'Book Trip')}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
