// Verification of truth of the statement, logical deduction (if–then / only if / unless / chains),
// truth-teller & liar puzzles, culprit puzzles, lying-days puzzles and short attribute puzzles.
// Everything except the "essential part" bank is generated and decided by brute-force evaluation.
import { ri, pick, shuffle, sample, fixed } from '../kit.js';
import { mkS } from '../../util.js';

// ---------------- essential part bank ----------------
// E(thing en, thing bn, [2 essentials], [4 non-essentials], why)
const E = (x, xb, ess, non, why) => ({ x, xb, ess, non, why });
const ESS = [
  E('book', 'বই', ['Pages', 'Text'], ['Pictures', 'Index', 'Chapters', 'Hard cover'], 'পাতা আর লেখা না থাকলে বই হয় না; ছবি, সূচি, অধ্যায় অনেক বইয়ে থাকে না'),
  E('river', 'নদী', ['Water', 'Banks'], ['Fish', 'Boats', 'Bridge', 'Dam'], 'নদী মানেই দুই পাড়ের মাঝে বয়ে চলা জল; মাছ, নৌকা, সেতু, বাঁধ ছাড়াও নদী নদীই'),
  E('tree', 'গাছ', ['Roots', 'Trunk'], ['Leaves', 'Fruits', 'Flowers', 'Shade'], 'শীতে অনেক গাছের পাতা ঝরে যায়, অনেক গাছে ফল-ফুল হয় না — কিন্তু শিকড় আর কাণ্ড ছাড়া গাছ নেই'),
  E('game', 'খেলা', ['Rules', 'Players'], ['Referee', 'Spectators', 'Prize', 'Stadium'], 'নিয়ম আর খেলোয়াড় ছাড়া খেলা হয় না; রেফারি, দর্শক, পুরস্কার, স্টেডিয়াম ছাড়া পাড়ার খেলাও খেলা'),
  E('race', 'দৌড় প্রতিযোগিতা', ['Competitors', 'Course (track)'], ['Spectators', 'Referee', 'Medal', 'Audience'], 'প্রতিযোগী ও পথ (track) ছাড়া দৌড় হয় না; দর্শক বা পদক না থাকলেও হয়'),
  E('school', 'বিদ্যালয়', ['Students', 'Teachers'], ['Library', 'Playground', 'Uniform', 'School bus'], 'ছাত্র আর শিক্ষক নিয়েই বিদ্যালয়; গাছতলার স্কুলেও লাইব্রেরি, মাঠ, ইউনিফর্ম না থাকতে পারে'),
  E('hospital', 'হাসপাতাল', ['Doctors', 'Patients'], ['Canteen', 'Garden', 'Lift', 'Parking'], 'চিকিৎসক আর রোগী ছাড়া হাসপাতাল নেই; ক্যান্টিন, বাগান, লিফট সুবিধা মাত্র'),
  E('election', 'নির্বাচন', ['Voters', 'Candidates'], ['Ballot paper', 'Posters', 'Rally', 'Holiday'], 'ভোটার ও প্রার্থী ছাড়া নির্বাচন হয় না; EVM থাকলে ব্যালট পেপার লাগে না, পোস্টার-মিছিল বাধ্যতামূলক নয়'),
  E('newspaper', 'সংবাদপত্র', ['News', 'Editor'], ['Advertisements', 'Cartoons', 'Photographs', 'Sports page'], 'খবর আর সম্পাদক (যিনি খবর বাছাই করেন) ছাড়া সংবাদপত্র হয় না; বিজ্ঞাপন, কার্টুন, ছবি থাকতেও পারে, না-ও পারে'),
  E('shoe', 'জুতো', ['Sole', 'Upper'], ['Laces', 'Buckle', 'Polish', 'Socks'], 'তলা (sole) ও উপরের অংশ ছাড়া জুতো হয় না; ফিতে বা বকলস অনেক জুতোয় থাকে না'),
  E('circle', 'বৃত্ত', ['Centre', 'Radius'], ['Vertices', 'Sides', 'Diagonals', 'Altitude'], 'প্রতিটি বৃত্তের কেন্দ্র ও ব্যাসার্ধ আছে; শীর্ষবিন্দু, বাহু, কর্ণ বহুভুজের জিনিস — বৃত্তে থাকে না'),
  E('triangle', 'ত্রিভুজ', ['Three sides', 'Three angles'], ['A right angle', 'Equal sides', 'A hypotenuse', 'An obtuse angle'], 'সব ত্রিভুজে তিন বাহু ও তিন কোণ; সমকোণ, সমান বাহু, অতিভুজ শুধু বিশেষ ত্রিভুজে'),
  E('bicycle', 'সাইকেল', ['Wheels', 'Handle'], ['Bell', 'Carrier', 'Stand', 'Gears'], 'চাকা ও হ্যান্ডেল ছাড়া সাইকেল চলে না; বেল, ক্যারিয়ার, স্ট্যান্ড, গিয়ার অতিরিক্ত'),
  E('knife', 'ছুরি', ['Blade', 'Sharp edge'], ['Cover', 'Wooden handle', 'Rust', 'Steel'], 'ফলা আর ধার ছাড়া ছুরি নয়; ফলা সিরামিকেরও হতে পারে, তাই স্টিল আবশ্যিক নয়'),
  E('song', 'গান', ['Tune', 'Words'], ['Musical instruments', 'Chorus', 'Dance', 'Audience'], 'সুর আর কথা নিয়ে গান; খালি গলায় গাইলে বাদ্যযন্ত্র লাগে না'),
  E('drama', 'নাটক', ['Actors', 'Story (plot)'], ['Curtain', 'Music', 'Tickets', 'Villain'], 'অভিনেতা ও কাহিনি ছাড়া নাটক নয়; পথনাটকে পর্দা-টিকিট থাকে না'),
  E('candle', 'মোমবাতি', ['Wax', 'Wick'], ['Flame', 'Holder', 'Fragrance', 'Matchbox'], 'মোম আর সলতে নিয়ে মোমবাতি; নেভানো মোমবাতিতে শিখা নেই — তবু সেটা মোমবাতি'),
  E('ocean', 'মহাসাগর', ['Water', 'Salt'], ['Ships', 'Lighthouse', 'Pearls', 'Ports'], 'মহাসাগরের জল নোনা — জল ও লবণ থাকবেই; জাহাজ, বাতিঘর মানুষের তৈরি'),
  E('desert', 'মরুভূমি', ['Low rainfall', 'Scanty vegetation'], ['Sand', 'Camels', 'Cactus', 'Oasis'], 'মরুভূমি মানে কম বৃষ্টি ও কম গাছপালা; ঠান্ডা/পাথুরে মরুভূমিতে বালি বা উট নেই'),
  E('fire', 'আগুন', ['Heat', 'Fuel'], ['Smoke', 'Wood', 'Ash', 'Kerosene'], 'তাপ ও জ্বালানি ছাড়া আগুন জ্বলে না; গ্যাসের আগুনে ধোঁয়া-ছাই নেই, কাঠও লাগে না'),
  E('bank', 'ব্যাঙ্ক', ['Money', 'Customers'], ['Locker', 'ATM', 'Security guard', 'Branch building'], 'টাকা আর গ্রাহক নিয়ে ব্যাঙ্কের কাজ; অনলাইন ব্যাঙ্কে শাখা ভবনও নেই'),
  E('library', 'গ্রন্থাগার', ['Books', 'Readers'], ['Computers', 'Newspapers', 'Silence', 'Air-conditioning'], 'বই আর পাঠক ছাড়া গ্রন্থাগার অর্থহীন; কম্পিউটার, খবরের কাগজ বাড়তি সুবিধা'),
  E('map', 'মানচিত্র', ['Scale', 'Directions'], ['Colours', 'Rivers', 'Grid lines', 'Capitals'], 'স্কেল ও দিক না থাকলে মানচিত্র দিয়ে দূরত্ব-দিক বোঝা যায় না; রং, নদী, রাজধানী সব মানচিত্রে থাকে না'),
  E('clock', 'ঘড়ি', ['Time display', 'Power source'], ['Hands', 'Dial', 'Alarm', 'Pendulum'], 'ডিজিটাল ঘড়িতে কাঁটা বা ডায়াল নেই — কিন্তু সময় দেখানো আর শক্তির উৎস (ব্যাটারি/স্প্রিং/বিদ্যুৎ) সব ঘড়িতে আছে'),
  E('pen', 'কলম', ['Ink', 'Tip (point)'], ['Cap', 'Clip', 'Refill', 'Ink pot'], 'কালি আর লেখার মুখ ছাড়া কলম লেখে না; ক্যাপ, ক্লিপ, রিফিল সব কলমে নেই'),
  E('computer', 'কম্পিউটার', ['Processor', 'Memory'], ['Mouse', 'Printer', 'Internet', 'Speakers'], 'প্রসেসর ও মেমরি ছাড়া কম্পিউটার গণনা করতে পারে না; মাউস, প্রিন্টার, ইন্টারনেট বাইরের জিনিস'),
  E('mobile phone', 'মোবাইল ফোন', ['Battery', 'Microphone'], ['Camera', 'Internet', 'Touch screen', 'Cover'], 'কথা বলতে মাইক্রোফোন আর চলতে ব্যাটারি লাগবেই; পুরোনো ফোনে ক্যামেরা-টাচস্ক্রিন নেই'),
  E('car', 'গাড়ি', ['Wheels', 'Brakes'], ['Air-conditioner', 'Music system', 'Sunroof', 'Petrol'], 'চাকা ও ব্রেক সব গাড়িতে; ইলেকট্রিক গাড়িতে পেট্রল লাগে না — তাই পেট্রল আবশ্যিক নয়'),
  E('aeroplane', 'উড়োজাহাজ', ['Wings', 'Engine'], ['Air hostess', 'Food trolley', 'Business class', 'Passengers'], 'ডানা ও ইঞ্জিন ছাড়া উড়োজাহাজ ওড়ে না; মালবাহী বিমানে যাত্রী বা বিমানসেবিকা নেই'),
  E('train', 'রেলগাড়ি', ['Wheels', 'Engine'], ['Pantry car', 'AC coach', 'Sleeper berths', 'Ticket checker'], 'চাকা ও ইঞ্জিন (চালিকা শক্তি) ছাড়া ট্রেন নেই; প্যান্ট্রি, AC কোচ সব ট্রেনে থাকে না'),
  E('letter', 'চিঠি', ['Message', 'Addressee'], ['Stamp', 'Envelope', 'Postcode', 'Photograph'], 'বার্তা আর প্রাপক ছাড়া চিঠি নয়; হাতে হাতে দিলে ডাকটিকিট-খাম লাগে না'),
  E('restaurant', 'রেস্তোরাঁ', ['Food', 'Cook'], ['Menu card', 'Waiters', 'Music', 'Air-conditioning'], 'খাবার ও রাঁধুনি ছাড়া রেস্তোরাঁ হয় না; ছোট ধাবায় মেনু কার্ড বা ওয়েটার নেই'),
  E('shop', 'দোকান', ['Goods', 'Seller'], ['Signboard', 'Air-conditioner', 'Discount', 'Card machine'], 'বিক্রির জিনিস ও বিক্রেতা ছাড়া দোকান নেই; সাইনবোর্ড-ছাড়াও দোকান চলে'),
  E('mountain', 'পর্বত', ['Height', 'Slope'], ['Snow', 'Trees', 'Glacier', 'Volcano'], 'উচ্চতা ও ঢাল পর্বতের সংজ্ঞা; বরফ, গাছ, হিমবাহ সব পর্বতে নেই'),
  E('wedding', 'বিবাহ', ['Bride', 'Groom'], ['Priest', 'Band', 'Feast', 'Dowry'], 'কনে ও বর ছাড়া বিয়ে নেই; রেজিস্ট্রি বিয়েতে পুরোহিত-ভোজ লাগে না, পণ বেআইনি'),
  E('court', 'আদালত', ['Judge', 'Law'], ['Jury', 'Police', 'Crowd', 'Witness box'], 'বিচারক আর আইন ছাড়া আদালত নেই; ভারতে জুরি প্রথা নেই'),
  E('army', 'সেনাবাহিনী', ['Soldiers', 'Weapons'], ['Tanks', 'Aircraft', 'Band', 'Ships'], 'সৈনিক ও অস্ত্র ছাড়া সেনাবাহিনী নয়; ট্যাংক-বিমান সব বাহিনীতে নেই'),
  E('disease', 'রোগ', ['Cause', 'Host (affected body)'], ['Fever', 'Medicine', 'Doctor', 'Pain'], 'রোগের কারণ ও আক্রান্ত দেহ থাকবেই; জ্বর-ব্যথা সব রোগে হয় না, ওষুধ-ডাক্তার রোগের অংশ নয়'),
  E('language', 'ভাষা', ['Words', 'Grammar'], ['Script', 'Literature', 'Alphabet', 'Dictionary'], 'শব্দ ও ব্যাকরণ (গঠনের নিয়ম) ছাড়া ভাষা নয়; বহু ভাষার নিজস্ব লিপি বা সাহিত্য নেই'),
  E('window', 'জানালা', ['Frame', 'Opening'], ['Glass', 'Curtain', 'Grill', 'Shutter'], 'ফ্রেম ও ফাঁকা অংশ ছাড়া জানালা নয়; কাচ, পর্দা, গ্রিল থাকতেও পারে না-ও পারে'),
  E('garden', 'বাগান', ['Plants', 'Soil'], ['Fountain', 'Bench', 'Fence', 'Swing'], 'গাছ আর মাটি নিয়ে বাগান; ফোয়ারা, বেঞ্চ, বেড়া সাজসজ্জা'),
  E('film', 'চলচ্চিত্র', ['Director', 'Moving pictures'], ['Songs', 'Hero', 'Villain', 'Interval'], 'পরিচালক ও চলমান ছবি ছাড়া চলচ্চিত্র নয়; গান, নায়ক, খলনায়ক, বিরতি সব ছবিতে থাকে না'),
  E('gun', 'বন্দুক', ['Barrel', 'Trigger'], ['Bullets', 'Licence', 'Silencer', 'Telescope'], 'নল ও ট্রিগার বন্দুকের অংশ; গুলি ভরা না থাকলেও বন্দুক বন্দুকই'),
  E('lock', 'তালা', ['Locking mechanism', 'Body'], ['Key', 'Number dial', 'Chain', 'Brass'], 'নম্বর-তালায় চাবি নেই — কিন্তু আটকানোর কলকব্জা ও দেহ সব তালায় আছে'),
  E('coin', 'মুদ্রা', ['Two faces', 'Value'], ['Hole', 'Gold', 'Portrait', 'Serrated edge'], 'প্রতিটি মুদ্রার দুই পিঠ ও একটি মূল্য; ছিদ্র, সোনা, ছবি সব মুদ্রায় নেই'),
  E('building', 'ভবন', ['Foundation', 'Roof'], ['Lift', 'Balcony', 'Basement', 'Garden'], 'ভিত ও ছাদ ছাড়া ভবন নয়; লিফট-বারান্দা-বেসমেন্ট সব ভবনে নেই'),
  E('ship', 'জাহাজ', ['Hull', 'Crew'], ['Sails', 'Cargo', 'Passengers', 'Engine'], 'খোল (hull) ও নাবিক ছাড়া জাহাজ চলে না; পালতোলা জাহাজে ইঞ্জিন নেই, ইঞ্জিনের জাহাজে পাল নেই'),
  E('cricket match', 'ক্রিকেট ম্যাচ', ['Bat', 'Ball'], ['Stadium', 'Spectators', 'Helmet', 'Floodlights'], 'ব্যাট-বল ছাড়া ক্রিকেট হয় না; পাড়ার ম্যাচে স্টেডিয়াম-দর্শক নেই'),
  E('rainfall', 'বৃষ্টিপাত', ['Clouds', 'Water drops'], ['Lightning', 'Thunder', 'Rainbow', 'Umbrella'], 'মেঘ থেকে জলের ফোঁটা পড়াই বৃষ্টি; বজ্র-বিদ্যুৎ-রামধনু সবসময় হয় না'),
  E('pond', 'পুকুর', ['Water', 'Basin (hollow land)'], ['Fish', 'Lotus', 'Ducks', 'Steps'], 'জল ধরে রাখার গর্ত ও জল ছাড়া পুকুর নয়; মাছ, পদ্ম, হাঁস থাকতেও পারে'),
  E('journey', 'যাত্রা', ['Starting point', 'Destination'], ['Ticket', 'Luggage', 'Vehicle', 'Hotel'], 'শুরু আর গন্তব্য ছাড়া যাত্রা হয় না; হেঁটে গেলে টিকিট-গাড়ি লাগে না'),
  E('speech', 'বক্তৃতা', ['Speaker', 'Words'], ['Microphone', 'Stage', 'Applause', 'Slides'], 'বক্তা ও কথা ছাড়া বক্তৃতা নয়; মাইক, মঞ্চ, হাততালি বাড়তি'),
];
const ESS_Q = [
  (x) => [`A ${x.x} always has:`, `একটি ${x.xb}-এর সবসময় থাকে —`],
  (x) => [`Which of the following is an essential part of a ${x.x}?`, `নিচের কোনটি ${x.xb}-এর অপরিহার্য অংশ?`],
  (x) => [`A ${x.x} cannot exist without:`, `কোনটি ছাড়া ${x.xb} থাকতে পারে না?`],
];
function ess1() {
  const it = pick(ESS), k = ri(0, 1), ans = it.ess[k], [en, bn] = pick(ESS_Q)(it);
  return mkS({
    en, bn, ans, wrong: shuffle(it.non),
    steps: [`পরীক্ষা: প্রতিটি অপশন বাদ দিয়ে ভাবো — তবুও কি সেটা ${it.xb} থাকে?`, `${it.why}`, `"${ans}" বাদ দিলে ${it.xb} আর ${it.xb} থাকে না → অপরিহার্য`, `উত্তর: ${ans}`],
    trick: '"Always/essential" মানে একটিও ব্যতিক্রম চলবে না — একটা উদাহরণ খুঁজে পাও যেখানে জিনিসটা নেই, তাহলেই অপশন বাদ।',
  });
}
function ess2() {
  const it = pick(ESS), [a, b] = it.ess, nn = shuffle(it.non);
  const ans = `${a} and ${b}`;
  return mkS({
    en: `Which pair of items does a ${it.x} ALWAYS have?`,
    bn: `${it.xb}-এর সবসময় কোন জোড়াটি থাকে?`,
    ans, wrong: [`${pick([a, b])} and ${nn[0]}`, `${nn[1]} and ${pick([a, b])}`, `${nn[2]} and ${nn[3]}`, `${a} and ${nn[3]}`],
    steps: [`জোড়ার দুটি জিনিসই অপরিহার্য হতে হবে — একটি অপ্রয়োজনীয় হলেই পুরো জোড়া বাতিল`, `${it.why}`, `অপরিহার্য: ${a}, ${b}; অপ্রয়োজনীয়: ${it.non.join(', ')}`, `উত্তর: ${ans}`],
    trick: 'প্রথমে যে অপশনে স্পষ্ট "ঐচ্ছিক" জিনিস আছে, সেগুলো কাটো — যে জোড়ায় দুটিই সংজ্ঞার অংশ, সেটাই উত্তর।',
  });
}

