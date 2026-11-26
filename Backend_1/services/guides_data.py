"""
Destination guides shown in Discover. Written for YatriX; loaded into the
destination_guides / guide_attractions tables every time the backend starts
(content updates, cached photos are kept).

Each attraction: (name, category, description, latitude, longitude, wikipedia_title)
Photos come from the Wikipedia page named in wiki_title (Wikimedia Commons).
"""

GUIDES = [
    {
        "guide_id": "jaipur",
        "name": "Jaipur",
        "region": "Rajasthan, India",
        "tagline": "The Pink City of forts, palaces and colourful bazaars",
        "overview": (
            "Jaipur, Rajasthan's capital, was planned in 1727 by Maharaja Sawai Jai Singh II and is famous "
            "for the rose-pink walls of its old city. Hilltop forts look down on busy bazaars selling block-print "
            "fabric, gems and blue pottery.\n\n"
            "It's an easy first trip to Rajasthan: the main sights sit close together, the food is rich and "
            "spicy, and the city is only a few hours from Delhi and Agra. Together the three make India's "
            "classic 'Golden Triangle'."
        ),
        "best_time": "October to March (pleasant days, cool nights)",
        "ideal_days": "2–3 days",
        "budget": (1500, 6000),
        "how_to_reach": [
            "By air: Jaipur International Airport (JAI), about 12 km from the old city.",
            "By train: Jaipur Junction has fast trains from Delhi (around 4.5 hours).",
            "By road: about 280 km from Delhi on NH48, roughly 5 hours by car or bus.",
        ],
        "food": ["Dal baati churma", "Pyaaz kachori", "Laal maas", "Ghewar", "Lassi in a kulhad"],
        "tips": [
            "Buy the composite ticket: one pass covers several monuments for two days.",
            "Reach Amber Fort when it opens to beat the heat and the crowds.",
            "See Hawa Mahal's facade in the morning light from the rooftop cafés opposite.",
            "Bargain politely in Johari and Bapu Bazaar; start at about half the asking price.",
        ],
        "tags": ["heritage", "food", "shopping"],
        "lat": 26.9124, "lon": 75.7873,
        "wiki": "Jaipur",
        "featured_rank": 1,
        "attractions": [
            ("Amber Fort", "heritage", "A honey-coloured hilltop fort with mirror-work halls (Sheesh Mahal) and sweeping views over Maota Lake.", 26.9855, 75.8513, "Amer Fort"),
            ("Hawa Mahal", "heritage", "The 'Palace of Winds': a five-storey honeycomb facade with 953 small windows, built so royal women could watch street life unseen.", 26.9239, 75.8267, "Hawa Mahal"),
            ("City Palace", "heritage", "Still home to the royal family, with museums of textiles, weapons and the famous four peacock gates.", 26.9258, 75.8237, "City Palace, Jaipur"),
            ("Jantar Mantar", "culture", "An 18th-century astronomical observatory and UNESCO World Heritage Site, home to the world's largest stone sundial.", 26.9248, 75.8246, "Jantar Mantar, Jaipur"),
            ("Nahargarh Fort", "nature", "A fort on the Aravalli ridge, best at sunset, with the whole city glowing below.", 26.9373, 75.8155, "Nahargarh Fort"),
        ],
    },
    {
        "guide_id": "goa",
        "name": "Goa",
        "region": "Goa, India",
        "tagline": "Beaches, Portuguese heritage and a slower pace of life",
        "overview": (
            "India's smallest state packs in more than 100 km of coastline, whitewashed churches and colourful "
            "Latin-quarter streets left from 450 years of Portuguese rule.\n\n"
            "North Goa (Baga, Anjuna, Vagator) is lively, with beach shacks, markets and nightlife. South Goa "
            "(Palolem, Agonda) is calmer and better for long, quiet beach days. Old Goa and Panaji add history "
            "and great food to the mix."
        ),
        "best_time": "November to February (sunny, dry, not too hot)",
        "ideal_days": "4–5 days",
        "budget": (2000, 7000),
        "how_to_reach": [
            "By air: Goa has two airports, Dabolim (GOI) in the south-centre and Manohar International at Mopa (GOX) in the north.",
            "By train: Madgaon (South Goa) and Thivim (North Goa) on the Konkan Railway.",
            "Getting around: rent a scooter (carry your licence) or use app cabs and local taxis.",
        ],
        "food": ["Goan fish curry with rice", "Prawn balchão", "Chicken xacuti", "Pork vindaloo", "Bebinca (layered dessert)"],
        "tips": [
            "Stay in North Goa for nightlife and in South Goa for quiet beaches.",
            "Many beach shacks close during the monsoon (June–September).",
            "Swim only where lifeguards have marked the water as safe; currents can be strong.",
            "Old Goa's churches ask for modest clothing (covered shoulders and knees).",
        ],
        "tags": ["beach", "nightlife", "food"],
        "lat": 15.2993, "lon": 74.1240,
        "wiki": "Goa",
        "featured_rank": 2,
        "attractions": [
            ("Basilica of Bom Jesus", "heritage", "A UNESCO-listed 16th-century church in Old Goa that holds the remains of St Francis Xavier.", 15.5009, 73.9116, "Basilica of Bom Jesus"),
            ("Fort Aguada", "heritage", "A 17th-century Portuguese fort and lighthouse at the mouth of the Mandovi river, great at sunset.", 15.4925, 73.7737, "Fort Aguada"),
            ("Fontainhas, Panaji", "culture", "Panaji's Latin quarter: narrow lanes of yellow, blue and green Portuguese-era houses, cafés and art galleries.", 15.4977, 73.8312, "Fontainhas"),
            ("Palolem Beach", "beach", "A crescent of soft sand in South Goa with calm water, kayaks and beach huts.", 15.0100, 74.0233, "Palolem"),
            ("Dudhsagar Falls", "nature", "A four-tiered waterfall on the Goa–Karnataka border, at its most dramatic just after the monsoon.", 15.3144, 74.3143, "Dudhsagar Falls"),
        ],
    },
    {
        "guide_id": "manali",
        "name": "Manali",
        "region": "Himachal Pradesh, India",
        "tagline": "Snow peaks, pine forests and adventure in the Kullu valley",
        "overview": (
            "Manali sits at about 2,000 m at the top of the Kullu valley, ringed by snow-capped Himalayan peaks "
            "and deodar forests along the Beas river.\n\n"
            "It's a base for paragliding, river rafting, skiing and treks, and the gateway to Lahaul, Spiti and "
            "Ladakh through the Atal Tunnel. Old Manali's cafés and guesthouses give it a relaxed backpacker feel."
        ),
        "best_time": "March to June for pleasant weather; December to February for snow",
        "ideal_days": "3–4 days",
        "budget": (1500, 5000),
        "how_to_reach": [
            "By road: overnight Volvo buses from Delhi (about 540 km, 12–14 hours) are the most popular option.",
            "By air: Bhuntar Airport (KUU) near Kullu, about 50 km away, has limited flights.",
            "By train: the nearest major railheads are Chandigarh and Ambala; continue by bus or taxi.",
        ],
        "food": ["Siddu (steamed stuffed bread)", "Himachali trout", "Thukpa", "Momos", "Apple pie in Old Manali cafés"],
        "tips": [
            "Rohtang Pass needs an online permit and is usually closed on Tuesdays; check before you go.",
            "Pack warm layers even in summer; evenings get cold.",
            "Roads can close after heavy snow; keep a buffer day in your plan.",
            "Book Volvo buses a few days ahead in peak season (May–June, December).",
        ],
        "tags": ["mountains", "adventure", "nature"],
        "lat": 32.2432, "lon": 77.1892,
        "wiki": "Manali, Himachal Pradesh",
        "featured_rank": 3,
        "attractions": [
            ("Hadimba Devi Temple", "spiritual", "A 16th-century wooden pagoda-style temple set in a cedar forest, dedicated to the goddess Hidimba.", 32.2486, 77.1806, "Hidimba Devi Temple"),
            ("Solang Valley", "adventure", "Meadows and slopes for paragliding and zorbing in summer and skiing in winter, about 14 km from town.", 32.3166, 77.1572, "Solang Valley"),
            ("Atal Tunnel", "adventure", "A 9 km tunnel under the Rohtang range, one of the world's longest highway tunnels above 3,000 m, leading to Lahaul.", 32.3611, 77.1457, "Atal Tunnel"),
            ("Rohtang Pass", "nature", "A high mountain pass (about 3,980 m) with snow for much of the year and huge Himalayan views.", 32.3716, 77.2466, "Rohtang Pass"),
            ("Vashisht Hot Springs", "relaxation", "Natural hot sulphur springs and old stone temples in a village just across the Beas.", 32.2658, 77.1886, "Vashisht, Himachal Pradesh"),
        ],
    },
    {
        "guide_id": "agra",
        "name": "Agra",
        "region": "Uttar Pradesh, India",
        "tagline": "Home of the Taj Mahal and the grandeur of the Mughals",
        "overview": (
            "Agra was the capital of the Mughal Empire at its height, and it left the city three UNESCO World "
            "Heritage Sites: the Taj Mahal, Agra Fort and nearby Fatehpur Sikri.\n\n"
            "Most people visit on a day trip from Delhi, but staying a night lets you see the Taj at sunrise, "
            "when the marble turns pink and gold and the crowds are thinnest."
        ),
        "best_time": "October to March",
        "ideal_days": "1–2 days",
        "budget": (1500, 5000),
        "how_to_reach": [
            "By train: Gatimaan and Vande Bharat express trains reach Agra Cantt from Delhi in about 2 hours.",
            "By road: about 230 km from Delhi via the Yamuna Expressway, roughly 3.5–4 hours.",
            "By air: Agra Airport has a few domestic flights; most visitors fly into Delhi.",
        ],
        "food": ["Agra petha", "Bedai with jalebi (breakfast)", "Mughlai biryani and kebabs", "Dalmoth", "Paratha at Kinari Bazaar"],
        "tips": [
            "The Taj Mahal is closed on Fridays.",
            "Buy tickets online and enter at sunrise for the best light and fewest people.",
            "Watch the sunset over the Taj from Mehtab Bagh across the Yamuna.",
            "Only small items are allowed inside the Taj; leave large bags at the hotel.",
        ],
        "tags": ["heritage", "culture"],
        "lat": 27.1767, "lon": 78.0081,
        "wiki": "Agra",
        "featured_rank": 4,
        "attractions": [
            ("Taj Mahal", "heritage", "Shah Jahan's white-marble mausoleum for Mumtaz Mahal, finished around 1653 and one of the New Seven Wonders of the World.", 27.1751, 78.0421, "Taj Mahal"),
            ("Agra Fort", "heritage", "A red sandstone fort-palace where Shah Jahan spent his last years looking out at the Taj.", 27.1795, 78.0211, "Agra Fort"),
            ("Mehtab Bagh", "nature", "A Mughal garden across the river, perfectly lined up with the Taj. The best sunset spot.", 27.1800, 78.0425, "Mehtab Bagh"),
            ("Tomb of Itimad-ud-Daulah", "heritage", "Nicknamed the 'Baby Taj', a jewel-box tomb covered in delicate stone inlay that came before the Taj.", 27.1928, 78.0311, "Tomb of I'timād-ud-Daulah"),
            ("Fatehpur Sikri", "heritage", "Akbar's abandoned red sandstone capital, about 40 km away, with the giant Buland Darwaza gateway.", 27.0945, 77.6679, "Fatehpur Sikri"),
        ],
    },
    {
        "guide_id": "varanasi",
        "name": "Varanasi",
        "region": "Uttar Pradesh, India",
        "tagline": "Ghats, Ganga aarti and one of the oldest living cities",
        "overview": (
            "Varanasi (Banaras, Kashi) has been a centre of pilgrimage and learning for thousands of years. Life "
            "plays out on more than 80 ghats, the stone steps leading down to the Ganga.\n\n"
            "Mornings bring bathing, prayers and boats drifting through the mist; evenings bring the "
            "fire-and-chant ritual of the Ganga aarti. The old city's maze of lanes hides temples, silk weavers "
            "and some of India's best street food."
        ),
        "best_time": "October to March",
        "ideal_days": "2–3 days",
        "budget": (1000, 4000),
        "how_to_reach": [
            "By air: Lal Bahadur Shastri International Airport (VNS), about 25 km from the ghats.",
            "By train: Varanasi Junction and Banaras stations, with Vande Bharat trains from Delhi.",
            "Getting around: the old city is best on foot; e-rickshaws cover longer distances.",
        ],
        "food": ["Kachori sabzi", "Tamatar chaat", "Banarasi paan", "Malaiyyo (winter only)", "Thick lassi with malai"],
        "tips": [
            "Take a sunrise boat ride from Dashashwamedh or Assi Ghat.",
            "Phones and bags aren't allowed inside Kashi Vishwanath; use the lockers.",
            "Don't photograph cremations at Manikarnika Ghat.",
            "Arrive early for a good spot at the evening aarti.",
        ],
        "tags": ["spiritual", "culture", "food"],
        "lat": 25.3176, "lon": 82.9739,
        "wiki": "Varanasi",
        "featured_rank": 5,
        "attractions": [
            ("Dashashwamedh Ghat", "spiritual", "The busiest ghat, where priests perform the spectacular Ganga aarti every evening.", 25.3069, 83.0104, "Dashashwamedh Ghat"),
            ("Kashi Vishwanath Temple", "spiritual", "One of the holiest Shiva temples, now reached through a wide new corridor from the river.", 25.3109, 83.0107, "Kashi Vishwanath Temple"),
            ("Assi Ghat", "spiritual", "A relaxed southern ghat known for its morning 'Subah-e-Banaras' programme of music and yoga.", 25.2867, 83.0066, "Assi Ghat"),
            ("Sarnath", "heritage", "Where the Buddha gave his first sermon, with the Dhamek Stupa and an excellent museum, about 10 km away.", 25.3811, 83.0222, "Sarnath"),
            ("Manikarnika Ghat", "culture", "The main cremation ghat, where fires have burned almost continuously for centuries.", 25.3109, 83.0139, "Manikarnika Ghat"),
        ],
    },
    {
        "guide_id": "rishikesh",
        "name": "Rishikesh",
        "region": "Uttarakhand, India",
        "tagline": "Yoga capital of the world, with rapids on the Ganga",
        "overview": (
            "Where the Ganga leaves the Himalayan foothills, Rishikesh mixes ashrams, temples and evening aartis "
            "with white-water rafting, camping and cliff-side cafés.\n\n"
            "It became famous worldwide after the Beatles stayed here in 1968. Today it draws yoga students, "
            "pilgrims and adventure seekers in equal measure. The town is vegetarian and alcohol-free."
        ),
        "best_time": "September to November and February to May (rafting season roughly September to June)",
        "ideal_days": "2–3 days",
        "budget": (1000, 4000),
        "how_to_reach": [
            "By air: Jolly Grant Airport (DED), Dehradun, about 20 km away.",
            "By train: Yog Nagari Rishikesh station, or Haridwar (about 25 km) for more trains.",
            "By road: about 240 km from Delhi, roughly 6 hours.",
        ],
        "food": ["Thali at Chotiwala", "Aloo puri breakfast", "Sattvic café bowls", "Banana pancakes", "Masala chai by the river"],
        "tips": [
            "Rishikesh is vegetarian and alcohol-free by local rule.",
            "Raft only with licensed operators; life jackets and helmets are a must.",
            "Dress modestly in ashrams and temples.",
            "The Ganga aarti at Parmarth Niketan or Triveni Ghat starts around sunset.",
        ],
        "tags": ["spiritual", "adventure", "nature"],
        "lat": 30.0869, "lon": 78.2676,
        "wiki": "Rishikesh",
        "featured_rank": 6,
        "attractions": [
            ("Ram Jhula", "heritage", "An iron suspension bridge across the Ganga linking ashrams, temples and cafés on both banks.", 30.1236, 78.3155, "Ram Jhula"),
            ("Parmarth Niketan", "spiritual", "One of the largest ashrams, famous for its riverside Ganga aarti every evening.", 30.1206, 78.3134, "Parmarth Niketan"),
            ("Triveni Ghat", "spiritual", "The main bathing ghat in town, with a lively evening aarti and floating lamps.", 30.1030, 78.2970, "Triveni Ghat"),
            ("Beatles Ashram (Chaurasi Kutia)", "culture", "The abandoned ashram where the Beatles stayed in 1968, now covered in murals and graffiti.", 30.1172, 78.3164, "Chaurasi Kutia"),
            ("Shivpuri rafting stretch", "adventure", "The most popular rafting run, with grade II–IV rapids on the way back to town.", 30.1450, 78.3900, None),
        ],
    },
    {
        "guide_id": "udaipur",
        "name": "Udaipur",
        "region": "Rajasthan, India",
        "tagline": "The City of Lakes, palaces and golden sunsets",
        "overview": (
            "Founded in 1559 by Maharana Udai Singh II, Udaipur wraps around a chain of shimmering lakes, with "
            "marble palaces seeming to float on the water.\n\n"
            "It's Rajasthan's most romantic city: boat rides on Lake Pichola, rooftop dinners facing the City "
            "Palace, folk dance evenings and sunsets from the hills."
        ),
        "best_time": "September to March",
        "ideal_days": "2–3 days",
        "budget": (1500, 7000),
        "how_to_reach": [
            "By air: Maharana Pratap Airport (UDR), about 22 km from the city.",
            "By train: Udaipur City station, with overnight trains from Delhi.",
            "By road: about 660 km from Delhi; around 4 hours from Jodhpur.",
        ],
        "food": ["Dal baati churma", "Gatte ki sabzi", "Mirchi bada", "Ker sangri", "Malpua"],
        "tips": [
            "Watch the evening Dharohar folk dance show at Bagore Ki Haveli.",
            "Take the Lake Pichola boat ride late in the afternoon for sunset light.",
            "Head up to the Monsoon Palace (Sajjangarh) for the best sunset over the city.",
            "Book a rooftop restaurant near Lal Ghat for lake views at dinner.",
        ],
        "tags": ["heritage", "lakes", "romantic"],
        "lat": 24.5854, "lon": 73.7125,
        "wiki": "Udaipur",
        "featured_rank": 7,
        "attractions": [
            ("City Palace", "heritage", "Rajasthan's largest palace complex, built over 400 years, overlooking Lake Pichola.", 24.5764, 73.6835, "City Palace, Udaipur"),
            ("Lake Pichola", "nature", "The heart of Udaipur. Boat rides pass ghats, palaces and the island Jag Mandir.", 24.5720, 73.6790, "Lake Pichola"),
            ("Jag Mandir", "heritage", "An island palace in Lake Pichola, said to have sheltered Shah Jahan when he was a young prince.", 24.5684, 73.6812, "Jag Mandir"),
            ("Sajjangarh (Monsoon) Palace", "nature", "A hilltop palace with sweeping views and the city's favourite sunset spot.", 24.5960, 73.6430, "Sajjangarh Palace"),
            ("Bagore Ki Haveli", "culture", "An 18th-century haveli and museum on Gangaur Ghat, with a nightly folk dance show.", 24.5800, 73.6830, "Bagore Ki Haveli"),
        ],
    },
    {
        "guide_id": "munnar",
        "name": "Munnar",
        "region": "Kerala, India",
        "tagline": "Rolling tea gardens and misty hills of the Western Ghats",
        "overview": (
            "Munnar's hills are carpeted with tea estates, mostly planted in British times, and wrapped in cool "
            "mist for much of the year.\n\n"
            "It's a place for slow days: walking through tea gardens, spotting the rare Nilgiri tahr in "
            "Eravikulam, visiting waterfalls and dams, and drinking fresh tea at the source."
        ),
        "best_time": "September to March",
        "ideal_days": "2–3 days",
        "budget": (1500, 5000),
        "how_to_reach": [
            "By air: Cochin International Airport (COK), about 110 km away (around 4 hours by road).",
            "By train: Aluva or Ernakulam stations, then by bus or taxi; Munnar has no railway.",
            "By road: winding ghat roads from Kochi, Madurai and Coimbatore.",
        ],
        "food": ["Appam with vegetable stew", "Puttu and kadala curry", "Kerala sadya (on festival days)", "Fresh estate tea", "Homemade chocolates"],
        "tips": [
            "Eravikulam National Park usually closes for the Nilgiri tahr calving season around February–March.",
            "The roads are winding; carry motion-sickness tablets if you need them.",
            "Buy tea directly from factory outlets for the freshest packs.",
            "Neelakurinji flowers bloom only once every 12 years; the next bloom is expected around 2030.",
        ],
        "tags": ["nature", "mountains", "romantic"],
        "lat": 10.0889, "lon": 77.0595,
        "wiki": "Munnar",
        "featured_rank": 8,
        "attractions": [
            ("Eravikulam National Park", "nature", "Grasslands and rolling hills that are home to the endangered Nilgiri tahr.", 10.1310, 77.0560, "Eravikulam National Park"),
            ("Anamudi", "nature", "At about 2,695 m, the highest peak in South India, rising above Eravikulam.", 10.1700, 77.0600, "Anamudi"),
            ("Mattupetty Dam", "nature", "A lake surrounded by tea estates and forest, with boating and an Indo-Swiss dairy farm nearby.", 10.1060, 77.1240, "Mattupetty Dam"),
            ("Top Station", "nature", "A viewpoint on the Kerala–Tamil Nadu border, looking far down into the plains.", 10.1260, 77.2450, "Top Station"),
            ("Tea Museum", "culture", "Learn how tea goes from leaf to cup in a working factory with a small museum.", 10.0960, 77.0610, None),
        ],
    },
    {
        "guide_id": "darjeeling",
        "name": "Darjeeling",
        "region": "West Bengal, India",
        "tagline": "Toy trains, tea estates and sunrise over Kanchenjunga",
        "overview": (
            "Perched at about 2,000 m in the eastern Himalaya, Darjeeling is famous for its tea and for views of "
            "Kanchenjunga, the world's third-highest mountain.\n\n"
            "Ride the UNESCO-listed Darjeeling Himalayan Railway, walk along the Mall and Chowrasta, visit "
            "monasteries, and taste first-flush tea where it grows."
        ),
        "best_time": "March to May and October to December (clearest mountain views)",
        "ideal_days": "3 days",
        "budget": (1500, 5000),
        "how_to_reach": [
            "By air: Bagdogra Airport (IXB), about 70 km away (around 3 hours by road).",
            "By train: New Jalpaiguri (NJP), then by shared jeep, taxi or the toy train.",
            "By road: shared jeeps run often from Siliguri and NJP.",
        ],
        "food": ["Momos", "Thukpa", "Sha phaley (Tibetan fried bread)", "First-flush Darjeeling tea", "Pastries at Glenary's"],
        "tips": [
            "Leave for Tiger Hill around 4 am to catch the sunrise over Kanchenjunga.",
            "Book the toy train joy ride a few days ahead in peak season.",
            "Mornings are usually clearer than afternoons for mountain views.",
            "Carry a light jacket even in summer.",
        ],
        "tags": ["mountains", "nature", "culture"],
        "lat": 27.0410, "lon": 88.2663,
        "wiki": "Darjeeling",
        "featured_rank": 9,
        "attractions": [
            ("Tiger Hill", "nature", "Famous sunrise viewpoint where Kanchenjunga turns pink and gold; on clear days you can see Everest too.", 26.9960, 88.2960, "Tiger Hill, Darjeeling"),
            ("Darjeeling Himalayan Railway", "heritage", "The 'toy train', a UNESCO World Heritage narrow-gauge railway running since 1881.", 27.0400, 88.2600, "Darjeeling Himalayan Railway"),
            ("Batasia Loop", "heritage", "A spiral of railway track with a war memorial and mountain views, on the toy train route.", 27.0140, 88.2470, "Batasia Loop"),
            ("Padmaja Naidu Himalayan Zoological Park", "nature", "A high-altitude zoo known for red pandas and snow leopards.", 27.0580, 88.2550, "Padmaja Naidu Himalayan Zoological Park"),
            ("Happy Valley Tea Estate", "culture", "One of Darjeeling's oldest tea gardens, offering factory tours and tastings.", 27.0560, 88.2600, "Happy Valley Tea Estate"),
        ],
    },
    {
        "guide_id": "hampi",
        "name": "Hampi",
        "region": "Karnataka, India",
        "tagline": "Ruins of a lost empire in a landscape of giant boulders",
        "overview": (
            "Hampi was the capital of the Vijayanagara Empire, one of the richest cities in the world in the "
            "1500s. Its temples, bazaars and royal buildings now lie scattered among surreal boulder hills and "
            "banana fields.\n\n"
            "This UNESCO World Heritage Site is best explored slowly by bicycle or moped, with sunsets from the "
            "hilltops and coracle rides on the Tungabhadra river."
        ),
        "best_time": "October to February",
        "ideal_days": "2–3 days",
        "budget": (1000, 3500),
        "how_to_reach": [
            "By train: Hosapete (Hospet) Junction, about 13 km away, then by auto-rickshaw or bus.",
            "By air: Jindal Vijaynagar Airport (VDY) at Toranagallu has limited flights; Hubballi (HBX) is about 160 km away.",
            "By road: overnight buses from Bengaluru (about 340 km).",
        ],
        "food": ["South Indian thali", "Bisi bele bath", "Ragi mudde with curry", "Banana pancakes at riverside cafés", "Filter coffee"],
        "tips": [
            "Rent a bicycle or moped; the site spreads over a huge area.",
            "Carry water and a hat; it gets very hot by midday.",
            "Catch sunset from Hemakuta Hill or Matanga Hill.",
            "The Vittala Temple ticket also covers the Lotus Mahal and Zenana Enclosure on the same day.",
        ],
        "tags": ["heritage", "adventure"],
        "lat": 15.3350, "lon": 76.4600,
        "wiki": "Hampi",
        "featured_rank": 10,
        "attractions": [
            ("Virupaksha Temple", "spiritual", "A living temple still in worship, with a 50 m gopuram towering over Hampi Bazaar.", 15.3350, 76.4590, "Virupaksha Temple, Hampi"),
            ("Vittala Temple", "heritage", "Famous for its stone chariot and 'musical pillars' that ring when tapped.", 15.3420, 76.4740, "Vitthala Temple, Hampi"),
            ("Lotus Mahal", "heritage", "An elegant pavilion mixing Hindu and Islamic styles inside the Zenana Enclosure.", 15.3200, 76.4700, "Lotus Mahal"),
            ("Hemakuta Hill", "nature", "A rocky hill dotted with small temples and a favourite spot for sunset over the ruins.", 15.3340, 76.4580, "Hemakuta Hill Temple Complex"),
            ("Matanga Hill", "adventure", "The highest point in Hampi; climb up for sunrise over the boulders and river.", 15.3380, 76.4660, None),
        ],
    },
]
