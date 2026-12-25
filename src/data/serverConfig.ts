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

export const ALL_DISTRICTS =
  Object.values(DIVISIONS_WITH_DISTRICTS).flat();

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
