// দেশ-বিদেশ — মুদ্রা, রাজধানী, সংসদ ও কক্ষ, ডাকনাম, জাতীয় প্রতীক, বিশ্বের বৃহত্তম/দীর্ঘতম (অবস্থান GeoOnline ম্যাপে)
export default [
  {
    id: 'currency', t: 'বিভিন্ন দেশের মুদ্রা', icon: '💱', h: ['দেশ', 'মুদ্রা'],
    q: '{a}-এর মুদ্রার নাম কী?', r: 'কোন দেশের মুদ্রা {b}?',
    d: `Japan|Yen
China|Renminbi (Yuan)
USA|US Dollar
United Kingdom|Pound Sterling
Russia|Rouble
Bangladesh|Taka
Pakistan|Pakistani Rupee
Nepal|Nepalese Rupee
Bhutan|Ngultrum
Sri Lanka|Sri Lankan Rupee
Maldives|Rufiyaa
Myanmar|Kyat
Afghanistan|Afghani
Thailand|Baht
Malaysia|Ringgit
Indonesia|Rupiah
Philippines|Peso
Vietnam|Dong
South Korea|Won
Cambodia|Riel
Laos|Kip
Iran|Rial
Iraq|Dinar
Saudi Arabia|Riyal
UAE|Dirham
Israel|Shekel
Turkey|Lira
Egypt|Egyptian Pound
South Africa|Rand
Nigeria|Naira
Kenya|Shilling
Ghana|Cedi
Ethiopia|Birr
Botswana|Pula
Zambia|Kwacha
Angola|Kwanza
Brazil|Real
Mexico|Peso
Venezuela|Bolivar
Peru|Sol
Guatemala|Quetzal
Costa Rica|Colon
Paraguay|Guarani
Germany, France, Italy|Euro
Switzerland|Swiss Franc
Poland|Zloty
Sweden|Krona
Norway|Krone
Hungary|Forint
Czech Republic|Koruna
Ukraine|Hryvnia
Kazakhstan|Tenge
Mongolia|Tugrik
Georgia|Lari
Armenia|Dram
Australia|Australian Dollar
Canada|Canadian Dollar
Papua New Guinea|Kina
Singapore|Singapore Dollar`,
  },
  {
    id: 'parliaments', t: 'বিভিন্ন দেশের সংসদ', icon: '🏛️', h: ['দেশ', 'সংসদের নাম'],
    q: '{a}-এর সংসদের নাম কী?', r: '"{b}" কোন দেশের সংসদ?',
    d: `India|Sansad (Parliament)|দ্বিকক্ষ: রাজ্যসভা (উচ্চকক্ষ) ও লোকসভা (নিম্নকক্ষ)
USA|Congress|দ্বিকক্ষ: Senate (উচ্চ) ও House of Representatives (নিম্ন)
United Kingdom|Parliament|দ্বিকক্ষ: House of Lords (উচ্চ) ও House of Commons (নিম্ন)
Canada|Parliament of Canada|দ্বিকক্ষ: Senate (উচ্চ) ও House of Commons (নিম্ন)
Australia|Parliament of Australia|দ্বিকক্ষ: Senate (উচ্চ) ও House of Representatives (নিম্ন)
France|Parlement|দ্বিকক্ষ: Senate (উচ্চ) ও National Assembly (নিম্ন)
Germany|Bundestag|জাতীয় সংসদ Bundestag; রাজ্যগুলির প্রতিনিধি কক্ষ Bundesrat (উচ্চকক্ষের মতো)
Italy|Parlamento|দ্বিকক্ষ: Senate of the Republic (উচ্চ) ও Chamber of Deputies (নিম্ন)
Japan|National Diet|দ্বিকক্ষ: House of Councillors (উচ্চ) ও House of Representatives (নিম্ন)
Russia|Federal Assembly|দ্বিকক্ষ: Federation Council (উচ্চ) ও State Duma (নিম্ন)
China|National People's Congress|এককক্ষবিশিষ্ট
South Korea|National Assembly (Gukhoe)|এককক্ষবিশিষ্ট
Indonesia|People's Consultative Assembly (MPR)|Regional Representative Council (DPD, উচ্চ) ও People's Representative Council (DPR, নিম্ন)
Brazil|National Congress|দ্বিকক্ষ: Federal Senate (উচ্চ) ও Chamber of Deputies (নিম্ন)
Argentina|National Congress of Argentina|দ্বিকক্ষ: Senate (উচ্চ) ও Chamber of Deputies (নিম্ন)
Mexico|Congress of the Union|দ্বিকক্ষ: Senate (উচ্চ) ও Chamber of Deputies (নিম্ন)
South Africa|Parliament of South Africa|দ্বিকক্ষ: National Council of Provinces (উচ্চ) ও National Assembly (নিম্ন)
Saudi Arabia|Majlis al-Shura (Consultative Assembly)|এককক্ষবিশিষ্ট; সদস্যরা রাজা মনোনীত
Turkey|Grand National Assembly|এককক্ষবিশিষ্ট
Egypt|Parliament of Egypt|দ্বিকক্ষ: Senate (উচ্চ, ২০২০ থেকে) ও House of Representatives (নিম্ন)
Ethiopia|Federal Parliamentary Assembly|দ্বিকক্ষ: House of Federation (উচ্চ) ও House of Peoples' Representatives (নিম্ন)
Iran|Majlis (Islamic Consultative Assembly)|এককক্ষবিশিষ্ট
UAE|Federal National Council|এককক্ষবিশিষ্ট
Afghanistan|২০২১ থেকে নির্বাচিত সংসদ নেই|তালিবান শাসনে আগের National Assembly ভেঙে যায় (উচ্চ Meshrano Jirga, নিম্ন Wolesi Jirga)|Majlis-e-Shoora;Jatiya Sangsad;Pyidaungsu Hluttaw
Bangladesh|Jatiya Sangsad|এককক্ষবিশিষ্ট (৩৫০ আসন); জুলাই সনদের দ্বিকক্ষ প্রস্তাব এখনো (নভেম্বর ২০২৬) কার্যকর হয়নি
Pakistan|Majlis-e-Shoora (Parliament)|দ্বিকক্ষ: Senate (উচ্চ) ও National Assembly (নিম্ন)
Nepal|Sangheey Sansad (Federal Parliament)|দ্বিকক্ষ: Rastriya Sabha / National Assembly (উচ্চ) ও Pratinidhi Sabha / House of Representatives (নিম্ন)
Bhutan|Chi Tshog|দ্বিকক্ষ: National Council (Gyelyong Tshogde, উচ্চ) ও National Assembly (Gyelyong Tshogdu, নিম্ন)
Sri Lanka|Parliament of Sri Lanka|এককক্ষবিশিষ্ট
Maldives|People's Majlis|এককক্ষবিশিষ্ট
Myanmar|Pyidaungsu Hluttaw|দ্বিকক্ষ: Amyotha Hluttaw (উচ্চ) ও Pyithu Hluttaw (নিম্ন); মার্চ ২০২৬-এ ৫ বছর পর আবার বসে
Malaysia|Parlimen (Parliament)|দ্বিকক্ষ: Dewan Negara (উচ্চ) ও Dewan Rakyat (নিম্ন)
Thailand|National Assembly of Thailand|দ্বিকক্ষ: Senate (উচ্চ) ও House of Representatives (নিম্ন)
Singapore|Parliament of Singapore|এককক্ষবিশিষ্ট
Philippines|Congress of the Philippines|দ্বিকক্ষ: Senate (উচ্চ) ও House of Representatives (নিম্ন)
Vietnam|National Assembly (Quoc Hoi)|এককক্ষবিশিষ্ট
Israel|Knesset|এককক্ষবিশিষ্ট
Mongolia|State Great Khural|এককক্ষবিশিষ্ট
Switzerland|Federal Assembly|দ্বিকক্ষ: Council of States (উচ্চ) ও National Council (নিম্ন)
Spain|Cortes Generales|দ্বিকক্ষ: Senate (উচ্চ) ও Congress of Deputies (নিম্ন)
Netherlands|States General|দ্বিকক্ষ: Eerste Kamer / Senate (উচ্চ) ও Tweede Kamer / House of Representatives (নিম্ন)
Ireland|Oireachtas|দ্বিকক্ষ: Seanad Eireann (উচ্চ) ও Dail Eireann (নিম্ন)
Poland|Sejm ও Senat|Sejm নিম্নকক্ষ, Senat উচ্চকক্ষ
Sweden|Riksdag|এককক্ষবিশিষ্ট
Norway|Storting|এককক্ষবিশিষ্ট
Denmark|Folketing|এককক্ষবিশিষ্ট
Finland|Eduskunta|এককক্ষবিশিষ্ট
Iceland|Althing|এককক্ষবিশিষ্ট; প্রাচীনতম সংসদগুলির একটি (৯৩০ খ্রি.)
Ukraine|Verkhovna Rada|এককক্ষবিশিষ্ট
New Zealand|Parliament of New Zealand|এককক্ষবিশিষ্ট (House of Representatives)
Kenya|Parliament of Kenya|দ্বিকক্ষ: Senate (উচ্চ) ও National Assembly (নিম্ন)
Nigeria|National Assembly of Nigeria|দ্বিকক্ষ: Senate (উচ্চ) ও House of Representatives (নিম্ন)
Estonia|Riigikogu|এককক্ষবিশিষ্ট
Lithuania|Seimas|এককক্ষবিশিষ্ট
Croatia|Sabor|এককক্ষবিশিষ্ট
Isle of Man|Tynwald|ব্রিটিশ ক্রাউন ডিপেন্ডেন্সি; House of Keys ও Legislative Council`,
  },
  {
    id: 'parl-houses', t: 'সংসদের উচ্চকক্ষ ও নিম্নকক্ষ', icon: '⚖️', h: ['দেশ · কক্ষ', 'নাম'], norev: true,
    q: '{a}-এর নাম কী?',
    d: `India · উচ্চকক্ষ|Rajya Sabha|Council of States
India · নিম্নকক্ষ|Lok Sabha|House of the People
USA · উচ্চকক্ষ|Senate
USA · নিম্নকক্ষ|House of Representatives
United Kingdom · উচ্চকক্ষ|House of Lords
United Kingdom · নিম্নকক্ষ|House of Commons
Canada · উচ্চকক্ষ|Senate
Canada · নিম্নকক্ষ|House of Commons
Australia · উচ্চকক্ষ|Senate
Australia · নিম্নকক্ষ|House of Representatives
France · উচ্চকক্ষ|Senate
France · নিম্নকক্ষ|National Assembly
Germany · রাজ্যগুলির কক্ষ (উচ্চ)|Bundesrat
Germany · জাতীয় সংসদ (নিম্ন)|Bundestag
Italy · উচ্চকক্ষ|Senate of the Republic
Italy · নিম্নকক্ষ|Chamber of Deputies
Japan · উচ্চকক্ষ|House of Councillors
Japan · নিম্নকক্ষ|House of Representatives
Russia · উচ্চকক্ষ|Federation Council
Russia · নিম্নকক্ষ|State Duma
Indonesia · উচ্চকক্ষ|Regional Representative Council (DPD)|Dewan Perwakilan Daerah
Indonesia · নিম্নকক্ষ|People's Representative Council (DPR)
Brazil · উচ্চকক্ষ|Federal Senate
Brazil · নিম্নকক্ষ|Chamber of Deputies
Argentina · উচ্চকক্ষ|Senate
Argentina · নিম্নকক্ষ|Chamber of Deputies
Mexico · উচ্চকক্ষ|Senate
Mexico · নিম্নকক্ষ|Chamber of Deputies
South Africa · উচ্চকক্ষ|National Council of Provinces
South Africa · নিম্নকক্ষ|National Assembly
Egypt · উচ্চকক্ষ|Senate
Egypt · নিম্নকক্ষ|House of Representatives
Ethiopia · উচ্চকক্ষ|House of Federation
Ethiopia · নিম্নকক্ষ|House of Peoples' Representatives
Pakistan · উচ্চকক্ষ|Senate
Pakistan · নিম্নকক্ষ|National Assembly
Nepal · উচ্চকক্ষ|Rastriya Sabha|National Assembly
Nepal · নিম্নকক্ষ|Pratinidhi Sabha|House of Representatives
Bhutan · উচ্চকক্ষ|Gyelyong Tshogde|National Council
Bhutan · নিম্নকক্ষ|Gyelyong Tshogdu|National Assembly
Myanmar · উচ্চকক্ষ|Amyotha Hluttaw|House of Nationalities
Myanmar · নিম্নকক্ষ|Pyithu Hluttaw|House of Representatives
Malaysia · উচ্চকক্ষ|Dewan Negara
Malaysia · নিম্নকক্ষ|Dewan Rakyat
Thailand · উচ্চকক্ষ|Senate
Thailand · নিম্নকক্ষ|House of Representatives
Philippines · উচ্চকক্ষ|Senate
Philippines · নিম্নকক্ষ|House of Representatives
Switzerland · উচ্চকক্ষ|Council of States
Switzerland · নিম্নকক্ষ|National Council
Spain · উচ্চকক্ষ|Senate
Spain · নিম্নকক্ষ|Congress of Deputies
Netherlands · উচ্চকক্ষ|Eerste Kamer|Senate
Netherlands · নিম্নকক্ষ|Tweede Kamer|House of Representatives
Ireland · উচ্চকক্ষ|Seanad Eireann
Ireland · নিম্নকক্ষ|Dail Eireann
Poland · উচ্চকক্ষ|Senate|পোলিশে Senat
Poland · নিম্নকক্ষ|Sejm
Kenya · উচ্চকক্ষ|Senate
Kenya · নিম্নকক্ষ|National Assembly
Nigeria · উচ্চকক্ষ|Senate
Nigeria · নিম্নকক্ষ|House of Representatives`,
  },
  {
    id: 'sobriquet-india', t: 'ভারতের স্থানের ডাকনাম', icon: '🏙️', h: ['ডাকনাম', 'স্থান'],
    q: '"{a}" নামে কোন স্থান পরিচিত?', r: '{b}-এর ডাকনাম কী?',
    d: `City of Joy|Kolkata
City of Palaces|Kolkata
Pink City|Jaipur
Blue City|Jodhpur
Golden City|Jaisalmer
City of Lakes|Udaipur
Garden City / Silicon Valley of India|Bengaluru
Manchester of India|Ahmedabad
Manchester of South India|Coimbatore
City of Pearls|Hyderabad
City of Nawabs|Lucknow
Temple City of India|Bhubaneswar
Scotland of the East|Shillong
Venice of the East|Alappuzha
God's Own Country|Kerala
Steel City|Jamshedpur
Coal Capital of India|Dhanbad
Orange City|Nagpur
Diamond City|Surat
Detroit of India|Chennai
Oxford of the East|Pune
Dakshin Ganga|Godavari
Sorrow of Bengal|Damodar
Sorrow of Bihar|Kosi
Land of Five Rivers|Punjab
Land of the Rising Sun (ভারত)|Arunachal Pradesh
Abode of Clouds|Meghalaya
Heaven on Earth|Kashmir
Twin Cities|Hyderabad-Secunderabad`,
  },
  {
    id: 'sobriquet-world', t: 'বিশ্বের স্থানের ডাকনাম', icon: '🗽', h: ['ডাকনাম', 'স্থান'],
    q: '"{a}" নামে কোন স্থান পরিচিত?', r: '{b}-এর ডাকনাম কী?',
    d: `Land of the Rising Sun|Japan
Land of the Midnight Sun|Norway
Land of a Thousand Lakes|Finland
Land of White Elephants|Thailand
Land of the Thunder Dragon|Bhutan
Land of Golden Pagodas|Myanmar
Land of Kangaroos|Australia
Land of Maple|Canada
Land of Cakes|Scotland
Hermit Kingdom|Korea
Roof of the World|Pamir Plateau
Big Apple|New York
Eternal City|Rome
Windy City|Chicago
City of Light|Paris
City of the Golden Gate|San Francisco
Quaker City|Philadelphia
Granite City|Aberdeen
Forbidden City|Lhasa
Gift of the Nile|Egypt
Sugar Bowl of the World|Cuba
Emerald Isle|Ireland
Dark Continent|Africa
Cockpit of Europe|Belgium
Playground of Europe|Switzerland
Sick Man of Europe|Turkey (Ottoman Empire)
Island of Cloves|Zanzibar
Herring Pond|Atlantic Ocean
Holy Land|Palestine`,
  },
  {
    id: 'nat-animals', t: 'বিভিন্ন দেশের জাতীয় প্রতীক', icon: '🐼', h: ['দেশ · প্রতীক', 'উত্তর'],
    q: '{a} কী?', r: '"{b}" — কার জাতীয় প্রতীক?',
    d: `Australia · জাতীয় পশু|Kangaroo
China · জাতীয় পশু|Giant Panda
USA · জাতীয় পাখি|Bald Eagle
Bangladesh · জাতীয় পশু|Royal Bengal Tiger
Pakistan · জাতীয় পশু|Markhor
Nepal · জাতীয় পশু|Cow
Canada · জাতীয় পশু|Beaver
New Zealand · জাতীয় পাখি|Kiwi
Scotland · জাতীয় পশু|Unicorn
Russia · জাতীয় পশু|Brown Bear
South Africa · জাতীয় পশু|Springbok
England · জাতীয় পশু|Lion
Netherlands · জাতীয় ফুল|Tulip
England · জাতীয় ফুল|Rose
Canada · জাতীয় প্রতীক|Maple Leaf
Bangladesh · জাতীয় ফুল|Water Lily (শাপলা)
Pakistan · জাতীয় ফুল|Jasmine`,
  },
  {
    id: 'capitals', t: 'বিভিন্ন দেশের রাজধানী', icon: '🏙️', h: ['দেশ', 'রাজধানী'],
    q: '{a}-এর রাজধানী কোথায়?', r: '{b} কোন দেশের রাজধানী?',
    d: `Afghanistan|Kabul
Pakistan|Islamabad|১৯৬০-এর দশকে করাচি থেকে সরানো
Nepal|Kathmandu
Bhutan|Thimphu
Bangladesh|Dhaka
Myanmar|Naypyidaw|২০০৫-০৬-এ ইয়াঙ্গন থেকে সরানো
Sri Lanka|Sri Jayawardenepura Kotte|আইনসভার রাজধানী; বাণিজ্যিক রাজধানী কলম্বো
Maldives|Male
China|Beijing
Japan|Tokyo
South Korea|Seoul
North Korea|Pyongyang
Mongolia|Ulaanbaatar
Thailand|Bangkok
Vietnam|Hanoi
Cambodia|Phnom Penh
Laos|Vientiane
Malaysia|Kuala Lumpur|প্রশাসনিক কেন্দ্র পুত্রজায়া
Indonesia|Jakarta|নুসান্তারায় স্থানান্তরের রাষ্ট্রপতি-ডিক্রি এখনো (নভেম্বর ২০২৬) জারি হয়নি
Philippines|Manila
Singapore|Singapore
Iran|Tehran
Iraq|Baghdad
Saudi Arabia|Riyadh
UAE|Abu Dhabi
Qatar|Doha
Turkey|Ankara
Kazakhstan|Astana|২০১৯-২০২২-এ নাম ছিল নুর-সুলতান
Uzbekistan|Tashkent
Russia|Moscow
Ukraine|Kyiv
United Kingdom|London
France|Paris
Germany|Berlin
Italy|Rome
Spain|Madrid
Portugal|Lisbon
Netherlands|Amsterdam|সংবিধান অনুযায়ী রাজধানী; সরকার ও সংসদ দ্য হেগে
Belgium|Brussels
Switzerland|Bern|"ফেডারেল শহর"
Austria|Vienna
Poland|Warsaw
Sweden|Stockholm
Norway|Oslo
Denmark|Copenhagen
Finland|Helsinki
Greece|Athens
Egypt|Cairo
Ethiopia|Addis Ababa
Kenya|Nairobi
Nigeria|Abuja|১৯৯১-এ লাগোস থেকে সরানো
South Africa|Pretoria (প্রশাসনিক)|আইনসভা কেপ টাউনে, বিচারবিভাগ ব্লুমফন্টেইনে
Tanzania|Dodoma
Ivory Coast (Cote d'Ivoire)|Yamoussoukro|প্রশাসনিক কেন্দ্র আবিদজান
USA|Washington, D.C.
Canada|Ottawa
Mexico|Mexico City
Brazil|Brasilia|১৯৬০-এ রিও দে জেনেইরো থেকে সরানো
Argentina|Buenos Aires
Bolivia|Sucre (সাংবিধানিক)|সরকারের আসন লা পাজ
Chile|Santiago
Peru|Lima
Cuba|Havana
Australia|Canberra
New Zealand|Wellington
Fiji|Suva`,
  },
  {
    id: 'superlatives-world', t: 'বিশ্বে বৃহত্তম, দীর্ঘতম, উচ্চতম', icon: '🌎', h: ['প্রশ্ন', 'উত্তর'], norev: true,
    q: 'বিশ্বের {a} কোনটি?',
    d: `বৃহত্তম মহাসাগর|Pacific Ocean||Atlantic Ocean;Indian Ocean;Arctic Ocean
ক্ষুদ্রতম মহাসাগর|Arctic Ocean||Indian Ocean;Southern Ocean;Atlantic Ocean
বৃহত্তম মহাদেশ|Asia||Africa;North America;Europe
ক্ষুদ্রতম মহাদেশ|Australia (Oceania)||Europe;Antarctica;South America
আয়তনে বৃহত্তম দেশ|Russia||Canada;China;USA
আয়তনে ক্ষুদ্রতম দেশ|Vatican City||Monaco;San Marino;Nauru
জনসংখ্যায় বৃহত্তম দেশ|India|২০২৩-এ চিনকে ছাড়িয়ে (রাষ্ট্রসংঘের হিসাব)|China;USA;Indonesia
দীর্ঘতম নদী|Nile||Amazon;Yangtze;Mississippi
জলপ্রবাহে বৃহত্তম নদী|Amazon||Nile;Congo;Ganga
উচ্চতম শৃঙ্গ|Mount Everest|৮৮৪৮.৮৬ মি (২০২০-এ নেপাল-চিনের যৌথ পরিমাপ)|K2;Kangchenjunga;Lhotse
গভীরতম বিন্দু|Challenger Deep (Mariana Trench)|প্রশান্ত মহাসাগর|Tonga Trench;Puerto Rico Trench;Java Trench
বৃহত্তম উষ্ণ মরুভূমি|Sahara||Arabian Desert;Gobi;Kalahari
বৃহত্তম দ্বীপ|Greenland||New Guinea;Borneo;Madagascar
বৃহত্তম দ্বীপপুঞ্জ রাষ্ট্র|Indonesia||Philippines;Japan;Maldives
বৃহত্তম হ্রদ|Caspian Sea||Lake Superior;Lake Victoria;Lake Baikal
গভীরতম হ্রদ|Lake Baikal|রাশিয়া|Lake Tanganyika;Caspian Sea;Lake Superior
আয়তনে বৃহত্তম মিঠা জলের হ্রদ|Lake Superior||Lake Victoria;Lake Baikal;Lake Huron
উচ্চতম জলপ্রপাত|Angel Falls|ভেনেজুয়েলা|Niagara Falls;Victoria Falls;Iguazu Falls
দীর্ঘতম পর্বতশ্রেণি (স্থলভাগে)|Andes||Himalayas;Rockies;Alps
উচ্চতম মালভূমি|Tibetan Plateau||Deccan Plateau;Colorado Plateau;Bolivian Plateau
বৃহত্তম প্রবাল প্রাচীর|Great Barrier Reef|অস্ট্রেলিয়া|Belize Barrier Reef;Red Sea Coral Reef;Andaman Reef
বৃহত্তম উপসাগর|Bay of Bengal||Hudson Bay;Bay of Biscay;Persian Gulf
বৃহত্তম বৃষ্টি-অরণ্য|Amazon Rainforest||Congo Rainforest;Daintree Rainforest;Sundarbans
বৃহত্তম ব-দ্বীপ|Ganga-Brahmaputra Delta (Sundarbans)||Nile Delta;Mississippi Delta;Mekong Delta
উচ্চতম ভবন|Burj Khalifa|দুবাই, ৮২৮ মি|Shanghai Tower;Merdeka 118;Taipei 101
দীর্ঘতম রেলপথ|Trans-Siberian Railway||Canadian Pacific Railway;Qinghai-Tibet Railway;Indian Pacific
দীর্ঘতম প্রাচীর|Great Wall of China||Hadrian's Wall;Berlin Wall;Walls of Constantinople`,
  },
];
