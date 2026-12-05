// Logical sequence of words / meaningful order / sequence of events.
// Bank of naturally-ordered sets; every question shuffles a set, numbers the words and the answer
// (the number order) is computed from the stored natural order.
import { ri, pick, shuffle, sample } from '../kit.js';
import { mkS } from '../../util.js';

// W(kind, words, bengali glosses, why-this-order, [dirEn, dirBn]?)
const DIR = {
  size: ['from the smallest to the largest', 'ছোট থেকে বড় ক্রমে'],
  rank: ['from the lowest to the highest', 'নিচু থেকে উঁচু পদ/স্তর ক্রমে'],
  short: ['from the shortest to the longest', 'ছোট থেকে বড় সময়ের ক্রমে'],
};
const W = (k, w, b, why, dir) => ({ k, w: w.split('|'), b: b.split('|'), why, dir: dir || DIR[k] || null });

const SETS = [
  // ---- life cycle / growth ----
  W('life', 'Seed|Sapling|Tree|Flower|Fruit', 'বীজ|চারা|গাছ|ফুল|ফল', 'বীজ থেকে চারা, চারা বড় হয়ে গাছ, গাছে ফুল আসে, ফুল থেকে ফল — বৃদ্ধির ক্রম'),
  W('life', 'Infant|Child|Teenager|Adult|Old man', 'শিশু (কোলের)|বালক|কিশোর|প্রাপ্তবয়স্ক|বৃদ্ধ', 'মানুষের বয়সের ধাপ — জন্মের পর থেকে বার্ধক্য'),
  W('life', 'Egg|Larva|Pupa|Butterfly', 'ডিম|লার্ভা (শুঁয়োপোকা)|পিউপা|প্রজাপতি', 'প্রজাপতির রূপান্তর (metamorphosis): ডিম → লার্ভা → পিউপা → পূর্ণাঙ্গ'),
  W('life', 'Egg|Tadpole|Froglet|Frog', 'ডিম|ব্যাঙাচি|ছোট ব্যাঙ|ব্যাঙ', 'ব্যাঙের জীবনচক্র: ডিম ফুটে ব্যাঙাচি, লেজ ছোট হয়ে ছোট ব্যাঙ, তারপর পূর্ণ ব্যাঙ'),
  W('life', 'Birth|Childhood|Youth|Old age|Death', 'জন্ম|শৈশব|যৌবন|বার্ধক্য|মৃত্যু', 'জীবনের স্বাভাবিক পর্যায় — শুরু জন্মে, শেষ মৃত্যুতে'),
  W('life', 'Pollination|Fertilisation|Fruit|Seed dispersal|Germination', 'পরাগমিলন|নিষেক|ফল|বীজের বিস্তার|অঙ্কুরোদ্গম', 'ফুলে পরাগমিলন হলে নিষেক, নিষেক থেকে ফল ও বীজ, বীজ ছড়িয়ে পড়ে মাটিতে অঙ্কুরিত হয়'),
  W('life', 'Embryo|Foetus|Baby|Child|Adult', 'ভ্রূণ (প্রাথমিক)|ভ্রূণ (পরিণত)|শিশু|বালক|প্রাপ্তবয়স্ক', 'মাতৃগর্ভে ভ্রূণ → পরিণত ভ্রূণ → জন্মের পর শিশু → বালক → প্রাপ্তবয়স্ক'),
  W('life', 'Seed|Germination|Seedling|Plant|Flower|Fruit', 'বীজ|অঙ্কুরোদ্গম|চারা|গাছ|ফুল|ফল', 'বীজ অঙ্কুরিত হয়ে চারা, চারা থেকে গাছ, গাছে ফুল, ফুল থেকে ফল'),
  W('life', 'Infant|Toddler|Child|Teenager|Adult|Old man', 'নবজাতক|হাঁটি-হাঁটি শিশু|বালক|কিশোর|প্রাপ্তবয়স্ক|বৃদ্ধ', 'বয়স বাড়ার ধাপ: নবজাতক → হাঁটতে শেখা শিশু → বালক → কিশোর → প্রাপ্তবয়স্ক → বৃদ্ধ'),
  W('life', 'Egg|Chick|Hen|Egg-laying', 'ডিম|ছানা|মুরগি|ডিম পাড়া', 'ডিম ফুটে ছানা, ছানা বড় হয়ে মুরগি, তারপর মুরগি ডিম পাড়ে'),
  W('life', 'Sowing|Germination|Growth|Flowering|Harvesting', 'বীজ বোনা|অঙ্কুরোদ্গম|বৃদ্ধি|ফুল আসা|ফসল কাটা', 'ফসলের জীবন: বোনা → অঙ্কুর → বেড়ে ওঠা → ফুল (ও দানা) → কাটা'),
  W('life', 'Bud|Flower|Fruit|Seed|Plant', 'কুঁড়ি|ফুল|ফল|বীজ|নতুন গাছ', 'কুঁড়ি ফুটে ফুল, ফুল থেকে ফল, ফলের ভেতরে বীজ, বীজ থেকে নতুন গাছ'),
  // ---- time ----
  W('time', 'Dawn|Morning|Noon|Evening|Night', 'ভোর|সকাল|দুপুর|সন্ধ্যা|রাত', 'দিনের অংশ সূর্যোদয়ের ভোর থেকে রাত পর্যন্ত'),
  W('time', 'Breakfast|Lunch|Snacks|Dinner', 'প্রাতরাশ|দুপুরের খাবার|বিকেলের জলখাবার|রাতের খাবার', 'দিনের খাবারের সময় অনুযায়ী'),
  W('time', 'January|March|June|September|December', 'জানুয়ারি|মার্চ|জুন|সেপ্টেম্বর|ডিসেম্বর', 'ক্যালেন্ডার বছরে মাসের ক্রম'),
  W('time', 'Wake up|Brush teeth|Take bath|Have breakfast|Go to office', 'ঘুম থেকে ওঠা|দাঁত মাজা|স্নান|প্রাতরাশ|অফিসে যাওয়া', 'সকালের রুটিন — ঘুম ভাঙা থেকে বেরোনো পর্যন্ত'),
  W('time', 'Sunrise|Noon|Sunset|Dusk|Midnight', 'সূর্যোদয়|মধ্যাহ্ন|সূর্যাস্ত|গোধূলি|মধ্যরাত', 'সূর্যের অবস্থান অনুযায়ী দিনের সময়: সূর্যোদয় → মধ্যাহ্ন → সূর্যাস্ত → গোধূলি (সূর্যাস্তের পর) → মধ্যরাত'),
  W('time', 'Yesterday|Today|Tomorrow|Day after tomorrow', 'গতকাল|আজ|আগামীকাল|পরশু', 'সময় অতীত থেকে ভবিষ্যতের দিকে'),
  W('time', 'Stone Age|Bronze Age|Iron Age|Industrial Age|Information Age', 'প্রস্তর যুগ|ব্রোঞ্জ যুগ|লৌহ যুগ|শিল্প যুগ|তথ্য যুগ', 'মানব সভ্যতার যুগ — প্রাচীন থেকে আধুনিক'),
  W('time', 'Vedic period|Maurya empire|Gupta empire|Mughal empire|British rule', 'বৈদিক যুগ|মৌর্য সাম্রাজ্য|গুপ্ত সাম্রাজ্য|মুঘল সাম্রাজ্য|ব্রিটিশ শাসন', 'ভারতের ইতিহাসের কালক্রম'),
  W('time', 'Morning|Afternoon|Evening|Night|Midnight', 'সকাল|বিকেল (অপরাহ্ন)|সন্ধ্যা|রাত|মধ্যরাত', 'দিনের সময় আগে থেকে পরে'),
  // ---- size / quantity ----
  W('size', 'Millimetre|Centimetre|Metre|Kilometre', 'মিলিমিটার|সেন্টিমিটার|মিটার|কিলোমিটার', 'দৈর্ঘ্যের একক: 1 cm = 10 mm, 1 m = 100 cm, 1 km = 1000 m'),
  W('size', 'House|Street|Locality|City|District', 'বাড়ি|রাস্তা|পাড়া|শহর|জেলা', 'প্রতিটি পরেরটির ভেতরে আগেরটি থাকে — ছোট থেকে বড় এলাকা'),
  W('size', 'Moon|Earth|Sun|Galaxy|Universe', 'চাঁদ|পৃথিবী|সূর্য|ছায়াপথ|মহাবিশ্ব', 'চাঁদ পৃথিবীর চেয়ে ছোট, পৃথিবী সূর্যের চেয়ে, সূর্য ছায়াপথের একটি তারা, ছায়াপথ মহাবিশ্বের অংশ'),
  W('size', 'Atom|Molecule|Cell|Tissue|Organ|Organism', 'পরমাণু|অণু|কোষ|কলা|অঙ্গ|জীব', 'জীবদেহের গঠনের স্তর: পরমাণু মিলে অণু, অণু দিয়ে কোষ, কোষ মিলে কলা, কলা মিলে অঙ্গ, অঙ্গ মিলে জীব'),
  W('size', 'Ant|Mouse|Goat|Horse|Elephant', 'পিঁপড়ে|ইঁদুর|ছাগল|ঘোড়া|হাতি', 'প্রাণীর আকার ছোট থেকে বড়'),
  W('size', 'Pond|Lake|Sea|Ocean', 'পুকুর|হ্রদ|সাগর|মহাসাগর', 'জলাশয়ের আকার ছোট থেকে বড়'),
  W('size', 'Letter|Word|Sentence|Paragraph|Chapter|Book', 'অক্ষর|শব্দ|বাক্য|অনুচ্ছেদ|অধ্যায়|বই', 'অক্ষর মিলে শব্দ, শব্দ মিলে বাক্য, বাক্য মিলে অনুচ্ছেদ, অনুচ্ছেদ মিলে অধ্যায়, অধ্যায় মিলে বই'),
  W('size', 'Gram|Kilogram|Quintal|Tonne', 'গ্রাম|কিলোগ্রাম|কুইন্টাল|টন', 'ভরের একক: 1 kg = 1000 g, 1 quintal = 100 kg, 1 tonne = 1000 kg'),
  W('size', 'Byte|Kilobyte|Megabyte|Gigabyte|Terabyte', 'বাইট|কিলোবাইট|মেগাবাইট|গিগাবাইট|টেরাবাইট', 'ডেটার একক — প্রতি ধাপে প্রায় 1000 (1024) গুণ'),
  W('size', 'Drop|Cup|Bucket|Tank|Reservoir', 'ফোঁটা|কাপ|বালতি|ট্যাংক|জলাধার', 'জলের পরিমাণ/পাত্রের ধারণক্ষমতা ছোট থেকে বড়'),
  W('size', 'Cell|Tissue|Organ|Organ system|Body', 'কোষ|কলা|অঙ্গ|তন্ত্র|দেহ', 'কোষ মিলে কলা, কলা মিলে অঙ্গ, অঙ্গ মিলে তন্ত্র (যেমন পরিপাকতন্ত্র), তন্ত্র মিলে দেহ'),
  W('size', 'Page|Chapter|Book|Library', 'পৃষ্ঠা|অধ্যায়|বই|গ্রন্থাগার', 'পৃষ্ঠা নিয়ে অধ্যায়, অধ্যায় নিয়ে বই, বই নিয়ে গ্রন্থাগার'),
  W('size', 'Soldier|Platoon|Company|Battalion|Brigade', 'সৈনিক|প্লাটুন|কোম্পানি|ব্যাটালিয়ন|ব্রিগেড', 'সেনা একক: কয়েকজন সৈনিকে প্লাটুন, কয়েক প্লাটুনে কোম্পানি, কয়েক কোম্পানিতে ব্যাটালিয়ন, কয়েক ব্যাটালিয়নে ব্রিগেড'),
  W('size', 'Second|Minute|Hour|Day|Week', 'সেকেন্ড|মিনিট|ঘণ্টা|দিন|সপ্তাহ', 'সময়ের একক: 60 সেকেন্ড = 1 মিনিট, 60 মিনিট = 1 ঘণ্টা, 24 ঘণ্টা = 1 দিন, 7 দিন = 1 সপ্তাহ', DIR.short),
  W('size', 'Week|Month|Year|Decade|Century|Millennium', 'সপ্তাহ|মাস|বছর|দশক|শতাব্দী|সহস্রাব্দ', 'সময়ের বড় একক: দশক = 10 বছর, শতাব্দী = 100 বছর, সহস্রাব্দ = 1000 বছর', DIR.short),
  W('size', 'Millimetre|Centimetre|Decimetre|Metre|Decametre|Kilometre', 'মিলিমিটার|সেন্টিমিটার|ডেসিমিটার|মিটার|ডেকামিটার|কিলোমিটার', 'মেট্রিক এককে প্রতি ধাপে 10 গুণ (dm = 10 cm, dam = 10 m), km = 1000 m'),
  W('size', 'House|Street|Locality|City|District|State', 'বাড়ি|রাস্তা|পাড়া|শহর|জেলা|রাজ্য', 'প্রতিটি এলাকা পরেরটির ভেতরে থাকে'),
  W('size', 'Village|Block|District|State|Country', 'গ্রাম|ব্লক|জেলা|রাজ্য|দেশ', 'প্রশাসনিক এলাকা: অনেক গ্রাম নিয়ে ব্লক, ব্লক নিয়ে জেলা, জেলা নিয়ে রাজ্য, রাজ্য নিয়ে দেশ'),
  // ---- rank / hierarchy ----
  W('rank', 'Constable|Sub-Inspector|Inspector|DSP|SP', 'কনস্টেবল|সাব-ইন্সপেক্টর|ইন্সপেক্টর|DSP|SP', 'পুলিশের পদমর্যাদা: কনস্টেবল সবচেয়ে নিচে, জেলায় SP সবচেয়ে উপরে'),
  W('rank', 'Lieutenant|Captain|Major|Colonel|General', 'লেফটেন্যান্ট|ক্যাপ্টেন|মেজর|কর্নেল|জেনারেল', 'সেনাবাহিনীর অফিসার পদ নিচ থেকে উপরে'),
  W('rank', 'Clerk|Section Officer|Under Secretary|Deputy Secretary|Joint Secretary|Secretary', 'কেরানি|সেকশন অফিসার|আন্ডার সেক্রেটারি|ডেপুটি সেক্রেটারি|জয়েন্ট সেক্রেটারি|সেক্রেটারি', 'মন্ত্রকের পদক্রম: কেরানি → সেকশন অফিসার → আন্ডার → ডেপুটি → জয়েন্ট → সেক্রেটারি'),
  W('rank', 'Primary|Secondary|Higher Secondary|Graduation|Post-graduation|Doctorate', 'প্রাথমিক|মাধ্যমিক|উচ্চমাধ্যমিক|স্নাতক|স্নাতকোত্তর|ডক্টরেট', 'শিক্ষার স্তর — একটি শেষ না করে পরেরটিতে যাওয়া যায় না'),
  W('rank', 'Pawn|Knight|Rook|Queen', 'বোড়ে|ঘোড়া|নৌকা|মন্ত্রী', 'দাবায় ঘুঁটির প্রচলিত মান: বোড়ে 1, ঘোড়া 3, নৌকা 5, মন্ত্রী 9'),
  W('rank', 'Junior Engineer|Assistant Engineer|Executive Engineer|Superintending Engineer|Chief Engineer', 'জুনিয়র ইঞ্জিনিয়ার|অ্যাসিস্ট্যান্ট ইঞ্জিনিয়ার|এক্সিকিউটিভ ইঞ্জিনিয়ার|সুপারিনটেন্ডিং ইঞ্জিনিয়ার|চিফ ইঞ্জিনিয়ার', 'পূর্ত বিভাগের ইঞ্জিনিয়ার পদ: JE → AE → EE → SE → CE'),
  W('rank', 'Sub-Lieutenant|Lieutenant|Commander|Captain|Admiral', 'সাব-লেফটেন্যান্ট|লেফটেন্যান্ট|কমান্ডার|ক্যাপ্টেন|অ্যাডমিরাল', 'নৌবাহিনীর পদ নিচ থেকে উপরে (নৌবাহিনীতে Captain, Commander-এর উপরে)'),
  W('rank', 'Flying Officer|Flight Lieutenant|Squadron Leader|Wing Commander|Group Captain', 'ফ্লাইং অফিসার|ফ্লাইট লেফটেন্যান্ট|স্কোয়াড্রন লিডার|উইং কমান্ডার|গ্রুপ ক্যাপ্টেন', 'বিমানবাহিনীর পদ নিচ থেকে উপরে'),
  W('rank', 'BDO|SDO|District Magistrate|Divisional Commissioner|Chief Secretary', 'BDO|SDO|জেলাশাসক (DM)|ডিভিশনাল কমিশনার|মুখ্যসচিব', 'রাজ্য প্রশাসন: ব্লক (BDO) → মহকুমা (SDO) → জেলা (DM) → বিভাগ (কমিশনার) → রাজ্য (মুখ্যসচিব)'),
  W('rank', 'Gram Panchayat|Panchayat Samiti|Zila Parishad|State Legislature|Parliament', 'গ্রাম পঞ্চায়েত|পঞ্চায়েত সমিতি|জেলা পরিষদ|রাজ্য বিধানসভা|সংসদ', 'নির্বাচিত সংস্থার স্তর: গ্রাম → ব্লক → জেলা → রাজ্য → দেশ'),
  // ---- process / production ----
  W('process', 'Cotton plant|Cotton|Yarn|Cloth|Shirt', 'কার্পাস গাছ|তুলো|সুতো|কাপড়|জামা', 'কাঁচামাল থেকে তৈরি জিনিস: গাছ থেকে তুলো, তুলো কেটে সুতো, সুতো বুনে কাপড়, কাপড় সেলাই করে জামা'),
  W('process', 'Field|Wheat|Mill|Flour|Bread', 'খেত|গম|কল (মিল)|আটা|রুটি', 'খেতে গম, গম কলে পিষে আটা, আটা থেকে রুটি'),
  W('process', 'Milk|Curd|Butter|Ghee', 'দুধ|দই|মাখন|ঘি', 'দুধ পেতে দই, দই মন্থন করে মাখন, মাখন জ্বাল দিয়ে ঘি'),
  W('process', 'Forest|Wood|Pulp|Paper|Book', 'বন|কাঠ|মণ্ড|কাগজ|বই', 'বন থেকে কাঠ, কাঠ থেকে মণ্ড, মণ্ড থেকে কাগজ, কাগজে বই'),
  W('process', 'Mine|Ore|Iron|Steel|Machine', 'খনি|আকরিক|লোহা|ইস্পাত|যন্ত্র', 'খনি থেকে আকরিক, গলিয়ে লোহা, লোহা থেকে ইস্পাত, ইস্পাত দিয়ে যন্ত্র'),
  W('process', 'Admission|Study|Examination|Result|Degree', 'ভর্তি|পড়াশোনা|পরীক্ষা|ফল|ডিগ্রি', 'শিক্ষার প্রক্রিয়া: ভর্তি না হলে পড়া নয়, পরীক্ষার পর ফল, ফলের পর ডিগ্রি'),
  W('process', 'Plan|Foundation|Walls|Roof|Painting', 'নকশা|ভিত|দেয়াল|ছাদ|রং করা', 'বাড়ি তৈরি: নকশা → ভিত → দেয়াল → ছাদ → শেষে রং'),
  W('process', 'Illness|Doctor|Diagnosis|Medicine|Recovery', 'অসুখ|ডাক্তার|রোগনির্ণয়|ওষুধ|আরোগ্য', 'অসুখ হলে ডাক্তারের কাছে, পরীক্ষা করে রোগনির্ণয়, তারপর ওষুধ, শেষে সুস্থ হওয়া'),
  W('process', 'Search|Select|Add to cart|Payment|Delivery', 'খোঁজা|বাছাই|কার্টে যোগ|টাকা দেওয়া|ডেলিভারি', 'অনলাইন কেনাকাটার ধাপ'),
  W('process', 'Wash|Cut|Cook|Serve|Eat', 'ধোয়া|কাটা|রান্না|পরিবেশন|খাওয়া', 'সবজি রান্নার ধাপ: আগে ধোয়া, তারপর কাটা (কাটার পরে ধুলে পুষ্টি নষ্ট), রান্না, পরিবেশন, খাওয়া'),
  W('process', 'Nomination|Campaign|Voting|Counting|Result', 'মনোনয়ন|প্রচার|ভোটদান|গণনা|ফলাফল', 'নির্বাচনের ধাপ'),
  W('process', 'Bill|Debate|Voting|Assent|Law', 'বিল|বিতর্ক|ভোট|সম্মতি (রাষ্ট্রপতির)|আইন', 'আইন তৈরির প্রক্রিয়া: বিল পেশ → বিতর্ক → ভোটে পাস → রাষ্ট্রপতির সম্মতি → আইন'),
  W('process', 'Crime|FIR|Investigation|Trial|Judgement', 'অপরাধ|FIR|তদন্ত|বিচার|রায়', 'অপরাধ ঘটলে FIR, তারপর পুলিশের তদন্ত, আদালতে বিচার, শেষে রায়'),
  W('process', 'Write|Seal|Stamp|Post|Deliver', 'লেখা|খামে ভরে আটকানো|ডাকটিকিট লাগানো|ডাকে দেওয়া|পৌঁছে দেওয়া', 'চিঠি পাঠানোর ধাপ'),
  W('process', 'Boil water|Add tea leaves|Strain|Pour|Drink', 'জল ফোটানো|চা-পাতা দেওয়া|ছাঁকা|কাপে ঢালা|পান করা', 'চা বানানোর ধাপ'),
  W('process', 'Sea|Evaporation|Cloud|Rain|River', 'সাগর|বাষ্পীভবন|মেঘ|বৃষ্টি|নদী', 'জলচক্র: সাগরের জল বাষ্প হয়ে মেঘ, মেঘ থেকে বৃষ্টি, বৃষ্টির জল নদী হয়ে আবার সাগরে'),
  W('process', 'Idea|Draft|Edit|Print|Publish', 'ভাবনা|খসড়া|সম্পাদনা|ছাপা|প্রকাশ', 'বই/লেখা প্রকাশের ধাপ'),
  W('process', 'Interview|Selection|Appointment|Training|Posting', 'সাক্ষাৎকার|নির্বাচন|নিয়োগপত্র|প্রশিক্ষণ|পোস্টিং', 'সরকারি চাকরিতে যোগদানের ধাপ'),
  W('process', 'Application|Admit card|Exam|Result|Interview|Appointment', 'আবেদন|অ্যাডমিট কার্ড|পরীক্ষা|ফলাফল|সাক্ষাৎকার|নিয়োগ', 'নিয়োগ পরীক্ষার ধাপ: আবেদন করলে অ্যাডমিট কার্ড, পরীক্ষা, ফল, সাক্ষাৎকার, শেষে নিয়োগ'),
  W('process', 'Ploughing|Sowing|Irrigation|Weeding|Harvesting|Threshing', 'চাষ (লাঙল)|বীজ বোনা|সেচ|আগাছা তোলা|ফসল কাটা|মাড়াই', 'কৃষিকাজের ধাপ: মাটি চষা → বোনা → সেচ → আগাছা পরিষ্কার → কাটা → মাড়াই (দানা আলাদা)'),
  W('process', 'Cotton plant|Cotton|Yarn|Cloth|Tailor|Shirt', 'কার্পাস গাছ|তুলো|সুতো|কাপড়|দর্জি|জামা', 'তুলো → সুতো → কাপড় → দর্জির কাছে সেলাই → জামা'),
  W('process', 'Plan|Foundation|Walls|Roof|Plaster|Painting', 'নকশা|ভিত|দেয়াল|ছাদ|প্লাস্টার|রং', 'বাড়ি: নকশা → ভিত → দেয়াল → ছাদ → প্লাস্টার → রং'),
  W('process', 'Nomination|Scrutiny|Campaign|Voting|Counting|Result', 'মনোনয়ন|যাচাই (স্ক্রুটিনি)|প্রচার|ভোটদান|গণনা|ফলাফল', 'নির্বাচন: মনোনয়নপত্র জমা → যাচাই → প্রচার → ভোট → গণনা → ফল'),
  // ---- events (sentences) ----
  W('event', 'He felt feverish.|He visited the doctor.|The doctor examined him.|He bought the medicines.|He recovered.', 'তার জ্বর-জ্বর লাগল।|সে ডাক্তারের কাছে গেল।|ডাক্তার তাকে পরীক্ষা করলেন।|সে ওষুধ কিনল।|সে সুস্থ হলো।', 'কারণ আগে, ফল পরে: অসুস্থ বোধ → ডাক্তার → পরীক্ষা → ওষুধ → আরোগ্য'),
  W('event', 'A thief entered the house.|He stole the jewellery.|The owner informed the police.|The police arrested the thief.|The court sentenced him.', 'চোর বাড়িতে ঢুকল।|সে গয়না চুরি করল।|মালিক পুলিশকে জানালেন।|পুলিশ চোরকে গ্রেপ্তার করল।|আদালত তাকে সাজা দিল।', 'অপরাধ → খবর → গ্রেপ্তার → সাজা: আদালতের সাজা গ্রেপ্তারের আগে হতে পারে না'),
  W('event', 'She filled the application form.|She received the admit card.|She wrote the exam.|The result was declared.|She joined the job.', 'সে আবেদনপত্র পূরণ করল।|সে অ্যাডমিট কার্ড পেল।|সে পরীক্ষা দিল।|ফল প্রকাশিত হলো।|সে চাকরিতে যোগ দিল।', 'আবেদন ছাড়া অ্যাডমিট কার্ড নেই, পরীক্ষা ছাড়া ফল নেই, ফল ছাড়া যোগদান নেই'),
  W('event', 'Dark clouds gathered.|It started raining heavily.|The river overflowed.|Villages were flooded.|Relief camps were set up.', 'কালো মেঘ জমল।|প্রবল বৃষ্টি শুরু হলো।|নদী উপচে পড়ল।|গ্রামগুলো প্লাবিত হলো।|ত্রাণ শিবির খোলা হলো।', 'কার্যকারণ শৃঙ্খল: মেঘ → বৃষ্টি → নদী উপচানো → বন্যা → ত্রাণ'),
  W('event', 'The farmer ploughed the field.|He sowed the seeds.|He irrigated the crop.|He harvested the grain.|He sold it in the market.', 'কৃষক জমি চষলেন।|তিনি বীজ বুনলেন।|তিনি ফসলে সেচ দিলেন।|তিনি শস্য কাটলেন।|তিনি বাজারে বিক্রি করলেন।', 'চাষের ধাপ, শেষে বিক্রি'),
  W('event', 'The alarm rang.|Rina woke up.|She got ready.|She caught the bus.|She reached school.', 'অ্যালার্ম বাজল।|রিনা ঘুম থেকে উঠল।|সে তৈরি হলো।|সে বাস ধরল।|সে স্কুলে পৌঁছাল।', 'সকালের ঘটনা সময় অনুযায়ী'),
  W('event', 'A fire broke out in the factory.|Workers raised an alarm.|Fire engines arrived.|The fire was put out.|An inquiry was ordered.', 'কারখানায় আগুন লাগল।|শ্রমিকরা চিৎকার করে সতর্ক করল।|দমকল এল।|আগুন নেভানো হলো।|তদন্তের নির্দেশ দেওয়া হলো।', 'ঘটনা → সতর্কতা → দমকল → নেভানো → পরে তদন্ত'),
  W('event', 'The match began.|India batted first.|India set a target of 280.|The opponents fell short.|India won the trophy.', 'ম্যাচ শুরু হলো।|ভারত প্রথমে ব্যাট করল।|ভারত 280 রানের লক্ষ্য দিল।|প্রতিপক্ষ লক্ষ্যে পৌঁছাতে পারল না।|ভারত ট্রফি জিতল।', 'খেলার ঘটনা সময় অনুযায়ী'),
  W('event', 'Ravi saved money every month.|He bought a bicycle.|He rode it to college.|The chain broke one day.|He got it repaired.', 'রবি প্রতি মাসে টাকা জমাল।|সে একটি সাইকেল কিনল।|সে সাইকেলে কলেজে যেত।|একদিন চেন ছিঁড়ে গেল।|সে সারিয়ে নিল।', 'টাকা না জমালে কেনা নয়, কেনার পর চড়া, তারপর ভাঙা ও সারানো'),
  W('event', 'The government announced a scheme.|Citizens applied online.|Applications were verified.|Beneficiaries were selected.|Money was credited to their accounts.', 'সরকার একটি প্রকল্প ঘোষণা করল।|নাগরিকরা অনলাইনে আবেদন করলেন।|আবেদন যাচাই হলো।|উপভোক্তা বাছাই হলো।|তাদের অ্যাকাউন্টে টাকা জমা পড়ল।', 'সরকারি প্রকল্পের ধাপ: ঘোষণা → আবেদন → যাচাই → বাছাই → টাকা'),
  W('event', 'The bridge was declared unsafe.|Traffic was diverted.|Repair work began.|The repairs were completed.|The bridge was reopened.', 'সেতুটি বিপজ্জনক ঘোষিত হলো।|যানবাহন ঘুরিয়ে দেওয়া হলো।|মেরামত শুরু হলো।|মেরামত শেষ হলো।|সেতু আবার খুলল।', 'সমস্যা → নিরাপত্তা ব্যবস্থা → মেরামত শুরু → শেষ → আবার চালু'),
  W('event', 'Mohan lost his wallet.|He lodged a complaint.|Someone found the wallet.|The finder deposited it at the police station.|Mohan got his wallet back.', 'মোহন মানিব্যাগ হারাল।|সে অভিযোগ দায়ের করল।|কেউ মানিব্যাগটি পেলেন।|তিনি থানায় জমা দিলেন।|মোহন মানিব্যাগ ফেরত পেল।', 'হারানো → অভিযোগ → কেউ পাওয়া → থানায় জমা → ফেরত'),
  W('event', 'The guests were invited.|They arrived at the hall.|The bride and groom exchanged garlands.|Lunch was served.|The guests left.', 'অতিথিদের নিমন্ত্রণ করা হলো।|তারা অনুষ্ঠানবাড়িতে এলেন।|বর-কনে মালাবদল করলেন।|দুপুরের খাবার পরিবেশন হলো।|অতিথিরা বিদায় নিলেন।', 'অনুষ্ঠানের স্বাভাবিক ক্রম'),
  W('event', 'A cyclone warning was issued.|Fishermen returned to the shore.|The cyclone hit the coast.|Trees were uprooted.|Power supply was restored after two days.', 'ঘূর্ণিঝড়ের সতর্কতা জারি হলো।|মৎস্যজীবীরা তীরে ফিরলেন।|ঘূর্ণিঝড় উপকূলে আছড়ে পড়ল।|গাছ উপড়ে পড়ল।|দুদিন পর বিদ্যুৎ ফিরল।', 'সতর্কতা আগে (তাই মৎস্যজীবীরা ফেরেন), তারপর ঝড়, ক্ষতি, শেষে পুনরুদ্ধার'),
];

