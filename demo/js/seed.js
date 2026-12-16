// Seed dataset for Tuklas Pinas Static Demo

export const INITIAL_USERS = [
    {
        id: 'u-1',
        firstName: 'Melvin',
        lastName: 'Gerardo',
        email: 'melvin@tuklaspinas.demo',
        userType: 'Project 81 Explorer',
        role: 'admin',
        bio: 'Full-stack developer chasing all 81 provinces of the Philippines with geolocation-guided itineraries.',
        avatar: 'https://avatars.githubusercontent.com/u/44024475?v=4',
        joinedAt: '2023-05-14'
    },
    {
        id: 'u-2',
        firstName: 'Clarisse',
        lastName: 'Mendoza',
        email: 'clarisse@tuklaspinas.demo',
        userType: 'Island Hopper',
        role: 'traveler',
        bio: 'Documenting heritage towns, coastal sandbars, and budget-friendly Visayas routes.',
        avatar: '',
        joinedAt: '2023-07-02'
    },
    {
        id: 'u-3',
        firstName: 'Rafael',
        lastName: 'Santos',
        email: 'rafael@tuklaspinas.demo',
        userType: 'Cordillera Trekker',
        role: 'traveler',
        bio: 'Mountain roads, highland coffee, and sunrise terraces across Northern Luzon.',
        avatar: '',
        joinedAt: '2023-09-18'
    },
    {
        id: 'u-4',
        firstName: 'Bianca',
        lastName: 'Reyes',
        email: 'bianca@tuklaspinas.demo',
        userType: 'Weekend Backpacker',
        role: 'traveler',
        bio: 'DIY itineraries under ₱10,000 from Manila to Bicol and Mindanao.',
        avatar: '',
        joinedAt: '2024-01-22'
    }
];

export const INITIAL_VISITED = [
    'palawan',
    'cebu',
    'ilocos-norte',
    'ilocos-sur',
    'benguet',
    'ifugao',
    'albay',
    'batangas',
    'laguna',
    'rizal',
    'bohol',
    'surigao-del-norte'
];