// ---------------- propositional deduction engine ----------------
// atom: [en, enNeg, bn, bnNeg]
const SCN = [
  [['it rains', 'it does not rain', 'বৃষ্টি হয়', 'বৃষ্টি হয় না'], ['the ground gets wet', 'the ground does not get wet', 'মাঠ ভিজে যায়', 'মাঠ ভেজে না'], ['the match is postponed', 'the match is not postponed', 'ম্যাচ পিছিয়ে যায়', 'ম্যাচ পিছোয় না'], ['the players leave early', 'the players do not leave early', 'খেলোয়াড়রা আগে চলে যায়', 'খেলোয়াড়রা আগে চলে যায় না']],
  [['Ravi studies regularly', 'Ravi does not study regularly', 'রবি নিয়মিত পড়ে', 'রবি নিয়মিত পড়ে না'], ['Ravi passes the exam', 'Ravi does not pass the exam', 'রবি পরীক্ষায় পাস করে', 'রবি পরীক্ষায় পাস করে না'], ['Ravi gets a scholarship', 'Ravi does not get a scholarship', 'রবি বৃত্তি পায়', 'রবি বৃত্তি পায় না'], ['Ravi buys a laptop', 'Ravi does not buy a laptop', 'রবি ল্যাপটপ কেনে', 'রবি ল্যাপটপ কেনে না']],
  [['the alarm rings', 'the alarm does not ring', 'অ্যালার্ম বাজে', 'অ্যালার্ম বাজে না'], ['Mita wakes up early', 'Mita does not wake up early', 'মিতা ভোরে ওঠে', 'মিতা ভোরে ওঠে না'], ['Mita catches the 7 o\'clock bus', 'Mita misses the 7 o\'clock bus', 'মিতা সাতটার বাস ধরে', 'মিতা সাতটার বাস ধরে না'], ['Mita reaches office on time', 'Mita does not reach office on time', 'মিতা সময়ে অফিস পৌঁছায়', 'মিতা সময়ে অফিস পৌঁছায় না']],
  [['the power fails', 'the power does not fail', 'বিদ্যুৎ চলে যায়', 'বিদ্যুৎ যায় না'], ['the pump stops', 'the pump does not stop', 'পাম্প বন্ধ হয়', 'পাম্প বন্ধ হয় না'], ['the tank runs dry', 'the tank does not run dry', 'ট্যাংক খালি হয়', 'ট্যাংক খালি হয় না'], ['the residents complain', 'the residents do not complain', 'বাসিন্দারা অভিযোগ করেন', 'বাসিন্দারা অভিযোগ করেন না']],
  [['the river floods', 'the river does not flood', 'নদীতে বন্যা হয়', 'নদীতে বন্যা হয় না'], ['the bridge is closed', 'the bridge is not closed', 'সেতু বন্ধ হয়', 'সেতু বন্ধ হয় না'], ['buses take the long route', 'buses do not take the long route', 'বাস ঘুরপথে যায়', 'বাস ঘুরপথে যায় না'], ['the journey takes longer', 'the journey does not take longer', 'যাত্রায় বেশি সময় লাগে', 'যাত্রায় বেশি সময় লাগে না']],
  [['the server crashes', 'the server does not crash', 'সার্ভার বিকল হয়', 'সার্ভার বিকল হয় না'], ['the website goes down', 'the website does not go down', 'ওয়েবসাইট বন্ধ হয়', 'ওয়েবসাইট বন্ধ হয় না'], ['orders are delayed', 'orders are not delayed', 'অর্ডারে দেরি হয়', 'অর্ডারে দেরি হয় না'], ['customers complain', 'customers do not complain', 'গ্রাহকরা অভিযোগ করেন', 'গ্রাহকরা অভিযোগ করেন না']],
  [['Amit gets the job', 'Amit does not get the job', 'অমিত চাকরিটা পায়', 'অমিত চাকরিটা পায় না'], ['Amit moves to Pune', 'Amit does not move to Pune', 'অমিত পুনে চলে যায়', 'অমিত পুনে যায় না'], ['Amit sells his scooter', 'Amit does not sell his scooter', 'অমিত স্কুটার বিক্রি করে', 'অমিত স্কুটার বিক্রি করে না'], ['Amit\'s brother buys the scooter', 'Amit\'s brother does not buy the scooter', 'অমিতের ভাই স্কুটারটা কেনে', 'অমিতের ভাই স্কুটারটা কেনে না']],
  [['the festival holiday is declared', 'the festival holiday is not declared', 'উৎসবের ছুটি ঘোষণা হয়', 'উৎসবের ছুটি ঘোষণা হয় না'], ['the school is closed', 'the school is not closed', 'স্কুল বন্ধ থাকে', 'স্কুল খোলা থাকে'], ['Riya visits her grandmother', 'Riya does not visit her grandmother', 'রিয়া দিদিমার বাড়ি যায়', 'রিয়া দিদিমার বাড়ি যায় না'], ['Riya misses the quiz', 'Riya does not miss the quiz', 'রিয়া কুইজে অংশ নিতে পারে না', 'রিয়া কুইজে অংশ নেয়']],
  [['onion prices rise', 'onion prices do not rise', 'পেঁয়াজের দাম বাড়ে', 'পেঁয়াজের দাম বাড়ে না'], ['hotels raise meal prices', 'hotels do not raise meal prices', 'হোটেল খাবারের দাম বাড়ায়', 'হোটেল খাবারের দাম বাড়ায় না'], ['students eat in the hostel', 'students do not eat in the hostel', 'ছাত্ররা হোস্টেলে খায়', 'ছাত্ররা হোস্টেলে খায় না'], ['the hostel mess runs short of food', 'the hostel mess does not run short of food', 'হোস্টেলের মেসে খাবার কম পড়ে', 'হোস্টেলের মেসে খাবার কম পড়ে না']],
  [['the train is late', 'the train is not late', 'ট্রেন দেরিতে আসে', 'ট্রেন দেরিতে আসে না'], ['Sunil misses the interview', 'Sunil does not miss the interview', 'সুনীল ইন্টারভিউ ধরতে পারে না', 'সুনীল ইন্টারভিউ ধরে'], ['Sunil is not selected', 'Sunil is selected', 'সুনীল নির্বাচিত হয় না', 'সুনীল নির্বাচিত হয়'], ['Sunil applies again next year', 'Sunil does not apply again next year', 'সুনীল পরের বছর আবার আবেদন করে', 'সুনীল পরের বছর আবেদন করে না']],
];
const cap = (s) => s[0].toUpperCase() + s.slice(1);
const lt = (S, l) => S[l.i][l.v ? 0 : 1];
const ltb = (S, l) => S[l.i][l.v ? 2 : 3];
const neg = (l) => ({ i: l.i, v: !l.v });
const same = (a, b) => a.i === b.i && a.v === b.v;
function models(nAtoms, rules, facts) {
  const out = [];
  for (let m = 0; m < 1 << nAtoms; m++) {
    const val = (l) => (((m >> l.i) & 1) === 1) === l.v;
    if (rules.every((r) => !val(r.p) || val(r.q)) && facts.every(val)) out.push(val);
  }
  return out;
}
// Option kinds: { kind:'lit', l } true iff entailed; { kind:'und', i } true iff atom undetermined.
function judge(ms, o) {
  if (o.kind === 'lit') return ms.every((v) => v(o.l));
  const t = ms.some((v) => v({ i: o.i, v: true })), f = ms.some((v) => v({ i: o.i, v: false }));
  return t && f;
}
const optEn = (S, o) => (o.kind === 'lit' ? `${cap(lt(S, o.l))}.` : `It cannot be determined whether ${S[o.i][0]}.`);
const optBn = (S, o) => (o.kind === 'lit' ? `${ltb(S, o.l)}।` : `${S[o.i][2]} কিনা — নিশ্চিত বলা যায় না।`);
// forward chaining with contrapositives, for the explanation
function trace(S, rules, facts) {
  const known = [...facts], lines = [];
  for (let changed = true; changed;) {
    changed = false;
    for (const r of rules) {
      const has = (l) => known.some((k) => same(k, l));
      if (has(r.p) && !has(r.q)) { known.push(r.q); lines.push(`"${lt(S, r.p)}" জানা, আর নিয়ম যদি ${lt(S, r.p)} তবে ${lt(S, r.q)} → ${ltb(S, r.q)} (সরাসরি প্রয়োগ)`); changed = true; }
      if (has(neg(r.q)) && !has(neg(r.p))) { known.push(neg(r.p)); lines.push(`${ltb(S, neg(r.q))} → তাই ${ltb(S, neg(r.p))} (contrapositive: ফল না ঘটলে কারণও ঘটেনি)`); changed = true; }
    }
  }
  return { known, lines };
}
const ruleEn = (S, r, form) => {
  const P = lt(S, r.p), Q = lt(S, r.q);
  return {
    if: `If ${P}, then ${Q}.`,
    onlyif: `${cap(P)} only if ${Q}.`,
    nec: `For ${P}, it is necessary that ${Q}.`,
    whenever: `Whenever ${P}, ${Q}.`,
    unless: `Unless ${lt(S, neg(r.p))}, ${Q}.`,
  }[form];
};
const ruleBn = (S, r, form) => {
  const P = ltb(S, r.p), Q = ltb(S, r.q);
  return {
    if: `যদি ${P}, তবে ${Q}।`,
    onlyif: `${P} — কেবল তখনই, যদি ${Q}।`,
    nec: `"${P}"-এর জন্য "${Q}" আবশ্যক শর্ত।`,
    whenever: `যখনই ${P}, তখনই ${Q}।`,
    unless: `${ltb(S, neg(r.p))} — তা না হলে ${Q}।`,
  }[form];
};
const formNote = {
  if: 'If P then Q: P ঘটলে Q নিশ্চিত; Q না ঘটলে P ঘটেনি।',
  onlyif: '"P only if Q" মানে P → Q (P ঘটলে Q অবশ্যই ঘটেছে) — Q → P নয়।',
  nec: '"Q is necessary for P" মানে P → Q।',
  whenever: '"Whenever P, Q" = If P then Q।',
  unless: '"Unless A, Q" মানে "যদি A না হয় তবে Q" (not A → Q)।',
};
/** Build one deduction MCQ: choose a correct option and 3 judged-wrong ones. */
function deduceQ(S, rules, forms, facts, lvlNote, preferFar) {
  const ms = models(S.length, rules, facts);
  const pool = [];
  const used = new Set(facts.map((f) => f.i));
  for (let i = 0; i < S.length; i++) {
    if (!rules.some((r) => r.p.i === i || r.q.i === i)) continue;
    for (const v of [true, false]) if (!facts.some((f) => f.i === i && f.v === v)) pool.push({ kind: 'lit', l: { i, v } });
    if (!used.has(i)) pool.push({ kind: 'und', i });
  }
  const good = pool.filter((o) => judge(ms, o)), bad = pool.filter((o) => !judge(ms, o));
  if (!good.length || bad.length < 3) return null;
  let ans;
  if (preferFar) {
    const lits = good.filter((o) => o.kind === 'lit');
    ans = lits.length ? lits.sort((a, b) => Math.abs(b.l.i - facts[0].i) - Math.abs(a.l.i - facts[0].i))[0] : pick(good);
  } else ans = pick(good);
  const wr = sample(bad, 3);
  const tr = trace(S, rules, facts);
  const rulesEn = rules.map((r, k) => ruleEn(S, r, forms[k])).join(' ');
  const rulesBn = rules.map((r, k) => ruleBn(S, r, forms[k])).join(' ');
  const factEn = facts.map((f) => `${cap(lt(S, f))}.`).join(' '), factBn = facts.map((f) => `${ltb(S, f)}।`).join(' ');
  const opts = shuffle([ans, ...wr]);
  const ansTxt = optEn(S, ans);
  const why = ans.kind === 'und'
    ? `"${S[ans.i][0]}" — নিয়মগুলো দিয়ে সত্যও হতে পারে, মিথ্যাও (দুই রকম বিন্যাসই সব শর্ত মানে) → নিশ্চিত বলা যায় না`
    : `"${lt(S, ans.l)}" — সব শর্ত মানে এমন প্রতিটি সম্ভাবনায় সত্য → নিশ্চিত`;
  const badWhy = wr.find((o) => o.kind === 'lit' && ms.some((v) => v(o.l)));
  return fixed({
    en: `Statements: ${rulesEn} ${factEn}\nIf the statements are true, which of the following is definitely true?`,
    bn: `বিবৃতি: ${rulesBn} ${factBn}\nবিবৃতিগুলো সত্য হলে নিচের কোনটি নিশ্চিতভাবে সত্য?`,
    opts: opts.map((o) => optEn(S, o)), ans: ansTxt,
    steps: [
      lvlNote || forms.map((f) => formNote[f]).filter((x, i, a) => a.indexOf(x) === i).join(' '),
      ...(tr.lines.length ? tr.lines.slice(0, 3) : ['জানা তথ্য থেকে কোনো নিয়ম সরাসরি বা উল্টো দিকে (contrapositive) প্রয়োগ করা যায় না']),
      why,
      badWhy ? `ফাঁদ: "${lt(S, badWhy.l)}" — সম্ভব, কিন্তু নিশ্চিত নয় (ভুল দিকে নিয়ম চালালে এমন মনে হয়)` : 'বাকি অপশনগুলো অন্তত একটি বৈধ সম্ভাবনায় মিথ্যা',
      `উত্তর: ${ansTxt}`,
    ].slice(0, 7),
    trick: 'বৈধ: P → Q, P তাই Q; P → Q, not Q তাই not P। অবৈধ: Q থেকে P, not P থেকে not Q।',
  });
}
const optsOk = (q) => q && new Set(q.opts).size === 4;
function mp() {
  for (;;) {
    const S = pick(SCN), two = Math.random() < 0.4, a = ri(0, two ? 1 : 2), pol = Math.random() < 0.75;
    const rules = [{ p: { i: a, v: pol }, q: { i: a + 1, v: pol } }];
    if (two) rules.push({ p: { i: a + 1, v: pol }, q: { i: a + 2, v: pol } });
    const q = deduceQ(S, rules, rules.map(() => pick(['if', 'whenever'])), [{ i: a, v: pol }], 'If P then Q, আর P ঘটেছে → Q অবশ্যই ঘটবে (Modus Ponens)। কেন: নিয়মটা বলছে P থাকলে Q বাদ যেতে পারে না।');
    if (optsOk(q)) return q;
  }
}
function ifthen() {
  for (;;) {
    const S = pick(SCN), a = ri(0, 2), r = { p: { i: a, v: true }, q: { i: a + 1, v: true } };
    const f = pick([{ i: a + 1, v: false }, { i: a + 1, v: false }, { i: a + 1, v: true }, { i: a, v: false }]);
    const q = deduceQ(S, [r], [pick(['if', 'whenever'])], [f]);
    if (optsOk(q)) return q;
  }
}
function unless() {
  for (;;) {
    const S = pick(SCN), a = ri(0, 2), form = pick(['onlyif', 'nec', 'unless']);
    // onlyif/nec: rule p -> q with natural p = later event, q = earlier condition; unless: not A -> Q
    let r;
    if (form === 'unless') r = { p: { i: a, v: false }, q: { i: a + 1, v: pick([true, false]) } };
    else r = { p: { i: a + 1, v: true }, q: { i: a, v: true } };
    const f = pick([neg(r.q), r.p, r.q, neg(r.p)]);
    const q = deduceQ(S, [r], [form], [f]);
    if (optsOk(q)) return q;
  }
}
function chain() {
  for (;;) {
    const S = pick(SCN), forms = [];
    const rules = [0, 1, 2].map((k) => ({ p: { i: k, v: true }, q: { i: k + 1, v: true } }));
    for (let k = 0; k < 3; k++) forms.push(pick(['if', 'if', 'whenever']));
    const f = pick([{ i: 0, v: true }, { i: 3, v: false }, { i: 1, v: true }, { i: 2, v: false }, { i: 3, v: true }, { i: 0, v: false }]);
    const q = deduceQ(S, rules, forms, [f], 'শৃঙ্খল: P → Q → R → S হলে P থেকে S পর্যন্ত সামনে যাওয়া যায়, আর not S থেকে not P পর্যন্ত পেছনে (contrapositive)।', true);
    if (optsOk(q)) return q;
  }
}