const byKind = (ks) => SETS.filter((s) => ks.includes(s.k));
const LAB = (n) => String(n);
const TRICK = {
  life: 'জন্ম/শুরু কোনটা আর শেষ কোনটা — এই দুটো ঠিক করলেই বেশিরভাগ অপশন বাদ যায়।',
  time: 'সময়ের তীর একদিকে চলে: আগে যা ঘটে তা আগে; প্রথম শব্দ মিলিয়ে অপশন কাটো।',
  size: 'প্রতিটি শব্দ পরের শব্দের "ভেতরে ঢোকে" কিনা দেখো — সবচেয়ে ছোটটা দিয়ে শুরু।',
  rank: 'পদক্রমে প্রশ্ন করো: "কে কাকে রিপোর্ট করে?" — সবচেয়ে নিচের পদ আগে।',
  process: 'কাঁচামাল আগে, তৈরি জিনিস পরে; "এটা ছাড়া পরেরটা সম্ভব?" প্রশ্ন করো।',
  event: 'কারণ আগে, ফল পরে — শেষ ঘটনা (ফলাফল/সমাধান) খুঁজে পেছনের দিকে যাও।',
};

/** Shuffle a set, number it, compute the answer order and plausible wrong orders. */
function setup(s, reverse = false) {
  const n = s.w.length;
  let perm; do { perm = shuffle([...Array(n).keys()]); } while (perm.every((v, i) => v === i) || perm.every((v, i) => v === n - 1 - i));
  // perm[j] = natural index of the word shown at number j+1
  const numOf = (natIdx) => perm.indexOf(natIdx) + 1;
  const natOrder = [...Array(n).keys()];
  const order = reverse ? natOrder.slice().reverse() : natOrder;
  const ansArr = order.map(numOf);
  const ans = ansArr.join(', ');
  const cands = [];
  const sw = (a, i, j) => { const b = a.slice(); [b[i], b[j]] = [b[j], b[i]]; return b; };
  for (let i = 0; i < n - 1; i++) cands.push(sw(ansArr, i, i + 1));
  cands.push(sw(ansArr, 0, n - 1), ansArr.slice().reverse(), [...ansArr.slice(1), ansArr[0]], [ansArr[n - 1], ...ansArr.slice(0, -1)], sw(ansArr, 1, n - 2));
  const wrongs = [];
  if (reverse) wrongs.push(natOrder.map(numOf).join(', '));
  for (const c of shuffle(cands)) { const t = c.join(', '); if (t !== ans && !wrongs.includes(t)) wrongs.push(t); }
  return { perm, numOf, ans, ansArr, wrongs, n };
}
const listEn = (s, perm) => perm.map((nat, j) => `${LAB(j + 1)}. ${s.w[nat]}`).join(s.k === 'event' ? '  ' : ', ');
const listBn = (s, perm) => perm.map((nat, j) => (s.k === 'event' ? `${LAB(j + 1)}. ${s.b[nat]}` : `${LAB(j + 1)}. ${s.w[nat]} (${s.b[nat]})`)).join(s.k === 'event' ? '  ' : ', ');
const dirTxt = (s, rev) => {
  if (!s.dir) return ['', ''];
  if (!rev) return [` ${s.dir[0]}`, ` (${s.dir[1]})`];
  const en = s.dir[0].replace(/from the (\w+) to the (\w+)/, 'from the $2 to the $1');
  const bn = { size: 'বড় থেকে ছোট ক্রমে', rank: 'উঁচু থেকে নিচু পদ/স্তর ক্রমে', short: 'বড় থেকে ছোট সময়ের ক্রমে' }[s.dir === DIR.rank ? 'rank' : s.dir === DIR.short ? 'short' : 'size'];
  return [` ${en}`, ` (${bn})`];
};

