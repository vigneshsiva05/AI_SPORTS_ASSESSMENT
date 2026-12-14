
import { SportConfig } from './types';

export const SPORTS: SportConfig[] = [
  {
    id: 'cricket',
    name: 'Cricket',
    icon: '🏏',
    imageUrl: 'https://images.unsplash.com/photo-1531415074968-036ba1b575da?auto=format&fit=crop&q=80&w=1200',
    themeColor: 'from-sky-400 to-blue-600',
    tasks: [
      { id: 'cr_pushups', name: 'Upper Body Push-ups', type: 'count', benchmark: 30 },
      { id: 'cr_squats', name: 'Lower Body Squats', type: 'count', benchmark: 50 },
      { id: 'cr_plank', name: 'Core Plank Hold (sec)', type: 'time', benchmark: 75 }
    ],
    quiz: [
      { question: "Official length of a cricket pitch (yards)?", options: ["20", "22", "24", "26"], correctIndex: 1 },
      { question: "How many ways can a batsman be out?", options: ["8", "10", "11", "12"], correctIndex: 1 }
    ]
  },
  {
    id: 'football',
    name: 'Football',
    icon: '⚽',
    imageUrl: 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&q=80&w=1200',
    themeColor: 'from-emerald-400 to-green-600',
    tasks: [
      { id: 'fb_pushups', name: 'Standard Push-ups', type: 'count', benchmark: 25 },
      { id: 'fb_squats', name: 'Endurance Squats', type: 'count', benchmark: 80 },
      { id: 'fb_lunges', name: 'Dynamic Lunges', type: 'count', benchmark: 35 }
    ],
    quiz: [
      { question: "Standard radius of the center circle?", options: ["7.15m", "9.15m", "11.15m", "13.15m"], correctIndex: 1 },
      { question: "Direct free kick is awarded for?", options: ["Obstruction", "Dangerous play", "Handling", "Double touch"], correctIndex: 2 }
    ]
  },
  {
    id: 'kabaddi',
    name: 'Kabaddi',
    icon: '🤼',
    imageUrl: 'https://images.unsplash.com/photo-1628779238951-be2c9f2a59f4?auto=format&fit=crop&q=80&w=1200',
    themeColor: 'from-amber-500 to-orange-700',
    tasks: [
      { id: 'kb_pushups', name: 'Power Push-ups', type: 'count', benchmark: 50 },
      { id: 'kb_squats', name: 'Explosive Squats', type: 'count', benchmark: 100 },
      { id: 'kb_plank', name: 'Combat Plank Hold (sec)', type: 'time', benchmark: 105 }
    ],
    quiz: [
      { question: "What is the maximum raid duration in Kabaddi?", options: ["20s", "30s", "45s", "60s"], correctIndex: 1 },
      { question: "Points awarded for a 'Lona'?", options: ["1", "2", "3", "4"], correctIndex: 1 }
    ]
  },
  {
    id: 'hockey',
    name: 'Hockey',
    icon: '🏑',
    imageUrl: 'https://images.unsplash.com/photo-1551698618-1dfe5d97d256?auto=format&fit=crop&q=80&w=1200',
    themeColor: 'from-lime-400 to-emerald-600',
    tasks: [
      { id: 'hk_pushups', name: 'Strength Push-ups', type: 'count', benchmark: 30 },
      { id: 'hk_squats', name: 'Stability Squats', type: 'count', benchmark: 75 },
      { id: 'hk_wallsit', name: 'Wall Sit Hold (sec)', type: 'time', benchmark: 75 }
    ],
    quiz: [
      { question: "Number of players per team on the field?", options: ["9", "10", "11", "12"], correctIndex: 2 },
      { question: "Suspension card (2 min)?", options: ["Yellow", "Green", "Red", "Blue"], correctIndex: 0 }
    ]
  },
  {
    id: 'badminton',
    name: 'Badminton',
    icon: '🏸',
    imageUrl: 'https://images.unsplash.com/photo-1521537634581-0dced2fee2ef?auto=format&fit=crop&q=80&w=1200',
    themeColor: 'from-yellow-400 to-orange-500',
    tasks: [
      { id: 'bd_pushups', name: 'Reflex Push-ups', type: 'count', benchmark: 25 },
      { id: 'bd_squats', name: 'Agility Squats', type: 'count', benchmark: 65 }
    ],
    quiz: [
      { question: "Net height at center?", options: ["1.50m", "1.524m", "1.55m", "1.60m"], correctIndex: 1 }
    ]
  },
  {
    id: 'kho_kho',
    name: 'Kho-Kho',
    icon: '🏃‍♂️',
    imageUrl: 'https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&q=80&w=1200',
    themeColor: 'from-rose-400 to-pink-600',
    tasks: [
      { id: 'kk_pushups', name: 'Speed Push-ups', type: 'count', benchmark: 22 },
      { id: 'kk_squats', name: 'Burst Squats', type: 'count', benchmark: 60 }
    ],
    quiz: [
      { question: "Number of Chasers?", options: ["7", "8", "9", "10"], correctIndex: 2 }
    ]
  },
  {
    id: 'volleyball',
    name: 'Volleyball',
    icon: '🏐',
    imageUrl: 'https://images.unsplash.com/photo-1612872087720-bb876e2e67d1?auto=format&fit=crop&q=80&w=1200',
    themeColor: 'from-indigo-400 to-purple-700',
    tasks: [
      { id: 'vb_pushups', name: 'Shoulder Push-ups', type: 'count', benchmark: 35 },
      { id: 'vb_squats', name: 'Jumping Squats', type: 'count', benchmark: 85 },
      { id: 'vb_jumps', name: 'Vertical Jumps', type: 'count', benchmark: 18 }
    ],
    quiz: [
      { question: "Players per side?", options: ["5", "6", "7", "11"], correctIndex: 1 }
    ]
  },
  {
    id: 'basketball',
    name: 'Basketball',
    icon: '🏀',
    imageUrl: 'https://images.unsplash.com/photo-1504450758481-7338eba7524a?auto=format&fit=crop&q=80&w=1200',
    themeColor: 'from-orange-400 to-red-600',
    tasks: [
      { id: 'bb_pushups', name: 'Coordination Push-ups', type: 'count', benchmark: 30 },
      { id: 'bb_squats', name: 'Foundation Squats', type: 'count', benchmark: 85 }
    ],
    quiz: [
      { question: "Height of the rim?", options: ["9ft", "10ft", "11ft", "12ft"], correctIndex: 1 },
      { question: "FIBA shot clock?", options: ["24s", "30s", "14s", "35s"], correctIndex: 0 }
    ]
  },
  {
    id: 'tennis',
    name: 'Tennis',
    icon: '🎾',
    imageUrl: 'https://images.unsplash.com/photo-1595435064212-36263f43e5a1?auto=format&fit=crop&q=80&w=1200',
    themeColor: 'from-green-400 to-lime-600',
    tasks: [
      { id: 'tn_pushups', name: 'Lateral Push-ups', type: 'count', benchmark: 30 },
      { id: 'tn_squats', name: 'Recovery Squats', type: 'count', benchmark: 70 }
    ],
    quiz: [
      { question: "Net height at center?", options: ["3ft", "3.5ft", "4ft", "2ft"], correctIndex: 0 },
      { question: "Surface used at Roland Garros?", options: ["Grass", "Hard", "Clay", "Carpet"], correctIndex: 2 }
    ]
  },
  {
    id: 'table_tennis',
    name: 'Table Tennis',
    icon: '🏓',
    imageUrl: 'https://images.unsplash.com/photo-1534158914592-062992fbe900?auto=format&fit=crop&q=80&w=1200',
    themeColor: 'from-blue-600 to-indigo-900',
    tasks: [
      { id: 'tt_pushups', name: 'Micro Push-ups', type: 'count', benchmark: 18 },
      { id: 'tt_squats', name: 'Fast-Twitch Squats', type: 'count', benchmark: 45 }
    ],
    quiz: [
      { question: "Ball diameter?", options: ["38mm", "40mm", "44mm", "42mm"], correctIndex: 1 }
    ]
  },
  {
    id: 'athletics',
    name: 'Athletics',
    icon: '🏃',
    imageUrl: 'https://images.unsplash.com/photo-1517466787929-bc90951d0974?auto=format&fit=crop&q=80&w=1200',
    themeColor: 'from-blue-400 to-indigo-600',
    tasks: [
      { id: 'at_pushups', name: 'Core Strength Push-ups', type: 'count', benchmark: 25 },
      { id: 'at_squats', name: 'Lower Power Squats', type: 'count', benchmark: 100 }
    ],
    quiz: [
      { question: "Official marathon distance?", options: ["42.195km", "42.5km", "40km", "45km"], correctIndex: 0 }
    ]
  },
  {
    id: 'wrestling',
    name: 'Wrestling',
    icon: '🤼‍♂️',
    imageUrl: 'https://images.unsplash.com/photo-1599058917233-3583c9214032?auto=format&fit=crop&q=80&w=1200',
    themeColor: 'from-slate-400 to-slate-700',
    tasks: [
      { id: 'wr_pushups', name: 'Max Strength Push-ups', type: 'count', benchmark: 60 },
      { id: 'wr_squats', name: 'Grappling Squats', type: 'count', benchmark: 125 },
      { id: 'wr_pullups', name: 'Functional Pull-ups', type: 'count', benchmark: 13 }
    ],
    quiz: [
      { question: "Takedown points?", options: ["1", "2", "3", "5"], correctIndex: 1 },
      { question: "Highest score?", options: ["Waza-ari", "Ippon", "Yuko", "Koka"], correctIndex: 1 }
    ]
  },
  {
    id: 'handball',
    name: 'Handball',
    icon: '🤾',
    imageUrl: 'https://images.unsplash.com/photo-1551698618-1dfe5d97d256?auto=format&fit=crop&q=80&w=1200',
    themeColor: 'from-red-400 to-orange-600',
    tasks: [
      { id: 'hb_pushups', name: 'Throwing Push-ups', type: 'count', benchmark: 35 },
      { id: 'hb_squats', name: 'Pivoting Squats', type: 'count', benchmark: 80 }
    ],
    quiz: [
      { question: "Players per team?", options: ["6", "7", "8", "11"], correctIndex: 1 }
    ]
  },
  {
    id: 'skating',
    name: 'Skating',
    icon: '🛼',
    imageUrl: 'https://images.unsplash.com/photo-1541625602330-2277a4c4bb99?auto=format&fit=crop&q=80&w=1200',
    themeColor: 'from-cyan-400 to-blue-500',
    tasks: [
      { id: 'sk_pushups', name: 'Balance Push-ups', type: 'count', benchmark: 20 },
      { id: 'sk_squats', name: 'Glute Squats', type: 'count', benchmark: 70 },
      { id: 'sk_wallsit', name: 'Aero Wall Sit (sec)', type: 'time', benchmark: 90 }
    ],
    quiz: [
      { question: "Velodrome is for?", options: ["Mountain", "Road", "Track", "BMX"], correctIndex: 2 }
    ]
  },
  {
    id: 'archery',
    name: 'Archery',
    icon: '🏹',
    imageUrl: 'https://images.unsplash.com/photo-1541534741688-6078c64b5a97?auto=format&fit=crop&q=80&w=1200',
    themeColor: 'from-orange-500 to-red-700',
    tasks: [
      { id: 'ar_pushups', name: 'Arm Strength Push-ups', type: 'count', benchmark: 25 },
      { id: 'ar_squats', name: 'Stance Squats', type: 'count', benchmark: 35 },
      { id: 'ar_plank', name: 'Draw Stability Plank (sec)', type: 'time', benchmark: 105 }
    ],
    quiz: [
      { question: "Gold center points?", options: ["9", "10", "12", "8"], correctIndex: 1 }
    ]
  },
  {
    id: 'yoga',
    name: 'Yoga',
    icon: '🧘',
    imageUrl: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&q=80&w=1200',
    themeColor: 'from-purple-400 to-indigo-500',
    tasks: [
      { id: 'yg_pushups', name: 'Chaturanga Push-ups', type: 'count', benchmark: 20 },
      { id: 'yg_plank', name: 'Control Plank Hold (sec)', type: 'time', benchmark: 120 }
    ],
    quiz: [
      { question: "What is Kata?", options: ["Fighting", "Patterns", "Breaking", "Stance"], correctIndex: 1 }
    ]
  },
  {
    id: 'boxing',
    name: 'Boxing',
    icon: '🥊',
    imageUrl: 'https://images.unsplash.com/photo-1549719386-74dfcbf7dbed?auto=format&fit=crop&q=80&w=1200',
    themeColor: 'from-red-600 to-black',
    tasks: [
      { id: 'bx_combos', name: 'Shadow Boxing (sec)', type: 'time', benchmark: 90 },
      { id: 'bx_rope', name: 'Speed Jump Rope', type: 'count', benchmark: 150 }
    ],
    quiz: [
      { question: "Pro round duration?", options: ["2 min", "3 min", "5 min", "1 min"], correctIndex: 1 }
    ]
  },
  {
    id: 'shooting',
    name: 'Shooting',
    icon: '🎯',
    imageUrl: 'https://images.unsplash.com/photo-1595231712325-9fecd06d0422?auto=format&fit=crop&q=80&w=1200',
    themeColor: 'from-zinc-400 to-zinc-800',
    tasks: [
      { id: 'sh_pulse', name: 'Trigger Stability (sec)', type: 'time', benchmark: 30 },
      { id: 'sh_focus', name: 'Gaze Focus Hold (sec)', type: 'time', benchmark: 40 }
    ],
    quiz: [
      { question: "Air rifle distance?", options: ["10m", "25m", "50m", "5m"], correctIndex: 0 }
    ]
  },
  {
    id: 'cycling',
    name: 'Cycling',
    icon: '🚲',
    imageUrl: 'https://images.unsplash.com/photo-1474135525134-99a02d5fbc4a?auto=format&fit=crop&q=80&w=1200',
    themeColor: 'from-pink-400 to-rose-600',
    tasks: [
      { id: 'cy_watt', name: 'Leg Power Reps', type: 'count', benchmark: 70 },
      { id: 'cy_endurance', name: 'High Cadence Hold (sec)', type: 'time', benchmark: 300 }
    ],
    quiz: [
      { question: "Tour de France duration?", options: ["1 week", "2 weeks", "3 weeks", "4 weeks"], correctIndex: 2 }
    ]
  },
  {
    id: 'taekwondo',
    name: 'Taekwondo',
    icon: '🥋',
    imageUrl: 'https://images.unsplash.com/photo-1552072805-2a9039d00e57?auto=format&fit=crop&q=80&w=1200',
    themeColor: 'from-blue-500 to-red-600',
    tasks: [
      { id: 'tk_kicks', name: 'Speed Kicks (count)', type: 'count', benchmark: 30 },
      { id: 'tk_flex', name: 'Lateral Flex (cm)', type: 'distance', benchmark: 170 }
    ],
    quiz: [
      { question: "Points for head kick?", options: ["3", "1", "2", "4"], correctIndex: 0 }
    ]
  }
];

