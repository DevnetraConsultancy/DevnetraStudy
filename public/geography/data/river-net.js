/* Hydrographic network metadata for Rivers of India (in-rivers) & World Rivers (w-rivers):
   - src:   [lat, lng, origin label] — true geographic headwater / start of named reach
   - mouth: [lat, lng, mouth/confluence label] — true downstream end (used to orient 100% of polyline segments Source -> Mouth)
   - role:  'main' | 'head' | 'trib' | 'dist'
   - parent: exact name of parent river on the same page (builds automatic tributary/distributary basin tree)
   - bank:  'L' (Left-bank tributary) | 'R' (Right-bank tributary) | 'H' (Headstream / Upper course) | 'D' (Distributary)
   - anchor: optional [lat, lng] label/quiz anchor override (keeps Indian river labels inside India, fixes Parana vs Paraguay)
   - other: optional { L: [...], R: [...], D: [...] } notable exam tributaries/distributaries not drawn as separate lines
*/
GEO.RIVER_NET = {
  'in-rivers': {
    /* ---- INDUS SYSTEM ---- */
    'Indus': {
      role: 'main',
      src: [31.26, 81.31, 'Bokhar Chu Glacier (Mansarovar, Tibet)'],
      mouth: [23.95, 67.62, 'Arabian Sea (near Karachi)'],
      anchor: [34.16, 77.58],
      other: { L: ['Zanskar', 'Suru'], R: ['Shyok', 'Gilgit', 'Kabul'] }
    },
    'Jhelum (Vitasta)': {
      role: 'trib', parent: 'Chenab (Chandrabhaga)', bank: 'R',
      src: [33.53, 75.25, 'Verinag Spring (Pir Panjal, J&K)'],
      mouth: [31.17, 72.14, 'Chenab at Trimmu (Pakistan)'],
      anchor: [34.08, 74.80],
      other: { R: ['Kishanganga (Neelum)', 'Lidder', 'Sind'] }
    },
    'Chenab (Chandrabhaga)': {
      role: 'trib', parent: 'Indus', bank: 'L',
      src: [32.55, 76.98, 'Tandi (Chandra + Bhaga, Lahaul, HP)'],
      mouth: [29.37, 71.02, 'Panjnad → Indus at Mithankot'],
      anchor: [33.14, 75.15],
      other: { L: ['Tawi'], R: ['Marusudar'] }
    },
    'Ravi (Iravati)': {
      role: 'trib', parent: 'Chenab (Chandrabhaga)', bank: 'L',
      src: [32.35, 77.05, 'West of Rohtang Pass (Kullu, HP)'],
      mouth: [30.61, 71.78, 'Chenab near Sarai Sidhu (Pakistan)'],
      anchor: [32.55, 76.13]
    },
    'Beas (Vipasa)': {
      role: 'trib', parent: 'Sutlej (Satadru)', bank: 'R',
      src: [32.37, 77.09, 'Beas Kund (Rohtang, HP)'],
      mouth: [31.17, 74.95, 'Sutlej at Harike (Punjab)'],
      anchor: [31.96, 77.11],
      other: { L: ['Parvati', 'Tirthan'] }
    },
    'Sutlej (Satadru)': {
      role: 'trib', parent: 'Indus', bank: 'L',
      src: [30.72, 81.23, 'Rakas Tal (Tibet)'],
      mouth: [29.37, 71.02, 'Panjnad → Indus at Mithankot'],
      anchor: [31.15, 76.48],
      other: { R: ['Spiti'] }
    },

    /* ---- GANGA SYSTEM ---- */
    'Bhagirathi (Uttarakhand)': {
      role: 'head', parent: 'Ganga', bank: 'H',
      src: [30.9257, 79.0818, 'Gaumukh (Gangotri Glacier)'],
      mouth: [30.1451, 78.5975, 'Devprayag (meets Alaknanda → Ganga)'],
      other: { L: ['Bhilangna (Tehri)'] }
    },
    'Alaknanda': {
      role: 'head', parent: 'Ganga', bank: 'H',
      src: [30.7712, 79.4098, 'Satopanth Glacier (Uttarakhand)'],
      mouth: [30.1451, 78.5975, 'Devprayag (meets Bhagirathi → Ganga)'],
      other: { L: ['Dhauliganga', 'Nandakini', 'Pindar'], R: ['Mandakini'] }
    },
    'Ganga': {
      role: 'main',
      src: [30.1451, 78.5975, 'Devprayag (Bhagirathi + Alaknanda)'],
      mouth: [24.4481, 88.1835, 'Enters Bangladesh as Padma → Bay of Bengal'],
      other: { L: ['Ramganga', 'Mahananda'], R: ['Punpun'], D: ['Padma (main stem in Bangladesh)'] }
    },
    'Farakka Feeder Canal': {
      role: 'dist', parent: 'Ganga', bank: 'D',
      src: [24.8026, 87.9234, 'Farakka Barrage (Ganga, WB)'],
      mouth: [24.5088, 88.0506, 'Bhagirathi (WB) near Jangipur']
    },
    'Bhagirathi (West Bengal)': {
      role: 'dist', parent: 'Ganga', bank: 'D',
      src: [24.4936, 88.0913, 'Bifurcation from Ganga at Giria (Murshidabad)'],
      mouth: [23.4161, 88.3802, 'Nabadwip (becomes Hooghly after Jalangi)'],
      other: { L: ['Jalangi'], R: ['Mayurakshi', 'Ajay'] }
    },
    'Hooghly (Hugli)': {
      role: 'dist', parent: 'Ganga', bank: 'D',
      src: [23.4098, 88.3786, 'Nabadwip (Bhagirathi + Jalangi)'],
      mouth: [21.7869, 88.0215, 'Bay of Bengal (Sagar Island)'],
      other: { R: ['Rupnarayan', 'Haldi'] }
    },
    'Yamuna': {
      role: 'trib', parent: 'Ganga', bank: 'R',
      src: [31.01, 78.46, 'Yamunotri Glacier (Bandarpunch, UK)'],
      mouth: [25.41, 81.90, 'Ganga at Triveni Sangam (Prayagraj)'],
      other: { L: ['Hindon'], R: ['Tons', 'Sind'] }
    },
    'Chambal': {
      role: 'trib', parent: 'Yamuna', bank: 'R',
      src: [22.47, 75.67, 'Janapav Hills (Vindhya, MP)'],
      mouth: [26.50, 79.25, 'Yamuna near Etawah (UP)'],
      other: { R: ['Shipra', 'Kali Sindh'] }
    },
    'Banas': {
      role: 'trib', parent: 'Chambal', bank: 'L',
      src: [25.13, 73.58, 'Khamnor Hills (Aravalli, Rajasthan)'],
      mouth: [25.93, 76.74, 'Chambal near Sawai Madhopur']
    },
    'Parbati': {
      role: 'trib', parent: 'Chambal', bank: 'R',
      src: [22.91, 76.66, 'Vindhya Range (Sehore, MP)'],
      mouth: [25.85, 76.55, 'Chambal (Rajasthan–MP border)']
    },
    'Betwa (Vetravati)': {
      role: 'trib', parent: 'Yamuna', bank: 'R',
      src: [23.24, 77.35, 'Vindhya Range (Raisen, MP)'],
      mouth: [25.92, 80.21, 'Yamuna at Hamirpur (UP)']
    },
    'Ken': {
      role: 'trib', parent: 'Yamuna', bank: 'R',
      src: [23.90, 80.16, 'Kaimur Hills (Katni, MP)'],
      mouth: [25.77, 80.53, 'Yamuna near Banda (UP)']
    },
    'Son': {
      role: 'trib', parent: 'Ganga', bank: 'R',
      src: [22.71, 81.75, 'Amarkantak Plateau (MP)'],
      mouth: [25.71, 84.88, 'Ganga west of Patna (Bihar)'],
      other: { R: ['Rihand', 'North Koel'] }
    },
    'Gomti': {
      role: 'trib', parent: 'Ganga', bank: 'L',
      src: [28.37, 80.14, 'Gomat Taal (Pilibhit, UP)'],
      mouth: [25.51, 83.17, 'Ganga at Saidpur (Ghazipur, UP)']
    },
    'Sharda (Kali / Mahakali)': {
      role: 'trib', parent: 'Ghaghara (Karnali / Saryu)', bank: 'R',
      src: [30.17, 80.86, 'Milam / Kalapani (Kumaon Himalaya)'],
      mouth: [27.64, 81.29, 'Ghaghara near Bahraich (UP)']
    },
    'Ghaghara (Karnali / Saryu)': {
      role: 'trib', parent: 'Ganga', bank: 'L',
      src: [30.55, 80.92, 'Mapchachungo Glacier (Tibet)'],
      mouth: [25.74, 84.71, 'Ganga near Chhapra (Bihar)'],
      other: { L: ['Rapti'] }
    },
    'Gandak (Narayani)': {
      role: 'trib', parent: 'Ganga', bank: 'L',
      src: [29.20, 83.96, 'Nepal Himalaya (Dhaulagiri–Annapurna)'],
      mouth: [25.64, 85.18, 'Ganga at Sonpur–Hajipur (Bihar)']
    },
    'Kosi (Sapt Kosi)': {
      role: 'trib', parent: 'Ganga', bank: 'L',
      src: [28.55, 85.75, 'Tibet / Nepal (Arun + Sun Kosi + Tamur)'],
      mouth: [25.24, 87.76, 'Ganga near Kursela (Bihar)']
    },
    'Damodar': {
      role: 'trib', parent: 'Hooghly (Hugli)', bank: 'R',
      src: [23.65, 84.70, 'Chota Nagpur Plateau (Latehar, Jharkhand)'],
      mouth: [22.36, 88.09, 'Hooghly near Falta (WB)'],
      other: { L: ['Barakar', 'Konar'] }
    },

    /* ---- BRAHMAPUTRA & NORTH-EAST ---- */
    'Yarlung Tsangpo': {
      role: 'head', parent: 'Siang (Dihang)', bank: 'H',
      src: [29.15, 87.66, 'Chemayungdung Glacier (near Mansarovar, Tibet)'],
      mouth: [29.31, 94.36, 'Namcha Barwa Great Bend → Siang (Arunachal)']
    },
    'Siang (Dihang)': {
      role: 'head', parent: 'Brahmaputra', bank: 'H',
      src: [29.31, 94.36, 'Enters Arunachal near Gelling / Tuting'],
      mouth: [28.00, 95.40, 'Meets Dibang & Lohit near Sadiya → Brahmaputra']
    },
    'Brahmaputra': {
      role: 'main',
      src: [28.00, 95.40, 'Sadiya (Siang + Dibang + Lohit, Assam)'],
      mouth: [23.46, 90.25, 'Jamuna → joins Padma → Meghna (Bay of Bengal)'],
      other: { L: ['Dhansiri', 'Kopili', 'Burhi Dihing'], R: ['Sankosh'] }
    },
    'Dibang': {
      role: 'trib', parent: 'Brahmaputra', bank: 'L',
      src: [29.27, 95.93, 'Mishmi Hills (Arunachal Pradesh)'],
      mouth: [27.79, 95.47, 'Brahmaputra near Sadiya (Assam)']
    },
    'Lohit': {
      role: 'trib', parent: 'Brahmaputra', bank: 'L',
      src: [28.53, 97.08, 'Eastern Tibet / Kibithu (Arunachal)'],
      mouth: [27.84, 95.46, 'Brahmaputra near Sadiya (Assam)']
    },
    'Subansiri': {
      role: 'trib', parent: 'Brahmaputra', bank: 'R',
      src: [28.46, 91.71, 'Tibet Himalaya (Antecedent river)'],
      mouth: [26.90, 93.93, 'Brahmaputra near Majuli (Assam)']
    },
    'Kameng (Jia Bharali)': {
      role: 'trib', parent: 'Brahmaputra', bank: 'R',
      src: [27.93, 92.73, 'Tawang Himalaya (Arunachal)'],
      mouth: [26.62, 92.87, 'Brahmaputra near Tezpur (Assam)']
    },
    'Manas': {
      role: 'trib', parent: 'Brahmaputra', bank: 'R',
      src: [28.29, 91.78, 'Southern Tibet / Bhutan Himalaya'],
      mouth: [26.19, 90.65, 'Brahmaputra at Jogighopa (Assam)']
    },
    'Teesta': {
      role: 'trib', parent: 'Brahmaputra', bank: 'R',
      src: [27.70, 88.59, 'Tso Lhamo / Zemu Glacier (N Sikkim)'],
      mouth: [25.43, 89.70, 'Brahmaputra (Jamuna) in Bangladesh'],
      other: { R: ['Rangeet'] }
    },
    'Barak': {
      role: 'main',
      src: [25.46, 94.26, 'Manipur Hills (Liyai Kullen)'],
      mouth: [24.36, 91.17, 'Splits into Surma & Kushiyara → Meghna'],
      other: { D: ['Surma', 'Kushiyara'] }
    },
    'Kaladan': {
      role: 'main',
      src: [23.72, 93.41, 'Chin Hills / Mizoram'],
      mouth: [20.15, 92.90, 'Bay of Bengal at Sittwe (Myanmar)'],
      anchor: [22.65, 92.95]
    },

    /* ---- PENINSULAR EAST-FLOWING ---- */
    'Subarnarekha': {
      role: 'main',
      src: [23.32, 85.21, 'Ranchi Plateau (Nagri, Jharkhand)'],
      mouth: [21.57, 87.37, 'Bay of Bengal (Odisha–WB border)'],
      other: { R: ['Kharkai (Jamshedpur)'] }
    },
    'Sankh': {
      role: 'head', parent: 'Brahmani', bank: 'H',
      src: [23.20, 83.90, 'Chota Nagpur Plateau (Gumla, Jharkhand)'],
      mouth: [22.27, 84.67, 'Vedvyas, Rourkela (meets South Koel → Brahmani)']
    },
    'Brahmani': {
      role: 'main',
      src: [22.27, 84.67, 'Vedvyas, Rourkela (Sankh + South Koel)'],
      mouth: [20.70, 86.94, 'Bay of Bengal (Bhitarkanika Delta, Odisha)'],
      other: { H: ['South Koel'] }
    },
    'Mahanadi': {
      role: 'main',
      src: [20.25, 81.95, 'Sihawa Hills (Dhamtari, Chhattisgarh)'],
      mouth: [20.30, 86.70, 'Bay of Bengal near Paradip (Odisha)'],
      other: { L: ['Seonath', 'Hasdeo', 'Mand', 'Ib'], R: ['Ong', 'Jonk'], D: ['Kathajodi', 'Birupa'] }
    },
    'Tel': {
      role: 'trib', parent: 'Mahanadi', bank: 'R',
      src: [19.75, 82.06, 'Nabarangpur (Odisha)'],
      mouth: [20.84, 83.95, 'Mahanadi at Sonepur (Odisha)']
    },
    'Godavari': {
      role: 'main',
      src: [20.01, 73.65, 'Trimbakeshwar (Nashik, Maharashtra)'],
      mouth: [16.31, 81.71, 'Bay of Bengal (Kakinada–Antarvedi Delta)'],
      other: { L: ['Purna', 'Pranhita (Wardha+Wainganga+Penganga)', 'Sabari'], R: ['Pravara', 'Manjira', 'Maner'], D: ['Gautami Godavari', 'Vasishta Godavari'] }
    },
    'Wainganga': {
      role: 'trib', parent: 'Godavari', bank: 'L',
      src: [22.01, 79.53, 'Mahadeo Hills (Seoni, MP)'],
      mouth: [18.83, 79.92, 'Meets Wardha → Pranhita → Godavari at Kaleshwaram']
    },
    'Indravati': {
      role: 'trib', parent: 'Godavari', bank: 'L',
      src: [19.48, 82.96, 'Eastern Ghats (Kalahandi, Odisha)'],
      mouth: [18.71, 80.27, 'Godavari at Bhadrakali (MH–TG–CG border)']
    },
    'Krishna': {
      role: 'main',
      src: [17.99, 73.80, 'Mahabaleshwar (Western Ghats, Maharashtra)'],
      mouth: [15.75, 80.95, 'Bay of Bengal (Hamsaladeevi, AP)'],
      other: { L: ['Musi', 'Munneru'], R: ['Koyna', 'Panchganga', 'Ghataprabha', 'Malaprabha'] }
    },
    'Bhima': {
      role: 'trib', parent: 'Krishna', bank: 'L',
      src: [19.00, 73.69, 'Bhimashankar Hills (Western Ghats, MH)'],
      mouth: [16.41, 77.28, 'Krishna near Raichur (Karnataka–Telangana)'],
      other: { R: ['Mula–Mutha', 'Nira'] }
    },
    'Tungabhadra': {
      role: 'trib', parent: 'Krishna', bank: 'R',
      src: [13.71, 75.63, 'Kudli (Tunga + Bhadra, Western Ghats, KA)'],
      mouth: [15.96, 78.25, 'Krishna at Sangameshwar (near Kurnool)']
    },
    'Penna (Pennar)': {
      role: 'main',
      src: [13.41, 77.57, 'Nandi Hills (Chikkaballapur, Karnataka)'],
      mouth: [14.56, 80.15, 'Bay of Bengal near Nellore (AP)']
    },
    'Palar': {
      role: 'main',
      src: [13.24, 77.90, 'Nandi Hills (Karnataka)'],
      mouth: [12.46, 80.15, 'Bay of Bengal near Kalpakkam (TN)']
    },
    'Kaveri (Cauvery)': {
      role: 'main',
      src: [12.39, 75.49, 'Talakaveri (Brahmagiri, Kodagu, KA)'],
      mouth: [11.14, 79.85, 'Bay of Bengal (Poompuhar, TN)'],
      other: { L: ['Harangi', 'Hemavati', 'Shimsha', 'Arkavathi'], R: ['Kabini', 'Bhavani', 'Noyyal', 'Amaravati'] }
    },
    'Kollidam (Coleroon)': {
      role: 'dist', parent: 'Kaveri (Cauvery)', bank: 'D',
      src: [10.87, 78.68, 'Upper Anicut (Mukkombu, near Srirangam)'],
      mouth: [11.30, 79.68, 'Bay of Bengal (near Pichavaram, TN)']
    },
    'Vaigai': {
      role: 'main',
      src: [9.53, 77.38, 'Varusanadu Hills (Western Ghats, TN)'],
      mouth: [9.35, 79.00, 'Palk Strait (near Ramanathapuram, TN)']
    },

    /* ---- WEST-FLOWING (ARABIAN SEA / INLAND) ---- */
    'Narmada': {
      role: 'main',
      src: [22.75, 81.57, 'Amarkantak Plateau (Maikal Range, MP)'],
      mouth: [21.75, 73.13, 'Gulf of Khambhat (Arabian Sea, Bharuch)'],
      other: { L: ['Tawa', 'Sher', 'Shakkar'], R: ['Hiran', 'Orsang'] }
    },
    'Tapi (Tapti)': {
      role: 'main',
      src: [21.70, 78.13, 'Multai (Satpura Range, Betul, MP)'],
      mouth: [21.15, 72.73, 'Gulf of Khambhat (Arabian Sea, Surat)'],
      other: { L: ['Purna', 'Girna', 'Panzara'] }
    },
    'Mahi': {
      role: 'main',
      src: [22.73, 74.97, 'Vindhya Range (Dhar, MP)'],
      mouth: [22.28, 72.91, 'Gulf of Khambhat (Arabian Sea)'],
      other: { R: ['Som', 'Jakham'] }
    },
    'Luni': {
      role: 'main',
      src: [26.40, 74.64, 'Pushkar Valley (Aravalli, Ajmer)'],
      mouth: [24.68, 71.18, 'Rann of Kutch (Inland drainage)'],
      other: { L: ['Jawai', 'Sukri', 'Bandi'], R: ['Jojari'] }
    },
    'Sabarmati': {
      role: 'main',
      src: [24.58, 73.30, 'Dhebar / Aravalli Hills (Udaipur, RJ)'],
      mouth: [22.27, 72.39, 'Gulf of Khambhat (Arabian Sea)'],
      other: { L: ['Hathmati', 'Vatrak'] }
    },
    'Sharavati': {
      role: 'main',
      src: [13.78, 75.09, 'Ambutheertha (Shimoga, Western Ghats)'],
      mouth: [14.30, 74.42, 'Arabian Sea at Honnavar (Karnataka)']
    },
    'Periyar': {
      role: 'main',
      src: [9.29, 77.26, 'Sivagiri Hills (Western Ghats, Kerala)'],
      mouth: [10.18, 76.16, 'Arabian Sea / Vembanad (near Kochi)']
    }
  },

  'w-rivers': {
    /* ---- ASIA ---- */
    'Yangtze (Chang Jiang)': { role: 'main', src: [33.4, 91.1, 'Tibetan Plateau (Tanggula Mts)'], mouth: [31.4, 121.9, 'East China Sea (Shanghai)'], other: { L: ['Min', 'Jialing', 'Han'], R: ['Wu', 'Xiang'] } },
    'Huang He (Yellow River)': { role: 'main', src: [35.0, 96.0, 'Bayan Har Mts (Qinghai, China)'], mouth: [37.8, 119.2, 'Bohai Sea (Yellow Sea)'], other: { R: ['Wei', 'Fen'] } },
    'Mekong (Lancang)': { role: 'main', src: [33.7, 94.7, 'Tibetan Plateau (Qinghai)'], mouth: [9.8, 106.6, 'South China Sea (Mekong Delta)'] },
    'Salween (Nu / Thanlwin)': { role: 'main', src: [32.0, 92.0, 'Tibetan Plateau'], mouth: [16.5, 97.6, 'Andaman Sea (Mawlamyine, Myanmar)'] },
    'Irrawaddy (Ayeyarwady)': { role: 'main', src: [25.7, 97.5, 'N\'Mai + Mali Confluence (Kachin)'], mouth: [15.8, 95.1, 'Andaman Sea (Irrawaddy Delta)'], other: { R: ['Chindwin'] } },
    'Brahmaputra (Yarlung Tsangpo)': { role: 'main', src: [29.2, 87.7, 'Chemayungdung Glacier (Tibet)'], mouth: [23.5, 90.3, 'Bay of Bengal (via Meghna)'], other: { R: ['Subansiri', 'Manas', 'Teesta'], L: ['Lohit', 'Dibang'] } },
    'Ganga (Ganges)': { role: 'main', src: [30.9, 79.1, 'Gangotri / Devprayag (Himalaya)'], mouth: [22.0, 89.4, 'Bay of Bengal (Sundarbans Delta)'], other: { L: ['Ghaghara', 'Gandak', 'Kosi'], R: ['Yamuna', 'Son'], D: ['Hooghly', 'Padma'] } },
    'Indus': { role: 'main', src: [31.3, 81.3, 'Near Lake Mansarovar (Tibet)'], mouth: [23.9, 67.6, 'Arabian Sea (near Karachi)'], other: { L: ['Jhelum', 'Chenab', 'Ravi', 'Beas', 'Sutlej'], R: ['Shyok', 'Kabul'] } },
    'Amu Darya (Oxus)': { role: 'main', src: [37.0, 72.5, 'Pamir Mountains (Panj + Vakhsh)'], mouth: [44.1, 59.5, 'Aral Sea Basin (Inland)'] },
    'Syr Darya (Jaxartes)': { role: 'main', src: [41.0, 77.5, 'Tien Shan (Naryn + Kara Darya)'], mouth: [46.1, 61.0, 'North Aral Sea (Inland)'] },
    'Tigris': { role: 'main', src: [38.4, 39.8, 'Taurus Mountains (Eastern Turkey)'], mouth: [31.0, 47.4, 'Meets Euphrates → Shatt al-Arab (Persian Gulf)'] },
    'Euphrates': { role: 'main', src: [39.5, 40.5, 'Armenian Highlands (Turkey)'], mouth: [31.0, 47.4, 'Meets Tigris → Shatt al-Arab (Persian Gulf)'] },
    'Jordan': { role: 'main', src: [33.2, 35.6, 'Mount Hermon (Anti-Lebanon)'], mouth: [31.7, 35.5, 'Dead Sea (Inland — lowest point on land)'] },
    'Ob': { role: 'main', src: [52.4, 85.0, 'Altai Mountains (Biya + Katun)'], mouth: [66.7, 69.5, 'Gulf of Ob (Kara Sea, Arctic)'] },
    'Irtysh': { role: 'trib', parent: 'Ob', bank: 'L', src: [47.2, 90.0, 'Mongolian Altai (Xinjiang)'], mouth: [61.1, 68.8, 'Ob at Khanty-Mansiysk (Russia)'] },
    'Yenisei': { role: 'main', src: [51.7, 94.4, 'Sayan Mountains (Mongolia/Tuva)'], mouth: [70.8, 83.2, 'Kara Sea (Arctic Ocean)'], other: { R: ['Angara (from Lake Baikal)', 'Lower Tunguska'] } },
    'Lena': { role: 'main', src: [54.0, 108.0, 'Baikal Mountains (Siberia)'], mouth: [72.4, 126.8, 'Laptev Sea (Lena Delta, Arctic)'] },
    'Amur (Heilong Jiang)': { role: 'main', src: [53.3, 121.5, 'Shilka + Argun Confluence'], mouth: [53.1, 140.7, 'Strait of Tartary (Sea of Okhotsk)'] },
    'Red River (Hong)': { role: 'main', src: [25.4, 100.2, 'Yunnan Mountains (China)'], mouth: [20.3, 106.5, 'Gulf of Tonkin (Vietnam)'] },

    /* ---- EUROPE ---- */
    'Volga': { role: 'main', src: [57.3, 32.5, 'Valdai Hills (Russia)'], mouth: [45.8, 48.0, 'Caspian Sea (Volga Delta — Inland)'], other: { L: ['Kama'], R: ['Oka'] } },
    'Danube': { role: 'main', src: [48.0, 8.2, 'Black Forest (Germany)'], mouth: [45.2, 29.7, 'Black Sea (Danube Delta)'], other: { L: ['Tisza', 'Prut'], R: ['Inn', 'Drava', 'Sava'] } },
    'Rhine': { role: 'main', src: [46.6, 8.7, 'Swiss Alps (Graubünden)'], mouth: [51.9, 4.1, 'North Sea (Rotterdam, Netherlands)'], other: { L: ['Moselle'], R: ['Main', 'Ruhr', 'Neckar'] } },
    'Dnieper (Dnipro)': { role: 'main', src: [55.9, 33.7, 'Valdai Hills (Russia)'], mouth: [46.5, 32.3, 'Black Sea (Ukraine)'] },
    'Don': { role: 'main', src: [54.0, 38.3, 'Central Russian Upland (near Tula)'], mouth: [47.1, 39.3, 'Sea of Azov (Black Sea)'] },
    'Ural': { role: 'main', src: [54.7, 59.4, 'Southern Ural Mountains'], mouth: [46.9, 51.7, 'Caspian Sea (Kazakhstan)'] },
    'Thames': { role: 'main', src: [51.7, -2.0, 'Cotswolds (Thames Head, England)'], mouth: [51.5, 0.7, 'North Sea (Thames Estuary)'] },
    'Seine': { role: 'main', src: [47.5, 4.7, 'Langres Plateau (Burgundy, France)'], mouth: [49.4, 0.1, 'English Channel (Le Havre)'] },
    'Loire': { role: 'main', src: [44.8, 4.2, 'Massif Central (Mont Gerbier de Jonc)'], mouth: [47.3, -2.2, 'Bay of Biscay (Atlantic, Saint-Nazaire)'] },
    'Elbe': { role: 'main', src: [50.8, 15.5, 'Krkonoše Mountains (Czechia)'], mouth: [53.9, 8.7, 'North Sea (Cuxhaven, Germany)'] },
    'Oder': { role: 'main', src: [49.6, 17.5, 'Oderské vrchy (Czechia)'], mouth: [53.6, 14.6, 'Baltic Sea (Szczecin Lagoon)'] },
    'Vistula': { role: 'main', src: [49.6, 19.0, 'Carpathian / Beskid Mts (Poland)'], mouth: [54.4, 18.9, 'Baltic Sea (near Gdańsk)'] },
    'Po': { role: 'main', src: [44.7, 7.1, 'Cottian Alps (Monte Viso, Italy)'], mouth: [45.0, 12.5, 'Adriatic Sea (Po Delta)'] },
    'Rhône': { role: 'main', src: [46.6, 8.4, 'Rhône Glacier (Swiss Alps)'], mouth: [43.3, 4.8, 'Mediterranean Sea (Camargue Delta)'] },
    'Tagus (Tejo)': { role: 'main', src: [40.3, -1.7, 'Montes Universales (Spain)'], mouth: [38.7, -9.3, 'Atlantic Ocean (Lisbon, Portugal)'] },

    /* ---- AFRICA ---- */
    'Nile (White Nile)': { role: 'main', src: [-0.9, 33.2, 'Lake Victoria (Uganda / East Africa)'], mouth: [31.5, 31.0, 'Mediterranean Sea (Nile Delta, Egypt)'], other: { R: ['Atbara', 'Sobat'], D: ['Rosetta Branch', 'Damietta Branch'] } },
    'Blue Nile (Abay)': { role: 'trib', parent: 'Nile (White Nile)', bank: 'R', src: [11.6, 37.4, 'Lake Tana (Ethiopian Highlands)'], mouth: [15.6, 32.5, 'White Nile at Khartoum (Sudan)'] },
    'Congo (Zaire)': { role: 'main', src: [-11.5, 26.5, 'Katanga Plateau (Lualaba, DR Congo)'], mouth: [-6.0, 12.4, 'Atlantic Ocean (Congo Estuary)'], other: { L: ['Kasai'], R: ['Ubangi'] } },
    'Niger': { role: 'main', src: [9.1, -10.7, 'Guinea Highlands (Fouta Djallon)'], mouth: [4.4, 6.1, 'Gulf of Guinea (Niger Delta, Nigeria)'], other: { L: ['Benue'] } },
    'Zambezi': { role: 'main', src: [-11.4, 24.3, 'NW Zambia (Kalene Hills)'], mouth: [-18.9, 36.3, 'Indian Ocean (Mozambique)'] },
    'Orange': { role: 'main', src: [-29.0, 29.0, 'Drakensberg Mountains (Lesotho)'], mouth: [-28.6, 16.5, 'Atlantic Ocean (SA–Namibia border)'], other: { R: ['Vaal'] } },
    'Limpopo': { role: 'main', src: [-24.2, 26.9, 'Marico + Crocodile Confluence (SA)'], mouth: [-25.2, 33.5, 'Indian Ocean (Mozambique)'] },
    'Senegal': { role: 'main', src: [13.8, -10.8, 'Bafing + Bakoye (Fouta Djallon)'], mouth: [15.8, -16.5, 'Atlantic Ocean (Saint-Louis)'] },
    'Okavango': { role: 'main', src: [-12.7, 16.1, 'Bié Plateau (Angola)'], mouth: [-19.4, 23.0, 'Okavango Delta (Kalahari — Inland)'] },

    /* ---- NORTH AMERICA ---- */
    'Mississippi': { role: 'main', src: [47.2, -95.2, 'Lake Itasca (Minnesota, USA)'], mouth: [29.0, -89.2, 'Gulf of Mexico (Bird-foot Delta)'], other: { R: ['Arkansas', 'Red River'] } },
    'Missouri': { role: 'trib', parent: 'Mississippi', bank: 'R', src: [45.9, -111.5, 'Rocky Mountains (Three Forks, Montana)'], mouth: [38.8, -90.1, 'Mississippi near St. Louis'] },
    'Ohio': { role: 'trib', parent: 'Mississippi', bank: 'L', src: [40.4, -80.0, 'Pittsburgh (Allegheny + Monongahela)'], mouth: [37.0, -89.1, 'Mississippi at Cairo (Illinois)'], other: { L: ['Tennessee'] } },
    'Colorado': { role: 'main', src: [40.4, -105.8, 'Rocky Mountains (Colorado, USA)'], mouth: [31.9, -114.9, 'Gulf of California (Mexico)'] },
    'Rio Grande': { role: 'main', src: [37.8, -107.5, 'San Juan Mountains (Colorado)'], mouth: [25.9, -97.1, 'Gulf of Mexico (US–Mexico border)'] },
    'Columbia': { role: 'main', src: [50.3, -115.9, 'Columbia Lake (Canadian Rockies)'], mouth: [46.2, -124.0, 'Pacific Ocean (Astoria, Oregon)'], other: { L: ['Snake'] } },
    'Yukon': { role: 'main', src: [60.0, -134.8, 'British Columbia / Yukon'], mouth: [62.7, -164.8, 'Bering Sea (Yukon Delta, Alaska)'] },
    'Mackenzie': { role: 'main', src: [61.2, -117.7, 'Great Slave Lake (Canada)'], mouth: [69.3, -135.2, 'Beaufort Sea (Arctic Ocean)'] },
    'St. Lawrence': { role: 'main', src: [44.23, -76.48, 'Lake Ontario (Kingston)'], mouth: [48.65, -68.90, 'Gulf of St. Lawrence (Atlantic)'], other: { L: ['Ottawa', 'Saguenay'] } },

    /* ---- SOUTH AMERICA ---- */
    'Amazon': { role: 'main', src: [-4.4, -73.5, 'Marañón + Ucayali Confluence (Peru)'], mouth: [-0.5, -50.0, 'Atlantic Ocean (Amazon Mouth, Brazil)'], other: { L: ['Rio Negro', 'Japurá'], R: ['Tapajós', 'Xingu', 'Purus'] } },
    'Madeira': { role: 'trib', parent: 'Amazon', bank: 'R', src: [-10.4, -65.4, 'Mamoré + Beni Confluence (Bolivia–Brazil)'], mouth: [-3.3, -58.7, 'Amazon east of Manaus (Brazil)'] },
    'Paraná': { role: 'main', src: [-19.9, -51.0, 'Paranaíba + Grande Confluence (Brazil)'], mouth: [-34.0, -58.4, 'Río de la Plata (Atlantic, Argentina)'], anchor: [-26.8, -55.4], other: { R: ['Paraguay'], L: ['Iguaçu'] } },
    'Orinoco': { role: 'main', src: [2.3, -63.4, 'Parima Highlands (Venezuela)'], mouth: [8.8, -60.6, 'Atlantic Ocean (Orinoco Delta)'], other: { R: ['Caroní (Angel Falls)'] } },
    'São Francisco': { role: 'main', src: [-20.2, -46.4, 'Serra da Canastra (Minas Gerais)'], mouth: [-10.5, -36.4, 'Atlantic Ocean (NE Brazil)'] },
    'Magdalena': { role: 'main', src: [1.9, -76.5, 'Colombian Andes (Huila)'], mouth: [11.1, -74.8, 'Caribbean Sea (Barranquilla)'] },

    /* ---- OCEANIA ---- */
    'Murray': { role: 'main', src: [-36.6, 148.2, 'Australian Alps (Snowy Mountains)'], mouth: [-35.6, 138.9, 'Southern Ocean (South Australia)'], other: { R: ['Murrumbidgee'] } },
    'Darling': { role: 'trib', parent: 'Murray', bank: 'R', src: [-30.0, 148.1, 'Barwon / Great Dividing Range (NSW)'], mouth: [-34.1, 141.9, 'Murray at Wentworth (NSW)'] }
  }
};