function orderQ(pool, o = {}) {
  const s = pick(pool), rev = !!o.rev, st = setup(s, rev), [de, db] = dirTxt(s, rev);
  const ordered = (rev ? s.w.slice().reverse() : s.w);
  const lead = s.k === 'event' ? pick(['Arrange the following events in a logical sequence', 'Put the following events in the order in which they happened']) : pick(['Arrange the following in a meaningful sequence', 'Arrange the following words in a logical order', 'Which of the following is the correct logical sequence']);
  const what = s.k === 'event' ? 'events' : 'words';
  const asWords = o.words && s.k !== 'event';
  const chain = (arr) => arr.map((num) => s.w[st.perm[num - 1]]).join(' → ');
  const ans = asWords ? chain(st.ansArr) : st.ans;
  const wrong = asWords ? st.wrongs.map((t) => chain(t.split(', ').map(Number))) : st.wrongs;
  return mkS({
    en: `${lead}${de}:\n${listEn(s, st.perm)}`,
    bn: `নিচের ${what === 'events' ? 'ঘটনাগুলো' : 'শব্দগুলো'} ${db ? `অর্থপূর্ণভাবে ${db.slice(2, -1)}` : 'অর্থপূর্ণ ক্রমে'} সাজাও:\n${listBn(s, st.perm)}`,
    ans, wrong,
    steps: [
      `ভিত্তি: ${s.why}${rev ? ' — প্রশ্নে উল্টো (বড় → ছোট) ক্রম চাওয়া হয়েছে' : ''}`,
      s.k === 'event' ? `প্রথম ঘটনা "${ordered[0]}", শেষ ঘটনা "${ordered[ordered.length - 1]}"` : `ক্রম: ${ordered.join(' → ')}`,
      `শব্দের জায়গায় নম্বর বসাও: ${(rev ? st.ansArr : st.ansArr).map((num) => `${num}`).join(' → ')}`,
      `উত্তর: ${ans}`,
    ],
    trick: `${rev ? 'আগে স্বাভাবিক (ছোট → বড়) ক্রম লেখো, তারপর উল্টে দাও।' : TRICK[s.k]} এখানে প্রথম = ${st.ansArr[0]}, শেষ = ${st.ansArr[st.n - 1]} — যে অপশনে এ দুটো মেলে না, বাদ।`,
  });
}

