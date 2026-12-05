// Static GK places (from devnetra.vercel.app/static-gk) that were not yet on the atlas:
// new themed pages + extra pins appended to existing pages. Rows: [name, lat, lng, place, note, type].
(function () {
  function extend(id, rows) { var p = GEO.byId[id]; if (p) rows.forEach(function (r) { p.pts.push(r); }); }

  /* ---------- National institutions: finance, academies, research, PSUs ---------- */
  GEO.add({
    id: 'in-national', group: 'in-trans', title: 'National Institutions — HQs', bn: 'জাতীয় প্রতিষ্ঠানের সদর দপ্তর', icon: '🏢', world: false,
    intro: 'আর্থিক নিয়ন্ত্রক, প্রশিক্ষণ অ্যাকাডেমি, প্রতিরক্ষা ও গবেষণা সংস্থা, সাংবিধানিক সংস্থা এবং রাষ্ট্রায়ত্ত সংস্থার সদর দপ্তর — Static GK-র তালিকা থেকে।',
    types: { fin: ['Bank / regulator', '#1565c0'], acad: ['Training academy', '#6a1b9a'], res: ['Research / health / defence', '#2e7d32'], gov: ['Constitutional & policy body', '#c62828'], psu: ['Public sector enterprise', '#ef6c00'] },
    pts: [
      ['Mumbai — RBI Central Office', 18.9322, 72.8360, 'Maharashtra', 'ভারতীয় রিজার্ভ ব্যাংক, ১ এপ্রিল ১৯৩৫ (প্রথমে কলকাতায়, ১৯৩৭-এ মুম্বই)। প্রথম ভারতীয় গভর্নর সি.ডি. দেশমুখ।', 'fin'],
      ['Mumbai (BKC) — SEBI', 19.0640, 72.8650, 'Maharashtra', '১৯৮৮, বিধিবদ্ধ ১৯৯২। শেয়ার বাজার নিয়ন্ত্রক।', 'fin'],
      ['Mumbai (BKC) — NABARD', 19.0660, 72.8630, 'Maharashtra', '১৯৮২। কৃষি ও গ্রামীণ উন্নয়ন ব্যাংক।', 'fin'],
      ['Mumbai — EXIM Bank', 18.9270, 72.8320, 'Maharashtra', '১৯৮২। রপ্তানি-আমদানি অর্থায়ন।', 'fin'],
      ['Mumbai — SBI & LIC Corporate Offices', 18.9250, 72.8330, 'Maharashtra', 'SBI ১৯৫৫ (ইম্পেরিয়াল ব্যাংক থেকে); LIC ১৯৫৬ (যোগক্ষেমং বহাম্যহম্)।', 'fin'],
      ['Lucknow — SIDBI', 26.8580, 80.9440, 'Uttar Pradesh', '১৯৯০। ক্ষুদ্র শিল্প উন্নয়ন ব্যাংক।', 'fin'],
      ['Hyderabad — IRDAI', 17.4300, 78.4500, 'Telangana', 'বিমা নিয়ন্ত্রক (১৯৯৯), সদর দপ্তর হায়দরাবাদ।', 'fin'],
      ['Mussoorie — LBSNAA', 30.4570, 78.0790, 'Uttarakhand', 'লাল বাহাদুর শাস্ত্রী ন্যাশনাল অ্যাকাডেমি অব অ্যাডমিনিস্ট্রেশন — IAS প্রশিক্ষণ।', 'acad'],
      ['Hyderabad — SVPNPA', 17.3300, 78.4100, 'Telangana', 'সর্দার বল্লভভাই প্যাটেল ন্যাশনাল পুলিশ অ্যাকাডেমি — IPS প্রশিক্ষণ।', 'acad'],
      ['Dehradun — Indian Military Academy', 30.3330, 77.9930, 'Uttarakhand', '১৯৩২। সেনা অফিসার প্রশিক্ষণ।', 'acad'],
      ['Dundigal — Air Force Academy', 17.6250, 78.4040, 'Telangana', 'বায়ুসেনা অফিসার প্রশিক্ষণ।', 'acad'],
      ['Chennai — Officers Training Academy', 13.0050, 80.1950, 'Tamil Nadu', 'স্বল্পমেয়াদি কমিশন অফিসার প্রশিক্ষণ।', 'acad'],
      ['Wellington — Defence Services Staff College', 11.3650, 76.7900, 'Tamil Nadu', 'নীলগিরি।', 'acad'],
      ['New Delhi — National Defence College', 28.6020, 77.2010, 'Delhi', 'উচ্চপদস্থ প্রতিরক্ষা ও সিভিল অফিসারদের প্রশিক্ষণ।', 'acad'],
      ['New Delhi — DRDO Bhawan', 28.6090, 77.2150, 'Delhi', 'প্রতিরক্ষা গবেষণা ও উন্নয়ন সংস্থা, ১৯৫৮।', 'res'],
      ['Kolkata (Baranagar) — Indian Statistical Institute', 22.6480, 88.3770, 'West Bengal', 'পি.সি. মহলানবিশ, ১৯৩১।', 'res'],
      ['Bengaluru — NIMHANS', 12.9430, 77.5960, 'Karnataka', 'মানসিক স্বাস্থ্য ও স্নায়ুবিজ্ঞান প্রতিষ্ঠান।', 'res'],
      ['Pune — National Institute of Virology', 18.5280, 73.8770, 'Maharashtra', 'ICMR; কোভিড-১৯ পরীক্ষা ও কোভ্যাক্সিন গবেষণায় ভূমিকা।', 'res'],
      ['Dehradun — Indian Institute of Petroleum', 30.4050, 78.0450, 'Uttarakhand', 'CSIR-IIP।', 'res'],
      ['New Delhi — AIIMS', 28.5672, 77.2100, 'Delhi', '১৯৫৬।', 'res'],
      ['New Delhi — NITI Aayog', 28.6170, 77.2090, 'Delhi', '১ জানুয়ারি ২০১৫, যোজনা কমিশনের বদলে।', 'gov'],
      ['New Delhi — Election Commission (Nirvachan Sadan)', 28.6260, 77.2120, 'Delhi', '২৫ জানুয়ারি ১৯৫০ (জাতীয় ভোটার দিবস)। প্রথম মুখ্য নির্বাচন কমিশনার সুকুমার সেন।', 'gov'],
      ['New Delhi — UPSC (Dholpur House)', 28.6110, 77.2280, 'Delhi', 'অনুচ্ছেদ ৩১৫; ১৯২৬-এ পাবলিক সার্ভিস কমিশন হিসেবে।', 'gov'],
      ['New Delhi — CAG', 28.6280, 77.2400, 'Delhi', 'অনুচ্ছেদ ১৪৮।', 'gov'],
      ['Bengaluru — HAL', 12.9590, 77.6480, 'Karnataka', 'হিন্দুস্তান অ্যারোনটিক্স; তেজস যুদ্ধবিমান।', 'psu'],
      ['Dehradun — ONGC', 30.3250, 78.0400, 'Uttarakhand', 'তেল ও প্রাকৃতিক গ্যাস নিগম; নিবন্ধিত অফিস নয়াদিল্লি।', 'psu'],
      ['New Delhi — SAIL, GAIL, NTPC & BHEL', 28.5700, 77.2200, 'Delhi', 'চারটি মহারত্ন রাষ্ট্রায়ত্ত সংস্থার কর্পোরেট অফিস।', 'psu']
    ]
  });

  /* ---------- Famous battles with years ---------- */
  GEO.add({
    id: 'his-battles-gk', group: 'his-med', title: 'Famous Battles with Years', bn: 'বিখ্যাত যুদ্ধ ও সাল', icon: '⚔️', world: true,
    intro: 'Static GK-র "যুদ্ধ ও সাল" তালিকা এক ম্যাপে — প্রাচীন থেকে আধুনিক, ভারত ও বিশ্ব। কে কার বিরুদ্ধে, ফল কী — নোটে।',
    types: { anc: ['Ancient', '#8d6e63'], med: ['Medieval / Mughal', '#c62828'], col: ['Colonial', '#1565c0'], mod: ['Modern & world', '#2e7d32'] },
    pts: [
      ['Hydaspes (Jhelum) — 326 BC', 32.9300, 73.7300, 'Punjab, Pakistan', 'আলেকজান্ডার বনাম পুরু (পোরাস)।', 'anc'],
      ['Kalinga War — 261 BC', 20.2500, 85.8400, 'Dhauli, Odisha', 'অশোকের কলিঙ্গ জয়; এরপর ধম্মনীতি। ধৌলিতে অশোকের শিলালিপি।', 'anc'],
      ['First Battle of Tarain — 1191', 29.8200, 76.9300, 'Taraori, Haryana', 'পৃথ্বীরাজ চৌহান মহম্মদ ঘুরিকে পরাজিত করেন।', 'med'],
      ['Second Battle of Tarain — 1192', 29.8150, 76.9250, 'Taraori, Haryana', 'ঘুরির জয়; দিল্লিতে তুর্কি শাসনের পথ খোলে।', 'med'],
      ['Battle of Chandawar — 1194', 27.1500, 78.4000, 'Firozabad, Uttar Pradesh', 'ঘুরি বনাম কনৌজের জয়চন্দ্র।', 'med'],
      ['First Battle of Panipat — 1526', 29.3909, 76.9635, 'Panipat, Haryana', 'বাবর বনাম ইব্রাহিম লোদি; মুঘল সাম্রাজ্যের সূচনা; প্রথম কামানের ব্যবহার।', 'med'],
      ['Battle of Khanwa — 1527', 27.0500, 77.5500, 'Bharatpur, Rajasthan', 'বাবর বনাম রানা সঙ্গ।', 'med'],
      ['Battle of Ghaghra — 1529', 25.7500, 84.6500, 'Bihar (Ghaghra–Ganga confluence)', 'বাবর বনাম আফগান সর্দাররা।', 'med'],
      ['Battle of Chausa — 1539', 25.5150, 83.8950, 'Buxar, Bihar', 'শের শাহ হুমায়ুনকে পরাজিত করেন।', 'med'],
      ['Battle of Kannauj (Bilgram) — 1540', 27.0500, 79.9200, 'Kannauj, Uttar Pradesh', 'শের শাহ আবার জেতেন; হুমায়ুন নির্বাসনে।', 'med'],
      ['Second Battle of Panipat — 1556', 29.4000, 76.9700, 'Panipat, Haryana', 'আকবর (বৈরাম খাঁ) বনাম হিমু।', 'med'],
      ['Battle of Talikota — 1565', 16.4700, 76.3100, 'Talikota, Karnataka', 'দাক্ষিণাত্যের সুলতানি জোট বনাম বিজয়নগর; হাম্পির পতন।', 'med'],
      ['Battle of Haldighati — 1576', 24.8900, 73.6980, 'Rajsamand, Rajasthan', 'আকবরের সেনাপতি মান সিংহ বনাম মহারানা প্রতাপ।', 'med'],
      ['Battles of Dharmat & Samugarh — 1658', 27.1000, 78.0000, 'Near Agra, Uttar Pradesh', 'উত্তরাধিকার যুদ্ধ; ঔরঙ্গজেব দারা শিকোকে পরাজিত করেন (ধর্মত উজ্জয়িনীর কাছে)।', 'med'],
      ['Battle of Karnal — 1739', 29.6857, 76.9905, 'Karnal, Haryana', 'নাদির শাহ বনাম মহম্মদ শাহ; ময়ূর সিংহাসন ও কোহিনুর লুট।', 'med'],
      ['Third Battle of Panipat — 1761', 29.4100, 76.9800, 'Panipat, Haryana', 'আহমদ শাহ আবদালি বনাম মারাঠা (সদাশিবরাও ভাউ)।', 'med'],
      ['Battle of Plassey — 1757', 23.8000, 88.2500, 'Palashi, Nadia, West Bengal', 'রবার্ট ক্লাইভ বনাম সিরাজউদ্দৌলা; মিরজাফরের বিশ্বাসঘাতকতা।', 'col'],
      ['Battle of Bedara — 1759', 22.9000, 88.3900, 'Chinsurah, West Bengal', 'ইংরেজ বনাম ওলন্দাজ।', 'col'],
      ['Battle of Wandiwash — 1760', 12.5000, 79.6200, 'Vandavasi, Tamil Nadu', 'তৃতীয় কর্নাটক যুদ্ধ; ইংরেজ (আয়ার কুট) বনাম ফরাসি (লালি)।', 'col'],
      ['Battle of Buxar — 1764', 25.5650, 83.9780, 'Buxar, Bihar', 'ইংরেজ বনাম মিরকাশিম, সুজাউদ্দৌলা ও শাহ আলম II; এলাহাবাদ চুক্তি ১৭৬৫ (দেওয়ানি)।', 'col'],
      ['Seringapatam — 1799', 12.4200, 76.6900, 'Srirangapatna, Karnataka', 'চতুর্থ ইঙ্গ-মহীশূর যুদ্ধ; টিপু সুলতানের মৃত্যু।', 'col'],
      ['Battle of Koregaon — 1818', 18.6480, 74.0570, 'Bhima Koregaon, Maharashtra', 'তৃতীয় ইঙ্গ-মারাঠা যুদ্ধ।', 'col'],
      ['Battle of Chillianwala — 1849', 32.6500, 73.6000, 'Punjab, Pakistan', 'দ্বিতীয় ইঙ্গ-শিখ যুদ্ধ।', 'col'],
      ['Battle of Saragarhi — 1897', 33.5500, 70.9500, 'Khyber Pakhtunkhwa, Pakistan', '৩৬ শিখ রেজিমেন্টের ২১ জন সৈনিক; ১২ সেপ্টেম্বর সারাগড়ি দিবস।', 'col'],
      ['Battle of Longewala — 1971', 27.5300, 70.1600, 'Jaisalmer, Rajasthan', 'ভারত-পাক যুদ্ধ; ছবি "বর্ডার"।', 'mod'],
      ['Battle of Hastings — 1066', 50.9120, 0.4870, 'East Sussex, England', 'উইলিয়াম দ্য কনকারার; নর্মান বিজয়।', 'mod'],
      ['Battle of Waterloo — 1815', 50.6800, 4.4120, 'Belgium', 'নেপোলিয়নের চূড়ান্ত পরাজয় (ওয়েলিংটন)।', 'mod']
    ]
  });

  /* ---------- Monuments and their builders ---------- */
  GEO.add({
    id: 'cul-builders', group: 'cul-arch', title: 'Monuments & Their Builders', bn: 'স্থাপত্য ও নির্মাতা', icon: '🏗️', world: false,
    intro: 'কোন স্থাপত্য কে নির্মাণ করিয়েছিলেন — Static GK-র তালিকা ম্যাপে। ক্লিক করলে নির্মাতা ও বংশ।',
    types: { anc: ['Ancient & early medieval', '#8d6e63'], sul: ['Sultanate & Deccan', '#00897b'], mug: ['Mughal', '#c62828'], raj: ['Rajput & others', '#f9a825'], col: ['Colonial', '#1565c0'] },
    pts: [
      ['Sanchi Stupa', 23.4795, 77.7398, 'Madhya Pradesh', 'মূল স্তূপ অশোকের; তোরণ সাতবাহন যুগের।', 'anc'],
      ['Kailasa Temple (Ellora Cave 16)', 20.0240, 75.1790, 'Maharashtra', 'রাষ্ট্রকূট রাজা প্রথম কৃষ্ণ; একটি পাথর কেটে তৈরি।', 'anc'],
      ['Shore Temple, Mamallapuram', 12.6166, 80.1990, 'Tamil Nadu', 'পল্লব রাজা দ্বিতীয় নরসিংহবর্মন (রাজসিংহ)।', 'anc'],
      ['Virupaksha Temple, Pattadakal', 15.9480, 75.8160, 'Karnataka', 'চালুক্য রানি লোকমহাদেবী, দ্বিতীয় বিক্রমাদিত্যের কাঞ্চি জয়ের স্মারক।', 'anc'],
      ['Brihadeeswara Temple, Thanjavur', 10.7828, 79.1318, 'Tamil Nadu', 'চোল রাজা প্রথম রাজরাজ, ১০১০।', 'anc'],
      ['Khajuraho Temples', 24.8518, 79.9199, 'Madhya Pradesh', 'চান্দেল্ল রাজবংশ; কান্ডারিয়া মহাদেব মন্দির।', 'anc'],
      ['Jagannath Temple, Puri', 19.8048, 85.8180, 'Odisha', 'পূর্ব গঙ্গ রাজা অনন্তবর্মন চোড়গঙ্গদেব।', 'anc'],
      ['Konark Sun Temple', 19.8876, 86.0945, 'Odisha', 'পূর্ব গঙ্গ রাজা প্রথম নরসিংহদেব, ১৩শ শতক; "কালো প্যাগোডা"।', 'anc'],
      ['Qutb Minar', 28.5245, 77.1855, 'Delhi', 'কুতুবউদ্দিন আইবক শুরু করেন, ইলতুৎমিশ শেষ করেন।', 'sul'],
      ['Alai Darwaza', 28.5241, 77.1853, 'Delhi', 'আলাউদ্দিন খলজি; ভারতে প্রথম প্রকৃত খিলান ও গম্বুজ।', 'sul'],
      ['Tughlaqabad Fort', 28.5134, 77.2583, 'Delhi', 'গিয়াসউদ্দিন তুঘলক।', 'sul'],
      ['Charminar', 17.3616, 78.4747, 'Telangana', 'মহম্মদ কুলি কুতুব শাহ, ১৫৯১।', 'sul'],
      ['Gol Gumbaz', 16.8302, 75.7360, 'Bijapur, Karnataka', 'মহম্মদ আদিল শাহের সমাধি; "Whispering Gallery"।', 'sul'],
      ['Purana Qila', 28.6096, 77.2437, 'Delhi', 'শের শাহ সুরি (হুমায়ুনের দিনপনাহ-র জায়গায়)।', 'mug'],
      ['Humayun\'s Tomb', 28.5933, 77.2507, 'Delhi', 'হামিদা বানু বেগম (বেগা বেগম); ভারতে প্রথম বাগান-সমাধি।', 'mug'],
      ['Fatehpur Sikri & Buland Darwaza', 27.0945, 77.6679, 'Uttar Pradesh', 'আকবর; বুলন্দ দরওয়াজা গুজরাট জয়ের স্মারক।', 'mug'],
      ['Akbar\'s Tomb, Sikandra', 27.2206, 77.9506, 'Agra', 'জাহাঙ্গির সম্পূর্ণ করেন।', 'mug'],
      ['Itmad-ud-Daulah\'s Tomb', 27.1928, 78.0310, 'Agra', 'নূরজাহান, পিতার জন্য; পিয়েত্রা দুরা কাজের প্রথম বড় নিদর্শন ("Baby Taj")।', 'mug'],
      ['Taj Mahal', 27.1751, 78.0421, 'Agra', 'শাহজাহান, মমতাজ মহলের স্মৃতিতে; প্রধান স্থপতি উস্তাদ আহমদ লাহৌরি।', 'mug'],
      ['Red Fort & Jama Masjid, Delhi', 28.6562, 77.2410, 'Delhi', 'শাহজাহান (শাহজাহানাবাদ)। লালকেল্লার মোতি মসজিদ ঔরঙ্গজেবের।', 'mug'],
      ['Bibi Ka Maqbara', 19.9010, 75.3200, 'Chhatrapati Sambhajinagar, Maharashtra', 'ঔরঙ্গজেবের পুত্র আজম শাহ, মায়ের স্মৃতিতে; "দাক্ষিণাত্যের তাজ"।', 'mug'],
      ['Golden Temple (Harmandir Sahib)', 31.6200, 74.8765, 'Amritsar, Punjab', 'গুরু অর্জন দেব; সোনার পাত মহারাজা রণজিৎ সিংহের।', 'raj'],
      ['Vijay Stambh, Chittorgarh', 24.8870, 74.6450, 'Rajasthan', 'রানা কুম্ভ, মালওয়ার সুলতানের বিরুদ্ধে জয়ের স্মারক।', 'raj'],
      ['Jantar Mantar, Jaipur', 26.9248, 75.8246, 'Rajasthan', 'সওয়াই দ্বিতীয় জয় সিংহ; দিল্লি, উজ্জয়িনী, বারাণসী, মথুরাতেও বানান।', 'raj'],
      ['Hawa Mahal', 26.9239, 75.8267, 'Jaipur, Rajasthan', 'সওয়াই প্রতাপ সিংহ, ১৭৯৯।', 'raj'],
      ['Victoria Memorial', 22.5448, 88.3426, 'Kolkata', 'পরিকল্পনা লর্ড কার্জনের; স্থপতি উইলিয়াম এমারসন; ১৯২১।', 'col'],
      ['Gateway of India', 18.9220, 72.8347, 'Mumbai', 'স্থপতি জর্জ উইটেট; রাজা পঞ্চম জর্জের আগমনের (১৯১১) স্মারক।', 'col'],
      ['India Gate', 28.6129, 77.2295, 'New Delhi', 'স্থপতি এডউইন লুটিয়েন্স; প্রথম বিশ্বযুদ্ধের শহিদ স্মারক।', 'col'],
      ['Rashtrapati Bhavan', 28.6143, 77.1994, 'New Delhi', 'এডউইন লুটিয়েন্স।', 'col']
    ]
  });

  /* ---------- Buddhist councils & Sikh Gurus ---------- */
  GEO.add({
    id: 'his-councils', group: 'his-pre', title: 'Buddhist Councils & Sikh Gurus\' Places', bn: 'বৌদ্ধ সংগীতি ও শিখ গুরুদের স্থান', icon: '☸️', world: false,
    intro: 'চারটি বৌদ্ধ সংগীতির স্থান ও পৃষ্ঠপোষক, এবং দশ শিখ গুরুর সঙ্গে যুক্ত শহর।',
    types: { bud: ['Buddhist council', '#f9a825'], sikh: ['Sikh Gurus', '#1565c0'] },
    pts: [
      ['First Buddhist Council — Rajagriha (483 BC)', 25.0280, 85.4180, 'Rajgir, Bihar', 'পৃষ্ঠপোষক অজাতশত্রু; সভাপতি মহাকশ্যপ; সপ্তপর্ণী গুহা। সুত্ত ও বিনয় পিটক সংকলন।', 'bud'],
      ['Second Buddhist Council — Vaishali (383 BC)', 25.9900, 85.1300, 'Vaishali, Bihar', 'পৃষ্ঠপোষক কালাশোক; সভাপতি সবকামী। স্থবিরবাদী ও মহাসাংঘিক বিভাজন।', 'bud'],
      ['Third Buddhist Council — Pataliputra (250 BC)', 25.6100, 85.1400, 'Patna, Bihar', 'পৃষ্ঠপোষক অশোক; সভাপতি মোগ্গলিপুত্ত তিস্স; অভিধম্ম পিটক।', 'bud'],
      ['Fourth Buddhist Council — Kundalvana (1st century AD)', 34.1700, 74.6400, 'Kashmir', 'পৃষ্ঠপোষক কনিষ্ক; সভাপতি বসুমিত্র, সহ-সভাপতি অশ্বঘোষ; হীনযান-মহাযান বিভাজন।', 'bud'],
      ['Nankana Sahib', 31.4500, 73.7100, 'Punjab, Pakistan', 'গুরু নানক দেবের জন্মস্থান (তালওয়ান্ডি), ১৪৬৯।', 'sikh'],
      ['Kartarpur Sahib', 32.0870, 75.0170, 'Punjab, Pakistan', 'গুরু নানকের শেষ জীবন; কর্তারপুর করিডর (২০১৯)।', 'sikh'],
      ['Khadur Sahib', 31.4100, 75.0900, 'Punjab', 'গুরু অঙ্গদ দেব; গুরুমুখী লিপির প্রচলন।', 'sikh'],
      ['Goindwal Sahib', 31.3700, 75.1500, 'Punjab', 'গুরু অমর দাস; বাওলি সাহিব, লঙ্গর ও মঞ্জি প্রথা।', 'sikh'],
      ['Amritsar — Harmandir Sahib & Akal Takht', 31.6200, 74.8765, 'Punjab', 'গুরু রাম দাস শহর প্রতিষ্ঠা করেন; গুরু অর্জন দেব হরমন্দির সাহিব ও আদি গ্রন্থ (১৬০৪); গুরু হরগোবিন্দ অকাল তখত।', 'sikh'],
      ['Lahore — Gurdwara Dera Sahib', 31.5880, 74.3100, 'Punjab, Pakistan', 'গুরু অর্জন দেবের শহিদস্থল (১৬০৬, জাহাঙ্গিরের আদেশে)।', 'sikh'],
      ['Kiratpur Sahib', 31.1800, 76.5700, 'Punjab', 'গুরু হর রাই ও গুরু হরগোবিন্দের শেষ জীবন।', 'sikh'],
      ['Delhi — Gurdwara Bangla Sahib & Sis Ganj', 28.6260, 77.2090, 'Delhi', 'বাংলা সাহিব — গুরু হর কৃষণ (সর্বকনিষ্ঠ গুরু); সিস গঞ্জ — গুরু তেগ বাহাদুরের শহিদস্থল (১৬৭৫)।', 'sikh'],
      ['Patna Sahib', 25.5960, 85.2300, 'Bihar', 'গুরু গোবিন্দ সিংহের জন্মস্থান, ১৬৬৬।', 'sikh'],
      ['Anandpur Sahib', 31.2350, 76.5020, 'Punjab', 'গুরু তেগ বাহাদুর প্রতিষ্ঠা করেন; গুরু গোবিন্দ সিংহ খালসা প্রতিষ্ঠা করেন (বৈশাখী ১৬৯৯)।', 'sikh'],
      ['Paonta Sahib', 30.4380, 77.6230, 'Himachal Pradesh', 'গুরু গোবিন্দ সিংহ এখানে দশম গ্রন্থের বড় অংশ রচনা করেন।', 'sikh'],
      ['Nanded — Hazur Sahib', 19.1530, 77.3200, 'Maharashtra', 'গুরু গোবিন্দ সিংহের প্রয়াণ (১৭০৮); গ্রন্থ সাহিবকে চিরন্তন গুরু ঘোষণা।', 'sikh']
    ]
  });

  /* ---------- Olympic host cities ---------- */
  GEO.add({
    id: 'w-olympics', group: 'w-pol', title: 'Summer Olympic Host Cities', bn: 'গ্রীষ্মকালীন অলিম্পিকের আয়োজক শহর', icon: '🔥', world: true,
    intro: '১৮৯৬ এথেন্স থেকে ২০৩২ ব্রিসবেন — কোন শহরে কোন বছর, এবং ভারতের স্মরণীয় সাফল্য।',
    types: { past: ['Held', '#c62828'], future: ['Upcoming', '#1565c0'] },
    pts: [
      ['Athens — 1896, 2004', 37.9838, 23.7275, 'Greece', 'প্রথম আধুনিক অলিম্পিক (১৮৯৬)।', 'past'],
      ['Paris — 1900, 1924, 2024', 48.8566, 2.3522, 'France', '১৯০০-এ প্রথম মহিলা অংশগ্রহণ; ভারতের প্রথম অংশগ্রহণ (নরম্যান প্রিচার্ড)। ২০২৪-এ নীরজ চোপড়ার রুপো, মনু ভাকেরের দুটি ব্রোঞ্জ।', 'past'],
      ['St. Louis — 1904', 38.6270, -90.1994, 'USA', '', 'past'],
      ['London — 1908, 1948, 2012', 51.5074, -0.1278, 'UK', 'তিনবার আয়োজনকারী প্রথম শহর। ১৯৪৮ — স্বাধীন ভারতের প্রথম হকি সোনা।', 'past'],
      ['Stockholm — 1912', 59.3293, 18.0686, 'Sweden', '', 'past'],
      ['Antwerp — 1920', 51.2194, 4.4025, 'Belgium', 'অলিম্পিক পতাকা ও শপথের প্রথম ব্যবহার।', 'past'],
      ['Amsterdam — 1928', 52.3676, 4.9041, 'Netherlands', 'ভারতের প্রথম হকি সোনা (ধ্যানচাঁদ); প্রথম অলিম্পিক মশাল।', 'past'],
      ['Los Angeles — 1932, 1984, 2028', 34.0522, -118.2437, 'USA', '২০২৮-এ ক্রিকেট (টি-টোয়েন্টি) ফিরছে।', 'future'],
      ['Berlin — 1936', 52.5200, 13.4050, 'Germany', 'ধ্যানচাঁদের অধিনায়কত্বে হকি সোনা; প্রথম মশাল রিলে।', 'past'],
      ['Helsinki — 1952', 60.1699, 24.9384, 'Finland', 'কে.ডি. যাদবের ব্রোঞ্জ — স্বাধীন ভারতের প্রথম ব্যক্তিগত পদক।', 'past'],
      ['Melbourne — 1956', -37.8136, 144.9631, 'Australia', 'দক্ষিণ গোলার্ধে প্রথম অলিম্পিক।', 'past'],
      ['Rome — 1960', 41.9028, 12.4964, 'Italy', 'মিলখা সিংহ ৪০০ মিটারে চতুর্থ।', 'past'],
      ['Tokyo — 1964, 2020', 35.6762, 139.6503, 'Japan', 'এশিয়ায় প্রথম অলিম্পিক (১৯৬৪)। ২০২০ (২০২১-এ অনুষ্ঠিত) — নীরজ চোপড়ার সোনা।', 'past'],
      ['Mexico City — 1968', 19.4326, -99.1332, 'Mexico', '', 'past'],
      ['Munich — 1972', 48.1351, 11.5820, 'Germany', '', 'past'],
      ['Montreal — 1976', 45.5017, -73.5673, 'Canada', '', 'past'],
      ['Moscow — 1980', 55.7558, 37.6173, 'Russia (USSR)', 'ভারতের অষ্টম ও শেষ হকি সোনা।', 'past'],
      ['Seoul — 1988', 37.5665, 126.9780, 'South Korea', '', 'past'],
      ['Barcelona — 1992', 41.3874, 2.1686, 'Spain', '', 'past'],
      ['Atlanta — 1996', 33.7490, -84.3880, 'USA', 'লিয়েন্ডার পেজের ব্রোঞ্জ।', 'past'],
      ['Sydney — 2000', -33.8688, 151.2093, 'Australia', 'কর্ণম মালেশ্বরী — অলিম্পিক পদকজয়ী প্রথম ভারতীয় মহিলা।', 'past'],
      ['Beijing — 2008', 39.9042, 116.4074, 'China', 'অভিনব বিন্দ্রা — প্রথম ব্যক্তিগত সোনা।', 'past'],
      ['Rio de Janeiro — 2016', -22.9068, -43.1729, 'Brazil', 'দক্ষিণ আমেরিকায় প্রথম; পি.ভি. সিন্ধুর রুপো, সাক্ষী মালিকের ব্রোঞ্জ।', 'past'],
      ['Brisbane — 2032', -27.4698, 153.0251, 'Australia', '', 'future']
    ]
  });

  /* ---------- extra pins on existing pages ---------- */
  extend('w-orgs', [
    ['Berlin — Transparency International', 52.5200, 13.4050, 'Germany', 'দুর্নীতি ধারণা সূচক (CPI) প্রকাশ করে।', 'oth'],
    ['Abu Dhabi — IRENA', 24.4539, 54.3773, 'UAE', 'International Renewable Energy Agency (২০০৯)।', 'reg'],
    ['Dubai — International Cricket Council', 25.0480, 55.2200, 'UAE', 'ICC; ২০০৫-এ লন্ডন থেকে দুবাই।', 'oth']
  ]);
  extend('cul-dance-folk', [
    ['Ottan Thullal', 10.5276, 76.2144, 'Kerala', 'কুঞ্চন নাম্বিয়ার প্রবর্তিত ব্যঙ্গাত্মক নৃত্য-আবৃত্তি।', 'south']
  ]);
  extend('cul-fest', [
    ['Onam', 8.5241, 76.9366, 'Kerala', 'রাজা মহাবলীর আগমন; নৌকাবাইচ ও পুকলম।', 'relig'],
    ['Lohri', 30.9010, 75.8573, 'Punjab', 'মকর সংক্রান্তির আগের রাতে আগুন জ্বালিয়ে উৎসব।', 'relig'],
    ['Gudi Padwa', 18.5204, 73.8567, 'Maharashtra', 'মারাঠি নববর্ষ (চৈত্র প্রতিপদ)।', 'relig'],
    ['Nuakhai', 21.4669, 83.9812, 'Sambalpur, Odisha', 'নতুন ধানের উৎসব।', 'tribal'],
    ['Hareli', 21.2514, 81.6296, 'Chhattisgarh', 'শ্রাবণ অমাবস্যায় কৃষি সরঞ্জাম পূজা।', 'tribal'],
    ['Losoong (Sonam Losar)', 27.3389, 88.6065, 'Sikkim', 'ফসল কাটার পর সিকিমের নববর্ষ; ছাম নৃত্য।', 'tribal'],
    ['Saga Dawa', 27.3314, 88.6138, 'Gangtok, Sikkim', 'বুদ্ধের জন্ম, বোধিলাভ ও মহাপরিনির্বাণ স্মরণ।', 'relig'],
    ['Sao Joao', 15.5800, 73.7600, 'Goa', 'সেন্ট জনের উৎসব; কুয়োয় ঝাঁপ।', 'relig'],
    ['Nyokum', 27.5800, 93.8300, 'Arunachal Pradesh', 'নিশি জনগোষ্ঠীর কৃষি উৎসব।', 'tribal'],
    ['Moatsu', 26.3200, 94.5200, 'Mokokchung, Nagaland', 'আও নাগাদের বীজ বোনার পরের উৎসব।', 'tribal']
  ]);
  extend('w-epithets', [
    ['City of Nawabs', 26.8467, 80.9462, 'Lucknow, Uttar Pradesh', 'অওধের নবাবদের রাজধানী।', 'india'],
    ['City of Palaces', 22.5726, 88.3639, 'Kolkata, West Bengal', 'ব্রিটিশ আমলের প্রাসাদোপম বাড়ির জন্য।', 'india'],
    ['God\'s Own Country', 10.8505, 76.2711, 'Kerala', 'কেরল পর্যটনের স্লোগান।', 'india'],
    ['Sorrow of Bengal', 23.6300, 87.1000, 'Damodar River', 'বন্যাপ্রবণ; DVC বাঁধ (১৯৪৮) দিয়ে নিয়ন্ত্রণ।', 'india'],
    ['Sorrow of Bihar', 26.3000, 86.9000, 'Kosi River', 'ঘন ঘন গতিপথ বদলায়।', 'india'],
    ['Dakshin Ganga', 19.9975, 73.7898, 'Godavari River (Nashik)', 'দক্ষিণ ভারতের দীর্ঘতম নদী।', 'india'],
    ['Twin Cities', 17.4399, 78.4983, 'Hyderabad–Secunderabad', 'হুসেন সাগর দুই শহরকে আলাদা করেছে।', 'india']
  ]);
})();
