// Static GK on the map, part 3: science, art, organisations, trophies, ISRO, missiles, mottos, symbols, religions, slogans, viceroys.
// Group 'gk-map'. Rows: [name, lat, lng, place, note, type].
(function () {
  var G = 'gk-map';
  function extend(id, rows) { var p = GEO.byId[id]; if (p) rows.forEach(function (r) { p.pts.push(r); }); }

  GEO.add({
    id: 'gk-science', group: G, title: 'Inventions & Discoveries — Where They Happened', bn: 'আবিষ্কার ও উদ্ভাবন: কোথায় হয়েছিল', icon: '💡', world: true,
    intro: 'Static GK-র উদ্ভাবক ও বিজ্ঞানীরা কোথায় কাজটি করেছিলেন — শহর বা গবেষণাগার।',
    types: { inv: ['Invention', '#ef6c00'], disc: ['Discovery / theory', '#1565c0'], med: ['Medicine', '#2e7d32'], india: ['In India', '#c62828'] },
    pts: [
      ['Telephone — Alexander Graham Bell (1876)', 42.3601, -71.0589, 'Boston, USA', '', 'inv'],
      ['Light bulb & phonograph — Thomas Edison', 40.5580, -74.3360, 'Menlo Park, New Jersey', '"Wizard of Menlo Park"।', 'inv'],
      ['Aeroplane — Wright Brothers (1903)', 36.0140, -75.6680, 'Kitty Hawk, North Carolina', '১৭ ডিসেম্বর ১৯০৩, প্রথম চালিত উড়ান।', 'inv'],
      ['Printing press — Gutenberg (c.1440)', 49.9929, 8.2473, 'Mainz, Germany', '', 'inv'],
      ['Steam engine — James Watt', 55.8642, -4.2518, 'Glasgow, Scotland', '', 'inv'],
      ['Television — John Logie Baird (1926)', 51.5133, -0.1316, 'Soho, London', '', 'inv'],
      ['Radio — Guglielmo Marconi', 44.4949, 11.3426, 'Bologna, Italy', 'প্রথম আটলান্টিক পার বেতার সংকেত ১৯০১।', 'inv'],
      ['Dynamite — Alfred Nobel', 59.3293, 18.0686, 'Stockholm, Sweden', 'তাঁর উইলে নোবেল পুরস্কার।', 'inv'],
      ['Analytical Engine — Charles Babbage', 51.5074, -0.1278, 'London', '"কম্পিউটারের জনক"।', 'inv'],
      ['World Wide Web — Tim Berners-Lee (1989)', 46.2340, 6.0530, 'CERN, Geneva', '', 'inv'],
      ['Telegraph & Morse code — Samuel Morse', 38.9072, -77.0369, 'Washington, D.C.', 'প্রথম বার্তা ১৮৪৪ (ওয়াশিংটন–বাল্টিমোর)।', 'inv'],
      ['Diesel engine — Rudolf Diesel', 48.3705, 10.8978, 'Augsburg, Germany', '', 'inv'],
      ['Petrol motor car — Karl Benz (1885)', 49.4875, 8.4660, 'Mannheim, Germany', '', 'inv'],
      ['Electric battery — Alessandro Volta', 45.1847, 9.1582, 'Pavia, Italy', '', 'inv'],
      ['Dynamo & electromagnetic induction — Faraday', 51.5097, -0.1424, 'Royal Institution, London', '', 'inv'],
      ['Barometer — Torricelli (1643)', 43.7696, 11.2558, 'Florence, Italy', '', 'inv'],
      ['Telescope — Hans Lippershey (1608)', 51.4988, 3.6100, 'Middelburg, Netherlands', 'গ্যালিলিও উন্নত করেন (পাদুয়া)।', 'inv'],
      ['Compound microscope — Zacharias Janssen', 51.5000, 3.6150, 'Middelburg, Netherlands', '', 'inv'],
      ['Cinematograph — Lumière Brothers (1895)', 45.7640, 4.8357, 'Lyon, France', '', 'inv'],
      ['Jet engine — Frank Whittle', 52.3700, -1.2600, 'Rugby (Lutterworth), England', '', 'inv'],
      ['Radar — Robert Watson-Watt', 52.3300, 1.6800, 'Orford Ness, England', '', 'inv'],
      ['Transistor — Bell Labs (1947)', 40.6840, -74.4010, 'Murray Hill, New Jersey', 'বার্ডিন, ব্র্যাটেন ও শকলি।', 'inv'],
      ['Mobile phone call — Martin Cooper (1973)', 40.7600, -73.9800, 'New York', 'মোটোরোলা।', 'inv'],
      ['First nuclear reactor — Chicago Pile-1 (1942)', 41.7925, -87.6010, 'University of Chicago', 'এনরিকো ফার্মি।', 'inv'],
      ['Periodic table — Mendeleev (1869)', 59.9343, 30.3351, 'St Petersburg, Russia', '', 'disc'],
      ['Law of gravitation — Newton', 52.8090, -0.6300, 'Woolsthorpe Manor, England', 'আপেল গাছের গল্প।', 'disc'],
      ['Electron — J.J. Thomson (1897) & neutron — Chadwick (1932)', 52.2100, 0.1000, 'Cavendish Laboratory, Cambridge', 'DNA দ্বৈত হেলিক্স (ওয়াটসন-ক্রিক, ১৯৫৩) — একই ল্যাব।', 'disc'],
      ['Nucleus & proton — Rutherford', 53.4668, -2.2339, 'University of Manchester', '', 'disc'],
      ['Radioactivity & radium — Becquerel, the Curies', 48.8440, 2.3460, 'Paris', '', 'disc'],
      ['X-rays — Röntgen (1895)', 49.7913, 9.9534, 'Würzburg, Germany', 'প্রথম পদার্থবিদ্যা নোবেল (১৯০১)।', 'disc'],
      ['Theory of relativity — Einstein (1905)', 46.9480, 7.4474, 'Bern Patent Office, Switzerland', '"Annus mirabilis"।', 'disc'],
      ['Quantum theory — Max Planck (1900)', 52.5200, 13.4050, 'Berlin', '', 'disc'],
      ['Laws of heredity — Gregor Mendel', 49.1951, 16.6068, 'Brno, Czech Republic', 'মটরশুঁটি পরীক্ষা, মঠের বাগানে।', 'disc'],
      ['Evolution — Charles Darwin', -0.8300, -90.9800, 'Galápagos Islands', 'HMS Beagle যাত্রা; Origin of Species ১৮৫৯।', 'disc'],
      ['Uranus — William Herschel (1781)', 51.3810, -2.3590, 'Bath, England', '', 'disc'],
      ['Pluto — Clyde Tombaugh (1930)', 35.2028, -111.6646, 'Lowell Observatory, Flagstaff', '', 'disc'],
      ['Expanding universe — Edwin Hubble', 34.2260, -118.0570, 'Mount Wilson Observatory, California', '', 'disc'],
      ['Heliocentric theory — Copernicus', 54.3570, 19.6800, 'Frombork, Poland', '', 'disc'],
      ['Archimedes\' principle', 37.0755, 15.2866, 'Syracuse, Sicily', '"ইউরেকা!"', 'disc'],
      ['Penicillin — Alexander Fleming (1928)', 51.5170, -0.1740, 'St Mary\'s Hospital, London', '', 'med'],
      ['Smallpox vaccine — Edward Jenner (1796)', 51.6900, -2.4600, 'Berkeley, Gloucestershire', '', 'med'],
      ['Rabies vaccine & germ theory — Louis Pasteur', 48.8400, 2.3100, 'Institut Pasteur, Paris', '', 'med'],
      ['TB bacterium — Robert Koch (1882)', 52.5200, 13.3800, 'Berlin', '২৪ মার্চ বিশ্ব যক্ষ্মা দিবস।', 'med'],
      ['Insulin — Banting & Best (1921)', 43.6600, -79.3900, 'University of Toronto', '', 'med'],
      ['Polio vaccine — Jonas Salk (1955)', 40.4440, -79.9530, 'University of Pittsburgh', '', 'med'],
      ['Blood circulation — William Harvey', 51.5150, -0.1000, 'London', '', 'med'],
      ['Antiseptic surgery — Joseph Lister', 55.8720, -4.2880, 'Glasgow Royal Infirmary', '', 'med'],
      ['Blood groups — Karl Landsteiner (1901)', 48.2082, 16.3738, 'Vienna', '', 'med'],
      ['Raman effect — C.V. Raman (1928)', 22.4990, 88.3700, 'IACS, Kolkata', '২৮ ফেব্রুয়ারি জাতীয় বিজ্ঞান দিবস।', 'india'],
      ['Malaria parasite in mosquito — Ronald Ross (1897)', 17.4400, 78.4980, 'Secunderabad (Begumpet)', '২০ আগস্ট বিশ্ব মশা দিবস।', 'india'],
      ['Crescograph — J.C. Bose', 22.5850, 88.3700, 'Bose Institute, Kolkata', 'উদ্ভিদের বৃদ্ধি মাপা।', 'india'],
      ['Bose statistics — S.N. Bose (1924)', 23.7330, 90.3960, 'Dhaka University', 'আইনস্টাইনকে চিঠি; "বোসন"।', 'india'],
      ['Chandrasekhar limit (1930)', 41.7900, -87.6000, 'Worked at University of Chicago', 'ধারণাটি ভারত থেকে ইংল্যান্ড যাওয়ার জাহাজে।', 'india']
    ]
  });

  GEO.add({
    id: 'gk-art', group: G, title: 'Famous Artworks — Where to See Them', bn: 'বিখ্যাত চিত্র ও ভাস্কর্য: কোন মিউজিয়ামে', icon: '🖼️', world: true,
    intro: 'Static GK-র চিত্রকর্ম ও ভাস্কর্য এখন কোন মিউজিয়াম বা ভবনে আছে।',
    types: { w: ['World', '#1565c0'], in: ['Indian', '#ef6c00'] },
    pts: [
      ['Mona Lisa & Liberty Leading the People', 48.8606, 2.3376, 'Louvre, Paris', 'লিওনার্দো দা ভিঞ্চি; দেলাক্রোয়া।', 'w'],
      ['The Last Supper', 45.4660, 9.1710, 'Santa Maria delle Grazie, Milan', 'লিওনার্দো দা ভিঞ্চি।', 'w'],
      ['Sistine Chapel ceiling & The Creation of Adam', 41.9029, 12.4545, 'Vatican City', 'মাইকেলেঞ্জেলো।', 'w'],
      ['The School of Athens', 41.9065, 12.4536, 'Raphael Rooms, Vatican Museums', 'রাফায়েল।', 'w'],
      ['The Birth of Venus', 43.7678, 11.2553, 'Uffizi Gallery, Florence', 'বত্তিচেল্লি।', 'w'],
      ['The Starry Night & The Persistence of Memory', 40.7614, -73.9776, 'MoMA, New York', 'ভ্যান গখ; সালভাদর দালি।', 'w'],
      ['Sunflowers', 51.4894, -0.1281, 'National Gallery, London (one version)', 'ভ্যান গখ।', 'w'],
      ['Guernica', 40.4080, -3.6940, 'Museo Reina Sofía, Madrid', 'পাবলো পিকাসো।', 'w'],
      ['The Scream', 59.9110, 10.7290, 'National Museum, Oslo', 'এডভার্ড মুঙ্ক।', 'w'],
      ['The Night Watch', 52.3600, 4.8852, 'Rijksmuseum, Amsterdam', 'রেমব্রান্ট।', 'w'],
      ['Girl with a Pearl Earring', 52.0804, 4.3143, 'Mauritshuis, The Hague', 'ভারমিয়ার।', 'w'],
      ['Water Lilies', 48.8637, 2.3226, 'Musée de l\'Orangerie, Paris', 'ক্লদ মোনে।', 'w'],
      ['The Kiss', 48.1915, 16.3809, 'Belvedere, Vienna', 'গুস্তাভ ক্লিম্ট।', 'w'],
      ['The Thinker', 48.8553, 2.3159, 'Musée Rodin, Paris', 'অগুস্ত রদ্যাঁ।', 'w'],
      ['American Gothic', 41.8796, -87.6237, 'Art Institute of Chicago', 'গ্রান্ট উড।', 'w'],
      ['Three Girls & Amrita Sher-Gil collection', 28.6100, 77.2340, 'National Gallery of Modern Art, New Delhi', 'অমৃতা শেরগিল।', 'in'],
      ['Bharat Mata', 22.5850, 88.3590, 'Rabindra Bharati, Kolkata', 'অবনীন্দ্রনাথ ঠাকুর, ১৯০৫।', 'in'],
      ['Raja Ravi Varma — Kilimanoor Palace', 8.7700, 76.8700, 'Kerala', 'শকুন্তলা; জন্মস্থান কিলিমানুর।', 'in'],
      ['Santhal Family (sculpture)', 23.6780, 87.6850, 'Kala Bhavana, Santiniketan', 'রামকিংকর বেইজ।', 'in'],
      ['Constitution manuscript art — Nandalal Bose', 28.6170, 77.2080, 'Parliament Library, New Delhi', 'মূল পাণ্ডুলিপির চিত্রসজ্জা; বেওহর রামমনোহর সিনহার সঙ্গে।', 'in'],
      ['S.H. Raza — Bindu', 22.7700, 81.1000, 'Mandla, Madhya Pradesh (Raza Foundation)', '', 'in'],
      ['M.F. Husain — Horses', 17.6790, 75.3310, 'Pandharpur, Maharashtra (birthplace)', 'জন্ম পান্ধারপুরে।', 'in']
    ]
  });

  GEO.add({
    id: 'gk-founded', group: G, title: 'Where Organisations & Movements Were Founded', bn: 'সংগঠন ও আন্দোলন: কোথায় প্রতিষ্ঠিত', icon: '🧭', world: true,
    intro: 'Static GK-র "প্রতিষ্ঠাতা" তালিকার প্রতিটি সংগঠন বা আন্দোলন কোথায় শুরু হয়েছিল।',
    types: { reform: ['Social & religious reform', '#6a1b9a'], pol: ['Political', '#c62828'], soc: ['Social movement / NGO', '#2e7d32'], world: ['World', '#1565c0'] },
    pts: [
      ['Brahmo Samaj (1828) & Atmiya Sabha (1815)', 22.5800, 88.3600, 'Kolkata', 'রাজা রামমোহন রায় (জন্ম রাধানগর, হুগলি)।', 'reform'],
      ['Tattvabodhini Sabha (1839)', 22.5850, 88.3590, 'Jorasanko, Kolkata', 'দেবেন্দ্রনাথ ঠাকুর।', 'reform'],
      ['Arya Samaj (1875)', 18.9500, 72.8300, 'Mumbai (Girgaon)', 'স্বামী দয়ানন্দ সরস্বতী; সদর পরে লাহোর।', 'reform'],
      ['Prarthana Samaj (1867)', 18.9550, 72.8250, 'Mumbai', 'আত্মারাম পাণ্ডুরং; এম.জি. রানাডে।', 'reform'],
      ['Satyashodhak Samaj (1873)', 18.5204, 73.8567, 'Pune', 'জ্যোতিবা ফুলে।', 'reform'],
      ['Ramakrishna Mission (1897)', 22.6320, 88.3560, 'Belur Math, Howrah', 'স্বামী বিবেকানন্দ।', 'reform'],
      ['Theosophical Society (1875; HQ Adyar 1882)', 13.0080, 80.2700, 'Adyar, Chennai', 'ব্লাভাৎস্কি ও অলকট, নিউ ইয়র্কে প্রতিষ্ঠা।', 'reform'],
      ['Aligarh Movement — MAO College (1875)', 27.9150, 78.0780, 'Aligarh', 'স্যার সৈয়দ আহমদ খান; পরে AMU (১৯২০)।', 'reform'],
      ['Self-Respect Movement (1925)', 11.3410, 77.7172, 'Erode, Tamil Nadu', 'পেরিয়ার ই.ভি. রামস্বামী।', 'reform'],
      ['SNDP Yogam (1903)', 8.4300, 77.1300, 'Aruvippuram (Neyyattinkara), Kerala', 'শ্রী নারায়ণ গুরু; সমাধি ও শিবগিরি মঠ বর্কলায়।', 'reform'],
      ['Young Bengal — Hindu College', 22.5760, 88.3630, 'Kolkata', 'হেনরি লুই ভিভিয়ান ডিরোজিও।', 'reform'],
      ['Bahishkrit Hitakarini Sabha (1924)', 19.0000, 72.8400, 'Mumbai', 'বি.আর. আম্বেদকর।', 'reform'],
      ['Visva-Bharati (1921)', 23.6800, 87.6850, 'Santiniketan', 'রবীন্দ্রনাথ ঠাকুর।', 'reform'],
      ['Banaras Hindu University (1916)', 25.2677, 82.9913, 'Varanasi', 'মদনমোহন মালব্য।', 'reform'],
      ['Asiatic Society (1784)', 22.5530, 88.3510, 'Park Street, Kolkata', 'স্যার উইলিয়াম জোন্স।', 'reform'],
      ['Indian National Congress (1885)', 18.9470, 72.8270, 'Mumbai', 'এ.ও. হিউম; প্রথম অধিবেশন গোকুলদাস তেজপাল কলেজে।', 'pol'],
      ['All India Muslim League (1906)', 23.7104, 90.4074, 'Dhaka', 'আগা খান III ও নবাব সলিমুল্লাহ।', 'pol'],
      ['Indian Association (1876)', 22.5700, 88.3550, 'Kolkata', 'সুরেন্দ্রনাথ বন্দ্যোপাধ্যায় ও আনন্দমোহন বসু।', 'pol'],
      ['Servants of India Society (1905)', 18.5300, 73.8400, 'Pune', 'গোপালকৃষ্ণ গোখলে।', 'pol'],
      ['Home Rule League (1916)', 13.0080, 80.2600, 'Adyar, Chennai', 'অ্যানি বেসান্ত; তিলকের লিগ বেলগাঁও (১৯১৬)।', 'pol'],
      ['Ghadar Party (1913)', 37.7749, -122.4194, 'San Francisco, USA', 'লালা হরদয়াল ও সোহন সিং ভাকনা; যুগান্তর আশ্রম।', 'pol'],
      ['Indian Independence League (1942)', 13.7563, 100.5018, 'Bangkok (Tokyo & Bangkok conferences)', 'রাসবিহারী বসু।', 'pol'],
      ['Hindustan Republican Association (1924)', 26.4499, 80.3319, 'Kanpur', 'শচীন্দ্রনাথ সান্যাল।', 'pol'],
      ['HSRA (1928)', 28.6360, 77.2470, 'Feroz Shah Kotla, Delhi', 'চন্দ্রশেখর আজাদ ও ভগৎ সিং।', 'pol'],
      ['Swaraj Party (1923)', 25.4580, 81.8600, 'Prayagraj', 'সি.আর. দাশ ও মতিলাল নেহরু।', 'pol'],
      ['Forward Bloc (1939)', 22.5726, 88.3639, 'Kolkata', 'সুভাষচন্দ্র বসু।', 'pol'],
      ['Anushilan Samiti (1902)', 22.5750, 88.3700, 'Kolkata', 'প্রমথনাথ মিত্র; ঢাকা শাখা পুলিনবিহারী দাস।', 'pol'],
      ['Abhinav Bharat (1904)', 19.9975, 73.7898, 'Nashik', 'বি.ডি. সাভারকর (মিত্র মেলা থেকে)।', 'pol'],
      ['Khudai Khidmatgar (1929)', 34.0151, 71.5249, 'Peshawar / Charsadda', 'খান আবদুল গফফর খান।', 'pol'],
      ['Missionaries of Charity (1950)', 22.5370, 88.3530, 'Kolkata', 'মাদার টেরেসা।', 'soc'],
      ['Chipko Movement (1973)', 30.6500, 79.6000, 'Mandal & Reni, Chamoli, Uttarakhand', 'চণ্ডীপ্রসাদ ভাট, গৌরা দেবী, সুন্দরলাল বহুগুণা।', 'soc'],
      ['Narmada Bachao Andolan (1985)', 21.8300, 73.7500, 'Sardar Sarovar, Gujarat–MP', 'মেধা পাটকর, বাবা আমতে।', 'soc'],
      ['Bhoodan Movement (1951)', 17.2500, 78.8100, 'Pochampally, Telangana', 'বিনোবা ভাবে; প্রথম দান রামচন্দ্র রেড্ডির।', 'soc'],
      ['SEWA (1972)', 23.0225, 72.5714, 'Ahmedabad', 'ইলা ভাট।', 'soc'],
      ['Sulabh International (1970)', 25.5941, 85.1376, 'Patna', 'বিন্দেশ্বর পাঠক।', 'soc'],
      ['Bachpan Bachao Andolan (1980)', 28.6139, 77.2090, 'New Delhi', 'কৈলাস সত্যার্থী।', 'soc'],
      ['Grameen Bank (1983)', 22.4500, 91.8100, 'Jobra, Chittagong, Bangladesh', 'মুহাম্মদ ইউনূস; নোবেল শান্তি ২০০৬।', 'soc'],
      ['Red Cross (1863)', 46.2044, 6.1432, 'Geneva', 'হেনরি ডুনান্ট।', 'world'],
      ['Scout movement (1907)', 50.6990, -1.9700, 'Brownsea Island, England', 'রবার্ট বেডেন-পাওয়েল।', 'world'],
      ['Amnesty International (1961)', 51.5074, -0.1278, 'London', 'পিটার বেনেনসন।', 'world']
    ]
  });

  GEO.add({
    id: 'gk-companies', group: G, title: 'Companies & Tech — Headquarters', bn: 'কোম্পানি ও প্রযুক্তি: সদর দপ্তর', icon: '💻', world: true,
    intro: 'Static GK-র প্রতিষ্ঠাতা তালিকার কোম্পানিগুলির সদর দপ্তর।',
    types: { w: ['World', '#1565c0'], in: ['Indian', '#ef6c00'] },
    pts: [
      ['Microsoft', 47.6420, -122.1370, 'Redmond, Washington', 'বিল গেটস ও পল অ্যালেন, ১৯৭৫ (আলবুকার্কে শুরু)।', 'w'],
      ['Apple', 37.3349, -122.0090, 'Cupertino, California', 'স্টিভ জবস ও স্টিভ ওজনিয়াক, ১৯৭৬।', 'w'],
      ['Google (Alphabet)', 37.4220, -122.0841, 'Mountain View, California', 'ল্যারি পেজ ও সের্গেই ব্রিন, ১৯৯৮; CEO সুন্দর পিচাই।', 'w'],
      ['Meta (Facebook, Instagram, WhatsApp)', 37.4848, -122.1484, 'Menlo Park, California', 'মার্ক জাকারবার্গ, ২০০৪ (হার্ভার্ড)।', 'w'],
      ['YouTube', 37.6280, -122.4260, 'San Bruno, California', 'চ্যাড হার্লি, স্টিভ চেন, জাভেদ করিম (২০০৫)।', 'w'],
      ['Amazon', 47.6220, -122.3360, 'Seattle, Washington', 'জেফ বেজোস, ১৯৯৪।', 'w'],
      ['SpaceX', 25.9970, -97.1560, 'Starbase, Texas', 'এলন মাস্ক, ২০০২ (আগে হথর্ন, ক্যালিফোর্নিয়া)।', 'w'],
      ['Wikimedia Foundation (Wikipedia)', 37.7890, -122.4030, 'San Francisco', 'জিমি ওয়েলস ও ল্যারি স্যাঙ্গার, ২০০১।', 'w'],
      ['Alibaba', 30.2741, 120.1551, 'Hangzhou, China', 'জ্যাক মা, ১৯৯৯।', 'w'],
      ['Linux — Linus Torvalds', 60.1699, 24.9384, 'Helsinki, Finland', '১৯৯১, হেলসিঙ্কি বিশ্ববিদ্যালয়ের ছাত্র অবস্থায়।', 'w'],
      ['Infosys', 12.8450, 77.6600, 'Electronic City, Bengaluru', 'এন.আর. নারায়ণ মূর্তি ও আরও ছয়জন, ১৯৮১ (পুনেতে শুরু)।', 'in'],
      ['Tata Group — Bombay House', 18.9320, 72.8340, 'Mumbai', 'জামশেদজি টাটা, ১৮৬৮।', 'in'],
      ['Reliance Industries', 19.1200, 72.9900, 'Navi Mumbai / Mumbai', 'ধীরুভাই আম্বানি, ১৯৬৬।', 'in'],
      ['Flipkart', 12.9350, 77.6900, 'Bengaluru', 'সচিন ও বিনি বনসল, ২০০৭।', 'in'],
      ['Paytm', 28.5355, 77.3910, 'Noida, Uttar Pradesh', 'বিজয় শেখর শর্মা, ২০১০।', 'in'],
      ['Hotmail — Sabeer Bhatia (born Chandigarh)', 30.7333, 76.7794, 'Chandigarh; Hotmail founded in California', 'ভারতীয় বংশোদ্ভূত; ১৯৯৬।', 'in']
    ]
  });

  GEO.add({
    id: 'gk-trophies', group: G, title: 'Trophies & Cups — Where They Began', bn: 'কাপ ও ট্রফি: কোথায় শুরু, কার নামে', icon: '🏆', world: true,
    intro: 'Static GK-র কাপ ও ট্রফি — কোথায় শুরু হয়েছিল বা যাঁর নামে।',
    types: { in: ['India', '#ef6c00'], w: ['World', '#1565c0'] },
    pts: [
      ['Durand Cup (1888)', 31.1048, 77.1734, 'Shimla (Dagshai), Himachal Pradesh', 'স্যার মর্টিমার ডুরান্ড; এশিয়ার প্রাচীনতম ফুটবল টুর্নামেন্ট। এখন কলকাতায়।', 'in'],
      ['IFA Shield (1893)', 22.5600, 88.3400, 'Kolkata', '১৯১১-এ মোহনবাগান ইস্ট ইয়র্কশায়ারকে হারায়।', 'in'],
      ['Santosh Trophy (1941)', 22.5640, 88.3430, 'Kolkata (AIFF, est. by IFA)', 'সন্তোষের মহারাজা মন্মথনাথ রায়চৌধুরীর নামে।', 'in'],
      ['Subroto Cup (1960)', 28.6139, 77.2090, 'New Delhi', 'এয়ার মার্শাল সুব্রত মুখার্জির নামে; স্কুল ফুটবল।', 'in'],
      ['Beighton Cup (1895)', 22.5650, 88.3450, 'Kolkata', 'বিশ্বের প্রাচীনতম হকি টুর্নামেন্টগুলির একটি।', 'in'],
      ['Aga Khan Cup (1896)', 18.9500, 72.8200, 'Mumbai', 'হকি।', 'in'],
      ['Ranji Trophy (1934) & Duleep Trophy (1961)', 22.4707, 70.0577, 'Jamnagar (Nawanagar), Gujarat', 'রণজিৎসিংজি ও তাঁর ভাইপো দলীপসিংজি — দুজনেই নওয়ানগরের।', 'in'],
      ['Nehru Trophy Boat Race (1952)', 9.5000, 76.3600, 'Punnamada Lake, Alappuzha', 'জওহরলাল নেহরুর আগমন উপলক্ষে।', 'in'],
      ['The Ashes (1882)', 51.4837, -0.1150, 'The Oval, London', 'অস্ট্রেলিয়ার জয়ের পর ইংলিশ ক্রিকেটের "মৃত্যু"-সংবাদ।', 'w'],
      ['Border–Gavaskar Trophy (1996)', -33.8915, 151.2246, 'Australia & India', 'অ্যালান বর্ডার ও সুনীল গাভাসকরের নামে।', 'w'],
      ['Davis Cup (1900)', 42.3370, -71.1600, 'Longwood Cricket Club, Boston', 'ডোয়াইট ডেভিস।', 'w'],
      ['Thomas Cup (1949)', 53.7632, -2.7031, 'Preston, England (first final)', 'স্যার জর্জ টমাস; ভারত প্রথম জেতে ২০২২ (ব্যাংকক)।', 'w'],
      ['Uber Cup (1957)', 53.8000, -1.5500, 'Lytham St Annes, England', 'বেটি উবার।', 'w'],
      ['Sudirman Cup (1989)', -6.2088, 106.8456, 'Jakarta, Indonesia', 'ডিক সুদিরমান।', 'w'],
      ['Swaythling Cup (1926)', 51.5074, -0.1278, 'London', 'লেডি সোয়েথলিং; টেবিল টেনিস (পুরুষ)।', 'w'],
      ['Corbillon Cup (1934)', 48.8566, 2.3522, 'Paris', 'মার্সেল কর্বিলন; টেবিল টেনিস (মহিলা)।', 'w'],
      ['Ryder Cup (1927)', 51.7520, -0.3360, 'St Albans, England', 'স্যামুয়েল রাইডার; গলফ।', 'w'],
      ['Stanley Cup (1893)', 45.4215, -75.6972, 'Ottawa, Canada', 'লর্ড স্ট্যানলি; আইস হকি।', 'w'],
      ['America\'s Cup (1851)', 50.7630, -1.2980, 'Isle of Wight, England', 'পালতোলা নৌকা; প্রাচীনতম আন্তর্জাতিক ক্রীড়া ট্রফি।', 'w'],
      ['Webb Ellis Cup', 52.3700, -1.2650, 'Rugby School, England', 'উইলিয়াম ওয়েব এলিস; রাগবি বিশ্বকাপ।', 'w'],
      ['The Derby (1780)', 51.3100, -0.2600, 'Epsom Downs, England', 'ঘোড়দৌড়।', 'w'],
      ['Tour de France (1903)', 48.8698, 2.3075, 'Champs-Élysées, Paris (finish)', 'সাইকেল রেস।', 'w'],
      ['Merdeka Cup (1957)', 3.1390, 101.6869, 'Kuala Lumpur, Malaysia', 'ফুটবল।', 'w'],
      ['Copa América (1916)', -34.6037, -58.3816, 'Buenos Aires, Argentina (first)', 'বিশ্বের প্রাচীনতম আন্তর্জাতিক ফুটবল টুর্নামেন্ট।', 'w']
    ]
  });

  GEO.add({
    id: 'gk-isro', group: G, title: 'ISRO Missions — Launch Sites & Control Centres', bn: 'ইসরোর অভিযান: উৎক্ষেপণস্থল ও নিয়ন্ত্রণ কেন্দ্র', icon: '🚀', world: true,
    intro: 'Static GK-র মহাকাশ অভিযান কোথা থেকে উৎক্ষেপিত বা কোথা থেকে নিয়ন্ত্রিত। শ্রীহরিকোটার পিনগুলি দ্বীপের মধ্যে আলাদা করে রাখা হয়েছে।',
    types: { launch: ['Launched from', '#c62828'], ctrl: ['Built / controlled at', '#1565c0'] },
    pts: [
      ['Aryabhata (1975) — Kapustin Yar', 48.5860, 45.7200, 'Russia', 'ভারতের প্রথম উপগ্রহ, সোভিয়েত রকেটে।', 'launch'],
      ['Bhaskara-I (1979) — Kapustin Yar', 48.5700, 45.7500, 'Russia', 'প্রথম পরীক্ষামূলক ভূ-পর্যবেক্ষণ উপগ্রহ।', 'launch'],
      ['APPLE (1981) — Kourou', 5.2390, -52.7680, 'French Guiana', 'Ariane রকেটে প্রথম যোগাযোগ উপগ্রহ; গরুর গাড়িতে পরীক্ষা।', 'launch'],
      ['SLV-3 / Rohini RS-1 (1980)', 13.7350, 80.2250, 'Sriharikota', 'ভারতীয় রকেটে প্রথম উপগ্রহ।', 'launch'],
      ['Chandrayaan-1 (2008)', 13.7250, 80.2150, 'Sriharikota', 'চাঁদে জলের অণু।', 'launch'],
      ['Mangalyaan (2013)', 13.7150, 80.2200, 'Sriharikota', 'প্রথম চেষ্টাতেই মঙ্গল।', 'launch'],
      ['Astrosat (2015)', 13.7050, 80.2300, 'Sriharikota', '', 'launch'],
      ['PSLV-C37 — 104 satellites (2017)', 13.7000, 80.2400, 'Sriharikota', '', 'launch'],
      ['Chandrayaan-2 (2019)', 13.6950, 80.2250, 'Sriharikota', 'GSLV Mk III।', 'launch'],
      ['Chandrayaan-3 (2023)', 13.7400, 80.2200, 'Sriharikota', 'LVM3; ২৩ আগস্ট দক্ষিণ মেরুর কাছে অবতরণ।', 'launch'],
      ['Aditya-L1 (2023)', 13.7450, 80.2300, 'Sriharikota', 'সূর্য পর্যবেক্ষণ।', 'launch'],
      ['XPoSat (2024)', 13.7300, 80.2450, 'Sriharikota', '', 'launch'],
      ['SpaDeX (2024–25)', 13.7200, 80.2500, 'Sriharikota', 'ডকিং পরীক্ষা।', 'launch'],
      ['ISTRAC — Mission operations', 13.0300, 77.5200, 'Peenya, Bengaluru', 'চন্দ্রযান-৩ ও মঙ্গলযানের নিয়ন্ত্রণ।', 'ctrl'],
      ['Indian Deep Space Network', 12.9020, 77.3690, 'Byalalu, Karnataka', 'চাঁদ ও মঙ্গল অভিযানের সঙ্গে যোগাযোগ।', 'ctrl'],
      ['URSC — Satellites built', 12.9660, 77.6890, 'Bengaluru', 'U.R. Rao Satellite Centre; চন্দ্রযান, মঙ্গলযান তৈরি।', 'ctrl'],
      ['Human Space Flight Centre — Gaganyaan', 13.0000, 77.6000, 'Bengaluru', 'গগনযান মানব মহাকাশযাত্রা।', 'ctrl'],
      ['ISRO Navigation Centre — NavIC', 12.9030, 77.3700, 'Byalalu, Karnataka', '', 'ctrl'],
      ['Pushpak RLV landing tests', 14.2300, 76.4000, 'Challakere ATR, Karnataka', '২০২৩–২৪-এ স্বয়ংক্রিয় অবতরণ পরীক্ষা।', 'ctrl'],
      ['NRSC — Cartosat & RISAT data', 17.5300, 78.2700, 'Shadnagar / Hyderabad', 'ভূ-পর্যবেক্ষণ উপগ্রহের তথ্য।', 'ctrl']
    ]
  });

  GEO.add({
    id: 'gk-missiles', group: G, title: 'Indian Missiles — Developed & Tested', bn: 'ভারতের ক্ষেপণাস্ত্র: কোথায় তৈরি ও পরীক্ষা', icon: '🎯', world: false,
    intro: 'DRDO-র ক্ষেপণাস্ত্র কোন গবেষণাগারে তৈরি আর কোথায় পরীক্ষা হয়। IGMDP (১৯৮৩) — নেতৃত্বে এ.পি.জে. আবদুল কালাম।',
    types: { lab: ['Developed at', '#1565c0'], test: ['Test range', '#c62828'] },
    pts: [
      ['DRDL & Missile Complex — Prithvi, Akash, Trishul, Nag, Astra', 17.3300, 78.5500, 'Kanchanbagh, Hyderabad', 'ডিফেন্স রিসার্চ অ্যান্ড ডেভেলপমেন্ট ল্যাবরেটরি; আবদুল কালাম মিসাইল কমপ্লেক্স।', 'lab'],
      ['Advanced Systems Laboratory — Agni', 17.3200, 78.5300, 'Hyderabad', 'অগ্নি সিরিজ, শৌর্য।', 'lab'],
      ['Research Centre Imarat — K-15 Sagarika, Pralay', 17.3000, 78.5200, 'Hyderabad', '', 'lab'],
      ['Bharat Dynamics Ltd — Nag, Helina production', 17.4800, 78.3300, 'Bhanur, Telangana', '', 'lab'],
      ['ADE — Nirbhay', 12.9580, 77.6500, 'Bengaluru', 'Aeronautical Development Establishment।', 'lab'],
      ['BrahMos Aerospace', 28.5800, 77.1800, 'New Delhi (with Thiruvananthapuram unit)', 'ভারত-রাশিয়া যৌথ উদ্যোগ (১৯৯৮); ব্রহ্মপুত্র + মস্কভা।', 'lab'],
      ['Dr A.P.J. Abdul Kalam Island (Wheeler Island)', 20.7570, 87.0850, 'Odisha', 'অগ্নি, পৃথ্বী, শৌর্য, প্রলয়, কে-৪ পরীক্ষা।', 'test'],
      ['Integrated Test Range, Chandipur', 21.4500, 87.0200, 'Balasore, Odisha', 'আকাশ, ত্রিশূল, অস্ত্র, ব্রহ্মস, প্রহার, রুদ্রম।', 'test'],
      ['Pokhran Field Firing Range', 27.0950, 71.7500, 'Rajasthan', 'নাগ ও হেলিনার পরীক্ষা।', 'test'],
      ['Visakhapatnam — submarine-launched tests', 17.6868, 83.2185, 'Andhra Pradesh', 'K-15 সাগরিকা, K-4; INS অরিহন্ত।', 'test']
    ]
  });

  GEO.add({
    id: 'gk-mottos', group: G, title: 'Mottos — Forces & Institutions', bn: 'আদর্শবাক্য: বাহিনী ও প্রতিষ্ঠানের সদর দপ্তর', icon: '🛡️', world: false,
    intro: 'Static GK-র আদর্শবাক্য — প্রতিষ্ঠানের সদর দপ্তরে।',
    types: { force: ['Armed / police force', '#37474f'], inst: ['Institution', '#1565c0'] },
    pts: [
      ['Indian Army HQ — "Service Before Self"', 28.6100, 77.1900, 'New Delhi', '', 'force'],
      ['Indian Navy HQ — "Sham No Varunah"', 28.6150, 77.1950, 'New Delhi', '', 'force'],
      ['Indian Air Force HQ — "Nabhah Sparsham Deeptam"', 28.6050, 77.2000, 'New Delhi', 'গীতার একাদশ অধ্যায় থেকে।', 'force'],
      ['Indian Coast Guard HQ — "Vayam Rakshamah"', 28.6000, 77.2300, 'New Delhi', '', 'force'],
      ['BSF HQ — "Duty unto Death"', 28.5900, 77.2300, 'CGO Complex, New Delhi', '১৯৬৫।', 'force'],
      ['NSG — "Sarvatra Sarvottam Suraksha"', 28.3550, 76.9300, 'Manesar, Haryana', '"ব্ল্যাক ক্যাট"; ১৯৮৪।', 'force'],
      ['Assam Rifles — "Friends of the North East People"', 25.5700, 91.8800, 'Shillong, Meghalaya', '১৮৩৫, প্রাচীনতম আধাসামরিক বাহিনী।', 'force'],
      ['Gorkha Regiments — "Kayar Hunu Bhanda Marnu Ramro"', 30.3700, 78.0000, 'Dehradun & Gorkha centres', '"কাপুরুষ হওয়ার চেয়ে মরা ভালো"।', 'force'],
      ['Rajput Regimental Centre — "Sarvatra Vijay"', 27.3800, 79.6300, 'Fatehgarh, Uttar Pradesh', '', 'force'],
      ['CBI — "Industry, Impartiality, Integrity"', 28.5600, 77.2400, 'New Delhi', '১৯৬৩।', 'inst'],
      ['NCC — "Unity and Discipline"', 28.6200, 77.2000, 'New Delhi', '১৯৪৮।', 'inst'],
      ['Supreme Court — "Yato Dharmastato Jayah"', 28.6223, 77.2399, 'New Delhi', 'মহাভারত থেকে।', 'inst'],
      ['Lok Sabha — "Dharmachakra Pravartanaya"', 28.6175, 77.2080, 'Parliament, New Delhi', '', 'inst'],
      ['LIC — "Yogakshemam Vahamyaham"', 18.9300, 72.8300, 'Mumbai (Yogakshema)', 'গীতা থেকে।', 'inst'],
      ['Doordarshan — "Satyam Shivam Sundaram"', 28.6230, 77.2320, 'Mandi House, New Delhi', '', 'inst'],
      ['All India Radio — "Bahujan Hitaya Bahujan Sukhaya"', 28.6200, 77.2140, 'Akashvani Bhawan, New Delhi', '', 'inst'],
      ['Kendriya Vidyalaya Sangathan — "Tattvam Pushan Apavrinu"', 28.5450, 77.1700, 'New Delhi', 'ঈশ উপনিষদ।', 'inst'],
      ['Visva-Bharati — "Yatra Vishvam Bhavatyekanidam"', 23.6800, 87.6850, 'Santiniketan', '', 'inst'],
      ['IOC (Olympics) — "Citius, Altius, Fortius — Communiter"', 46.5160, 6.5960, 'Lausanne, Switzerland', '"Communiter" যোগ হয় ২০২১-এ।', 'inst']
    ]
  });

  GEO.add({
    id: 'gk-symbols', group: G, title: 'National Symbols of India — The Places', bn: 'জাতীয় প্রতীক: পেছনের জায়গা', icon: '🦚', world: true,
    intro: 'জাতীয় প্রতীক, সংগীত ও পতাকার সঙ্গে যুক্ত জায়গা।',
    types: { s: ['Symbol & where it comes from', '#ef6c00'] },
    pts: [
      ['National Emblem — Lion Capital, Sarnath', 25.3800, 83.0240, 'Sarnath Museum, Uttar Pradesh', 'অশোকের সিংহস্তম্ভ; ২৬ জানুয়ারি ১৯৫০ গৃহীত; নিচে "সত্যমেব জয়তে" (মুণ্ডক উপনিষদ)।', 's'],
      ['Jana Gana Mana first sung (27 Dec 1911)', 22.5700, 88.3600, 'INC Calcutta session', 'রবীন্দ্রনাথ ঠাকুর; ২৪ জানুয়ারি ১৯৫০ জাতীয় সংগীত।', 's'],
      ['Vande Mataram — written & first sung', 22.9000, 88.4200, 'Kanthalpara, Naihati (written); INC Calcutta 1896 (sung)', 'বঙ্কিমচন্দ্র; ১৮৯৬-এ রবীন্দ্রনাথ গেয়েছিলেন।', 's'],
      ['Pingali Venkayya — flag designer', 16.1800, 81.1300, 'Machilipatnam (Bhatlapenumarru), Andhra Pradesh', '১৯২১-এ বিজয়ওয়াড়া কংগ্রেস অধিবেশনে গান্ধীজিকে নকশা দেন।', 's'],
      ['First tricolour hoisted (7 Aug 1906)', 22.5700, 88.3650, 'Parsee Bagan Square, Kolkata', '', 's'],
      ['Madame Cama raises the flag (1907)', 48.7758, 9.1829, 'Stuttgart, Germany', 'আন্তর্জাতিক সমাজতান্ত্রিক সম্মেলনে বিদেশে প্রথম ভারতীয় পতাকা।', 's'],
      ['Flag adopted by the Constituent Assembly (22 Jul 1947)', 28.6170, 77.2080, 'Constitution Hall, New Delhi', '৩:২ অনুপাত, ২৪ দণ্ডের অশোকচক্র।', 's'],
      ['National animal — Tiger: Project Tiger (1973)', 29.5300, 78.7700, 'Jim Corbett National Park', '১৯৭৩-এ বাঘ জাতীয় পশু (আগে সিংহ)।', 's'],
      ['National aquatic animal — Vikramshila Gangetic Dolphin Sanctuary', 25.2500, 87.0000, 'Bhagalpur, Bihar', 'গাঙ্গেয় শুশুক (২০০৯)।', 's'],
      ['National tree — The Great Banyan', 22.5390, 88.2900, 'Acharya J.C. Bose Botanic Garden, Howrah', '', 's'],
      ['₹ symbol — D. Udaya Kumar (2010)', 26.1900, 91.6900, 'IIT Guwahati', 'নকশাকার IIT গুয়াহাটির অধ্যাপক।', 's'],
      ['National river — Ganga: Gangotri', 30.9947, 78.9398, 'Uttarakhand', '২০০৮-এ জাতীয় নদী।', 's']
    ]
  });

  GEO.add({
    id: 'gk-religions', group: G, title: 'Religions — Founders\' Places & Holy Centres', bn: 'ধর্ম: প্রবর্তকের স্থান ও পবিত্র কেন্দ্র', icon: '🕉️', world: true,
    intro: 'Static GK-র ধর্ম, প্রবর্তক ও ধর্মগ্রন্থ — মানচিত্রে।',
    types: { r: ['Religion', '#6a1b9a'] },
    pts: [
      ['Buddhism — Lumbini, Bodh Gaya, Sarnath, Kushinagar', 24.6960, 84.9910, 'Bodh Gaya, Bihar', 'গৌতম বুদ্ধ: জন্ম লুম্বিনী, বোধিলাভ বোধগয়া, প্রথম উপদেশ সারনাথ, মহাপরিনির্বাণ কুশীনগর। ধর্মগ্রন্থ ত্রিপিটক।', 'r'],
      ['Jainism — Kundagrama (Vaishali) & Pawapuri', 25.9900, 85.1300, 'Vaishali, Bihar', 'মহাবীর (২৪তম তীর্থঙ্কর): জন্ম কুণ্ডগ্রাম, নির্বাণ পাওয়াপুরী। ধর্মগ্রন্থ আগম।', 'r'],
      ['Sikhism — Nankana Sahib & Amritsar', 31.4500, 73.7100, 'Punjab, Pakistan', 'গুরু নানক দেব; গুরু গ্রন্থ সাহিব (হরমন্দির সাহিব, অমৃতসর)।', 'r'],
      ['Christianity — Bethlehem', 31.7054, 35.2024, 'Palestine', 'যিশু খ্রিস্টের জন্মস্থান; বাইবেল।', 'r'],
      ['Islam — Mecca & Medina', 21.4225, 39.8262, 'Saudi Arabia', 'হজরত মুহাম্মদ; কুরআন।', 'r'],
      ['Judaism — Jerusalem (Western Wall)', 31.7767, 35.2345, 'Jerusalem', 'তোরা।', 'r'],
      ['Zoroastrianism — Yazd fire temple; Udvada in India', 31.8974, 54.3569, 'Yazd, Iran', 'জরথুস্ত্র; আবেস্তা। ভারতে পার্সিদের পবিত্রতম অগ্নিমন্দির উদওয়াদা (গুজরাট)।', 'r'],
      ['Confucianism — Qufu', 35.5966, 116.9910, 'Shandong, China', 'কনফুসিয়াসের জন্মস্থান; Analects।', 'r'],
      ['Taoism — Laozi', 33.7800, 115.4800, 'Luyi, Henan, China (traditional birthplace)', 'Tao Te Ching।', 'r'],
      ['Bahá\'í Faith — Bahá\'í World Centre', 32.8150, 34.9870, 'Haifa, Israel', 'বাহাউল্লাহ; কিতাব-ই-আকদাস। ভারতে লোটাস টেম্পল (দিল্লি, ১৯৮৬)।', 'r'],
      ['Shinto — Ise Grand Shrine', 34.4550, 136.7250, 'Ise, Japan', 'কোজিকি; নির্দিষ্ট প্রবর্তক নেই।', 'r']
    ]
  });

  GEO.add({
    id: 'gk-slogans', group: G, title: 'Famous Slogans — Where They Were Raised', bn: 'বিখ্যাত স্লোগান: কোথায় উচ্চারিত', icon: '📣', world: true,
    intro: 'স্বাধীনতা আন্দোলনের স্লোগান ও উক্তি — কোথায় প্রথম বলা হয়েছিল বা কার সঙ্গে যুক্ত।',
    types: { s: ['Slogan', '#c62828'] },
    pts: [
      ['"Do or Die" & "Quit India" (8 Aug 1942)', 18.9630, 72.8130, 'Gowalia Tank (August Kranti Maidan), Mumbai', 'গান্ধীজি; "Quit India" কথাটি ইউসুফ মেহেরালির।', 's'],
      ['"Delhi Chalo" (1943)', 1.2900, 103.8520, 'Padang, Singapore', 'নেতাজি সুভাষচন্দ্র বসু, INA।', 's'],
      ['"Give me blood, I will give you freedom" (1944)', 16.8661, 96.1951, 'Rangoon (Yangon), Myanmar', 'নেতাজি।', 's'],
      ['"Swaraj is my birthright" (1916)', 15.8497, 74.4977, 'Belagavi, Karnataka', 'বাল গঙ্গাধর তিলক; হোম রুল লিগ।', 's'],
      ['"Simon Go Back" (1928)', 31.5497, 74.3436, 'Lahore', 'লালা লাজপত রায়; লাঠিচার্জে আহত হয়ে মৃত্যু।', 's'],
      ['"Inquilab Zindabad" in the Assembly (1929)', 28.6175, 77.2080, 'Central Legislative Assembly, Delhi', 'ভগৎ সিং ও বটুকেশ্বর দত্ত; স্লোগানটি হসরত মোহানির (১৯২১)।', 's'],
      ['"Sarfaroshi ki tamanna"', 27.8800, 79.9100, 'Shahjahanpur, Uttar Pradesh', 'লেখক বিসমিল আজিমাবাদি; জনপ্রিয় করেন রামপ্রসাদ বিসমিল (শাহজাহানপুর)।', 's'],
      ['"Saare Jahan Se Achha" (1904)', 32.4945, 74.5229, 'Sialkot (Iqbal\'s birthplace)', 'মুহাম্মদ ইকবাল; লাহোরে প্রথম পাঠ।', 's'],
      ['"Jai Jawan Jai Kisan" (1965)', 28.6390, 77.2340, 'New Delhi', 'লাল বাহাদুর শাস্ত্রী, ১৯৬৫ ভারত-পাক যুদ্ধ ও খাদ্যসংকটের সময়।', 's'],
      ['"Jai Vigyan" (1998)', 27.0950, 71.7500, 'Pokhran-II context', 'অটলবিহারী বাজপেয়ী যোগ করেন।', 's'],
      ['"Arise, awake" — Vivekananda Rock', 8.0780, 77.5550, 'Kanyakumari', 'স্বামী বিবেকানন্দ (কঠ উপনিষদ থেকে); ১৮৯২-এ এই শিলায় ধ্যান।', 's'],
      ['"Go back to the Vedas" — Arya Samaj', 18.9500, 72.8300, 'Mumbai (1875)', 'স্বামী দয়ানন্দ সরস্বতী।', 's'],
      ['"Pakistan" coined (1933)', 52.2053, 0.1218, 'Cambridge, England', 'চৌধুরী রহমত আলি, "Now or Never" পুস্তিকা।', 's']
    ]
  });

  GEO.add({
    id: 'gk-viceroys', group: G, title: 'Governors-General & Viceroys — Events on the Map', bn: 'গভর্নর জেনারেল ও ভাইসরয়: কার সময়ে কোথায় কী', icon: '👑', world: false,
    intro: 'Static GK-র "কার সময়ে কোন ঘটনা" তালিকা — ঘটনাস্থলে।',
    types: { e: ['Event', '#1565c0'] },
    pts: [
      ['Warren Hastings — first Governor-General (1773)', 22.5650, 88.3430, 'Fort William, Kolkata', 'রেগুলেটিং অ্যাক্ট; এশিয়াটিক সোসাইটির পৃষ্ঠপোষক।', 'e'],
      ['Cornwallis — Permanent Settlement (1793)', 23.0000, 88.5000, 'Bengal Presidency', 'জমিদারি ব্যবস্থা; বাংলা, বিহার, ওড়িশা।', 'e'],
      ['Wellesley — Subsidiary Alliance (Hyderabad first, 1798)', 17.3850, 78.4867, 'Hyderabad', '', 'e'],
      ['William Bentinck — Sati abolished (1829)', 22.5726, 88.3639, 'Kolkata', 'রামমোহন রায়ের আন্দোলন; চার্টার অ্যাক্ট ১৮৩৩-এ ভারতের প্রথম গভর্নর জেনারেল।', 'e'],
      ['Thomas Munro — Ryotwari (Madras)', 13.0827, 80.2707, 'Chennai', '', 'e'],
      ['Holt Mackenzie — Mahalwari (1822)', 27.0000, 79.0000, 'North-Western Provinces (UP)', '', 'e'],
      ['Dalhousie — first railway (1853)', 18.9400, 72.8350, 'Bori Bunder, Mumbai', 'স্বত্ববিলোপ নীতি: সাতারা (১৮৪৮) প্রথম, ঝাঁসি, নাগপুর; উডের ডেসপ্যাচ ১৮৫৪।', 'e'],
      ['Canning — first Viceroy (1858)', 25.4300, 81.8800, 'Prayagraj (Queen\'s Proclamation read here)', '১ নভেম্বর ১৮৫৮, মিন্টো পার্ক।', 'e'],
      ['Mayo — first census (1872); assassinated in Andamans', 11.6800, 92.7300, 'Hope Town, Port Blair', '১৮৭২-এ খুন।', 'e'],
      ['Lytton — Delhi Durbar (1877) & Vernacular Press Act (1878)', 28.7300, 77.2000, 'Coronation Park, Delhi', 'ভিক্টোরিয়া "Kaiser-i-Hind"।', 'e'],
      ['Ripon — Local self-government (1882), Ilbert Bill, Hunter Commission', 22.5700, 88.3500, 'Kolkata', '"স্থানীয় স্বায়ত্তশাসনের জনক"; ১৮৮১ প্রথম নিয়মিত জনগণনা।', 'e'],
      ['Curzon — Partition of Bengal (1905)', 23.7104, 90.4074, 'Dhaka (capital of Eastern Bengal & Assam)', 'ভারতীয় বিশ্ববিদ্যালয় আইন ১৯০৪; প্রত্নতত্ত্ব সংরক্ষণ আইন।', 'e'],
      ['Minto II — Morley-Minto Reforms (1909)', 22.5600, 88.3500, 'Kolkata', 'মুসলমানদের পৃথক নির্বাচকমণ্ডলী।', 'e'],
      ['Hardinge II — capital to Delhi (Delhi Durbar 1911)', 28.7300, 77.2000, 'Coronation Park, Delhi', 'বঙ্গভঙ্গ রদ; ১৯১২-এ চাঁদনি চকে বোমা হামলা।', 'e'],
      ['Chelmsford — Rowlatt Act & Jallianwala Bagh (1919)', 31.6207, 74.8801, 'Amritsar', 'মন্টেগু-চেমসফোর্ড সংস্কার।', 'e'],
      ['Irwin — Simon Commission arrives (1928) & Gandhi-Irwin Pact (1931)', 28.6143, 77.1994, 'Viceroy\'s House, New Delhi', 'সাইমন কমিশন বোম্বাইয়ে নামে, ফেব্রুয়ারি ১৯২৮।', 'e'],
      ['Linlithgow — Cripps Mission (1942)', 28.6139, 77.2090, 'New Delhi', 'ভারত ছাড়ো আন্দোলন ১৯৪২।', 'e'],
      ['Wavell — Shimla Conference (1945)', 31.1040, 77.1500, 'Viceregal Lodge, Shimla', 'ওয়াভেল পরিকল্পনা।', 'e'],
      ['Mountbatten — 3 June Plan (1947)', 28.6143, 77.1990, 'Viceroy\'s House, New Delhi', 'দেশভাগ; স্বাধীন ভারতের প্রথম গভর্নর জেনারেল।', 'e']
    ]
  });

  /* ---------- extra pins on existing pages ---------- */
  extend('cul-music', [
    ['Palghat Mani Iyer (mridangam) — Palakkad', 10.7867, 76.6548, 'Kerala', 'মৃদঙ্গম কিংবদন্তি।', 'maestro'],
    ['Umayalpuram K. Sivaraman (mridangam)', 10.9500, 79.3600, 'Umayalpuram, Thanjavur, Tamil Nadu', 'পদ্মবিভূষণ।', 'maestro'],
    ['Asad Ali Khan (rudra veena) — Alwar', 27.5530, 76.6346, 'Rajasthan', 'রুদ্রবীণার শেষ প্রজন্মের প্রধান শিল্পী।', 'maestro'],
    ['Vishwa Mohan Bhatt (mohan veena) — Jaipur', 26.9124, 75.7873, 'Rajasthan', 'গ্র্যামি ১৯৯৪।', 'maestro'],
    ['Vikku Vinayakram (ghatam) — Chennai', 13.0500, 80.2600, 'Tamil Nadu', 'গ্র্যামি (Planet Drum, ১৯৯২)।', 'maestro'],
    ['Kadri Gopalnath (saxophone) — Dakshina Kannada', 12.8700, 74.8800, 'Karnataka', 'কর্ণাটকি স্যাক্সোফোন।', 'maestro']
  ]);
  extend('his-reform', [
    ['Hicky\'s Bengal Gazette (1780) & Mirat-ul-Akhbar', 22.5720, 88.3510, 'Kolkata', 'ভারতের প্রথম সংবাদপত্র; রামমোহনের ফারসি পত্রিকা।', 'education-press'],
    ['Amrita Bazar Patrika (1868)', 23.1700, 89.2100, 'Amrita Bazar, Jessore (later Kolkata)', 'শিশিরকুমার ও মতিলাল ঘোষ; ১৮৭৮ সালে আইন এড়াতে রাতারাতি ইংরেজি।', 'education-press'],
    ['India House & The Indian Sociologist (1905)', 51.5560, -0.1950, 'Highgate, London', 'শ্যামজি কৃষ্ণ বর্মা।', 'education-press']
  ]);
})();