function firstlast() {
  const s = pick(SETS.filter((x) => x.k !== 'event')), st = setup(s), first = Math.random() < 0.5, [de, db] = dirTxt(s);
  const target = first ? s.w[0] : s.w[s.w.length - 1];
  const others = sample(s.w.filter((w) => w !== target), 3);
  return mkS({
    en: `If the following words are arranged in a meaningful sequence${de}, which word will come ${first ? 'first' : 'last'}?\n${listEn(s, st.perm)}`,
    bn: `নিচের শব্দগুলো অর্থপূর্ণ ক্রমে${db} সাজালে কোন শব্দটি ${first ? 'প্রথমে' : 'শেষে'} আসবে?\n${listBn(s, st.perm)}`,
    ans: target, wrong: others,
    steps: [`ভিত্তি: ${s.why}`, `পুরো ক্রম: ${s.w.join(' → ')}`, `${first ? 'প্রথম' : 'শেষ'} শব্দ = ${target}`],
    trick: first ? 'প্রথম শব্দ = যার আগে আর কিছু হতে পারে না (কাঁচামাল / জন্ম / সবচেয়ে ছোট / সবচেয়ে নিচু)।' : 'শেষ শব্দ = যার পরে আর কিছু লাগে না (তৈরি জিনিস / ফল / সবচেয়ে বড় / সবচেয়ে উঁচু)।',
  });
}