// ---------------- truth-tellers & liars ----------------
const NAMES = ['Asha', 'Binod', 'Chitra', 'Dev', 'Esha', 'Farhan', 'Gita', 'Hari'];
const joinN = (a) => (a.length === 1 ? a[0] : a.length === 2 ? `${a[0]} and ${a[1]}` : `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}`);
function stmtPool(n, s, lvl) {
  const o = [...Array(n).keys()].filter((x) => x !== s), P = [];
  for (const x of o) {
    P.push({ en: (N) => `${N[x]} is a liar.`, bn: (N) => `${N[x]} মিথ্যাবাদী।`, f: (t) => !t[x] });
    P.push({ en: (N) => `${N[x]} is a truth-teller.`, bn: (N) => `${N[x]} সত্যবাদী।`, f: (t) => t[x] });
    if (lvl >= 1) {
      P.push({ en: (N) => `${N[x]} and I are of the same type.`, bn: (N) => `${N[x]} আর আমি একই ধরনের।`, f: (t) => t[x] === t[s] });
      P.push({ en: (N) => `${N[x]} and I are of different types.`, bn: (N) => `${N[x]} আর আমি আলাদা ধরনের।`, f: (t) => t[x] !== t[s] });
    }
  }
  if (lvl >= 2) {
    for (let k = 0; k <= n; k++) P.push({ en: () => `Exactly ${k} of us ${k === 1 ? 'is a truth-teller' : 'are truth-tellers'}.`, bn: () => `আমাদের মধ্যে ঠিক ${k} জন সত্যবাদী।`, f: (t) => t.filter(Boolean).length === k });
    P.push({ en: () => 'At least one of us is a liar.', bn: () => 'আমাদের মধ্যে অন্তত একজন মিথ্যাবাদী।', f: (t) => t.some((v) => !v) });
    for (const x of o) P.push({ en: (N) => `Both ${N[x]} and I are liars.`, bn: (N) => `${N[x]} আর আমি দুজনেই মিথ্যাবাদী।`, f: (t) => !t[x] && !t[s] });
    if (o.length >= 2) P.push({ en: (N) => `At least one of ${N[o[0]]} and ${N[o[1]]} is a truth-teller.`, bn: (N) => `${N[o[0]]} ও ${N[o[1]]}-এর মধ্যে অন্তত একজন সত্যবাদী।`, f: (t) => t[o[0]] || t[o[1]] });
  }
  return P;
}
function knights(n, lvl) {
  for (let tries = 0; ; tries++) {
    const N = sample(NAMES, n), sol = Array.from({ length: n }, () => Math.random() < 0.5);
    const st = [...Array(n).keys()].map((s) => { const ok = stmtPool(n, s, lvl).filter((p) => p.f(sol) === sol[s]); return ok.length ? pick(ok) : null; });
    if (st.some((x) => !x)) continue;
    const all = [];
    for (let m = 0; m < 1 << n; m++) { const t = [...Array(n).keys()].map((i) => ((m >> i) & 1) === 1); if (st.every((p, s) => p.f(t) === t[s])) all.push(t); }
    if (all.length !== 1) continue;
    const desc = (t) => { const T = N.filter((_, i) => t[i]); return T.length === 0 ? 'None of them' : T.length === n ? (n === 2 ? 'Both of them' : 'All three') : `Only ${joinN(T)}`; };
    const ans = desc(sol);
    const wrongs = [];
    for (let m = 0; m < 1 << n; m++) { const t = [...Array(n).keys()].map((i) => ((m >> i) & 1) === 1); const d = desc(t); if (d !== ans && !wrongs.includes(d)) wrongs.push(d); }
    const typ = (v) => (v ? 'সত্যবাদী' : 'মিথ্যাবাদী');
    const caseLine = (v0) => {
      const ms = [];
      for (let m = 0; m < 1 << n; m++) { const t = [...Array(n).keys()].map((i) => ((m >> i) & 1) === 1); if (t[0] === v0) ms.push(t); }
      const good = ms.find((t) => st.every((p, s) => p.f(t) === t[s]));
      if (good) return `ধরি ${N[0]} ${typ(v0)} → সব কথা মেলে শুধু এই বিন্যাসে: ${N.map((nm, i) => `${nm} ${typ(good[i])}`).join(', ')}`;
      const ex = ms.find((t) => st[0].f(t) === t[0]) || ms[0];
      const bad = st.findIndex((p, s) => p.f(ex) !== ex[s]);
      return `ধরি ${N[0]} ${typ(v0)} → বিরোধ: যেমন ${N.map((nm, i) => `${nm} ${typ(ex[i])}`).join(', ')} নিলে ${N[bad]}-এর কথা "${st[bad].en(N)}" ${st[bad].f(ex) ? 'সত্য' : 'মিথ্যা'} হয়, অথচ সে ${typ(ex[bad])}; বাকি বিন্যাসেও একই রকম বিরোধ → বাতিল`;
    };
    const en = `On an island, every person is either a truth-teller (always tells the truth) or a liar (always lies). ${N.map((nm, s) => `${nm} says: "${st[s].en(N)}"`).join(' ')} Who is/are the truth-teller(s)?`;
    const bn = `একটি দ্বীপে প্রত্যেকে হয় সত্যবাদী (সবসময় সত্য বলে) নয়তো মিথ্যাবাদী (সবসময় মিথ্যা বলে)। ${N.map((nm, s) => `${nm} বলে: "${st[s].bn(N)}"`).join(' ')} কে/কারা সত্যবাদী?`;
    return mkS({
      en, bn, ans, wrong: shuffle(wrongs),
      steps: [
        'মূল নিয়ম: সত্যবাদীর কথা সত্য, মিথ্যাবাদীর কথা মিথ্যা — অর্থাৎ প্রত্যেকের কথার সত্যতা = সে সত্যবাদী কিনা।',
        caseLine(true), caseLine(false),
        `যাচাই: ${N.map((nm, s) => `${nm}-এর কথা ${st[s].f(sol) ? 'সত্য' : 'মিথ্যা'} (${typ(sol[s])}) ✓`).join('; ')}`,
        `উত্তর: ${ans}`,
      ],
      trick: '"X is a liar" বললে বক্তা ও X আলাদা ধরনের; "X is a truth-teller" বললে বক্তা ও X একই ধরনের — এই জোড়াগুলো দিয়ে শুরু করো। কেউ "আমি মিথ্যাবাদী" বলতে পারে না।',
    });
  }
}

