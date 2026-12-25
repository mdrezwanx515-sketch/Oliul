// DFH Business BD
// Location, transport and image configuration

import heroImage from '../assets/images/hero_dhaka_trade_1795758403218.jpg';

import factoryImage from '../assets/images/hub_factory_floor_1795797019036.jpg';
import hotelImage from '../assets/images/hub_hotel_restaurant_1795797019074.jpg';
import warehouseImage from '../assets/images/hub_warehouse_storage_1795797020301.jpg';

import officialHero from '../assets/images/official_market_hero_1795833279910.jpg';
import posScanner from '../assets/images/official_pos_scanner_1795833280853.jpg';
import cartons from '../assets/images/official_corrugated_cartons_1795833280996.jpg';
import digitalScale from '../assets/images/official_digital_scale_1795833281228.jpg';
import safetyKit from '../assets/images/official_safety_kit_1795833281310.jpg';
import packaging from '../assets/images/prod_smart_packaging_1795758401569.jpg';

export const HERO_IMAGE = heroImage;

export const HUB_IMAGES = {
  factory: factoryImage,
  hotel: hotelImage,
  warehouse: warehouseImage,
};

export const OFFICIAL_IMAGES = {
  hero: officialHero,
  posScanner,
  cartons,
  digitalScale,
  safetyKit,
  packaging,
};

export type LocationAddress = {
  division: string;
  district: string;
  upazila: string;
  union?: string;
  area?: string;
  market?: string;
  shopName?: string;
  latitude?: number;
  longitude?: number;
};

export type VehicleType = {
  id: 'pickup' | 'minitruck' | 'covered' | 'courier';
  label: string;
  capacity: string;
  eta: string;
};

export const DIVISIONS_WITH_DISTRICTS: Record<string, string[]> = {
  ঢাকা: [
    'ঢাকা', 'গাজীপুর', 'নারায়ণগঞ্জ', 'নরসিংদী',
    'মানিকগঞ্জ', 'মুন্সিগঞ্জ', 'টাঙ্গাইল', 'কিশোরগঞ্জ',
    'ফরিদপুর', 'গোপালগঞ্জ', 'মাদারীপুর', 'রাজবাড়ী',
    'শরীয়তপুর'
  ],
  চট্টগ্রাম: [
    'চট্টগ্রাম', 'কক্সবাজার', 'কুমিল্লা', 'ফেনী',
    'নোয়াখালী', 'লক্ষ্মীপুর', 'চাঁদপুর', 'ব্রাহ্মণবাড়িয়া',
    'রাঙ্গামাটি', 'খাগড়াছড়ি', 'বান্দরবান'
  ],
  রাজশাহী: [
    'রাজশাহী', 'বগুড়া', 'পাবনা', 'সিরাজগঞ্জ',
    'নাটোর', 'নওগাঁ', 'জয়পুরহাট', 'চাঁপাইনবাবগঞ্জ'
  ],
  খুলনা: [
    'খুলনা', 'যশোর', 'সাতক্ষীরা', 'বাগেরহাট',
    'নড়াইল', 'মাগুরা', 'ঝিনাইদহ', 'কুষ্টিয়া',
    'চুয়াডাঙ্গা', 'মেহেরপুর'
  ],
  বরিশাল: [
    'বরিশাল', 'ভোলা', 'পটুয়াখালী', 'পিরোজপুর',
    'বরগুনা', 'ঝালকাঠি'
  ],
  সিলেট: [
    'সিলেট', 'মৌলভীবাজার', 'হবিগঞ্জ', 'সুনামগঞ্জ'
  ],
  রংপুর: [
    'রংপুর', 'দিনাজপুর', 'কুড়িগ্রাম', 'গাইবান্ধা',
    'লালমনিরহাট', 'নীলফামারী', 'পঞ্চগড়', 'ঠাকুরগাঁও'
  ],
  ময়মনসিংহ: [
    'ময়মনসিংহ', 'জামালপুর', 'শেরপুর', 'নেত্রকোনা'
  ]
};

export const ALL_DISTRICTS = Object.values(
  DIVISIONS_WITH_DISTRICTS
).flat();

export const VEHICLE_OPTIONS: VehicleType[] = [
  {
    id: 'pickup',
    label: 'পিকআপ',
    capacity: '১ টন',
    eta: '১-২ দিন'
  },
  {
    id: 'minitruck',
    label: 'মিনি ট্রাক',
    capacity: '৩ টন',
    eta: '১-৩ দিন'
  },
  {
    id: 'covered',
    label: 'কাভার্ড ভ্যান',
    capacity: '৫ টন',
    eta: '২-৩ দিন'
  },
  {
    id: 'courier',
    label: 'কুরিয়ার',
    capacity: '৩০ কেজি',
    eta: '১-২ দিন'
  }
];

export function calculateTransportFare(
  pickupDistrict: string,
  deliveryDistrict: string,
  vehicleType: string,
  weightKg: number
): number {
  const rates: Record<string, number> = {
    pickup: 18,
    minitruck: 25,
    covered: 35,
    courier: 45
  };

  const rate = rates[vehicleType] ?? 20;
  const distanceFactor =
    pickupDistrict === deliveryDistrict ? 1 : 2;

  return Math.max(
    100,
    Math.round(weightKg * rate * distanceFactor)
  );
}




      