function posk() {
  const s = pick(SETS.filter((x) => x.k !== 'event' && x.w.length >= 5)), st = setup(s), k = ri(2, s.w.length - 1), [de, db] = dirTxt(s);
  const ordn = ['', '1st', '2nd', '3rd', '4th', '5th', '6th'][k];
  const wNum = st.numOf(k - 1);
  const asNum = Math.random() < 0.5;
  const ans = asNum ? String(wNum) : s.w[k - 1];
  const wrong = asNum ? shuffle([...Array(s.w.length).keys()].map((i) => String(i + 1)).filter((x) => x !== ans)) : shuffle(s.w.filter((w) => w !== ans));
  return mkS({
    en: `If the following ${asNum ? 'numbered words' : 'words'} are arranged in a meaningful order${de}, which ${asNum ? 'number' : 'word'} will be at the ${ordn} position?\n${listEn(s, st.perm)}`,
    bn: `নিচের শব্দগুলো অর্থপূর্ণ ক্রমে${db} সাজালে ${k}-তম স্থানে কোন ${asNum ? 'নম্বরের শব্দ' : 'শব্দ'} থাকবে?\n${listBn(s, st.perm)}`,
    ans, wrong,
    steps: [`ভিত্তি: ${s.why}`, `ক্রম: ${s.w.map((w, i) => (i === k - 1 ? `[${w}]` : w)).join(' → ')}`, `${k}-তম শব্দ "${s.w[k - 1]}", যার নম্বর ${wNum}`, `উত্তর: ${ans}`],
    trick: 'পুরো ক্রম না লিখে শুধু প্রথম দিক থেকে k-তম পর্যন্ত সাজালেই চলে।',
  });
}

function nextw() {
  const s = pick(SETS.filter((x) => x.k !== 'event' && x.w.length >= 5)), k = ri(2, s.w.length - 2), ans = s.w[k];
  const later = s.w.slice(k + 1), earlier = s.w.slice(0, k);
  const other = pick(SETS.filter((x) => x !== s && x.k === s.k)).w;
  return mkS({
    en: `Which word comes next in the meaningful sequence?\n${s.w.slice(0, k).join(' → ')} → ?`,
    bn: `অর্থপূর্ণ ক্রমে পরের শব্দটি কোনটি?\n${s.w.slice(0, k).map((w, i) => `${w} (${s.b[i]})`).join(' → ')} → ?`,
    ans, wrong: [...new Set([later[0], pick(earlier), ...shuffle(other.filter((w) => !s.w.includes(w))), ...shuffle(SETS.filter((x) => x.k !== 'event' && x !== s).flatMap((x) => x.w).filter((w) => !s.w.includes(w))).slice(0, 3)].filter((w) => w && w !== ans))],
    steps: [`ভিত্তি: ${s.why}`, `${s.w[k - 1]}-এর ঠিক পরের ধাপ = ${ans} (${s.b[k]})`, later.length ? `${later[0]} আসে আরও পরে — এক ধাপ লাফ দেওয়া যাবে না` : 'এটাই শেষ ধাপ', `উত্তর: ${ans}`],
    trick: 'ঠিক পরের ধাপ খোঁজো, দুই ধাপ পরেরটা নয় — অপশনে পরের-পরেরটা ফাঁদ হিসেবে থাকে।',
  });
}

function swapQ() {
  const s = pick(SETS.filter((x) => x.k !== 'event' && x.w.length >= 5)), n = s.w.length;
  let i, j; do { i = ri(0, n - 1); j = ri(0, n - 1); } while (i >= j);
  const shown = s.w.slice(); [shown[i], shown[j]] = [shown[j], shown[i]];
  const pr = (a, b) => `${a} and ${b}`;
  const ans = pr(s.w[i], s.w[j]);
  let wrong = [];
  for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) if (!(a === i && b === j)) wrong.push(pr(s.w[a], s.w[b]));
  wrong = shuffle(wrong);
  const [de, db] = dirTxt(s);
  return mkS({
    en: `In the sequence below${de ? `, meant to run${de}` : ''}, exactly two words have exchanged places. Which two?\n${shown.join(' → ')}`,
    bn: `নিচের ক্রমে${db ? ` (যা হওয়ার কথা ${db.slice(2, -1)})` : ''} ঠিক দুটি শব্দ জায়গা বদল করেছে। কোন দুটি?\n${shown.map((w) => `${w} (${s.b[s.w.indexOf(w)]})`).join(' → ')}`,
    ans, wrong,
    steps: [`ভিত্তি: ${s.why}`, `সঠিক ক্রম: ${s.w.join(' → ')}`, `মিলিয়ে দেখো: ${i + 1}-তম স্থানে "${shown[i]}" আর ${j + 1}-তম স্থানে "${shown[j]}" ভুল জায়গায়`, `উত্তর: ${ans}`],
    trick: 'বাঁ দিক থেকে প্রথম যে শব্দটা বেমানান, সেটি আর যে শব্দটা তার জায়গায় বসার কথা — এই জোড়াই উত্তর।',
  });
}

function posPair() {
  const s = pick(SETS.filter((x) => x.k !== 'event' && x.w.length >= 5)), st = setup(s), n = s.w.length, [de, db] = dirTxt(s);
  let a, b; do { a = ri(0, n - 1); b = ri(0, n - 1); } while (a >= b);
  const ord = (k) => ['1st', '2nd', '3rd', '4th', '5th', '6th'][k];
  const ans = `${st.ansArr[a]}, ${st.ansArr[b]}`;
  const allP = []; for (let x = 1; x <= n; x++) for (let y = 1; y <= n; y++) if (x !== y) allP.push(`${x}, ${y}`);
  const near = [`${st.ansArr[a]}, ${st.ansArr[(b + 1) % n]}`, `${st.ansArr[(a + 1) % n]}, ${st.ansArr[b]}`].filter((x) => x.split(', ')[0] !== x.split(', ')[1]);
  const wrong = [...new Set([`${st.ansArr[b]}, ${st.ansArr[a]}`, ...shuffle(near), ...shuffle(allP)])].filter((x) => x !== ans);
  return mkS({
    en: `When the following are arranged in a meaningful sequence${de}, which numbers will occupy the ${ord(a)} and ${ord(b)} positions respectively?\n${listEn(s, st.perm)}`,
    bn: `নিচের শব্দগুলো অর্থপূর্ণ ক্রমে${db} সাজালে যথাক্রমে ${a + 1}-তম ও ${b + 1}-তম স্থানে কোন নম্বর থাকবে?\n${listBn(s, st.perm)}`,
    ans, wrong,
    steps: [`ভিত্তি: ${s.why}`, `ক্রম: ${s.w.join(' → ')}`, `নম্বরে: ${st.ans}`, `${a + 1}-তম = ${st.ansArr[a]}, ${b + 1}-তম = ${st.ansArr[b]} → উত্তর ${ans}`],
    trick: '"যথাক্রমে" — ক্রম উল্টে দেওয়া অপশন (b, a) সবচেয়ে বড় ফাঁদ।',
  });
}

