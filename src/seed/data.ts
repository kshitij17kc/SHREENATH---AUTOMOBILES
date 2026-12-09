import type { ServiceIconName } from '../lib/constants'

/**
 * Seed content. Only real business facts supplied by the owner are included.
 * Opening hours, map links, coordinates, PIN code, Google/social links,
 * analytics and domain are intentionally left empty for the owner to fill in.
 */
export const seedSettings = {
  businessName: 'Shreenath Automobiles',
  shortDescription:
    'Multibrand four-wheeler car workshop on Ratu Road, Ranchi. Maruti Suzuki specialists, all car brands welcome.',
  tagline: 'Here Every Customer Is God.',
  taglineHindi: 'यहाँ हर ग्राहक भगवान है',
  phonePrimary: '9031770186',
  phoneSecondary: '7667398584',
  whatsappNumber: '919031770186',
  email: 'shreenathautomobiles1976@gmail.com',
  address: {
    streetAddress: 'Opposite Minakshi Cinema, Rani Sati Mandir Lane',
    locality: 'Ratu Road',
    city: 'Ranchi',
    state: 'Jharkhand',
    country: 'India',
  },
  /** Real links supplied by the owner (Dec 2026). Map embed and review URL are still to come. */
  googleBusinessProfileUrl: 'https://www.google.com/search?kgmid=/g/11z1wlbzyr',
  directionsUrl: 'https://www.google.com/maps/dir/?api=1&destination=Shreenath+Automobiles,+Ratu+Road,+Ranchi',
  // The workshop offers pickup and drop (owner can switch this off in Site Settings).
  pickupAvailable: true,
  defaultMetaDescription:
    'Shreenath Automobiles is a multibrand car workshop on Ratu Road, Ranchi. Maruti Suzuki and all-brand car servicing, repairs, denting, painting and washing.',
}

type SeedService = {
  title: string
  slug: string
  refCode: string
  icon: ServiceIconName
  shortDescription: string
  longDescription: string
  /** Up to 3 short points for the homepage service selector. */
  includedItems: string[]
  highlights: string[]
}