// ---------------- culprit: exactly one true / one lie ----------------
function culprit() {
  const ctx = pick([['broke the window', 'জানালা ভেঙেছে'], ['ate the cake', 'কেকটা খেয়েছে'], ['took the key', 'চাবিটা নিয়েছে'], ['spilled the ink', 'কালি ফেলেছে']]);
  for (;;) {
    const n = 4, N = sample(NAMES, n), S = [];
    for (let s = 0; s < n; s++) {
      const o = [...Array(n).keys()].filter((x) => x !== s), x = pick(o), y = pick(o.filter((z) => z !== x));
      S.push(pick([
        { en: `"I did not do it."`, bn: `"আমি করিনি।"`, f: (c) => c !== s },
        { en: `"${N[x]} did it."`, bn: `"${N[x]} করেছে।"`, f: (c) => c === x },
        { en: `"${N[x]} did not do it."`, bn: `"${N[x]} করেনি।"`, f: (c) => c !== x },
        { en: `"It was either ${N[x]} or ${N[y]}."`, bn: `"${N[x]} বা ${N[y]} — এদের একজন।"`, f: (c) => c === x || c === y },
      ]));
    }
    const cnt = [...Array(n).keys()].map((c) => S.filter((st) => st.f(c)).length);
    const ks = [1, n - 1].filter((k) => cnt.filter((v) => v === k).length === 1);
    if (!ks.length) continue;
    const k = pick(ks), c = cnt.indexOf(k), oneTrue = k === 1;
    return mkS({
      en: `One of four children ${ctx[0]}. ${N.map((nm, s) => `${nm}: ${S[s].en}`).join(' ')} If ${oneTrue ? 'only one of them is telling the truth' : 'only one of them is lying'}, who ${ctx[0]}?`,
      bn: `চারজন শিশুর একজন ${ctx[1]}। ${N.map((nm, s) => `${nm}: ${S[s].bn}`).join(' ')} ${oneTrue ? 'ঠিক একজনই সত্য বলছে' : 'ঠিক একজনই মিথ্যা বলছে'} — তাহলে কে ${ctx[1]}?`,
      ans: N[c], wrong: N.filter((_, i) => i !== c),
      steps: [
        'পদ্ধতি: প্রত্যেককে একে একে দোষী ধরে দেখো, প্রতিবার কতগুলো কথা সত্য হয়',
        ...N.map((nm, i) => `${nm} দোষী ধরলে সত্য কথা = ${cnt[i]}টি${cnt[i] === k ? ' ✓' : ''}`),
        `শর্ত: সত্য কথা ঠিক ${k}টি → শুধু ${N[c]}-এর ক্ষেত্রে মেলে → উত্তর ${N[c]}`,
      ],
      trick: 'পরস্পর-বিরোধী দুটি কথা ("X করেছে" / "X করেনি") খোঁজো — তাদের একটি সত্য হবেই, তাই বাকিরা সবাই মিথ্যা (বা উল্টো)।',
    });
  }
}