const types = [
  { id: 'life', lvl: 1, bn: 'জীবনচক্র ও বৃদ্ধির ক্রম', gen: () => orderQ(byKind(['life'])) },
  { id: 'size', lvl: 1, bn: 'আকার / পরিমাপের ক্রম (ছোট → বড়)', gen: () => orderQ(byKind(['size'])) },
  { id: 'time', lvl: 1, bn: 'সময় ও দিনের ক্রম', gen: () => orderQ(byKind(['time'])) },
  { id: 'firstlast', lvl: 1, bn: 'কোন শব্দ প্রথমে / শেষে', gen: firstlast },
  { id: 'process', lvl: 2, bn: 'প্রক্রিয়া ও উৎপাদনের ধাপ', gen: () => orderQ(byKind(['process'])) },
  { id: 'rank', lvl: 2, bn: 'পদমর্যাদা / স্তরের ক্রম', gen: () => orderQ(byKind(['rank'])) },
  { id: 'events', lvl: 2, bn: 'ঘটনার ক্রম (বাক্য সাজানো)', gen: () => orderQ(byKind(['event'])) },
  { id: 'nextw', lvl: 2, bn: 'ক্রমে পরের শব্দ', gen: nextw },
  { id: 'optword', lvl: 2, bn: 'শব্দ-শৃঙ্খল অপশন থেকে সঠিক ক্রম', gen: () => orderQ(SETS.filter((x) => x.k !== 'event' && x.w.length <= 5), { words: true }) },
  { id: 'posk', lvl: 2, bn: 'নির্দিষ্ট স্থানে কোন শব্দ', gen: posk },
  { id: 'six', lvl: 3, bn: '৬ শব্দের কঠিন সেট', gen: () => orderQ(SETS.filter((x) => x.w.length >= 6)) },
  { id: 'swap', lvl: 3, bn: 'কোন দুটি শব্দ জায়গা বদল করেছে', gen: swapQ },
  { id: 'pospair', lvl: 3, bn: 'দুটি নির্দিষ্ট স্থানের নম্বর (যথাক্রমে)', gen: posPair },
  { id: 'rev', lvl: 3, bn: 'উল্টো ক্রম (বড় → ছোট / উঁচু → নিচু)', gen: () => orderQ(byKind(['size', 'rank']), { rev: true }) },
];

const SV = (body, label, h = 120) => `<svg viewBox="0 0 380 ${h}" role="img" aria-label="${label}">${body}</svg>`;
const box = (x, y, t, acc) => `<rect x="${x}" y="${y}" width="62" height="30" rx="6" fill="none" stroke="${acc ? 'var(--c)' : 'currentColor'}" stroke-width="2"/><text x="${x + 31}" y="${y + 16}" text-anchor="middle" dominant-baseline="central" font-size="12" fill="currentColor">${t}</text>`;
const arr = (x, y) => `<path d="M${x} ${y}h10m-4 -4l4 4l-4 4" stroke="currentColor" stroke-width="1.6" fill="none"/>`;
const FIG_CHAIN = SV(['বীজ', 'চারা', 'গাছ', 'ফুল', 'ফল'].map((t, i) => box(8 + i * 74, 20, t, i === 0 || i === 4) + (i < 4 ? arr(72 + i * 74, 35) : '')).join('') + '<text x="190" y="80" text-anchor="middle" font-size="12" fill="currentColor">প্রতিটি ধাপ আগেরটা ছাড়া অসম্ভব → ক্রম একটাই</text><text x="190" y="102" text-anchor="middle" font-size="12" fill="var(--c)">আগে প্রথম ও শেষ শব্দ ঠিক করো</text>', 'বীজ থেকে ফল পর্যন্ত শৃঙ্খল');