export const INITIAL_ITINERARIES = [
    {
        id: 'it-1',
        userId: 'u-1',
        provinceId: 'palawan',
        provinceName: 'Palawan',
        island: 'Luzon',
        title: 'El Nido Lagoons & Limestone Coves Escape',
        days: 4,
        nights: 3,
        budget: 14500,
        coverImage: './img/el-nido.jpg',
        places: ['Big Lagoon', 'Shimizu Island', 'Secret Lagoon', 'Nacpan Beach', 'Las Cabanas'],
        summary: 'A balanced 4D3N island-hopping route covering Tour A lagoons, twin beaches up north, and sunset views over Bacuit Bay.',
        createdAt: '2026-08-12',
        schedule: [
            {
                day: 1,
                label: 'Arrival & Bacuit Bay Sunset',
                stops: [
                    { time: '10:30', place: 'El Nido Town Proper', activity: 'Check in at boutique hostel near Corong-Corong and pick up dry bag & snorkel gear.', expense: 1800 },
                    { time: '15:30', place: 'Las Cabanas Beach', activity: 'Tricycle ride south for swimming and golden-hour views across the bay.', expense: 350 },
                    { time: '19:00', place: 'Artcafe Waterfront', activity: 'Grilled seafood dinner and confirm Tour A boat manifest.', expense: 650 }
                ]
            },
            {
                day: 2,
                label: 'Island Hopping Tour A — Lagoons',
                stops: [
                    { time: '08:30', place: 'Big Lagoon', activity: 'Kayak through emerald karst channels inside Miniloc Island.', expense: 1600 },
                    { time: '12:00', place: 'Shimizu Island', activity: 'Freshly grilled bangka lunch and coral reef snorkeling.', expense: 200 },
                    { time: '14:30', place: 'Secret Lagoon & Seven Commandos', activity: 'Enter the hidden karst pocket cove and unwind on white sands.', expense: 400 }
                ]
            },
            {
                day: 3,
                label: 'Nacpan Twin Beach & Inland Ride',
                stops: [
                    { time: '09:00', place: 'Nacpan Beach', activity: 'Scooter ride north to the 4 km golden coastline and cliffside viewpoint.', expense: 950 },
                    { time: '15:00', place: 'Lio Tourism Estate', activity: 'Coffee break and beachfront boardwalk stroll.', expense: 550 }
                ]
            },
            {
                day: 4,
                label: 'Taraw Canopy Walk & Departure',
                stops: [
                    { time: '07:30', place: 'Taraw Cliff Canopy Walk', activity: 'Guided suspension bridge climb overlooking El Nido harbor.', expense: 600 },
                    { time: '11:30', place: 'Lio Airport / Van Terminal', activity: 'Pasalubong cashew stop and departure transfer.', expense: 700 }
                ]
            }
        ]
    },
    {
        id: 'it-2',
        userId: 'u-2',
        provinceId: 'cebu',
        provinceName: 'Cebu',
        island: 'Visayas',
        title: 'Heritage Cebu City, Mactan & South Reefs',
        days: 3,
        nights: 2,
        budget: 9800,
        coverImage: './img/5.jpg',
        places: ["Magellan's Cross", 'Mactan Shrine', 'Basilica del Sto. Nino', 'Moalboal Sardine Run', 'Kawasan Falls'],
        summary: 'Pair historic Cebu landmarks with turquoise canyoneering in Badian and snorkeling beside millions of sardines in Moalboal.',
        createdAt: '2026-09-03',
        schedule: [
            {
                day: 1,
                label: 'Old Cebu & Mactan Heritage Loop',
                stops: [
                    { time: '09:00', place: "Magellan's Cross & Basilica", activity: 'Morning walking tour through Colon Street, Fort San Pedro, and the historic pavilion.', expense: 250 },
                    { time: '13:00', place: 'Mactan Lapu-Lapu Shrine', activity: 'Visit the monument and grab fresh sutukil seafood along the Mactan coast.', expense: 850 },
                    { time: '18:00', place: 'Sugbo Mercado IT Park', activity: 'Sample Cebu lechon, tuslob-buwa, and mango float.', expense: 450 }
                ]
            },
            {
                day: 2,
                label: 'Moalboal & Kawasan Canyoneering',
                stops: [
                    { time: '06:00', place: 'Badian Kawasan Falls', activity: 'Guided canyon jump and swim through electric-blue river gorges.', expense: 2100 },
                    { time: '14:30', place: 'Panagsama Beach, Moalboal', activity: 'Shore snorkeling directly into the swirling sardine baitball and turtle seagrass.', expense: 600 }
                ]
            },
            {
                day: 3,
                label: 'Temple of Leah & Departure',
                stops: [
                    { time: '09:00', place: 'Busay Highlands', activity: 'Overlooking city skyline views and native sikwate breakfast.', expense: 550 }
                ]
            }
        ]
    },
    {
        id: 'it-3',
        userId: 'u-1',
        provinceId: 'ilocos-norte',
        provinceName: 'Ilocos Norte',
        island: 'Luzon',
        title: 'North Luzon Coast: Windmills, Dunes & Pagudpud',
        days: 3,
        nights: 2,
        budget: 7600,
        coverImage: './img/4.jpg',
        places: ['Bangui Windmills', 'Kapurpurawan Rock', 'Paoay Church', 'Paoay Sand Dunes', 'Saud Beach'],
        summary: 'Classic Ilocos road trip linking UNESCO baroque architecture, white limestone formations, and the iconic Bangui wind farm.',
        createdAt: '2026-07-19',
        schedule: [
            {
                day: 1,
                label: 'Paoay Heritage & Sand Dunes',
                stops: [
                    { time: '08:30', place: 'St. Augustine Church (Paoay)', activity: 'Explore the 18th-century coral-stone buttresses and heritage plaza.', expense: 150 },
                    { time: '14:00', place: 'Paoay Sand Dunes', activity: '4x4 dune ride and sandboarding session before sunset.', expense: 1200 },
                    { time: '18:30', place: 'Batac Riverside Empanadaan', activity: 'Crisp orange Ilocos empanada and miki noodle dinner.', expense: 220 }
                ]
            },
            {
                day: 2,
                label: 'Cape Bojeador, Kapurpurawan & Bangui',
                stops: [
                    { time: '09:00', place: 'Kapurpurawan Rock Formation', activity: 'Coastal trail walk along sculpted creamy-white limestone cliffs.', expense: 250 },
                    { time: '13:30', place: 'Bangui Windmills', activity: 'Walk the black-sand arc beneath 20 towering coastal wind turbines.', expense: 200 },
                    { time: '16:00', place: 'Saud Beach, Pagudpud', activity: 'Calm afternoon swim and beachfront homestay.', expense: 1400 }
                ]
            },
            {
                day: 3,
                label: 'Patapat Viaduct & Laoag Market',
                stops: [
                    { time: '08:00', place: 'Patapat Viaduct', activity: 'Scenic coastal bridge drive and Blue Lagoon overlook.', expense: 400 }
                ]
            }
        ]
    },
    {
        id: 'it-4',
        userId: 'u-4',
        provinceId: 'albay',
        provinceName: 'Albay',
        island: 'Luzon',
        title: 'Mayon Volcano Trail & Bicol Culinary Run',
        days: 3,
        nights: 2,
        budget: 8200,
        coverImage: './img/mayon.jpg',
        places: ['Cagsawa Ruins', 'Mayon Lava Wall', 'Sumlang Lake', 'Quitinday Green Hills', 'Legazpi Boulevard'],
        summary: 'Wake up early for clear views of Mt. Mayon’s symmetric cone, ride ATVs to the lava front, and feast on authentic laing and Bicol express.',
        createdAt: '2026-10-05',
        schedule: [
            {
                day: 1,
                label: 'Cagsawa & Sumlang Lake Views',
                stops: [
                    { time: '07:00', place: 'Cagsawa Ruins Park', activity: 'Catch morning sunshine framing the belfry and Mayon’s peak.', expense: 200 },
                    { time: '10:30', place: 'Mayon ATV Lava Trail', activity: 'Guided off-road ATV ride to the 2006 black lava wall.', expense: 1850 },
                    { time: '15:30', place: 'Sumlang Lake', activity: 'Bamboo raft lounge with coffee and clear volcano reflection.', expense: 350 }
                ]
            },
            {
                day: 2,
                label: 'Quitinday Hills & Daraga Heritage',
                stops: [
                    { time: '08:00', place: 'Quitinday Green Hills', activity: 'Short ridge hike overlooking rolling cone-shaped hills.', expense: 450 },
                    { time: '13:00', place: '1st Colonial Grill', activity: 'Try Bicol Express, pinangat, and level-2 sili ice cream.', expense: 520 },
                    { time: '17:00', place: 'Legazpi Boulevard', activity: 'Seaside sunset walk along Albay Gulf.', expense: 150 }
                ]
            },
            {
                day: 3,
                label: 'Daraga Church & Pili Pasalubong',
                stops: [
                    { time: '08:30', place: 'Nuestra Senora de la Porteria', activity: 'Volcanic-stone church hilltop overlook and glazed pili nut shopping.', expense: 600 }
                ]
            }
        ]
    },
    {
        id: 'it-5',
        userId: 'u-3',
        provinceId: 'ifugao',
        provinceName: 'Ifugao',
        island: 'Luzon',
        title: 'Cordillera Highlands: Banaue & Batad Amphitheater',
        days: 3,
        nights: 2,
        budget: 6900,
        coverImage: './img/banaue.jpg',
        places: ['Banaue Viewpoint', 'Batad Rice Terraces', 'Tappiya Falls', 'Bangaan Village'],
        summary: 'Overnight mountain journey into 2,000-year-old stone-walled rice terraces with guided village walks and cool highland air.',
        createdAt: '2026-10-20',
        schedule: [
            {
                day: 1,
                label: 'Banaue Viewpoint & Saddle Arrival',
                stops: [
                    { time: '07:30', place: 'Banaue Main Viewpoint', activity: 'Sunrise coffee overlooking the valley terraces after overnight bus arrival.', expense: 300 },
                    { time: '13:00', place: 'Batad Saddle Trail', activity: 'Scenic 30-minute descent into the stone amphitheater homestay.', expense: 1200 }
                ]
            },
            {
                day: 2,
                label: 'Batad Terraces & Tappiya Falls Trek',
                stops: [
                    { time: '08:00', place: 'Batad Inner Terraces', activity: 'Walk along narrow stone dikes with a local Ifugao heritage guide.', expense: 1000 },
                    { time: '11:30', place: 'Tappiya Waterfalls', activity: 'Cool dip in the 70-meter mountain waterfall basin.', expense: 250 }
                ]
            },
            {
                day: 3,
                label: 'Bangaan Heritage & Cordillera Weavers',
                stops: [
                    { time: '09:00', place: 'Bangaan Village', activity: 'Visit traditional native bale houses and handwoven textile looms.', expense: 650 }
                ]
            }
        ]
    },
    {
        id: 'it-6',
        userId: 'u-2',
        provinceId: 'bohol',
        provinceName: 'Bohol',
        island: 'Visayas',
        title: 'Bohol Sandbars, Chocolate Hills & Panglao Reef',
        days: 3,
        nights: 2,
        budget: 10400,
        coverImage: './img/3.jpg',
        places: ['Virgin Island Sandbar', 'Balicasag Reef', 'Chocolate Hills', 'Tarsier Sanctuary', 'Loboc River'],
        summary: 'Combine Panglao’s white sandbars and sea turtle reefs with Bohol’s countryside loop in one relaxed weekend.',
        createdAt: '2026-11-02',
        schedule: [
            {
                day: 1,
                label: 'Balicasag & Sandbar Hopping',
                stops: [
                    { time: '06:30', place: 'Balicasag Marine Sanctuary', activity: 'Early dolphin spotting followed by reef drop-off snorkeling with green sea turtles.', expense: 1750 },
                    { time: '11:00', place: 'Panglao White Sandbar', activity: 'Tidal sandbar stop surrounded by crystal shallows.', expense: 400 }
                ]
            },
            {
                day: 2,
                label: 'Bohol Countryside Loop',
                stops: [
                    { time: '09:00', place: 'Corella Tarsier Sanctuary', activity: 'Quiet conservation trail spotting nocturnal Philippine tarsiers.', expense: 250 },
                    { time: '12:00', place: 'Loboc River Cruise', activity: 'Floating buffet lunch beneath emerald river palms.', expense: 850 },
                    { time: '15:00', place: 'Chocolate Hills Carmen', activity: 'Climb the panoramic viewing deck across 1,200 karst hills.', expense: 200 }
                ]
            },
            {
                day: 3,
                label: 'Alona Beach Morning & Ferry',
                stops: [
                    { time: '08:30', place: 'Alona Beach', activity: 'Final swim and Kalamay pasalubong before ferry departure.', expense: 500 }
                ]
            }
        ]
    },
    {
        id: 'it-7',
        userId: 'u-1',
        provinceId: 'surigao-del-norte',
        provinceName: 'Surigao del Norte',
        island: 'Mindanao',
        title: 'Siargao Surf, Sugba Lagoon & Island Coves',
        days: 4,
        nights: 3,
        budget: 13200,
        coverImage: './img/2.jpg',
        places: ['Cloud 9 Boardwalk', 'Sugba Lagoon', 'Magpupungko Rock Pools', 'Naked Island', 'Daku Island'],
        summary: 'Slow island living in General Luna paired with emerald paddleboarding in Del Carmen and Tri-Island hopping.',
        createdAt: '2026-11-18',
        schedule: [
            {
                day: 1,
                label: 'General Luna & Cloud 9',
                stops: [
                    { time: '14:00', place: 'Cloud 9 Surf Break', activity: 'Beginner surf lesson and sunset walk along the wooden pier.', expense: 1100 },
                    { time: '19:00', place: 'Tourism Road', activity: 'Smoothie bowls, wood-fired dinner, and acoustic night.', expense: 700 }
                ]
            },
            {
                day: 2,
                label: 'Sugba Lagoon & Maasin Coconut Road',
                stops: [
                    { time: '08:00', place: 'Coconut Mountain View & Maasin River', activity: 'Iconic palm ridge photo stop and river rope swing.', expense: 550 },
                    { time: '11:00', place: 'Sugba Lagoon', activity: 'Bamboo rafting and paddleboarding in glassy turquoise waters.', expense: 1900 }
                ]
            },
            {
                day: 3,
                label: 'Tri-Island Hopping (Naked, Daku, Guyam)',
                stops: [
                    { time: '08:30', place: 'Naked & Daku Islands', activity: 'Boodle-fight seafood lunch under palm huts and reef snorkeling.', expense: 1650 }
                ]
            },
            {
                day: 4,
                label: 'Magpupungko Tide Pools',
                stops: [
                    { time: '09:00', place: 'Magpupungko Rock Pools', activity: 'Low-tide natural tidal pools before afternoon flight out of Sayak.', expense: 900 }
                ]
            }
        ]
    }
];