// ---------------- lying days ----------------
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const DB = ['সোমবার', 'মঙ্গলবার', 'বুধবার', 'বৃহস্পতিবার', 'শুক্রবার', 'শনিবার', 'রবিবার'];
function lieday() {
  const STM = [
    { en: 'Yesterday was one of my lying days.', bn: 'গতকাল আমার মিথ্যা বলার দিন ছিল।', f: (L, d) => L.has((d + 6) % 7) },
    { en: 'Tomorrow will be one of my lying days.', bn: 'আগামীকাল আমার মিথ্যা বলার দিন।', f: (L, d) => L.has((d + 1) % 7) },
    { en: 'Yesterday I told the truth.', bn: 'গতকাল আমি সত্য বলেছিলাম।', f: (L, d) => !L.has((d + 6) % 7) },
  ];
  for (;;) {
    const two = Math.random() < 0.6, np = two ? 2 : 1;
    const ppl = Array.from({ length: np }, () => { const st = ri(0, 6), len = pick([3, 3, 4]); return { L: new Set(Array.from({ length: len }, (_, k) => (st + k) % 7)), st, len, s: pick(STM) }; });
    if (two && [...ppl[0].L].some((d) => ppl[1].L.has(d))) continue;
    const ok = [];
    for (let d = 0; d < 7; d++) if (ppl.every((p) => p.s.f(p.L, d) === !p.L.has(d))) ok.push(d);
    if (ok.length !== 1) continue;
    const d = ok[0], nm = two ? sample(['The Lion', 'The Unicorn', 'The Fox', 'The Owl'], 2) : [pick(['Rohan', 'Meera', 'The parrot'])];
    const nb = nm.map((x) => ({ 'The Lion': 'সিংহ', 'The Unicorn': 'ইউনিকর্ন', 'The Fox': 'শিয়াল', 'The Owl': 'পেঁচা', Rohan: 'রোহন', Meera: 'মীরা', 'The parrot': 'টিয়া' }[x]));
    const rng = (p) => `${DAYS[p.st]} to ${DAYS[(p.st + p.len - 1) % 7]}`, rngB = (p) => `${DB[p.st]} থেকে ${DB[(p.st + p.len - 1) % 7]}`;
    const bad = [0, 1, 2, 3, 4, 5, 6].filter((x) => x !== d);
    const why = (p, x) => `${DAYS[x]}: ${p.L.has(x) ? 'মিথ্যার দিন' : 'সত্যের দিন'}, কথাটি ${p.s.f(p.L, x) ? 'সত্য' : 'মিথ্যা'}`;
    return mkS({
      en: `${nm.map((x, i) => `${x} lies from ${rng(ppl[i])} and tells the truth on the other days.`).join(' ')} One day ${nm.map((x, i) => `${x.replace('The ', 'the ')} said, "${ppl[i].s.en}"`).join(' and ')} What day was it?`,
      bn: `${nb.map((x, i) => `${x} ${rngB(ppl[i])} মিথ্যা বলে, অন্য দিনে সত্য।`).join(' ')} একদিন ${nb.map((x, i) => `${x} বলল, "${ppl[i].s.bn}"`).join(' এবং ')} দিনটি কী বার?`,
      ans: DAYS[d], wrong: shuffle(bad.map((x) => DAYS[x])),
      steps: [
        'নিয়ম: যেদিন সে সত্য বলে সেদিন কথাটি সত্য হতে হবে; মিথ্যার দিনে কথাটি মিথ্যা হতে হবে',
        'সাতটি দিন একে একে পরীক্ষা করো',
        ...ppl.map((p, i) => `${nb[i]} — ${why(p, d)} → নিয়ম মেলে ✓`),
        `অন্য দিন, যেমন ${ppl.map((p, i) => `${nb[i]}: ${why(p, bad.find((x) => p.s.f(p.L, x) !== !p.L.has(x)) ?? bad[0])}`).join('; ')} → মেলে না`,
        `উত্তর: ${DAYS[d]}`,
      ],
      trick: 'সীমানার দিনগুলোই (মিথ্যার শুরু বা শেষের ঠিক আগে/পরে) সাধারণত উত্তর — আগে ওগুলো পরীক্ষা করো।',
    });
  }
}