export const STATES = [
  "Maharashtra", "Karnataka", "Tamil Nadu", "Delhi", "Uttar Pradesh", 
  "Gujarat", "West Bengal", "Rajasthan", "Kerala", "Telangana", "Punjab", "Haryana", "OTHER / MANUAL ENTRY"
];

export const DISTRICTS: Record<string, string[]> = {
  "Maharashtra": ["Mumbai", "Pune", "Nagpur", "Nashik", "Aurangabad", "Thane"],
  "Karnataka": ["Bangalore", "Mysore", "Hubli", "Mangalore", "Belgaum"],
  "Delhi": ["New Delhi", "North Delhi", "South Delhi", "East Delhi", "West Delhi"],
  "Tamil Nadu": ["Chennai", "Coimbatore", "Madurai", "Salem", "Trichy"],
  "Uttar Pradesh": ["Lucknow", "Kanpur", "Varanasi", "Noida", "Agra", "Meerut"],
  "Gujarat": ["Ahmedabad", "Surat", "Vadodara", "Rajkot", "Bhavnagar"],
  "West Bengal": ["Kolkata", "Howrah", "Darjeeling", "Durgapur", "Siliguri"],
  "Rajasthan": ["Jaipur", "Jodhpur", "Udaipur", "Kota", "Bikaner"],
  "Kerala": ["Kochi", "Thiruvananthapuram", "Kozhikode", "Thrissur", "Kannur"],
  "Telangana": ["Hyderabad", "Warangal", "Nizamabad", "Karimnagar"],
  "Punjab": ["Ludhiana", "Amritsar", "Jalandhar", "Patiala", "Mohali"],
  "Haryana": ["Gurgaon", "Faridabad", "Panipat", "Ambala", "Hisar"],
  "OTHER / MANUAL ENTRY": ["OTHER / TYPE BELOW"]
};