const lessons = [
  {
    t: 'শূন্য থেকে: শব্দের অর্থপূর্ণ ক্রম কী', lvl: 1, drill: ['life', 'size', 'firstlast'],
    points: [
      'প্রশ্নে 4–6টি শব্দ নম্বর দিয়ে দেওয়া থাকে (1. Fruit, 2. Seed, 3. Flower …)। অপশনগুলো নম্বরের ক্রম, যেমন "2, 3, 1"।',
      'কাজ: শব্দগুলোকে বাস্তব জীবনের স্বাভাবিক ক্রমে সাজিয়ে, প্রতিটি শব্দের জায়গায় তার নম্বর বসানো।',
      'এটা অভিধানের (A–Z) ক্রম নয় — অর্থের ক্রম: জন্ম → বৃদ্ধি, কাঁচামাল → তৈরি জিনিস, ছোট → বড়, নিচু পদ → উঁচু পদ, কারণ → ফল।',
      'কেন কাজ করে: প্রতিটি ধাপ আগের ধাপের উপর নির্ভর করে ("ফুল ছাড়া ফল হয় না") — তাই নির্ভরতার শৃঙ্খল ধরে সাজালে ক্রম একটাই দাঁড়ায়।',
      'পদ্ধতি: (১) ভিত্তি চেনো (জীবনচক্র? আকার? প্রক্রিয়া?) (২) প্রথম ও শেষ শব্দ ঠিক করো (৩) মাঝের শব্দ বসাও (৪) নম্বরে লেখো।',
    ],
    fig: FIG_CHAIN,
    exs: [
      { q: '1. Flower 2. Seed 3. Fruit 4. Plant — অর্থপূর্ণ ক্রম?', steps: ['ভিত্তি: বৃদ্ধির ক্রম', 'Seed → Plant → Flower → Fruit', 'নম্বরে: 2, 4, 1, 3'] },
      { q: '1. Kilometre 2. Millimetre 3. Metre 4. Centimetre (ছোট → বড়)', steps: ['mm < cm < m < km', 'নম্বরে: 2, 4, 3, 1'] },
    ],
  },
  {
    t: 'জীবনচক্র, বয়স ও সময়ের ক্রম', lvl: 1, drill: ['life', 'time', 'nextw'],
    points: [
      'জীবনচক্র: ডিম → লার্ভা → পিউপা → প্রজাপতি; ডিম → ব্যাঙাচি → ব্যাঙ; বীজ → চারা → গাছ → ফুল → ফল।',
      'মানুষের বয়স: Infant → Child → Teenager (Adolescent) → Adult → Old।',
      'সময়: Dawn → Morning → Noon → Evening → Night; Second → Minute → Hour → Day → Week → Month → Year → Decade → Century।',
      'ইতিহাস: প্রস্তর → ব্রোঞ্জ → লৌহ যুগ; বৈদিক → মৌর্য → গুপ্ত → মুঘল → ব্রিটিশ।',
      'কেন কাজ করে: সময় শুধু সামনের দিকে চলে — যে আগে ঘটে, পরেরটির কারণ বা পূর্বশর্ত।',
      'ফাঁদ: Bud (কুঁড়ি) আসে Flower-এর আগে; Pupa আসে Butterfly-র আগে কিন্তু Larva-র পরে।',
    ],
    exs: [
      { q: '1. Pupa 2. Egg 3. Butterfly 4. Larva', steps: ['ভিত্তি: প্রজাপতির রূপান্তর', 'Egg → Larva → Pupa → Butterfly', 'নম্বরে: 2, 4, 1, 3'] },
      { q: '1. Noon 2. Night 3. Dawn 4. Evening 5. Morning', steps: ['দিন শুরু ভোরে', 'Dawn → Morning → Noon → Evening → Night', '3, 5, 1, 4, 2'] },
    ],
  },
  {
    t: 'আকার, পরিমাপ ও পদমর্যাদা', lvl: 2, drill: ['size', 'rank', 'rev'],
    points: [
      'আকারের প্রশ্নে "ভেতরে ঢোকে" পরীক্ষা: অক্ষর শব্দের ভেতরে, শব্দ বাক্যের ভেতরে … বই গ্রন্থাগারের ভেতরে।',
      'জীবদেহ: Atom → Molecule → Cell → Tissue → Organ → Organ system → Organism।',
      'একক মুখস্থ: mm < cm < dm < m < dam < km; g < kg < quintal < tonne; Byte < KB < MB < GB < TB।',
      'পদমর্যাদা: পুলিশ Constable → SI → Inspector → DSP → SP; সেনা Lieutenant → Captain → Major → Colonel → General; মন্ত্রক Under → Deputy → Joint Secretary → Secretary।',
      'কেন কাজ করে: বড় একক = কয়েকটি ছোট এককের যোগফল, উঁচু পদ = নিচের পদের তত্ত্বাবধায়ক — তাই সম্পর্কটা একমুখী।',
      'প্রশ্নে "descending / largest to smallest / highest to lowest" থাকলে উল্টো ক্রম — ascending ক্রমটাই তখন ফাঁদ।',
    ],
    exs: [
      { q: '1. Organ 2. Cell 3. Tissue 4. Organism 5. Atom (ছোট → বড়)', steps: ['Atom → Cell → Tissue → Organ → Organism', '5, 2, 3, 1, 4'] },
      { q: '1. Inspector 2. SP 3. Constable 4. DSP (উঁচু → নিচু)', steps: ['নিচু → উঁচু: Constable, Inspector, DSP, SP', 'উল্টো: SP, DSP, Inspector, Constable', '2, 4, 1, 3'] },
    ],
  },
  {
    t: 'প্রক্রিয়া ও উৎপাদনের ধাপ', lvl: 2, drill: ['process', 'optword', 'nextw'],
    points: [
      'উৎপাদন: কাঁচামাল → মধ্যবর্তী জিনিস → তৈরি জিনিস → ব্যবহার/বিক্রি (Cotton → Yarn → Cloth → Shirt)।',
      'প্রশাসন/আইন: Bill → Debate → Voting → Assent → Law; Crime → FIR → Investigation → Trial → Judgement।',
      'চাকরি/পরীক্ষা: Application → Admit card → Exam → Result → Interview → Appointment।',
      'কৃষি: Ploughing → Sowing → Irrigation → Weeding → Harvesting → Threshing।',
      'কেন কাজ করে: প্রতিটি ধাপ আগের ধাপের output-কে input হিসেবে নেয় — input ছাড়া output হয় না।',
      'পরীক্ষা করার প্রশ্ন: "এটা না করলে কি পরেরটা সম্ভব?" — না হলে এটা আগে।',
    ],
    exs: [
      { q: '1. Flour 2. Bread 3. Wheat 4. Mill 5. Field', steps: ['খেত → গম → কল → আটা → রুটি', '5, 3, 4, 1, 2'] },
      { q: '1. Judgement 2. FIR 3. Trial 4. Crime 5. Investigation', steps: ['অপরাধ ছাড়া FIR নেই, তদন্তের পর বিচার', '4, 2, 5, 3, 1'] },
    ],
  },
  {
    t: 'ঘটনার ক্রম (Sequence of events)', lvl: 2, drill: ['events'],
    points: [
      'বাক্যগুলো একটি ছোট গল্পের টুকরো; সাজাতে হবে সময় ও কারণ-ফল অনুযায়ী।',
      'প্রথম বাক্য: যা কোনো কিছুর ফল নয় (ঘটনার সূচনা — মেঘ জমা, অসুস্থ বোধ, আবেদন করা)।',
      'শেষ বাক্য: যা গল্প বন্ধ করে (সুস্থ হওয়া, সাজা, যোগদান, পুনরুদ্ধার, তদন্তের নির্দেশ)।',
      'কেন কাজ করে: প্রতিটি পরের বাক্য আগের বাক্যের ফল — "কেন এটা ঘটল?" জিজ্ঞাসা করলে উত্তর আগের বাক্যে থাকে।',
      'সর্বনাম (He, She, it, the thief) সাধারণত নাম/বস্তু প্রথম উল্লেখের পরের বাক্যে আসে — সূত্র হিসেবে ব্যবহার করো।',
    ],
    exs: [
      { q: '1. The river overflowed. 2. Dark clouds gathered. 3. Relief camps were set up. 4. It rained heavily. 5. Villages were flooded.', steps: ['কারণ → ফল: মেঘ → বৃষ্টি → নদী উপচানো → বন্যা → ত্রাণ', '2, 4, 1, 5, 3'] },
    ],
  },
  {
    t: 'অপশন-নির্মূল ও স্থান-ভিত্তিক প্রশ্ন', lvl: 2, drill: ['posk', 'firstlast', 'pospair'],
    points: [
      'পুরো ক্রম না সাজিয়েও উত্তর মেলে: প্রথম শব্দের নম্বর ঠিক করো → যে অপশন সেই নম্বর দিয়ে শুরু হয় না, বাদ।',
      'বাকি অপশনগুলো দ্বিতীয় বা শেষ স্থানে আলাদা হয় — শুধু সেই জায়গাটা যাচাই করো।',
      '"k-তম স্থানে কোন শব্দ/নম্বর" — শুরু থেকে k পর্যন্ত সাজালেই চলে।',
      '"যথাক্রমে 2nd ও 4th" — উত্তর ক্রম মেনে লেখো; উল্টো জোড়া অপশনে ফাঁদ।',
      'কেন কাজ করে: অপশনগুলো একই নম্বরের ভিন্ন বিন্যাস — যেকোনো একটি স্থানের ভুল ধরলেই অপশনটি বাতিল।',
    ],
    exs: [
      { q: 'অপশন: (a) 2,4,1,3 (b) 4,2,1,3 (c) 2,4,3,1 (d) 2,1,4,3 — প্রথম শব্দ 2, শেষ শব্দ 3', steps: ['প্রথম 2 নয় → (b) বাদ', 'শেষ 3 নয় → (c) বাদ', '(a) ও (d)-তে দ্বিতীয় স্থান যাচাই → 4 হলে (a)'] },
    ],
  },
  {
    t: '⚡ দ্রুত সমাধানের কৌশল', lvl: 3, drill: ['six', 'swap', 'pospair', 'rev'],
    points: [
      'প্রথম + শেষ নিয়ম: 4টির মধ্যে সাধারণত 2–3টি অপশন প্রথম বা শেষ নম্বরেই বাদ যায়।',
      'জোড়া-খোঁজা: দুটি শব্দ যাদের ক্রম নিশ্চিত (Pupa ঠিক Butterfly-র আগে) — সেই জোড়া পাশাপাশি না থাকলে অপশন বাদ।',
      '৬ শব্দের সেটে দুটি ছোট শৃঙ্খল বানাও (যেমন Atom-Molecule আর Tissue-Organ-Organism), তারপর জোড়া লাগাও।',
      'উল্টো ক্রমের প্রশ্নে আগে স্বাভাবিক ক্রম লেখো, তারপর উল্টে দাও — সরাসরি উল্টো সাজাতে গেলে ভুল হয়।',
      'Swap প্রশ্ন: বাঁ দিক থেকে প্রথম বেমানান শব্দ আর তার জায়গার আসল শব্দ — জোড়া পাওয়া গেল।',
      'অস্পষ্ট মনে হলে প্রশ্নের দিক-নির্দেশ ("smallest to largest") আবার পড়ো — এটাই ক্রম ঠিক করে দেয়।',
    ],
    exs: [
      { q: '1. Organ 2. Molecule 3. Organism 4. Atom 5. Tissue 6. Cell', steps: ['শৃঙ্খল A: Atom → Molecule (4, 2)', 'শৃঙ্খল B: Cell → Tissue → Organ → Organism (6, 5, 1, 3)', 'জোড়া: 4, 2, 6, 5, 1, 3'] },
      { q: 'Seed → Fruit → Plant → Flower → Sapling — কোন দুটি জায়গা বদলেছে?', steps: ['সঠিক: Seed → Sapling → Plant → Flower → Fruit', '2য় স্থানে Fruit, 5ম স্থানে Sapling ভুল', 'উত্তর: Sapling and Fruit'] },
    ],
  },
];