// ---------------- attribute puzzle (grid elimination) ----------------
const ATTR = [
  { en: 'city', bn: 'শহর', it: ['Delhi', 'Kolkata', 'Mumbai', 'Chennai'], v: ['lives in', 'থাকে', 'live in'] },
  { en: 'colour', bn: 'রং', it: ['Red', 'Blue', 'Green', 'Yellow'], v: ['likes', 'পছন্দ করে', 'like'] },
  { en: 'sport', bn: 'খেলা', it: ['Cricket', 'Football', 'Hockey', 'Tennis'], v: ['plays', 'খেলে', 'play'] },
  { en: 'subject', bn: 'বিষয়', it: ['History', 'Physics', 'Economics', 'Geography'], v: ['teaches', 'পড়ান', 'teach'] },
];
function attr() {
  for (;;) {
    const A = pick(ATTR), n = pick([3, 4, 4]), N = sample(NAMES, n), I = sample(A.it, n), sol = shuffle([...Array(n).keys()]); // person p gets item sol[p]
    const clues = [], cand = [];
    for (let p = 0; p < n; p++) for (let x = 0; x < n; x++) if (sol[p] !== x) cand.push({ p, x, pos: false });
    for (let p = 0; p < n; p++) cand.push({ p, x: sol[p], pos: true });
    const pool = shuffle(cand);
    const solve = (cl) => {
      const poss = N.map(() => new Set([...Array(n).keys()])), log = [];
      for (const c of cl) { if (c.pos) poss[c.p] = new Set([c.x]); else poss[c.p].delete(c.x); }
      for (let ch = true; ch;) {
        ch = false;
        for (let p = 0; p < n; p++) if (poss[p].size === 1) { const x = [...poss[p]][0]; for (let q = 0; q < n; q++) if (q !== p && poss[q].has(x)) { poss[q].delete(x); ch = true; } }
        for (let x = 0; x < n; x++) { const who = [...Array(n).keys()].filter((p) => poss[p].has(x)); if (who.length === 1 && poss[who[0]].size > 1) { poss[who[0]] = new Set([x]); log.push(`${I[x]} আর কেউ নিতে পারে না → ${N[who[0]]} = ${I[x]}`); ch = true; } }
      }
      return { poss, log, done: poss.every((s) => s.size === 1) };
    };
    for (const c of pool) {
      if (c.pos && Math.random() < 0.7) continue;
      clues.push(c);
      if (solve(clues).done) break;
    }
    const r = solve(clues);
    if (!r.done || clues.length > 6 || clues.length < 2 || clues.filter((c) => !c.pos).length < 2) continue;
    const stated = (p, x) => clues.some((c) => c.pos && c.p === p && c.x === x);
    const unstated = [...Array(n).keys()].filter((p) => !stated(p, sol[p]));
    if (!unstated.length) continue;
    const p0 = pick(unstated), ans = `${N[p0]} ${A.v[0]} ${I[sol[p0]]}.`;
    const wrong = [];
    for (let p = 0; p < n; p++) for (let x = 0; x < n; x++) if (sol[p] !== x && !clues.some((c) => !c.pos && c.p === p && c.x === x)) wrong.push(`${N[p]} ${A.v[0]} ${I[x]}.`);
    if (wrong.length < 3) continue;
    const cEn = clues.map((c) => (c.pos ? `${N[c.p]} ${A.v[0]} ${I[c.x]}.` : `${N[c.p]} does not ${A.v[2]} ${I[c.x]}.`)).join(' ');
    const cBn = clues.map((c) => (c.pos ? `${N[c.p]} ${I[c.x]} ${A.v[1]}।` : `${N[c.p]} ${I[c.x]} ${A.v[1]} না।`)).join(' ');
    const grid = N.map((nm, p) => `${nm} = ${I[sol[p]]}`).join(', ');
    return mkS({
      en: `${n} friends ${joinN(N)} each have a different ${A.en} among ${joinN(I)}. ${cEn} Which of the following must be true?`,
      bn: `${n} বন্ধু ${N.join(', ')} — প্রত্যেকের আলাদা ${A.bn} (${I.join(', ')})। ${cBn} নিচের কোনটি অবশ্যই সত্য?`,
      ans, wrong: shuffle(wrong),
      steps: [
        `টেবিল বানাও: সারিতে নাম, কলামে ${A.bn}; প্রতিটি "না" ক্লুতে ঘরে ✗`,
        `প্রতি সারিতে ও প্রতি কলামে ঠিক একটি ✓ থাকবে — একটি ঘর বাকি থাকলে সেটাই ✓`,
        ...r.log.slice(0, 2),
        `পূর্ণ সমাধান: ${grid}`,
        `উত্তর: ${ans}`,
      ],
      trick: 'যে সারি বা কলামে সবচেয়ে বেশি ✗, সেখান থেকে শুরু করো — একটা ✓ বসলেই কলাম থেকে অন্যদের বাদ দাও।',
    });
  }
}

const types = [
  { id: 'ess1', lvl: 1, bn: 'সবসময় থাকে / অপরিহার্য অংশ', gen: ess1 },
  { id: 'mp', lvl: 1, bn: 'যদি–তবে: সরাসরি সিদ্ধান্ত', gen: mp },
  { id: 'knights1', lvl: 1, bn: 'সত্যবাদী–মিথ্যাবাদী (২ জন)', gen: () => knights(2, 1) },
  { id: 'ess2', lvl: 2, bn: 'অপরিহার্য জোড়া', gen: ess2 },
  { id: 'ifthen', lvl: 2, bn: 'যদি–তবে: উল্টো দিক ও ফাঁদ', gen: ifthen },
  { id: 'unless', lvl: 2, bn: 'only if / necessary / unless', gen: unless },
  { id: 'knights2', lvl: 2, bn: 'সত্যবাদী–মিথ্যাবাদী (৩ জন)', gen: () => knights(3, 1) },
  { id: 'culprit', lvl: 2, bn: 'কে দোষী: ঠিক একজন সত্য/মিথ্যা বলে', gen: culprit },
  { id: 'chain', lvl: 3, bn: 'নিয়মের শৃঙ্খল: নিশ্চিত সিদ্ধান্ত', gen: chain },
  { id: 'knights3', lvl: 3, bn: 'সত্যবাদী–মিথ্যাবাদী: গণনা ও যৌগিক কথা', gen: () => knights(3, 2) },
  { id: 'lieday', lvl: 3, bn: 'মিথ্যা বলার দিন — আজ কী বার', gen: lieday },
  { id: 'attr', lvl: 3, bn: 'ছোট বৈশিষ্ট্য-ধাঁধা: কোনটি অবশ্যই সত্য', gen: attr },
];

const SV = (body, label, h = 150) => `<svg viewBox="0 0 380 ${h}" role="img" aria-label="${label}">${body}</svg>`;
const FIG_IF = SV(
  `<rect x="20" y="20" width="150" height="40" rx="8" fill="none" stroke="currentColor" stroke-width="2"/><text x="95" y="40" text-anchor="middle" dominant-baseline="central" font-size="13" fill="currentColor">P (বৃষ্টি)</text><rect x="210" y="20" width="150" height="40" rx="8" fill="none" stroke="var(--c)" stroke-width="2"/><text x="285" y="40" text-anchor="middle" dominant-baseline="central" font-size="13" fill="currentColor">Q (মাঠ ভেজা)</text><path d="M172 40h34m-6 -5l6 5l-6 5" stroke="currentColor" stroke-width="2" fill="none"/><text x="190" y="85" text-anchor="middle" font-size="12" fill="currentColor">P ঘটলে → Q নিশ্চিত ✓   |   Q নেই → P নেই ✓</text><text x="190" y="110" text-anchor="middle" font-size="12" fill="var(--c)">Q আছে → P? জানা নেই ✗   |   P নেই → Q? জানা নেই ✗</text><text x="190" y="135" text-anchor="middle" font-size="11" fill="currentColor">(মাঠ পাইপের জলেও ভিজতে পারে)</text>`,
  'যদি P তবে Q: বৈধ ও অবৈধ সিদ্ধান্ত',
);

