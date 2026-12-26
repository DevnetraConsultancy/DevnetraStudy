/* GeoOnline language layer: English / বাংলা. English is the default; the choice is shared with Sentinel ('sentinel-lang'). */
(function () {
  var KEY = 'sentinel-lang', lang = 'en';
  try {
    var asked = new URLSearchParams(location.search).get('lang'), saved = localStorage.getItem(KEY);
    lang = asked === 'en' || asked === 'bn' ? asked : saved === 'bn' ? 'bn' : 'en';
  } catch (e) {}
  document.documentElement.lang = lang;

  // Reference names drawn on the map and listed in the region filter. Item names stay English in the data, because saved progress is keyed by them; only what is shown is translated.
  var BN = {
    // states and union territories
    'Andaman & Nicobar Islands': 'আন্দামান ও নিকোবর', 'Andaman & Nicobar Is.': 'আন্দামান ও নিকোবর', 'Andhra Pradesh': 'অন্ধ্রপ্রদেশ', 'Arunachal Pradesh': 'অরুণাচল প্রদেশ', 'Assam': 'অসম', 'Bihar': 'বিহার', 'Chandigarh': 'চণ্ডীগড়', 'Chhattisgarh': 'ছত্তিশগড়',
    'Dadra & Nagar Haveli and Daman & Diu': 'দাদরা ও নগর হাভেলি এবং দমন ও দিউ', 'DNH & DD': 'দাদরা-নগর হাভেলি ও দমন-দিউ', 'Delhi': 'দিল্লি', 'Delhi (NCT)': 'দিল্লি', 'Goa': 'গোয়া', 'Gujarat': 'গুজরাট', 'Haryana': 'হরিয়ানা', 'Himachal Pradesh': 'হিমাচল প্রদেশ',
    'Jammu & Kashmir': 'জম্মু ও কাশ্মীর', 'Jharkhand': 'ঝাড়খণ্ড', 'Karnataka': 'কর্ণাটক', 'Kerala': 'কেরল', 'Ladakh': 'লাদাখ', 'Lakshadweep': 'লাক্ষাদ্বীপ', 'Madhya Pradesh': 'মধ্যপ্রদেশ', 'Maharashtra': 'মহারাষ্ট্র', 'Manipur': 'মণিপুর', 'Meghalaya': 'মেঘালয়',
    'Mizoram': 'মিজোরাম', 'Nagaland': 'নাগাল্যান্ড', 'Odisha': 'ওড়িশা', 'Puducherry': 'পুদুচেরি', 'Punjab': 'পাঞ্জাব', 'Rajasthan': 'রাজস্থান', 'Sikkim': 'সিকিম', 'Tamil Nadu': 'তামিলনাড়ু', 'Telangana': 'তেলেঙ্গানা', 'Tripura': 'ত্রিপুরা', 'Uttar Pradesh': 'উত্তরপ্রদেশ',
    'Uttarakhand': 'উত্তরাখণ্ড', 'West Bengal': 'পশ্চিমবঙ্গ',
    // continents, zones
    'Asia': 'এশিয়া', 'Africa': 'আফ্রিকা', 'Europe': 'ইউরোপ', 'North America': 'উত্তর আমেরিকা', 'South America': 'দক্ষিণ আমেরিকা', 'Oceania': 'ওশিয়ানিয়া', 'Antarctica': 'অ্যান্টার্কটিকা',
    'Northern': 'উত্তরাঞ্চল', 'Central': 'মধ্যাঞ্চল', 'Eastern': 'পূর্বাঞ্চল', 'Western': 'পশ্চিমাঞ্চল', 'Southern': 'দক্ষিণাঞ্চল', 'North-Eastern': 'উত্তর-পূর্বাঞ্চল', 'Islands': 'দ্বীপপুঞ্জ',
    // oceans and seas
    'Pacific Ocean': 'প্রশান্ত মহাসাগর', 'Atlantic Ocean': 'আটলান্টিক মহাসাগর', 'Indian Ocean': 'ভারত মহাসাগর', 'Arctic Ocean': 'উত্তর মহাসাগর', 'Southern Ocean': 'দক্ষিণ মহাসাগর', 'Arabian Sea': 'আরব সাগর', 'Bay of Bengal': 'বঙ্গোপসাগর', 'Laccadive Sea': 'লাক্ষাদ্বীপ সাগর',
    'Andaman Sea': 'আন্দামান সাগর', 'Gulf of Mannar': 'মান্নার উপসাগর', 'Gulf of Khambhat': 'খাম্বাত উপসাগর', 'Gulf of Kutch': 'কচ্ছ উপসাগর', 'Palk Strait': 'পক প্রণালী', 'South China Sea': 'দক্ষিণ চীন সাগর', 'Mediterranean Sea': 'ভূমধ্যসাগর', 'Red Sea': 'লোহিত সাগর',
    'Persian Gulf': 'পারস্য উপসাগর', 'Caspian Sea': 'কাস্পিয়ান সাগর', 'Black Sea': 'কৃষ্ণসাগর', 'Gulf of Mexico': 'মেক্সিকো উপসাগর', 'Caribbean Sea': 'ক্যারিবিয়ান সাগর', 'Sea of Japan': 'জাপান সাগর', 'North Sea': 'উত্তর সাগর', 'Gulf of Aden': 'এডেন উপসাগর',
    'Coral Sea': 'প্রবাল সাগর', 'Tasman Sea': 'তাসমান সাগর', 'Bering Sea': 'বেরিং সাগর', 'Baltic Sea': 'বাল্টিক সাগর',
    // countries
    'India': 'ভারত', 'Nepal': 'নেপাল', 'China': 'চীন', 'Pakistan': 'পাকিস্তান', 'Bangladesh': 'বাংলাদেশ', 'Bhutan': 'ভুটান', 'Myanmar': 'মায়ানমার', 'Sri Lanka': 'শ্রীলঙ্কা', 'Maldives': 'মালদ্বীপ', 'Afghanistan': 'আফগানিস্তান', 'Iran': 'ইরান', 'Iraq': 'ইরাক', 'Turkey': 'তুরস্ক',
    'Syria': 'সিরিয়া', 'Israel': 'ইজরায়েল', 'Jordan': 'জর্ডন', 'Palestine': 'প্যালেস্টাইন', 'Lebanon': 'লেবানন', 'Saudi Arabia': 'সৌদি আরব', 'Yemen': 'ইয়েমেন', 'Oman': 'ওমান', 'United Arab Emirates': 'সংযুক্ত আরব আমিরশাহি', 'Qatar': 'কাতার', 'Kuwait': 'কুয়েত', 'Bahrain': 'বাহরিন',
    'Uzbekistan': 'উজবেকিস্তান', 'Tajikistan': 'তাজিকিস্তান', 'Turkmenistan': 'তুর্কমেনিস্তান', 'Kazakhstan': 'কাজাখস্তান', 'Kyrgyzstan': 'কিরগিজস্তান', 'Mongolia': 'মঙ্গোলিয়া', 'Russia': 'রাশিয়া', 'Japan': 'জাপান', 'South Korea': 'দক্ষিণ কোরিয়া', 'Republic of Korea': 'দক্ষিণ কোরিয়া',
    'North Korea': 'উত্তর কোরিয়া', 'Dem. Rep. Korea': 'উত্তর কোরিয়া', 'Taiwan': 'তাইওয়ান', 'Hong Kong': 'হংকং', 'Laos': 'লাওস', 'Thailand': 'থাইল্যান্ড', 'Cambodia': 'কম্বোডিয়া', 'Vietnam': 'ভিয়েতনাম', 'Malaysia': 'মালয়েশিয়া', 'Singapore': 'সিঙ্গাপুর', 'Indonesia': 'ইন্দোনেশিয়া',
    'Philippines': 'ফিলিপিন্স', 'Brunei': 'ব্রুনেই', 'Timor-Leste': 'পূর্ব তিমুর', 'Azerbaijan': 'আজারবাইজান', 'Armenia': 'আর্মেনিয়া', 'Georgia': 'জর্জিয়া', 'Cyprus': 'সাইপ্রাস',
    'Canada': 'কানাডা', 'United States of America': 'মার্কিন যুক্তরাষ্ট্র', 'United States': 'মার্কিন যুক্তরাষ্ট্র', 'Mexico': 'মেক্সিকো', 'Guatemala': 'গুয়াতেমালা', 'Belize': 'বেলিজ', 'Honduras': 'হন্ডুরাস', 'El Salvador': 'এল সালভাদর', 'Nicaragua': 'নিকারাগুয়া', 'Costa Rica': 'কোস্টারিকা', 'Panama': 'পানামা',
    'Cuba': 'কিউবা', 'Jamaica': 'জামাইকা', 'Haiti': 'হাইতি', 'Dominican Rep.': 'ডোমিনিকান প্রজাতন্ত্র', 'Bahamas': 'বাহামা', 'Barbados': 'বার্বাডোজ', 'Trinidad and Tobago': 'ত্রিনিদাদ ও টোবাগো', 'Greenland': 'গ্রিনল্যান্ড', 'Puerto Rico': 'পুয়ের্তো রিকো',
    'Brazil': 'ব্রাজিল', 'Colombia': 'কলম্বিয়া', 'Peru': 'পেরু', 'Bolivia': 'বলিভিয়া', 'Paraguay': 'প্যারাগুয়ে', 'Argentina': 'আর্জেন্টিনা', 'Venezuela': 'ভেনেজুয়েলা', 'Chile': 'চিলি', 'Uruguay': 'উরুগুয়ে', 'Ecuador': 'ইকুয়েডর', 'Guyana': 'গায়ানা', 'Suriname': 'সুরিনাম', 'Falkland Is.': 'ফকল্যান্ড দ্বীপপুঞ্জ',
    'United Kingdom': 'যুক্তরাজ্য', 'Ireland': 'আয়ারল্যান্ড', 'France': 'ফ্রান্স', 'Germany': 'জার্মানি', 'Italy': 'ইতালি', 'Spain': 'স্পেন', 'Portugal': 'পর্তুগাল', 'Netherlands': 'নেদারল্যান্ডস', 'Belgium': 'বেলজিয়াম', 'Luxembourg': 'লুক্সেমবার্গ', 'Switzerland': 'সুইজারল্যান্ড', 'Austria': 'অস্ট্রিয়া',
    'Liechtenstein': 'লিশটেনস্টাইন', 'Denmark': 'ডেনমার্ক', 'Norway': 'নরওয়ে', 'Sweden': 'সুইডেন', 'Finland': 'ফিনল্যান্ড', 'Iceland': 'আইসল্যান্ড', 'Poland': 'পোল্যান্ড', 'Czechia': 'চেকিয়া', 'Slovakia': 'স্লোভাকিয়া', 'Hungary': 'হাঙ্গেরি', 'Romania': 'রোমানিয়া', 'Bulgaria': 'বুলগেরিয়া', 'Greece': 'গ্রিস',
    'Albania': 'আলবানিয়া', 'North Macedonia': 'উত্তর ম্যাসিডোনিয়া', 'Serbia': 'সার্বিয়া', 'Montenegro': 'মন্টেনেগ্রো', 'Bosnia and Herz.': 'বসনিয়া ও হার্জেগোভিনা', 'Croatia': 'ক্রোয়েশিয়া', 'Slovenia': 'স্লোভেনিয়া', 'Kosovo': 'কসোভো', 'Ukraine': 'ইউক্রেন', 'Belarus': 'বেলারুশ', 'Moldova': 'মলদোভা',
    'Lithuania': 'লিথুয়ানিয়া', 'Latvia': 'লাটভিয়া', 'Estonia': 'এস্তোনিয়া', 'Malta': 'মাল্টা', 'Monaco': 'মোনাকো', 'Vatican': 'ভ্যাটিকান', 'San Marino': 'সান মারিনো', 'Andorra': 'অ্যান্ডোরা',
    'Egypt': 'মিশর', 'Libya': 'লিবিয়া', 'Tunisia': 'তিউনিশিয়া', 'Algeria': 'আলজেরিয়া', 'Morocco': 'মরক্কো', 'W. Sahara': 'পশ্চিম সাহারা', 'Mauritania': 'মৌরিতানিয়া', 'Mali': 'মালি', 'Niger': 'নাইজার', 'Chad': 'চাদ', 'Sudan': 'সুদান', 'S. Sudan': 'দক্ষিণ সুদান', 'Eritrea': 'ইরিত্রিয়া', 'Djibouti': 'জিবুতি',
    'Ethiopia': 'ইথিওপিয়া', 'Somalia': 'সোমালিয়া', 'Somaliland': 'সোমালিল্যান্ড', 'Kenya': 'কেনিয়া', 'Uganda': 'উগান্ডা', 'Rwanda': 'রুয়ান্ডা', 'Burundi': 'বুরুন্ডি', 'Tanzania': 'তানজানিয়া', 'Dem. Rep. Congo': 'কঙ্গো গণপ্রজাতন্ত্র', 'Democratic Republic of the Congo': 'কঙ্গো গণপ্রজাতন্ত্র', 'Congo': 'কঙ্গো প্রজাতন্ত্র',
    'Republic of the Congo': 'কঙ্গো প্রজাতন্ত্র', 'Central African Rep.': 'মধ্য আফ্রিকান প্রজাতন্ত্র', 'Cameroon': 'ক্যামেরুন', 'Gabon': 'গ্যাবন', 'Eq. Guinea': 'নিরক্ষীয় গিনি', 'Nigeria': 'নাইজেরিয়া', 'Benin': 'বেনিন', 'Togo': 'টোগো', 'Ghana': 'ঘানা', "Côte d'Ivoire": 'কোত দিভোয়ার', 'Burkina Faso': 'বুরকিনা ফাসো',
    'Liberia': 'লাইবেরিয়া', 'Sierra Leone': 'সিয়েরা লিওন', 'Guinea': 'গিনি', 'Guinea-Bissau': 'গিনি-বিসাউ', 'Senegal': 'সেনেগাল', 'Gambia': 'গাম্বিয়া', 'Cabo Verde': 'কাবো ভার্দে', 'Angola': 'অ্যাঙ্গোলা', 'Zambia': 'জাম্বিয়া', 'Malawi': 'মালাউই', 'Mozambique': 'মোজাম্বিক', 'Zimbabwe': 'জিম্বাবোয়ে',
    'Botswana': 'বতসোয়ানা', 'Namibia': 'নামিবিয়া', 'South Africa': 'দক্ষিণ আফ্রিকা', 'Lesotho': 'লেসোথো', 'eSwatini': 'এসওয়াতিনি', 'Madagascar': 'মাদাগাস্কার', 'Mauritius': 'মরিশাস', 'Seychelles': 'সেশেলস', 'Comoros': 'কোমোরোস',
    'Australia': 'অস্ট্রেলিয়া', 'New Zealand': 'নিউজিল্যান্ড', 'Papua New Guinea': 'পাপুয়া নিউ গিনি', 'Fiji': 'ফিজি', 'Solomon Is.': 'সলোমন দ্বীপপুঞ্জ', 'Vanuatu': 'ভানুয়াতু', 'New Caledonia': 'নিউ ক্যালেডোনিয়া', 'Samoa': 'সামোয়া', 'Tonga': 'টোঙ্গা', 'Kiribati': 'কিরিবাতি', 'Tuvalu': 'টুভালু', 'Nauru': 'নাউরু',
    'Micronesia': 'মাইক্রোনেশিয়া', 'Marshall Is.': 'মার্শাল দ্বীপপুঞ্জ', 'Palau': 'পালাউ'
  };
  // Labels the app builds in English around data ("Capital: …"); only the label is translated.
  var LEAD = [
    [/^Capital: /, 'রাজধানী: '], [/^Area: /, 'আয়তন: '], [/^Coastline: /, 'উপকূলরেখা: '], [/^Borders: /, 'আন্তর্জাতিক সীমান্ত: '], [/^Neighbouring states\/UTs/, 'প্রতিবেশী রাজ্য/কেন্দ্রশাসিত অঞ্চল'], [/^Reference lines: /, 'রেখা: '], [/^Formed: /, 'গঠন: '], [/^State day: /, 'রাজ্য দিবস: '],
    [/^Official language: /, 'সরকারি ভাষা: '], [/^High Court: /, 'হাইকোর্ট: '], [/^State symbols — /, 'রাজ্যের প্রতীক: '], [/^Currency: /, 'মুদ্রা: '], [/^Parliament: /, 'সংসদ: '], [/^Land neighbours/, 'স্থলসীমার প্রতিবেশী'], [/^Note: /, 'টীকা: '],
    [/^Member$/, 'সদস্য'], [/^Observer$/, 'পর্যবেক্ষক'], [/^Partner \/ dialogue partner/, 'অংশীদার'], [/^Applicant \/ invited/, 'আবেদনকারী / আমন্ত্রিত']
  ];
  var bnDigits = function (s) { return String(s).replace(/[0-9]/g, function (d) { return '০১২৩৪৫৬৭৮৯'[+d]; }); };
  // Bengali for the study data (names, regions, notes). It is large, so it loads only when Bengali is chosen; keys are hashes of the English text.
  var FILES = ['data/bn/names.js', 'data/bn/facts.js'], D = {}, state = 0, waiting = [], memo = {};
  function hash(t) {
    var a = 0xdeadbeef, b = 0x41c6ce57;
    for (var i = 0; i < t.length; i++) { var c = t.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
    a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
    b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
    return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36);
  }
  function find(t) { return Object.prototype.hasOwnProperty.call(BN, t) ? BN[t] : D[hash(t)] || ''; }
  function list(t, sep) { return t.split(sep).map(function (x) { return piece(x.trim()); }).join(sep); }
  // Text the app joins together from known parts: "Capital: …", "China (3,488 km), Bhutan", "x · y".
  var JOIN = [
    [/^Capital: (.*)$/, function (m) { return 'রাজধানী: ' + piece(m[1]); }],
    [/^Area: (.*) — rank (\d+) among (\d+) (UTs|states)$/, function (m) { return 'আয়তন: ' + bnDigits(m[1].replace('km²', 'বর্গকিমি')) + ', ' + bnDigits(m[3]) + 'টি ' + (m[4] === 'UTs' ? 'কেন্দ্রশাসিত অঞ্চলের' : 'রাজ্যের') + ' মধ্যে স্থান ' + bnDigits(m[2]); }],
    [/^Coastline: (.*) km \(2024 re-measurement\)$/, function (m) { return 'উপকূলরেখা: ' + bnDigits(m[1]) + ' কিমি (২০২৪ সালের পুনর্মাপ)'; }],
    [/^Borders: (.*)$/, function (m) { return 'আন্তর্জাতিক সীমান্ত: ' + list(m[1], ', '); }],
    [/^Neighbouring states\/UTs \((\d+)\): (.*)$/, function (m) { return 'প্রতিবেশী রাজ্য/কেন্দ্রশাসিত অঞ্চল (' + bnDigits(m[1]) + '): ' + list(m[2], ', '); }],
    [/^Land neighbours \((\d+)\): (.*)$/, function (m) { return 'স্থলসীমার প্রতিবেশী (' + bnDigits(m[1]) + '): ' + list(m[2], ', '); }],
    [/^Reference lines: (.*)$/, function (m) { return 'রেখা: ' + list(m[1], ' · '); }],
    [/^Tropic of Cancer passes$/, function () { return 'কর্কটক্রান্তি রেখা গেছে'; }],
    [/^82\.5°E Standard Meridian passes$/, function () { return '৮২.৫° পূর্ব প্রমাণ মধ্যরেখা গেছে'; }],
    [/^State symbols — (.*)$/, function (m) { return 'রাজ্যের প্রতীক — ' + list(m[1], ' · '); }],
    [/^(Animal|Bird|Flower|Tree): (.*)$/, function (m) { return { Animal: 'পশু', Bird: 'পাখি', Flower: 'ফুল', Tree: 'গাছ' }[m[1]] + ': ' + piece(m[2]); }],
    [/^Under: (.*)$/, function (m) { return 'অধীন: ' + piece(m[1]); }],
    [/^small state \(dot\)$/, function () { return 'ছোট রাষ্ট্র (বিন্দু)'; }],
    [/^Pop\. ~([\d.]+) million$/, function (m) { return 'জনসংখ্যা ~' + (m[1] >= 10 ? bnDigits((+m[1] / 10).toFixed(m[1] < 1000 ? 1 : 0)) + ' কোটি' : bnDigits(String(Math.round(m[1] * 10))) + ' লক্ষ'); }],
    [/^(Population|Population density|Sex ratio|Child sex ratio|Literacy rate|Urban population|Decadal growth 2001–11|Scheduled Tribe population|Scheduled Caste population) \(([^)]+)\): (.*)$/, function (m) {
      return { 'Population': 'জনসংখ্যা', 'Population density': 'জনঘনত্ব', 'Sex ratio': 'লিঙ্গ অনুপাত', 'Child sex ratio': 'শিশু লিঙ্গ অনুপাত', 'Literacy rate': 'সাক্ষরতার হার', 'Urban population': 'শহুরে জনসংখ্যা', 'Decadal growth 2001–11': 'দশকীয় বৃদ্ধি ২০০১–১১', 'Scheduled Tribe population': 'তফসিলি উপজাতি', 'Scheduled Caste population': 'তফসিলি জাতি' }[m[1]] +
        (m[1] === 'Sex ratio' ? ' (প্রতি ১০০০ পুরুষে নারী)' : m[1] === 'Child sex ratio' ? ' (০–৬)' : m[1] === 'Population' ? ' (২০১১)' : '') + ': ' + (m[3] === 'n/a' ? 'তথ্য নেই' : bnDigits(m[3]).replace(' /km²', ' প্রতি বর্গকিমি'));
    }],
    [/^Rank (\d+) of (\d+)$/, function (m) { return bnDigits(m[2]) + 'টির মধ্যে স্থান ' + bnDigits(m[1]); }],
    [/^India: ([\d,.]+)(.*) \(Census 2011\)$/, function (m) { return 'ভারত: ' + bnDigits(m[1]) + m[2].replace(' /km²', ' প্রতি বর্গকিমি') + ' (জনগণনা ২০১১)'; }],
    [/^boundary as per Survey of India map$/, function () { return 'সীমানা সার্ভে অব ইন্ডিয়ার মানচিত্র অনুযায়ী'; }],
    [/^(.+) \(([\d,.]+) km\)$/, function (m) { return piece(m[1]) + ' (' + bnDigits(m[2]) + ' কিমি)'; }],
    [/^(.+) \((\d+)\)$/, function (m) { var x = find(m[1]); return x ? x + ' (' + bnDigits(m[2]) + ')' : ''; }]
  ];
  function piece(t) {
    var v = find(t); if (v || !/[A-Za-z]/.test(t)) return v || bnDigits(t);
    for (var i = 0; i < JOIN.length; i++) { var m = t.match(JOIN[i][0]); if (m) { v = JOIN[i][1](m); if (v) return v; } }
    if (t.indexOf(' · ') > 0) return list(t, ' · ');
    for (i = 0; i < LEAD.length; i++) if (LEAD[i][0].test(t)) { v = t.replace(LEAD[i][0], ''); return LEAD[i][1] + (v ? piece(v) : ''); }
    return t;
  }
  function show(t) {
    if (lang !== 'bn' || !t) return t;
    t = String(t); if (/[\u0980-\u09ff]/.test(t)) return t;
    return Object.prototype.hasOwnProperty.call(memo, t) ? memo[t] : (memo[t] = piece(t));
  }
  window.GEO_I18N = {
    add: function (o) { for (var k in o) D[k] = o[k]; memo = {}; },
    ready: function () { return lang !== 'bn' || state === 2; },
    files: FILES,
    load: function (cb) {   // cb runs once the Bengali text is here; without a connection the English text stays
      if (cb) waiting.push(cb);
      if (state === 1) return;
      var left = FILES.length, bad = 0, end = function () { if (--left) return; state = bad ? 0 : 2; var w = waiting; waiting = []; w.forEach(function (f) { f(!bad); }); };
      if (state === 2) { left = 1; end(); return; }
      state = 1;
      FILES.forEach(function (f) {
        var el = document.createElement('script'); el.src = f; el.onload = end; el.onerror = function () { bad++; el.remove(); end(); };
        document.head.appendChild(el);
      });
    },
    lang: function () { return lang; },
    set: function (l) { lang = l === 'bn' ? 'bn' : 'en'; document.documentElement.lang = lang; try { localStorage.setItem(KEY, lang); } catch (e) {} },
    t: function (en, bn) { return lang === 'bn' ? bn : en; },
    num: function (n) { var s = typeof n === 'number' ? n.toLocaleString('en-IN') : String(n); return lang === 'bn' ? bnDigits(s) : s; },
    name: show,
    fact: show,
    // fill every element that carries both languages in its markup
    apply: function (root) {
      (root || document).querySelectorAll('[data-en]').forEach(function (el) { el.textContent = lang === 'bn' ? el.dataset.bn : el.dataset.en; });
      (root || document).querySelectorAll('[data-en-label]').forEach(function (el) { var v = lang === 'bn' ? el.dataset.bnLabel : el.dataset.enLabel; el.setAttribute('aria-label', v); if (el.hasAttribute('title')) el.title = v; if (el.hasAttribute('placeholder')) el.placeholder = v; });
      document.querySelectorAll('[data-setlang]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.setlang === lang); });
    }
  };
  if (lang === 'bn') window.GEO_I18N.load();
})();