const P = (name, identify, method, ex, types, shortcut, trap) => ({ name, identify, method, ex, ...(types ? { types } : {}), ...(shortcut ? { shortcut } : {}), ...(trap ? { trap } : {}) });
const notes = {
  concept: [
    'Logical sequence of words = শব্দগুলোকে বাস্তবের স্বাভাবিক ক্রমে সাজানো, অভিধানের ক্রমে নয়।',
    'প্রতিটি সেটের একটা "ভিত্তি" আছে: জীবনচক্র, সময়, আকার/পরিমাপ, পদমর্যাদা, উৎপাদন-প্রক্রিয়া, কারণ-ফল।',
    'ভিত্তি চিনলেই অর্ধেক কাজ শেষ — তারপর প্রথম ও শেষ শব্দ খোঁজো।',
    'নির্ভরতার প্রশ্ন: "A ছাড়া B সম্ভব?" — না হলে A আগে।',
    'আকারে "ভেতরে ঢোকে" পরীক্ষা: ছোটটা বড়টার অংশ।',
    'ঘটনার ক্রমে কারণ আগে, ফল পরে; শেষ বাক্য গল্প বন্ধ করে।',
    'অপশন নম্বরের বিন্যাস — একটি স্থান ভুল হলেই অপশন বাতিল, তাই পুরো ক্রম লেখার আগেই নির্মূল শুরু করো।',
    'দিক-নির্দেশ (ascending/descending, lowest/highest) প্রশ্নে থাকলে সেটাই চূড়ান্ত।',
  ],
  patterns: [
    P('উদ্ভিদের বৃদ্ধি', 'দেখলেই বুঝবে: Seed, Sapling, Plant, Flower, Fruit, Bud।', ['বীজ সবার আগে', 'ফুল → ফল', 'Bud ফুলের আগে'], { q: '1. Fruit 2. Sapling 3. Seed 4. Flower 5. Tree', steps: ['Seed → Sapling → Tree → Flower → Fruit', '3, 2, 5, 4, 1'] }, ['life']),
    P('প্রাণীর রূপান্তর', 'দেখলেই বুঝবে: Egg, Larva, Pupa, Tadpole।', ['Egg প্রথম', 'Larva → Pupa → পূর্ণাঙ্গ'], { q: '1. Frog 2. Egg 3. Froglet 4. Tadpole', steps: ['Egg → Tadpole → Froglet → Frog', '2, 4, 3, 1'] }, ['life'], undefined, 'Pupa-কে Larva-র আগে বসানো।'),
    P('মানুষের বয়স', 'দেখলেই বুঝবে: Infant, Child, Adolescent, Adult, Old।', ['জন্ম → মৃত্যু', 'Toddler Infant-এর পরে'], { q: '1. Adult 2. Infant 3. Old 4. Teenager 5. Child', steps: ['2, 5, 4, 1, 3'] }, ['life', 'six']),
    P('দিনের সময় / সময়ের একক', 'দেখলেই বুঝবে: Dawn, Noon, Dusk; Second, Hour, Decade।', ['দিন ভোর থেকে', 'একক ছোট → বড়'], { q: '1. Decade 2. Month 3. Century 4. Year', steps: ['Month → Year → Decade → Century', '2, 4, 1, 3'] }, ['time', 'size']),
    P('ইতিহাসের কালক্রম', 'দেখলেই বুঝবে: যুগ/সাম্রাজ্যের নাম।', ['প্রাচীন থেকে আধুনিক'], { q: '1. Gupta 2. Mughal 3. Maurya 4. British', steps: ['Maurya → Gupta → Mughal → British', '3, 1, 2, 4'] }, ['time']),
    P('মাপের একক', 'দেখলেই বুঝবে: mm, cm, kg, quintal, byte।', ['এককের গুণক মনে রাখো', 'ছোট → বড়'], { q: '1. Tonne 2. Gram 3. Quintal 4. Kilogram', steps: ['g → kg → quintal → tonne', '2, 4, 3, 1'] }, ['size'], 'quintal = 100 kg, tonne = 1000 kg'),
    P('অংশ থেকে সমগ্র', 'দেখলেই বুঝবে: Letter, Word, Sentence / Cell, Tissue, Organ / House, Street, City।', ['ভেতরে ঢোকে পরীক্ষা', 'সবচেয়ে ছোট অংশ আগে'], { q: '1. Paragraph 2. Word 3. Book 4. Sentence 5. Chapter', steps: ['Word → Sentence → Paragraph → Chapter → Book', '2, 4, 1, 5, 3'] }, ['size', 'six']),
    P('প্রশাসনিক এলাকা', 'দেখলেই বুঝবে: Village, Block, District, State, Country।', ['ছোট এলাকা আগে'], { q: '1. State 2. Village 3. Country 4. District 5. Block', steps: ['2, 5, 4, 1, 3'] }, ['size']),
    P('পুলিশ/সেনা/প্রশাসনের পদ', 'দেখলেই বুঝবে: Constable, Captain, BDO, Secretary।', ['নিচের পদ আগে', 'উল্টো চাইলে শেষে উল্টাও'], { q: '1. Major 2. Lieutenant 3. General 4. Captain 5. Colonel', steps: ['Lieutenant → Captain → Major → Colonel → General', '2, 4, 1, 5, 3'] }, ['rank']),
    P('শিক্ষার স্তর', 'দেখলেই বুঝবে: Primary, Secondary, Graduation, Doctorate।', ['একটি শেষ না করলে পরেরটি নয়'], { q: '1. Doctorate 2. Secondary 3. Graduation 4. Primary', steps: ['4, 2, 3, 1'] }, ['rank']),
    P('কাঁচামাল → তৈরি জিনিস', 'দেখলেই বুঝবে: Cotton, Yarn, Cloth; Ore, Iron, Steel; Milk, Curd, Ghee।', ['কাঁচামাল আগে', 'ব্যবহার/বিক্রি শেষে'], { q: '1. Ghee 2. Milk 3. Butter 4. Curd', steps: ['Milk → Curd → Butter → Ghee', '2, 4, 3, 1'] }, ['process']),
    P('কৃষিকাজ', 'দেখলেই বুঝবে: Ploughing, Sowing, Irrigation, Harvesting, Threshing।', ['চাষ → বোনা → সেচ → কাটা → মাড়াই'], { q: '1. Harvesting 2. Sowing 3. Threshing 4. Ploughing', steps: ['4, 2, 1, 3'] }, ['process', 'six'], undefined, 'Threshing (মাড়াই) কাটার পরে, আগে নয়।'),
    P('আইন ও বিচার', 'দেখলেই বুঝবে: Bill, Assent, FIR, Trial, Judgement।', ['উদ্যোগ → আলোচনা → সিদ্ধান্ত'], { q: '1. Assent 2. Bill 3. Law 4. Debate 5. Voting', steps: ['2, 4, 5, 1, 3'] }, ['process']),
    P('নিয়োগ/নির্বাচন প্রক্রিয়া', 'দেখলেই বুঝবে: Application, Admit card, Nomination, Counting।', ['আবেদন/মনোনয়ন আগে, ফল শেষে'], { q: '1. Counting 2. Campaign 3. Nomination 4. Result 5. Voting', steps: ['3, 2, 5, 1, 4'] }, ['process', 'six']),
    P('ঘটনার ক্রম (বাক্য)', 'দেখলেই বুঝবে: অপশনে নম্বর, প্রশ্নে 5টি ছোট বাক্য।', ['সূচনা-বাক্য খোঁজো', 'কারণ → ফল শৃঙ্খল', 'শেষ বাক্য গল্প বন্ধ করে'], { q: '1. He recovered. 2. He felt feverish. 3. He bought medicines. 4. He visited the doctor.', steps: ['2, 4, 3, 1'] }, ['events']),
    P('প্রথম/শেষ শব্দ', 'দেখলেই বুঝবে: "which word comes first/last"।', ['ভিত্তি চেনো', 'যার আগে কিছু নেই = প্রথম'], { q: 'Yarn, Shirt, Cotton, Cloth — শেষে?', steps: ['Cotton → Yarn → Cloth → Shirt', 'Shirt'] }, ['firstlast']),
    P('k-তম স্থান / যথাক্রমে দুটি স্থান', 'দেখলেই বুঝবে: "which will be in the middle / 3rd / 2nd and 4th respectively"।', ['শুরু থেকে প্রয়োজনীয় স্থান পর্যন্ত সাজাও', 'নম্বর লিখে যথাক্রমে মেলাও'], { q: '1. Night 2. Dawn 3. Noon 4. Evening 5. Morning — মাঝখানে?', steps: ['Dawn, Morning, Noon, Evening, Night', 'মাঝে Noon = 3'] }, ['posk', 'pospair']),
    P('পরের শব্দ', 'দেখলেই বুঝবে: "A → B → C → ?"', ['ঠিক পরের ধাপ', 'দুই ধাপ পরেরটা ফাঁদ'], { q: 'Atom → Molecule → Cell → ?', steps: ['Tissue (Organ নয়)'] }, ['nextw']),
    P('জায়গা-বদল শনাক্ত', 'দেখলেই বুঝবে: "two words have exchanged places"।', ['সঠিক ক্রম লেখো', 'মিলিয়ে দুটি ভুল স্থান খোঁজো'], { q: 'Pond → Ocean → Sea → Lake', steps: ['সঠিক: Pond → Lake → Sea → Ocean', 'Lake and Ocean'] }, ['swap']),
    P('উল্টো ক্রম', 'দেখলেই বুঝবে: "descending", "largest to smallest", "highest to lowest"।', ['স্বাভাবিক ক্রম লেখো', 'উল্টাও', 'নম্বরে লেখো'], { q: '1. cm 2. km 3. mm 4. m — বড় → ছোট', steps: ['ছোট → বড়: 3, 1, 4, 2', 'উল্টো: 2, 4, 1, 3'] }, ['rev'], undefined, 'ascending উত্তরটাই অপশনে ফাঁদ হিসেবে থাকে।'),
  ],
  mistakes: [
    'অভিধানের (A–Z) ক্রমে সাজিয়ে ফেলা।',
    'প্রশ্নের দিক (ছোট → বড় না বড় → ছোট) না পড়া।',
    'শব্দের ক্রম ঠিক করে নম্বরে লিখতে গিয়ে ভুল নম্বর বসানো — শেষে একবার মিলিয়ে দেখো।',
    'Pupa/Larva, Bud/Flower, Threshing/Harvesting-এর মতো কাছাকাছি ধাপ উল্টে ফেলা।',
    'নৌবাহিনীর Captain-কে সেনার Captain-এর মতো নিচু পদ ভাবা।',
    'ঘটনার ক্রমে ফলকে আগে বসানো (সাজা গ্রেপ্তারের আগে)।',
    '"যথাক্রমে" প্রশ্নে নম্বর উল্টো ক্রমে বেছে নেওয়া।',
  ],
  revise: [
    'Egg → Larva → Pupa → Adult',
    'Atom → Molecule → Cell → Tissue → Organ → Organ system → Organism',
    'Letter → Word → Sentence → Paragraph → Chapter → Book',
    'mm → cm → dm → m → dam → km',
    'g → kg → quintal (100 kg) → tonne (1000 kg)',
    'Byte → KB → MB → GB → TB',
    'Constable → SI → Inspector → DSP → SP',
    'Lieutenant → Captain → Major → Colonel → General',
    'Under Secretary → Deputy Secretary → Joint Secretary → Secretary',
    'Ploughing → Sowing → Irrigation → Weeding → Harvesting → Threshing',
    'Bill → Debate → Voting → Assent → Law',
    'Crime → FIR → Investigation → Trial → Judgement',
    'Village → Block → District → State → Country',
    'প্রথম + শেষ শব্দ দিয়ে অপশন কাটো',
  ],
};

export default { id: 'wordseq', icon: '1→5', en: 'Logical Sequence of Words', bn: 'শব্দের যৌক্তিক ক্রম', color: '#0f766e', types, lessons, notes, calcs: [] };