export const INITIAL_POSTS = [
    {
        id: 'p-1',
        userId: 'u-1',
        title: 'Why El Nido Tour A Still Tops My Project 81 List',
        provinceId: 'palawan',
        provinceName: 'Palawan',
        body: 'Arriving at Big Lagoon right before 9 AM makes all the difference—calm turquoise water, towering limestone walls, and hardly any boats yet. Bring water shoes and rent a clear kayak early.',
        coverImage: './img/el-nido.jpg',
        createdAt: '2026-11-24',
        likes: ['u-2', 'u-3', 'u-4'],
        dislikes: [],
        comments: [
            {
                id: 'c-1',
                userId: 'u-2',
                body: 'Seconding the early boat tip! We also loved staying in Corong-Corong for quieter sunsets.',
                createdAt: '2026-11-25',
                replies: [
                    {
                        id: 'r-1',
                        userId: 'u-1',
                        body: 'Corong-Corong is our favorite base too—easy tricycle ride to town and right by the beach.',
                        createdAt: '2026-11-25'
                    }
                ]
            }
        ]
    },
    {
        id: 'p-2',
        userId: 'u-2',
        title: 'Walking Through Cebu History: From Magellan’s Cross to Mactan Shrine',
        provinceId: 'cebu',
        provinceName: 'Cebu',
        body: 'Before heading south to Moalboal, spend half a day around Old Cebu and Lapu-Lapu Shrine. The ceiling murals inside Magellan’s Cross pavilion and the coastal breeze at Mactan make it an easy cultural opener.',
        coverImage: './img/6.jpeg',
        createdAt: '2026-11-15',
        likes: ['u-1', 'u-4'],
        dislikes: [],
        comments: [
            {
                id: 'c-2',
                userId: 'u-3',
                body: 'Did you do the Mactan food stop nearby? The grilled scallops there are unbeatable.',
                createdAt: '2026-11-16',
                replies: []
            }
        ]
    },
    {
        id: 'p-3',
        userId: 'u-1',
        title: 'Chasing Coastal Winds Along Bangui Bay, Ilocos Norte',
        provinceId: 'ilocos-norte',
        provinceName: 'Ilocos Norte',
        body: 'Standing underneath the 70-meter wind turbines along Bangui Bay feels surreal. Pair it with Kapurpurawan Rock Formation in Burgos and a hot Batac empanada stop on the drive back.',
        coverImage: './img/4.jpg',
        createdAt: '2026-10-30',
        likes: ['u-2', 'u-3'],
        dislikes: [],
        comments: []
    },
    {
        id: 'p-4',
        userId: 'u-4',
        title: 'Clear Skies Over Mayon Volcano — Morning Timing Guide',
        provinceId: 'albay',
        provinceName: 'Albay',
        body: 'Mayon loves hiding behind clouds after 10 AM. Head to Cagsawa Ruins or Sumlang Lake right after sunrise at 6:30 AM for the sharpest view of the cone, then take the lava-wall ATV trail.',
        coverImage: './img/mayon.jpg',
        createdAt: '2026-10-18',
        likes: ['u-1', 'u-2', 'u-3'],
        dislikes: [],
        comments: []
    },
    {
        id: 'p-5',
        userId: 'u-3',
        title: 'Sunrise Mist Over the Batad Rice Terraces in Ifugao',
        provinceId: 'ifugao',
        provinceName: 'Ifugao',
        body: 'Nothing prepares you for your first step onto the Batad ridge at 6 AM. Pack a light rain jacket, grippy trail shoes, and spend at least one night in the amphitheater village.',
        coverImage: './img/banaue.jpg',
        createdAt: '2026-10-08',
        likes: ['u-1', 'u-4'],
        dislikes: [],
        comments: []
    }
];

export const INITIAL_TODOS = [
    { id: 't-1', task: 'Book round-trip ferry tickets for Bohol & Siquijor leg', completed: false, province: 'Bohol' },
    { id: 't-2', task: 'Pack 20L waterproof dry bag and reef-safe sunscreen for Palawan', completed: false, province: 'Palawan' },
    { id: 't-3', task: 'Download offline Philippine province maps for Cordillera road trip', completed: false, province: 'Ifugao' },
    { id: 't-4', task: 'Reserve sunrise ATV slot near Cagsawa Ruins, Albay', completed: true, province: 'Albay' },
    { id: 't-5', task: 'Log Ilocos Norte and Cebu stamps on Project 81 tracker', completed: true, province: 'Cebu' }
];