const lessons = [
  {
    t: 'শূন্য থেকে: "সবসময় থাকে" (Verification of truth)', lvl: 1, drill: ['ess1', 'ess2'],
    points: [
      'প্রশ্ন: "A river always has: (a) Fish (b) Banks (c) Boats (d) Bridge" — এমন জিনিস বাছতে হবে যা ছাড়া নদী নদীই থাকে না।',
      'পরীক্ষা করা হয় সংজ্ঞা বোঝা: কোনটা জিনিসটার অংশ/সংজ্ঞা, আর কোনটা প্রায়ই থাকে কিন্তু আবশ্যিক নয়।',
      'পদ্ধতি — "বাদ দিয়ে দেখো": অপশনটা না থাকলেও কি জিনিসটা টিকে থাকে? টিকে থাকলে সেটা অপরিহার্য নয়।',
      'কেন কাজ করে: "always" মানে একটিও ব্যতিক্রম নেই। একটি বাস্তব ব্যতিক্রম (শীতে পাতাহীন গাছ, ডিজিটাল ঘড়ি) পেলেই অপশনটি বাতিল।',
      'ফাঁদ: যা "সাধারণত" থাকে (গাছের পাতা, ঘড়ির কাঁটা, তালার চাবি) — কিন্তু "সবসময়" নয়।',
    ],
    exs: [
      { q: 'A clock always has: Hands / Dial / Power source / Alarm', steps: ['ডিজিটাল ঘড়িতে কাঁটা ও ডায়াল নেই → বাদ', 'অ্যালার্ম সব ঘড়িতে নেই → বাদ', 'চলতে শক্তি লাগবেই → Power source'] },
      { q: 'A desert always has: Sand / Camels / Low rainfall / Oasis', steps: ['লাদাখ/অ্যান্টার্কটিকার মরুভূমিতে বালি-উট নেই', 'মরুভূমির সংজ্ঞাই কম বৃষ্টি', 'উত্তর: Low rainfall'] },
    ],
  },
  {
    t: 'যদি–তবে: কোন সিদ্ধান্ত বৈধ', lvl: 1, drill: ['mp', 'ifthen'],
    points: [
      '"If P, then Q" — P ঘটলেই Q ঘটবে; কিন্তু Q অন্য কারণেও ঘটতে পারে।',
      'বৈধ ১ (Modus Ponens): P ঘটেছে → Q ঘটেছে।',
      'বৈধ ২ (Modus Tollens / contrapositive): Q ঘটেনি → P ঘটেনি। কেন: P ঘটলে Q ঘটতই; Q নেই মানে P থাকতে পারে না।',
      'অবৈধ ১: Q ঘটেছে → P ঘটেছে (মাঠ ভেজা মানেই বৃষ্টি নয়)।',
      'অবৈধ ২: P ঘটেনি → Q ঘটেনি (বৃষ্টি না হলেও মাঠ ভিজতে পারে)।',
      'অবৈধ ক্ষেত্রে সঠিক উত্তর: "নিশ্চিত বলা যায় না" (cannot be determined)।',
    ],
    fig: FIG_IF,
    formula: ['P → Q, P ⇒ Q', 'P → Q, not Q ⇒ not P', 'P → Q ≡ not Q → not P'],
    exs: [
      { q: 'If the power fails, the pump stops. The pump did not stop.', steps: ['ফল (pump stops) ঘটেনি', 'contrapositive: পাম্প না থামলে বিদ্যুৎ যায়নি', 'নিশ্চিত: The power did not fail'] },
      { q: 'If it rains, the ground gets wet. The ground is wet.', steps: ['Q ঘটেছে — P সম্পর্কে নিয়ম কিছু বলে না', 'বৃষ্টি হয়েছে কিনা নিশ্চিত নয়'] },
    ],
  },
  {
    t: 'only if, necessary, sufficient, unless — অনুবাদ করে নাও', lvl: 2, drill: ['unless', 'ifthen'],
    points: [
      '"P only if Q" = P → Q (P ঘটেছে মানে Q অবশ্যই ঘটেছে)। "only if"-এর পরের অংশ = শর্ত (ফল দিক)।',
      '"Q is necessary for P" = P → Q। "P is sufficient for Q" = P → Q।',
      '"Unless A, B" = "If not A, then B"।',
      'কেন কাজ করে: সব বাক্যকে একই ছাঁচে (If __ then __) আনলে একটাই নিয়মে (Modus Ponens/Tollens) সমাধান হয়।',
      'ফাঁদ: "only if"-কে "if" ভেবে দিক উল্টে ফেলা।',
    ],
    formula: ['P only if Q ≡ P → Q', 'Q necessary for P ≡ P → Q', 'Unless A, B ≡ not A → B'],
    exs: [
      { q: 'Ravi passes the exam only if Ravi studies regularly. Ravi passed.', steps: ['অনুবাদ: pass → study', 'pass ঘটেছে → study নিশ্চিত', 'Ravi studies regularly'] },
      { q: 'Unless the alarm rings, Mita does not wake up early. Mita woke up early.', steps: ['not ring → not wake', 'wake ঘটেছে → contrapositive → ring ঘটেছে', 'The alarm rang'] },
    ],
  },
  {
    t: 'নিয়মের শৃঙ্খল ও "নিশ্চিত সত্য"', lvl: 3, drill: ['chain', 'unless'],
    points: [
      'P → Q, Q → R, R → S হলে P থেকে সোজা S (transitivity)।',
      'not S থেকে উল্টো দিকে: not R, not Q, not P।',
      'মাঝের তথ্য (Q ঘটেছে) দিলে সামনে R, S নিশ্চিত, কিন্তু পেছনে P অনিশ্চিত।',
      'কেন কাজ করে: প্রতিটি তীর শুধু একদিকে "নিশ্চয়তা" বহন করে; সামনে সত্য, পেছনে মিথ্যা ছড়ায়।',
      '"Definitely true" = সব সম্ভাবনায় সত্য; "possibly true" = অন্তত একটিতে সত্য — দুটো আলাদা।',
    ],
    exs: [
      { q: 'If server crashes → website down → orders delayed → customers complain. Customers did not complain.', steps: ['not complain → not delayed', 'not delayed → website not down', 'website not down → server did not crash'] },
    ],
  },
  {
    t: 'সত্যবাদী ও মিথ্যাবাদী (Knights & Knaves)', lvl: 2, drill: ['knights1', 'knights2', 'knights3'],
    points: [
      'সত্যবাদী সবসময় সত্য, মিথ্যাবাদী সবসময় মিথ্যা বলে। তাই: বক্তার কথার সত্যতা = বক্তা সত্যবাদী কিনা।',
      'পদ্ধতি (কেস পদ্ধতি): একজনকে সত্যবাদী ধরো → তার কথা সত্য → অন্যদের ধরন বের হয় → সবার কথা মেলে কিনা দেখো। না মিললে উল্টো ধরো।',
      '"X মিথ্যাবাদী" বললে বক্তা আর X আলাদা ধরনের (সত্যবাদী হলে X সত্যিই মিথ্যাবাদী; মিথ্যাবাদী হলে X সত্যবাদী)।',
      '"X আর আমি একই ধরনের" — কে বলছে সেটা যা-ই হোক, X সবসময় সত্যবাদী! (দুই কেস করে দেখো)',
      'কেউ "আমি মিথ্যাবাদী" বলতে পারে না — সত্যবাদী বললে মিথ্যা হয়, মিথ্যাবাদী বললে সত্য হয়।',
      'কেন কাজ করে: n জন হলে মাত্র 2ⁿ সম্ভাবনা (3 জনে 8টি) — সব পরীক্ষা করলে উত্তর নিশ্চিত।',
    ],
    exs: [
      { q: 'A: "B is a liar." B: "A and I are of the same type."', steps: ['B-র কথা থেকে: A সত্যবাদী (নিয়ম)', 'A সত্যবাদী → B মিথ্যাবাদী', 'যাচাই: B মিথ্যাবাদী, তার কথা "একই ধরন" মিথ্যা ✓ → শুধু A সত্যবাদী'] },
    ],
  },
  {
    t: 'কে দোষী? ও মিথ্যা বলার দিন', lvl: 3, drill: ['culprit', 'lieday'],
    points: [
      '"ঠিক একজন সত্য বলছে" — প্রত্যেককে দোষী ধরে সত্য কথা গোনো; যেখানে গোনা = 1, সেটাই উত্তর।',
      'দুটি পরস্পরবিরোধী কথা থাকলে (X করেছে / X করেনি) তাদের একটি সত্য হবেই — বাকিদের সম্পর্কে দ্রুত সিদ্ধান্ত।',
      'মিথ্যার দিন: প্রতিটি দিন ধরে দেখো — সত্যের দিনে কথাটি সত্য, মিথ্যার দিনে কথাটি মিথ্যা হতে হবে।',
      '"গতকাল আমি মিথ্যা বলেছিলাম" — সত্যের দিনে বললে গতকাল মিথ্যার দিন; মিথ্যার দিনে বললে গতকাল সত্যের দিন → তাই শুধু সীমানার দিনে বলা সম্ভব।',
      'কেন কাজ করে: সম্ভাবনা সীমিত (4 জন দোষী, 7টি দিন) — সব পরীক্ষা করা যায় এবং ঠিক একটিই শর্ত মানে।',
    ],
    exs: [
      { q: 'সিংহ সোম–বুধ মিথ্যা বলে, ইউনিকর্ন বৃহস্পতি–শনি। দুজনেই বলে "গতকাল আমার মিথ্যার দিন ছিল"।', steps: ['সিংহ পারে বলতে: সোম (মিথ্যা) ও বৃহস্পতি (সত্য)', 'ইউনিকর্ন পারে: বৃহস্পতি (মিথ্যা) ও রবি (সত্য)', 'দুজনেরই মেলে: বৃহস্পতিবার'] },
    ],
  },
  {
    t: 'ছোট বৈশিষ্ট্য-ধাঁধা: টেবিল পদ্ধতি', lvl: 3, drill: ['attr'],
    points: [
      '3–4 জন, প্রত্যেকের আলাদা শহর/রং/খেলা — ক্লু থেকে কে কোনটা বের করতে হয়।',
      'টেবিল: সারিতে মানুষ, কলামে জিনিস। "না" ক্লুতে ✗, "হ্যাঁ" ক্লুতে ✓ এবং সেই সারি ও কলামের বাকি ঘরে ✗।',
      'প্রতিটি সারি ও কলামে ঠিক একটি ✓ — কোথাও একটাই ঘর খালি থাকলে সেটা ✓।',
      'কেন কাজ করে: এটা এক-এক মিল (one-to-one) — একজন একটাই নেয়, একটাকে একজনই নেয়; তাই বাদ দিতে দিতে একটিই বাকি থাকে।',
      '"অবশ্যই সত্য" প্রশ্নে এমন তথ্য খোঁজো যা ক্লুতে সরাসরি নেই কিন্তু টেবিল থেকে বের হয়।',
    ],
    exs: [
      { q: 'Asha, Dev, Gita — Red, Blue, Green। Asha Red নয়, Asha Blue নয়; Dev Red নয়।', steps: ['Asha = Green (একটাই বাকি)', 'Dev Red নয়, Green নয় → Blue', 'Gita = Red'] },
    ],
  },
  {
    t: '⚡ দ্রুত সমাধানের কৌশল', lvl: 3, drill: ['chain', 'knights3', 'culprit', 'lieday', 'attr'],
    points: [
      'যদি–তবে প্রশ্নে চার লাইনের ছক মুখস্থ: P→Q ✓, ¬Q→¬P ✓, Q→P ✗, ¬P→¬Q ✗।',
      '"only if"-এর পরের অংশ সবসময় তীরের মাথায়: A only if B = A → B।',
      'Knights: "X is a liar" → বক্তা ≠ X; "X is truthful" → বক্তা = X (একই ধরন) — এগুলো দিয়ে জোড়া বানাও, তারপর একটা কেস।',
      '"Exactly k of us are truth-tellers" — k-এর মান ধরে সরাসরি গোনো।',
      'দোষী প্রশ্নে বিরোধী জোড়া খোঁজো; মিথ্যার দিনে সীমানার দিন আগে পরীক্ষা করো।',
      'Essential-এ "একটা ব্যতিক্রম ভাবো" — 5 সেকেন্ডে অপশন কাটা যায়।',
    ],
    exs: [
      { q: 'A: "B and I are the same type." B: "C is a liar." C: "Exactly one of us is a truth-teller."', steps: ['A-র কথা থেকে B সত্যবাদী', 'B সত্য → C মিথ্যাবাদী', 'C-র কথা মিথ্যা হতে হবে: A সত্য হলে A, B সত্যবাদী = 2 জন → কথা মিথ্যা ✓', 'A মিথ্যাবাদী হলে শুধু B = 1 জন → C-র কথা সত্য হয়ে যায় ✗ → উত্তর: A ও B'] },
    ],
  },
];