export const seedServices: SeedService[] = [
  {
    title: 'General Car Servicing',
    slug: 'general-car-servicing',
    includedItems: ['Engine oil and oil filter change', 'Fluid top-ups and filter checks', 'Brakes, battery, lights and tyres checked'],
    refCode: 'SA-01',
    icon: 'Wrench',
    shortDescription: 'Routine service for petrol, diesel and CNG cars to keep your car running smoothly.',
    longDescription:
      'A general service covers the checks and replacements your car needs to stay reliable on Ranchi roads: engine oil and filter, air filter, fluid top-ups, brakes, lights, tyres and battery.\n\nWe inspect the car first, tell you what we found and what we recommend, and only go ahead with work you agree to. Maruti Suzuki cars are our main focus, and we service all other brands too.',
    highlights: [
      'Engine oil and oil filter change',
      'Air filter and cabin filter check',
      'Brake, clutch and coolant fluid top-up',
      'Battery, lights and tyre pressure check',
      'Test drive after service',
    ],
  },
  {
    title: 'Engine Repair & Maintenance',
    slug: 'engine-repair-and-maintenance',
    includedItems: ['Diagnosis before any parts are replaced', 'Oil leak, gasket and cooling repairs', 'Cost explained before work starts'],
    refCode: 'SA-02',
    icon: 'Cog',
    shortDescription: 'Diagnosis and repair of engine noise, power loss, overheating and oil leaks.',
    longDescription:
      'If your engine is making unusual noises, losing power, overheating, leaking oil or showing a warning light, bring it in for a proper inspection.\n\nWe find the cause before replacing parts, explain the repair options and the estimated cost, and keep you updated while the work is done.',
    highlights: [
      'Engine noise, misfire and power-loss diagnosis',
      'Overheating and cooling system repair',
      'Oil leak and gasket repair',
      'Timing belt / chain, spark plugs and ignition parts',
      'Engine tune-up',
    ],
  },
  {
    title: 'Car Washing & Cleaning',
    slug: 'car-washing-and-cleaning',
    includedItems: ['Exterior foam wash and dry', 'Interior vacuuming and dashboard wipe', 'Glass and tyre cleaning'],
    refCode: 'SA-03',
    icon: 'Droplets',
    shortDescription: 'Exterior wash, interior vacuuming and cleaning for a fresh, tidy car.',
    longDescription:
      'Dust and mud build up fast in Ranchi. Our washing and cleaning service takes care of the outside and the inside of your car.\n\nChoose a quick exterior wash or a fuller clean that includes the interior, dashboard, mats and seats.',
    highlights: [
      'Exterior foam wash and dry',
      'Interior vacuum cleaning',
      'Dashboard and door panel wipe-down',
      'Floor mat cleaning',
      'Tyre and wheel cleaning',
    ],
  },
  {
    title: 'Denting & Painting',
    slug: 'denting-and-painting',
    includedItems: ['Dent and scratch repair', 'Colour-matched painting', 'Panel polishing after repair'],
    refCode: 'SA-04',
    icon: 'SprayCan',
    shortDescription: 'Dent removal, scratch repair and panel painting with careful colour matching.',
    longDescription:
      'From small parking dents and scratches to full panel repairs, our denting and painting work aims to bring the body back to shape and finish.\n\nWe inspect the damage, explain whether a panel can be repaired or needs replacing, and match the paint to your car\'s colour.',
    highlights: [
      'Dent removal and panel straightening',
      'Scratch and scuff repair',
      'Panel and bumper painting',
      'Colour matching',
      'Polishing after paintwork',
    ],
  },
  {
    title: 'Accident Repair',
    slug: 'accident-repair',
    includedItems: ['Inspection of visible and hidden damage', 'Body, mechanical and paint repair', 'Progress updates while we work'],
    refCode: 'SA-05',
    icon: 'CarFront',
    shortDescription: 'Inspection and repair of accident damage to body, mechanical and electrical parts.',
    longDescription:
      'After an accident, the first step is a careful inspection of the visible and hidden damage. We check the body, suspension, cooling system, lights and electrical parts.\n\nWe then explain the repair plan and keep you updated until the car is ready. If you are making an insurance claim, we can help you with the process.',
    highlights: [
      'Accident damage inspection',
      'Bodywork, denting and panel replacement',
      'Painting and finishing',
      'Mechanical and electrical repairs',
      'Regular updates on repair progress',
    ],
  },
  {
    title: 'Insurance Claim Assistance',
    slug: 'insurance-claim-assistance',
    includedItems: ['Help with claim forms and documents', 'Coordination with the insurance surveyor', 'Repair estimate for your claim'],
    refCode: 'SA-06',
    icon: 'ShieldCheck',
    shortDescription: 'Help with the paperwork and inspection steps of your car insurance claim.',
    longDescription:
      'Insurance claims after an accident can feel confusing. We help you understand the steps, prepare the details needed for the claim and coordinate with the insurance surveyor during inspection.\n\nThe claim decision always rests with your insurance company; we make the repair side of the process as smooth as possible.',
    highlights: [
      'Guidance on the claim process',
      'Damage photos and repair estimate for the claim',
      'Coordination with the insurance surveyor',
      'Repair after claim approval',
    ],
  },
  {
    title: 'Brake & Clutch Repair',
    slug: 'brake-and-clutch-repair',
    includedItems: ['Brake pad, disc and shoe check', 'Clutch plate and hydraulic repair', 'Test drive after the repair'],
    refCode: 'SA-07',
    icon: 'Disc3',
    shortDescription: 'Brake pads, discs, clutch plates and hydraulic repairs for safe, smooth driving.',
    longDescription:
      'Squeaking brakes, a soft brake pedal, a slipping clutch or hard gear changes are signs that need attention soon.\n\nWe inspect the brake and clutch system, replace worn parts and test the car before handing it back.',
    highlights: [
      'Brake pad and shoe replacement',
      'Brake disc and drum service',
      'Brake fluid change and bleeding',
      'Clutch plate, pressure plate and bearing replacement',
      'Clutch cable and hydraulic repair',
    ],
  },
  {
    title: 'Suspension & Steering',
    slug: 'suspension-and-steering',
    includedItems: ['Shock absorber and bush inspection', 'Steering play and noise diagnosis', 'Worn parts replaced as needed'],
    refCode: 'SA-08',
    icon: 'SteeringWheel',
    shortDescription: 'Repairs for noises over bumps, pulling to one side and heavy or loose steering.',
    longDescription:
      'Rough roads take a toll on suspension and steering parts. If you hear knocking over bumps, the car pulls to one side or the steering feels heavy or loose, it is time for a check.\n\nWe inspect shock absorbers, links, bushes and steering parts and replace what is worn.',
    highlights: [
      'Shock absorber and strut replacement',
      'Suspension bushes, links and arms',
      'Steering rack and tie-rod repair',
      'Power steering check',
      'Noise diagnosis over bumps',
    ],
  },
  {
    title: 'AC Repair & Maintenance',
    slug: 'ac-repair-and-maintenance',
    includedItems: ['Cooling check and gas top-up', 'Leak, compressor and blower diagnosis', 'Cabin filter cleaning or replacement'],
    refCode: 'SA-09',
    icon: 'Snowflake',
    shortDescription: 'AC gas top-up, cooling problems, compressor and blower repairs.',
    longDescription:
      'Weak cooling, bad smells or noise from the AC usually point to a gas leak, a dirty filter or a faulty part.\n\nWe check the AC system, find the cause and repair it, so you are comfortable through Ranchi\'s summer months.',
    highlights: [
      'AC gas check and refill',
      'Leak detection and repair',
      'Cabin filter cleaning or replacement',
      'Compressor, condenser and blower repair',
      'Cooling performance check',
    ],
  },
  {
    title: 'Battery & Electrical Work',
    slug: 'battery-and-electrical-work',
    includedItems: ['Battery health test and replacement', 'Starting and charging system checks', 'Lights, wiring and switch repairs'],
    refCode: 'SA-10',
    icon: 'BatteryCharging',
    shortDescription: 'Battery testing and replacement, starting problems, wiring and lights.',
    longDescription:
      'Starting trouble, flickering lights or electrical faults can leave you stranded. We test the battery and charging system and trace wiring faults.\n\nWe also repair lights, horns, power windows and other electrical accessories.',
    highlights: [
      'Battery testing and replacement',
      'Alternator and starter motor check',
      'Wiring fault tracing and repair',
      'Headlights, indicators and horn',
      'Power windows and central locking',
    ],
  },
  {
    title: 'Car Diagnostics',
    slug: 'car-diagnostics',
    includedItems: ['Computer scan for fault codes', 'Warning light diagnosis', 'Clear explanation of what we find'],
    refCode: 'SA-11',
    icon: 'Gauge',
    shortDescription: 'Scan and diagnose warning lights and hard-to-find faults before repair.',
    longDescription:
      'When a warning light comes on or a fault is hard to pin down, a diagnostic scan helps find the cause instead of guessing.\n\nWe read the fault codes, combine them with a physical inspection and explain what needs to be repaired.',
    highlights: [
      'Warning light and fault code reading',
      'Engine and sensor diagnosis',
      'Electrical system checks',
      'Clear explanation of the findings',
    ],
  },
  {
    title: 'Periodic Maintenance',
    slug: 'periodic-maintenance',
    includedItems: ['Service as per the maker’s schedule', 'Parts replaced at recommended intervals', 'Record of the work done'],
    refCode: 'SA-12',
    icon: 'CalendarCheck',
    shortDescription: 'Scheduled maintenance as per your car\'s service interval and kilometres.',
    longDescription:
      'Every car has a recommended maintenance schedule based on time and kilometres driven. Following it helps avoid bigger repairs later.\n\nTell us your car model and odometer reading and we will carry out the checks and replacements due for that interval.',
    highlights: [
      'Service as per manufacturer interval',
      'Filters, fluids and spark plug replacement as due',
      'Belt and hose inspection',
      'Brake and suspension check',
      'Service record update',
    ],
  },
]

export const seedBrands: { name: string; featured?: boolean }[] = [
  { name: 'Maruti Suzuki', featured: true },
  { name: 'Hyundai' },
  { name: 'Tata Motors' },
  { name: 'Mahindra' },
  { name: 'Honda' },
  { name: 'Toyota' },
  { name: 'Kia' },
  { name: 'Renault' },
  { name: 'Nissan' },
  { name: 'Volkswagen' },
  { name: 'Skoda' },
]