const P = (name, identify, method, ex, types, shortcut, trap) => ({ name, identify, method, ex, ...(types ? { types } : {}), ...(shortcut ? { shortcut } : {}), ...(trap ? { trap } : {}) });
const notes = {
  concept: [
    'Verification of truth = সংজ্ঞার পরীক্ষা: যা ছাড়া জিনিসটা জিনিসটাই থাকে না, সেটাই "always has"।',
    'একটিমাত্র বাস্তব ব্যতিক্রম পেলেই "always" ভেঙে যায়।',
    'যদি P তবে Q: P থেকে Q নিশ্চিত, ¬Q থেকে ¬P নিশ্চিত; Q থেকে P বা ¬P থেকে ¬Q নিশ্চিত নয়।',
    'only if / necessary / sufficient / unless — সব আগে "If … then …" ছাঁচে অনুবাদ করো।',
    '"Definitely true" = সব বৈধ সম্ভাবনায় সত্য; একটি সম্ভাবনায়ও মিথ্যা হলে "definitely" নয়।',
    'সত্যবাদী-মিথ্যাবাদী: কথার সত্যতা = বক্তার ধরন। ছোট সংখ্যায় সব সম্ভাবনা পরীক্ষা করা যায়।',
    'দোষী/দিন খোঁজা: প্রতিটি সম্ভাব্য উত্তর ধরে শর্ত মেলাও — "brute force" ছোট প্রশ্নে সবচেয়ে নিরাপদ।',
    'বৈশিষ্ট্য-ধাঁধা: এক-এক মিল টেবিলে ✗/✓ দিয়ে বাদ দাও।',
  ],
  patterns: [
    P('সবসময় থাকে (একটি)', 'দেখলেই বুঝবে: "A ___ always has", "essential part of"।', ['প্রতিটি অপশন বাদ দিয়ে ভাবো', 'ব্যতিক্রম পেলে বাদ'], { q: 'A lock always has: Key / Mechanism / Chain / Brass', steps: ['নম্বর-তালায় চাবি নেই', 'Mechanism'] }, ['ess1'], undefined, 'যা প্রায় সবসময় থাকে (চাবি, পাতা, কাঁটা) সেটাই ফাঁদ।'),
    P('অপরিহার্য জোড়া', 'দেখলেই বুঝবে: অপশনগুলো দুটি করে জিনিস।', ['জোড়ার দুটিই অপরিহার্য হতে হবে', 'একটি ঐচ্ছিক হলেই বাদ'], { q: 'A school always has: (a) Students and Teachers (b) Students and Library', steps: ['লাইব্রেরি ঐচ্ছিক', '(a)'] }, ['ess2']),
    P('Modus Ponens', 'দেখলেই বুঝবে: If P then Q; P ঘটেছে।', ['Q নিশ্চিত'], { q: 'If Amit gets the job, he moves to Pune. Amit got the job.', steps: ['Amit moves to Pune'] }, ['mp']),
    P('Modus Tollens (contrapositive)', 'দেখলেই বুঝবে: If P then Q; Q ঘটেনি।', ['not Q → not P'], { q: 'If the river floods, the bridge is closed. The bridge is not closed.', steps: ['The river did not flood'] }, ['ifthen'], 'P → Q ≡ not Q → not P'),
    P('ফলাফল দেখে কারণ ধরা (Affirming the consequent)', 'দেখলেই বুঝবে: If P then Q; Q ঘটেছে; অপশনে "P ঘটেছে"।', ['Q অন্য কারণেও হতে পারে', 'P নিশ্চিত নয়'], { q: 'If it rains, the ground gets wet. The ground is wet.', steps: ['বৃষ্টি হয়েছে কিনা নিশ্চিত নয়'] }, ['ifthen'], undefined, '"P ঘটেছে" অপশনটি সবচেয়ে বড় ফাঁদ।'),
    P('কারণ না থাকলে ফলও নেই? (Denying the antecedent)', 'দেখলেই বুঝবে: If P then Q; P ঘটেনি।', ['Q সম্পর্কে কিছু বলা যায় না'], { q: 'If the train is late, Sunil misses the interview. The train was not late.', steps: ['Sunil অন্য কারণে মিস করতে পারে', 'নিশ্চিত নয়'] }, ['ifthen']),
    P('only if', 'দেখলেই বুঝবে: "A only if B"।', ['A → B লেখো', 'তারপর সাধারণ নিয়ম'], { q: 'Ravi gets a scholarship only if he passes. He got the scholarship.', steps: ['scholarship → pass', 'He passed'] }, ['unless'], 'A only if B ≡ A → B', '"only if"-কে উল্টো দিকে পড়া।'),
    P('necessary / sufficient', 'দেখলেই বুঝবে: "B is necessary for A", "A is sufficient for B"।', ['necessary-র পরের অংশ = তীরের মাথা', 'sufficient-এর আগের অংশ = তীরের লেজ'], { q: 'Passing is necessary for the scholarship. Ravi did not pass.', steps: ['scholarship → pass', 'not pass → not scholarship'] }, ['unless']),
    P('unless', 'দেখলেই বুঝবে: "Unless A, B"।', ['not A → B', 'not B → A'], { q: 'Unless the alarm rings, Mita does not wake early. She woke early.', steps: ['not ring → not wake', 'wake → ring'] }, ['unless'], 'Unless A, B ≡ not A → B'),
    P('নিয়মের শৃঙ্খল', 'দেখলেই বুঝবে: তিন-চারটি If-then পরপর যুক্ত।', ['সামনে: P থেকে শেষ পর্যন্ত', 'পেছনে: শেষের না থেকে শুরুর না'], { q: 'P→Q→R→S, not S', steps: ['not R, not Q, not P'] }, ['chain']),
    P('দুই জনের সত্যবাদী-মিথ্যাবাদী', 'দেখলেই বুঝবে: island, always lies / always tells the truth, দুটি কথা।', ['একজনকে সত্যবাদী ধরো', 'মেলালে উত্তর, না মিললে উল্টো'], { q: 'A: "B is a truth-teller." B: "A and I are of different types."', steps: ['A সত্য → B সত্য → B-র কথা "আলাদা" মিথ্যা ✗', 'A মিথ্যা → B মিথ্যাবাদী → B-র কথা "আলাদা" মিথ্যা হতে হবে, কিন্তু দুজনেই মিথ্যাবাদী → একই → মিথ্যা ✓', 'কেউই সত্যবাদী নয়'] }, ['knights1']),
    P('তিন জনের সত্যবাদী-মিথ্যাবাদী', 'দেখলেই বুঝবে: তিনজনের কথা, একে অপরকে নিয়ে।', ['"X is a liar" → আলাদা ধরন', '8টি সম্ভাবনার মধ্যে কেস কাটো'], { q: 'A: "B is a liar." B: "C is a liar." C: "A and B are both liars."', steps: ['A ≠ B, B ≠ C (প্রথম দুটি কথা থেকে)', 'A সত্য ধরলে: B মিথ্যা, C সত্য — কিন্তু C-র কথা "A ও B দুজনেই মিথ্যাবাদী" মিথ্যা হয়ে যায় ✗', 'A মিথ্যা: B সত্য, C মিথ্যা — C-র কথা মিথ্যা ✓', 'উত্তর: শুধু B'] }, ['knights2']),
    P('গণনার কথা ("Exactly k of us")', 'দেখলেই বুঝবে: "exactly one of us", "at least one of us is a liar"।', ['k-এর সাথে বক্তার ধরন মেলাও', '"At least one liar" সত্যবাদী বললে অন্য কেউ মিথ্যাবাদী; মিথ্যাবাদী বলতে পারে না'], { q: 'A: "At least one of us is a liar." B: (চুপ)', steps: ['A মিথ্যাবাদী হলে কথাটা সত্য হয়ে যায় ✗', 'A সত্যবাদী, আর B মিথ্যাবাদী'] }, ['knights3']),
    P('কে দোষী (ঠিক একজন সত্য/মিথ্যা)', 'দেখলেই বুঝবে: "only one of them is telling the truth/lying"।', ['প্রত্যেককে দোষী ধরে সত্য কথা গোনো', 'শর্ত মেলানো একজনই উত্তর'], { q: 'A: "B did it." B: "D did it." C: "I didn\'t." D: "B is lying." — ঠিক একজন সত্য।', steps: ['B ও D বিরোধী → একজন সত্য', 'তাই A, C মিথ্যা → C করেছে', 'যাচাই: C দোষী: A ✗, B ✗, C ✗, D ✓ → 1 জন ✓'] }, ['culprit']),
    P('মিথ্যা বলার দিন', 'দেখলেই বুঝবে: "lies on Mon, Tue, Wed", "Yesterday I lied"।', ['সাত দিন পরীক্ষা', 'সত্যের দিনে কথা সত্য, মিথ্যার দিনে মিথ্যা'], { q: 'Lion: Mon–Wed মিথ্যা; Unicorn: Thu–Sat। দুজনেই "Yesterday I lied"।', steps: ['Lion: Mon বা Thu', 'Unicorn: Thu বা Sun', 'Thursday'] }, ['lieday']),
    P('বৈশিষ্ট্য-ধাঁধা', 'দেখলেই বুঝবে: 3–4 জন, প্রত্যেকের আলাদা শহর/রং, কিছু "না" ক্লু।', ['টেবিল বানাও', '✗ দিয়ে বাদ', 'এক-এক মিল ব্যবহার করো'], { q: 'Asha, Binod, Chitra; Delhi, Kolkata, Mumbai। Asha Delhi নয়; Binod Delhi নয়, Kolkata নয়।', steps: ['Binod = Mumbai', 'Delhi বাকি Chitra', 'Asha = Kolkata'] }, ['attr']),
  ],
  mistakes: [
    '"Usually has" আর "always has" গুলিয়ে ফেলা (গাছের পাতা, তালার চাবি)।',
    'If P then Q থেকে Q দেখে P সিদ্ধান্ত নেওয়া।',
    'P না ঘটলে Q-ও ঘটবে না ভাবা।',
    '"only if"-এর দিক উল্টে ফেলা।',
    '"possibly true"-কে "definitely true" ভাবা।',
    'Knights-এ শুধু একটি কেস দেখে থেমে যাওয়া — অন্য কেসও মিলতে পারে, যাচাই করো।',
    'দোষী প্রশ্নে "ঠিক একজন সত্য" আর "ঠিক একজন মিথ্যা" গুলিয়ে ফেলা।',
    'মিথ্যার দিনে কথাটিকে উল্টাতে ভুলে যাওয়া।',
  ],
  revise: [
    'Always has = ব্যতিক্রমহীন সংজ্ঞাগত অংশ',
    'P → Q, P ⇒ Q',
    'P → Q, ¬Q ⇒ ¬P',
    'P → Q, Q ⇒ ? (নিশ্চিত নয়)',
    'P → Q, ¬P ⇒ ? (নিশ্চিত নয়)',
    'A only if B ≡ A → B',
    'B necessary for A ≡ A → B',
    'A sufficient for B ≡ A → B',
    'Unless A, B ≡ ¬A → B',
    'Knight/knave: statement truth = speaker type',
    '"X is a liar" ⇒ speaker ≠ X; "X is truthful" ⇒ speaker = X',
    'n people ⇒ 2ⁿ cases',
    'Culprit: test each suspect, count true statements',
    'Grid puzzle: one ✓ per row and column',
  ],
};

export default { id: 'truth', icon: '✔?', en: 'Verification of Truth & Logical Deduction', bn: 'সত্যতা যাচাই ও যৌক্তিক সিদ্ধান্ত', color: '#7c3aed', types, lessons, notes, calcs: [] };
