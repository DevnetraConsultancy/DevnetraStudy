// Critical reasoning: Statement & Arguments, Course of Action, Cause & Effect, Strengthen / Weaken,
// CSAT passages (assumption / inference / theme) — banks; Decision making (eligibility) — GENERATED
// from random candidate data against a rule set, decision computed by an engine that also handles missing data.
import { ri, pick, shuffle, fixed, sample } from '../kit.js';
import { mkS } from '../../util.js';

// ================================================================ BANK 1: arguments  [question en, bn, [[arg en, bn, strong, why]]]
const ARG = [
  ['Should mobile phones be banned in schools?', 'স্কুলে কি মোবাইল ফোন নিষিদ্ধ করা উচিত?', [
    ['Yes, phones distract students during classes.', 'হ্যাঁ, ক্লাস চলাকালীন ফোন ছাত্রদের মনোযোগ নষ্ট করে।', 1, 'সরাসরি প্রাসঙ্গিক ও গুরুত্বপূর্ণ ক্ষতি'],
    ['No, students may need phones to contact parents in an emergency.', 'না, জরুরি অবস্থায় বাবা-মায়ের সাথে যোগাযোগে ফোন লাগতে পারে।', 1, 'বাস্তব ও গুরুত্বপূর্ণ প্রয়োজন'],
    ['Yes, all students waste time on phones.', 'হ্যাঁ, সব ছাত্রই ফোনে সময় নষ্ট করে।', 0, '"সব" — অতিরঞ্জিত সাধারণীকরণ'],
    ['No, mobile phones are a modern invention.', 'না, মোবাইল ফোন একটি আধুনিক আবিষ্কার।', 0, 'প্রশ্নের সাথে অপ্রাসঙ্গিক']]],
  ['Should voting be made compulsory in India?', 'ভারতে কি ভোট দেওয়া বাধ্যতামূলক করা উচিত?', [
    ['Yes, it would increase participation and make results more representative.', 'হ্যাঁ, এতে অংশগ্রহণ বাড়বে এবং ফল বেশি প্রতিনিধিত্বমূলক হবে।', 1, 'গণতন্ত্রের সাথে সরাসরি যুক্ত সুবিধা'],
    ['No, punishing millions of non-voters is impractical, and forced votes may be careless.', 'না, কোটি কোটি ভোট-না-দেওয়া মানুষকে শাস্তি দেওয়া অবাস্তব, আর জোর করে দেওয়া ভোট অসতর্ক হতে পারে।', 1, 'বাস্তবায়নের গুরুত্বপূর্ণ সমস্যা'],
    ['Yes, some other countries do it.', 'হ্যাঁ, অন্য কিছু দেশ এটা করে।', 0, 'অন্ধ অনুকরণ — নিজের প্রেক্ষিতে যুক্তি নেই'],
    ['No, people are lazy.', 'না, মানুষ অলস।', 0, 'ভিত্তিহীন সাধারণীকরণ']]],
  ['Should private cars be banned in city centres during peak hours?', 'ব্যস্ত সময়ে শহরের কেন্দ্রে কি ব্যক্তিগত গাড়ি নিষিদ্ধ করা উচিত?', [
    ['Yes, it will reduce congestion and pollution in the busiest areas.', 'হ্যাঁ, এতে সবচেয়ে ব্যস্ত এলাকায় যানজট ও দূষণ কমবে।', 1, 'প্রত্যক্ষ ও গুরুত্বপূর্ণ সুবিধা'],
    ['No, public transport cannot yet carry all commuters, so people will suffer.', 'না, গণপরিবহন এখনও সব যাত্রী বহন করতে পারে না, তাই মানুষ সমস্যায় পড়বে।', 1, 'বাস্তব সীমাবদ্ধতা'],
    ['Yes, only rich people own cars.', 'হ্যাঁ, শুধু ধনীরাই গাড়ির মালিক।', 0, 'ভুল সাধারণীকরণ ও পক্ষপাত'],
    ['No, cars are expensive to buy.', 'না, গাড়ি কিনতে অনেক খরচ।', 0, 'নিষেধাজ্ঞার সাথে অপ্রাসঙ্গিক']]],
  ['Should the retirement age of government employees be raised to 65?', 'সরকারি কর্মচারীদের অবসরের বয়স কি 65 করা উচিত?', [
    ['Yes, people now stay healthy longer and their experience can be used.', 'হ্যাঁ, মানুষ এখন বেশি দিন সুস্থ থাকে এবং তাদের অভিজ্ঞতা কাজে লাগানো যাবে।', 1, 'যুক্তিসঙ্গত ও প্রাসঙ্গিক সুবিধা'],
    ['No, it will reduce job openings for young people.', 'না, এতে তরুণদের চাকরির সুযোগ কমবে।', 1, 'গুরুত্বপূর্ণ সামাজিক কুফল'],
    ['Yes, elders deserve respect.', 'হ্যাঁ, বয়স্করা সম্মানের যোগ্য।', 0, 'আবেগপ্রবণ — নীতির সাথে সরাসরি সম্পর্ক নেই'],
    ['No, offices will become boring.', 'না, অফিসগুলো একঘেয়ে হয়ে যাবে।', 0, 'তুচ্ছ ও ভিত্তিহীন']]],
  ['Should college students have a dress code (uniform)?', 'কলেজের ছাত্রছাত্রীদের কি নির্দিষ্ট পোশাক (ইউনিফর্ম) থাকা উচিত?', [
    ['Yes, it reduces visible differences between rich and poor students.', 'হ্যাঁ, এতে ধনী-গরিব ছাত্রের দৃশ্যমান পার্থক্য কমে।', 1, 'প্রাসঙ্গিক সামাজিক সুবিধা'],
    ['No, college students are adults and should choose their own clothes.', 'না, কলেজের ছাত্ররা প্রাপ্তবয়স্ক, পোশাক বাছার অধিকার তাদের।', 1, 'ব্যক্তিস্বাধীনতার গুরুত্বপূর্ণ যুক্তি'],
    ['Yes, uniforms look beautiful.', 'হ্যাঁ, ইউনিফর্ম দেখতে সুন্দর।', 0, 'ব্যক্তিগত রুচি — দুর্বল'],
    ['No, tailors will make huge profits.', 'না, দর্জিরা বিশাল লাভ করবে।', 0, 'তুচ্ছ ও অপ্রাসঙ্গিক']]],
  ['Should single-use plastic be completely banned?', 'একবার-ব্যবহারযোগ্য প্লাস্টিক কি পুরো নিষিদ্ধ করা উচিত?', [
    ['Yes, it chokes drains and harms animals and soil.', 'হ্যাঁ, এটা নর্দমা আটকায় এবং প্রাণী ও মাটির ক্ষতি করে।', 1, 'প্রমাণিত গুরুতর ক্ষতি'],
    ['No, cheap alternatives are not yet available for many uses.', 'না, অনেক কাজের জন্য এখনও সস্তা বিকল্প নেই।', 1, 'বাস্তবায়নের প্রাসঙ্গিক সমস্যা'],
    ['Yes, every country in the world has banned it.', 'হ্যাঁ, পৃথিবীর প্রতিটি দেশ এটা নিষিদ্ধ করেছে।', 0, 'অসত্য সাধারণীকরণ ও অনুকরণ'],
    ['No, plastic bags are colourful.', 'না, প্লাস্টিক ব্যাগ রঙিন।', 0, 'তুচ্ছ']]],
  ['Should students be allowed to give feedback on their teachers?', 'ছাত্রদের কি শিক্ষকদের মূল্যায়ন করতে দেওয়া উচিত?', [
    ['Yes, feedback can help teachers improve their teaching.', 'হ্যাঁ, মতামত শিক্ষকদের পড়ানো উন্নত করতে সাহায্য করে।', 1, 'উদ্দেশ্যের সাথে সরাসরি যুক্ত সুবিধা'],
    ['No, students may rate teachers on popularity rather than quality.', 'না, ছাত্ররা মান নয়, জনপ্রিয়তা দেখে নম্বর দিতে পারে।', 1, 'বাস্তব ও গুরুত্বপূর্ণ ঝুঁকি'],
    ['No, students will never be fair.', 'না, ছাত্ররা কখনো নিরপেক্ষ হবে না।', 0, '"কখনো" — চরম সাধারণীকরণ'],
    ['Yes, students pay fees.', 'হ্যাঁ, ছাত্ররা ফি দেয়।', 0, 'মূল্যায়নের যোগ্যতার সাথে সম্পর্ক নেই']]],
  ['Should coaching centres be regulated by the government?', 'কোচিং সেন্টারগুলো কি সরকারি নিয়ন্ত্রণে আনা উচিত?', [
    ['Yes, many charge huge fees and make false claims, so students need protection.', 'হ্যাঁ, অনেকে বিপুল ফি নেয় ও মিথ্যা দাবি করে, তাই ছাত্রদের সুরক্ষা দরকার।', 1, 'বাস্তব সমস্যা ও প্রত্যক্ষ সমাধান'],
    ['No, too much regulation may make good coaching costlier and less available.', 'না, অতিরিক্ত নিয়ন্ত্রণে ভালো কোচিং দামি ও দুষ্প্রাপ্য হতে পারে।', 1, 'নীতির সম্ভাব্য কুফল — প্রাসঙ্গিক'],
    ['Yes, coaching is bad.', 'হ্যাঁ, কোচিং খারাপ।', 0, 'অস্পষ্ট মতামত, কারণ নেই'],
    ['No, coaching centres create jobs.', 'না, কোচিং সেন্টার চাকরি দেয়।', 0, 'নিয়ন্ত্রণ মানে বন্ধ নয় — যুক্তি প্রশ্নের সাথে খাপ খায় না']]],
  ['Should the bursting of firecrackers be banned during Diwali?', 'দীপাবলিতে কি বাজি পোড়ানো নিষিদ্ধ করা উচিত?', [
    ['Yes, firecrackers sharply worsen air pollution and harm people with breathing problems.', 'হ্যাঁ, বাজি বায়ুদূষণ বাড়ায় এবং শ্বাসকষ্টের রোগীদের ক্ষতি করে।', 1, 'জনস্বাস্থ্যের গুরুতর ক্ষতি'],
    ['No, many workers in the firecracker industry would lose their livelihood.', 'না, বাজি শিল্পের বহু শ্রমিক জীবিকা হারাবেন।', 1, 'গুরুত্বপূর্ণ অর্থনৈতিক কুফল'],
    ['Yes, my neighbour dislikes firecrackers.', 'হ্যাঁ, আমার প্রতিবেশী বাজি পছন্দ করেন না।', 0, 'ব্যক্তিগত — নীতির ভিত্তি হতে পারে না'],
    ['No, festivals are meant for fun.', 'না, উৎসব তো আনন্দের জন্যই।', 0, 'আবেগপ্রবণ, ক্ষতির প্রশ্নের উত্তর দেয় না']]],
  ['Should the government give free laptops to all college students?', 'সরকারের কি সব কলেজ ছাত্রকে বিনামূল্যে ল্যাপটপ দেওয়া উচিত?', [
    ['Yes, it will help poor students access online learning.', 'হ্যাঁ, এতে গরিব ছাত্ররা অনলাইন পড়াশোনার সুযোগ পাবে।', 1, 'প্রত্যক্ষ সুবিধা'],
    ['No, the money could be better spent on college labs and libraries.', 'না, ওই টাকা কলেজের ল্যাব ও লাইব্রেরিতে আরও ভালো কাজে লাগানো যায়।', 1, 'সম্পদের ভালো বিকল্প ব্যবহার — প্রাসঙ্গিক'],
    ['Yes, everybody likes free things.', 'হ্যাঁ, সবাই বিনামূল্যের জিনিস পছন্দ করে।', 0, 'তুচ্ছ'],
    ['No, laptops come in many models.', 'না, ল্যাপটপের অনেক মডেল আছে।', 0, 'অপ্রাসঙ্গিক']]],
  ['Should board examinations be held twice a year?', 'বোর্ড পরীক্ষা কি বছরে দুবার নেওয়া উচিত?', [
    ['Yes, it reduces the pressure of a single high-stakes exam.', 'হ্যাঁ, একটিমাত্র চূড়ান্ত পরীক্ষার চাপ কমে।', 1, 'ছাত্রদের জন্য প্রত্যক্ষ সুবিধা'],
    ['No, it would double the workload of schools and boards.', 'না, এতে স্কুল ও বোর্ডের কাজের চাপ দ্বিগুণ হবে।', 1, 'বাস্তব প্রশাসনিক সমস্যা'],
    ['Yes, students love examinations.', 'হ্যাঁ, ছাত্ররা পরীক্ষা ভালোবাসে।', 0, 'ভিত্তিহীন'],
    ['No, exams were held once a year in the past.', 'না, আগে বছরে একবারই পরীক্ষা হত।', 0, 'শুধু ঐতিহ্যের দোহাই — দুর্বল']]],
  ['Should all government services be made online?', 'সব সরকারি পরিষেবা কি অনলাইন করা উচিত?', [
    ['Yes, it will reduce delays, corruption and visits to offices.', 'হ্যাঁ, এতে দেরি, দুর্নীতি ও অফিসে ঘোরাঘুরি কমবে।', 1, 'প্রত্যক্ষ ও গুরুত্বপূর্ণ সুবিধা'],
    ['No, many villagers lack internet access or digital skills.', 'না, অনেক গ্রামবাসীর ইন্টারনেট বা ডিজিটাল দক্ষতা নেই।', 1, 'বাস্তব বাধা'],
    ['Yes, computers are faster than humans.', 'হ্যাঁ, কম্পিউটার মানুষের চেয়ে দ্রুত।', 0, 'অতিসরল, পরিষেবার আসল প্রশ্ন ছোঁয় না'],
    ['No, the internet was invented abroad.', 'না, ইন্টারনেট বিদেশে আবিষ্কৃত।', 0, 'অপ্রাসঙ্গিক']]],
  ['Should loudspeakers be banned at night in residential areas?', 'আবাসিক এলাকায় রাতে কি লাউডস্পিকার নিষিদ্ধ করা উচিত?', [
    ['Yes, noise at night disturbs the sleep of the old, the sick and students.', 'হ্যাঁ, রাতের শব্দ বয়স্ক, অসুস্থ ও ছাত্রদের ঘুমের ব্যাঘাত ঘটায়।', 1, 'জনস্বাস্থ্যের প্রত্যক্ষ ক্ষতি'],
    ['No, people who like music will be unhappy.', 'না, যারা গান ভালোবাসে তারা অখুশি হবে।', 0, 'ব্যক্তিগত পছন্দ — অন্যের ক্ষতির চেয়ে দুর্বল'],
    ['Yes, loudspeakers are a waste of money.', 'হ্যাঁ, লাউডস্পিকার টাকার অপচয়।', 0, 'অপ্রাসঙ্গিক']]],
  ['Should India invest more in solar energy?', 'ভারতের কি সৌরশক্তিতে আরও বিনিয়োগ করা উচিত?', [
    ['Yes, India gets plenty of sunshine, and solar power cuts dependence on imported fuel.', 'হ্যাঁ, ভারতে প্রচুর রোদ, আর সৌরশক্তি আমদানি-জ্বালানির উপর নির্ভরতা কমায়।', 1, 'তথ্যভিত্তিক ও প্রাসঙ্গিক'],
    ['No, solar power is not available at night, so storage or backup is costly.', 'না, রাতে সৌরশক্তি মেলে না, তাই সঞ্চয় বা বিকল্প ব্যবস্থা ব্যয়বহুল।', 1, 'বাস্তব সীমাবদ্ধতা'],
    ['Yes, it is fashionable.', 'হ্যাঁ, এটা এখন ফ্যাশন।', 0, 'তুচ্ছ'],
    ['No, solar panels are made of glass.', 'না, সোলার প্যানেল কাচ দিয়ে তৈরি।', 0, 'অপ্রাসঙ্গিক']]],
  ['Should junk food be banned in school canteens?', 'স্কুলের ক্যান্টিনে কি জাঙ্ক ফুড নিষিদ্ধ করা উচিত?', [
    ['Yes, junk food contributes to obesity and poor health in children.', 'হ্যাঁ, জাঙ্ক ফুড শিশুদের স্থূলতা ও অস্বাস্থ্যের কারণ।', 1, 'প্রত্যক্ষ স্বাস্থ্য-যুক্তি'],
    ['No, junk food is tasty.', 'না, জাঙ্ক ফুড সুস্বাদু।', 0, 'রুচি — দুর্বল'],
    ['No, canteen owners will earn a little less.', 'না, ক্যান্টিন মালিকদের আয় একটু কমবে।', 0, 'শিশুস্বাস্থ্যের তুলনায় তুচ্ছ'],
    ['Yes, junk food is sold in plastic packets.', 'হ্যাঁ, জাঙ্ক ফুড প্লাস্টিকের প্যাকেটে বিক্রি হয়।', 0, 'অপ্রাসঙ্গিক']]],
  ['Should there be a minimum educational qualification for MPs and MLAs?', 'সাংসদ ও বিধায়কদের কি ন্যূনতম শিক্ষাগত যোগ্যতা থাকা উচিত?', [
    ['Yes, law-making requires understanding complex issues.', 'হ্যাঁ, আইন তৈরিতে জটিল বিষয় বোঝা দরকার।', 1, 'কাজের প্রকৃতির সাথে যুক্ত'],
    ['No, it would stop many experienced grassroots leaders from contesting, which is undemocratic.', 'না, এতে বহু অভিজ্ঞ তৃণমূল নেতা প্রার্থী হতে পারবেন না — যা অগণতান্ত্রিক।', 1, 'গণতান্ত্রিক অধিকারের গুরুত্বপূর্ণ যুক্তি'],
    ['Yes, educated people are always honest.', 'হ্যাঁ, শিক্ষিত মানুষ সবসময় সৎ।', 0, '"সবসময়" — ভিত্তিহীন'],
    ['No, politicians are busy people.', 'না, রাজনীতিবিদরা ব্যস্ত মানুষ।', 0, 'অপ্রাসঙ্গিক']]],
  ['Should smoking scenes in films be banned?', 'সিনেমায় ধূমপানের দৃশ্য কি নিষিদ্ধ করা উচিত?', [
    ['Yes, such scenes influence young viewers to start smoking.', 'হ্যাঁ, এমন দৃশ্য তরুণ দর্শকদের ধূমপানে উৎসাহিত করে।', 1, 'প্রত্যক্ষ সামাজিক ক্ষতি'],
    ['No, it restricts the creative freedom of film-makers.', 'না, এতে চলচ্চিত্র নির্মাতাদের সৃজনশীল স্বাধীনতা খর্ব হয়।', 1, 'গুরুত্বপূর্ণ মৌলিক অধিকার'],
    ['Yes, smoking is a bad habit.', 'হ্যাঁ, ধূমপান খারাপ অভ্যাস।', 0, 'সিনেমার দৃশ্যের প্রশ্নের উত্তর নয়'],
    ['No, films are only entertainment.', 'না, সিনেমা শুধু বিনোদন।', 0, 'প্রভাবের প্রশ্ন এড়িয়ে যায়']]],
  ['Should the speed limit on national highways be raised?', 'জাতীয় সড়কে কি গতিসীমা বাড়ানো উচিত?', [
    ['Yes, roads are wider and cars safer now, and it will save travel time.', 'হ্যাঁ, রাস্তা চওড়া ও গাড়ি নিরাপদ হয়েছে, সময়ও বাঁচবে।', 1, 'তথ্যভিত্তিক সুবিধা'],
    ['No, higher speed increases the risk and severity of accidents.', 'না, বেশি গতিতে দুর্ঘটনার ঝুঁকি ও গুরুত্ব বাড়ে।', 1, 'জীবনরক্ষার গুরুত্বপূর্ণ যুক্তি'],
    ['Yes, people are always in a hurry.', 'হ্যাঁ, মানুষ সবসময় তাড়ায় থাকে।', 0, 'সাধারণীকরণ'],
    ['No, petrol is costly.', 'না, পেট্রোলের দাম বেশি।', 0, 'অপ্রাসঙ্গিক']]],
  ['Should the government regulate content on social media?', 'সরকারের কি সোশ্যাল মিডিয়ার বিষয়বস্তু নিয়ন্ত্রণ করা উচিত?', [
    ['Yes, it can curb fake news that sometimes leads to violence.', 'হ্যাঁ, এতে ভুয়ো খবর আটকানো যাবে, যা কখনো হিংসা ছড়ায়।', 1, 'গুরুতর ক্ষতি রোধ'],
    ['No, it may be misused to suppress free speech.', 'না, এর অপব্যবহারে বাকস্বাধীনতা খর্ব হতে পারে।', 1, 'গুরুত্বপূর্ণ ঝুঁকি'],
    ['Yes, people spend too much time on social media.', 'হ্যাঁ, মানুষ সোশ্যাল মিডিয়ায় বেশি সময় কাটায়।', 0, 'বিষয়বস্তু নিয়ন্ত্রণের সাথে অপ্রাসঙ্গিক'],
    ['No, social media is very popular.', 'না, সোশ্যাল মিডিয়া খুব জনপ্রিয়।', 0, 'জনপ্রিয়তা নিয়ন্ত্রণের বিরুদ্ধে যুক্তি নয়']]],
  ['Should private tuition by school teachers be banned?', 'স্কুলশিক্ষকদের প্রাইভেট টিউশন কি নিষিদ্ধ করা উচিত?', [
    ['Yes, teachers may neglect classroom teaching to promote their tuition.', 'হ্যাঁ, টিউশনের স্বার্থে শিক্ষকরা ক্লাসে পড়ানো অবহেলা করতে পারেন।', 1, 'স্বার্থের সংঘাত — প্রত্যক্ষ ক্ষতি'],
    ['No, tuition is a tradition.', 'না, টিউশন একটা প্রথা।', 0, 'শুধু প্রথার দোহাই'],
    ['Yes, tuition fees are high.', 'হ্যাঁ, টিউশন ফি বেশি।', 0, 'নিষেধের প্রত্যক্ষ যুক্তি নয়']]],
  ['Should India bid to host the Olympic Games?', 'ভারতের কি অলিম্পিক আয়োজনের দাবি জানানো উচিত?', [
    ['Yes, it would improve sports infrastructure and boost tourism.', 'হ্যাঁ, এতে খেলার পরিকাঠামো উন্নত হবে ও পর্যটন বাড়বে।', 1, 'প্রত্যক্ষ সুবিধা'],
    ['No, the huge expense could instead fund health and education.', 'না, বিপুল খরচ স্বাস্থ্য ও শিক্ষায় কাজে লাগানো যায়।', 1, 'অগ্রাধিকারের গুরুত্বপূর্ণ যুক্তি'],
    ['Yes, India is a big country.', 'হ্যাঁ, ভারত একটি বড় দেশ।', 0, 'অপ্রাসঙ্গিক'],
    ['No, India has not won many Olympic medals.', 'না, ভারত বেশি অলিম্পিক পদক জেতেনি।', 0, 'আয়োজনের সাথে পদকের সম্পর্ক নেই']]],
  ['Should cosmetics be tested on animals?', 'প্রসাধনী কি প্রাণীর উপর পরীক্ষা করা উচিত?', [
    ['No, it causes needless suffering when alternative testing methods exist.', 'না, বিকল্প পরীক্ষাপদ্ধতি থাকতে এটা অকারণ কষ্ট দেয়।', 1, 'নৈতিক ও তথ্যভিত্তিক'],
    ['Yes, cosmetics are important for beauty.', 'হ্যাঁ, সৌন্দর্যের জন্য প্রসাধনী জরুরি।', 0, 'পরীক্ষার প্রয়োজনীয়তা দেখায় না'],
    ['No, animals are cute.', 'না, প্রাণীরা আদুরে।', 0, 'আবেগপ্রবণ']]],
  ['Should the working hours of shops be restricted to 10 pm?', 'দোকান খোলার সময় কি রাত 10টা পর্যন্ত সীমিত করা উচিত?', [
    ['Yes, it would reduce late-night noise and help shop workers get rest.', 'হ্যাঁ, এতে রাতের শব্দ কমবে ও দোকানকর্মীরা বিশ্রাম পাবেন।', 1, 'প্রাসঙ্গিক সুবিধা'],
    ['No, people who work late, like nurses and drivers, need to shop at night.', 'না, যারা দেরিতে কাজ শেষ করেন (নার্স, চালক) তাদের রাতে কেনাকাটা দরকার।', 1, 'বাস্তব প্রয়োজন'],
    ['Yes, nobody shops after 10 pm.', 'হ্যাঁ, রাত 10টার পরে কেউ কেনাকাটা করে না।', 0, '"কেউ না" — অসত্য সাধারণীকরণ'],
    ['No, shops have bright lights.', 'না, দোকানে উজ্জ্বল আলো থাকে।', 0, 'অপ্রাসঙ্গিক']]],
  ['Should students who fail be detained in the same class?', 'ফেল করা ছাত্রদের কি একই ক্লাসে রেখে দেওয়া উচিত?', [
    ['Yes, promoting students without learning creates bigger gaps in higher classes.', 'হ্যাঁ, না শিখে উঠলে উঁচু ক্লাসে ঘাটতি আরও বাড়ে।', 1, 'শিক্ষার মানের যুক্তি'],
    ['No, detention often makes children drop out of school.', 'না, আটকে রাখলে অনেক শিশু স্কুল ছেড়ে দেয়।', 1, 'গুরুত্বপূর্ণ সামাজিক কুফল'],
    ['Yes, failure is a disgrace.', 'হ্যাঁ, ফেল করা লজ্জার।', 0, 'আবেগপ্রবণ'],
    ['No, all children are toppers.', 'না, সব শিশুই সেরা।', 0, 'অসত্য সাধারণীকরণ']]],
];

// ================================================================ BANK 2: courses of action  [problem en, bn, [[course en, bn, follows, why]]]
const COA = [
  ['Many students of a district failed in Mathematics in the board examination.', 'বোর্ড পরীক্ষায় এক জেলার বহু ছাত্র অঙ্কে ফেল করেছে।', [
    ['The education department should find out the reasons and arrange remedial classes.', 'শিক্ষা দপ্তরের কারণ খুঁজে বের করে বিশেষ ক্লাসের ব্যবস্থা করা উচিত।', 1, 'সমস্যার মূলে গিয়ে বাস্তব সমাধান'],
    ['All Mathematics teachers of the district should be dismissed.', 'জেলার সব অঙ্কের শিক্ষককে বরখাস্ত করা উচিত।', 0, 'চরম ও অবিচার — কারণ না জেনেই শাস্তি'],
    ['Mathematics should be removed from the syllabus.', 'পাঠ্যক্রম থেকে অঙ্ক বাদ দেওয়া উচিত।', 0, 'অবাস্তব, সমস্যা এড়িয়ে যাওয়া']]],
  ['There are frequent power cuts in a town during summer.', 'গ্রীষ্মে একটি শহরে ঘন ঘন লোডশেডিং হচ্ছে।', [
    ['The electricity board should increase supply and improve its distribution network.', 'বিদ্যুৎ পর্ষদের সরবরাহ বাড়ানো ও বণ্টন-ব্যবস্থা উন্নত করা উচিত।', 1, 'সরাসরি সমাধান'],
    ['People should be urged to use less electricity during peak hours.', 'ব্যস্ত সময়ে কম বিদ্যুৎ ব্যবহারে মানুষকে উৎসাহিত করা উচিত।', 1, 'সহজ ও কার্যকর স্বল্পমেয়াদি পদক্ষেপ'],
    ['The whole town should be shifted to another place.', 'পুরো শহর অন্যত্র সরিয়ে নেওয়া উচিত।', 0, 'অবাস্তব']]],
  ['Several people fell ill after eating at a roadside food stall.', 'রাস্তার এক খাবারের দোকানে খেয়ে কয়েকজন অসুস্থ হয়েছেন।', [
    ['Health officials should inspect the stall and test food samples.', 'স্বাস্থ্য আধিকারিকদের দোকান পরিদর্শন করে খাবারের নমুনা পরীক্ষা করা উচিত।', 1, 'তদন্ত ও প্রতিরোধ — যুক্তিসঙ্গত'],
    ['All roadside food stalls in the country should be closed.', 'দেশের সব রাস্তার খাবারের দোকান বন্ধ করা উচিত।', 0, 'একটি ঘটনায় সারা দেশে ব্যবস্থা — চরম'],
    ['People should stop eating outside food altogether.', 'মানুষের বাইরের খাবার খাওয়া পুরো বন্ধ করা উচিত।', 0, 'অবাস্তব ও চরম']]],
  ['The water level in a river is rising fast due to heavy rain upstream.', 'উজানে ভারী বৃষ্টিতে নদীর জল দ্রুত বাড়ছে।', [
    ['People in low-lying areas should be alerted and moved to safer places.', 'নিচু এলাকার মানুষকে সতর্ক করে নিরাপদ স্থানে সরানো উচিত।', 1, 'জীবনরক্ষার জরুরি পদক্ষেপ'],
    ['Relief materials and boats should be kept ready.', 'ত্রাণসামগ্রী ও নৌকা প্রস্তুত রাখা উচিত।', 1, 'বিপদের জন্য প্রস্তুতি'],
    ['The government should build a new dam overnight.', 'সরকারের রাতারাতি নতুন বাঁধ বানানো উচিত।', 0, 'অসম্ভব']]],
  ['Many road accidents occur at a particular crossing.', 'একটি নির্দিষ্ট মোড়ে বহু দুর্ঘটনা ঘটছে।', [
    ['Traffic signals and speed breakers should be installed there.', 'সেখানে ট্রাফিক সিগন্যাল ও স্পিড ব্রেকার বসানো উচিত।', 1, 'নির্দিষ্ট জায়গার জন্য বাস্তব সমাধান'],
    ['Traffic police should be posted at the crossing during busy hours.', 'ব্যস্ত সময়ে মোড়ে ট্রাফিক পুলিশ মোতায়েন করা উচিত।', 1, 'তাৎক্ষণিক কার্যকর ব্যবস্থা'],
    ['Vehicles should be banned from that road permanently.', 'ওই রাস্তায় যানবাহন চিরকালের জন্য নিষিদ্ধ করা উচিত।', 0, 'চরম ও অবাস্তব']]],
  ['Many young people from villages are moving to cities in search of work.', 'কাজের খোঁজে গ্রামের বহু তরুণ শহরে চলে যাচ্ছেন।', [
    ['Employment opportunities should be created in rural areas.', 'গ্রামাঞ্চলে কর্মসংস্থান তৈরি করা উচিত।', 1, 'মূল কারণের সমাধান'],
    ['Skill-training centres should be set up in villages.', 'গ্রামে দক্ষতা প্রশিক্ষণ কেন্দ্র খোলা উচিত।', 1, 'স্থানীয় কাজের যোগ্যতা বাড়ায়'],
    ['Villagers should be stopped from entering cities.', 'গ্রামবাসীদের শহরে ঢুকতে বাধা দেওয়া উচিত।', 0, 'অগণতান্ত্রিক ও অবাস্তব']]],
  ['Cases of fraud through fake phone calls asking for bank OTPs are rising.', 'ব্যাংকের OTP চেয়ে ভুয়ো ফোনের মাধ্যমে প্রতারণা বাড়ছে।', [
    ['Banks and police should run awareness campaigns about never sharing OTPs.', 'ব্যাংক ও পুলিশের OTP কখনো না জানানোর বিষয়ে সচেতনতা প্রচার করা উচিত।', 1, 'প্রতিরোধমূলক কার্যকর ব্যবস্থা'],
    ['Special cyber cells should track and punish the fraudsters.', 'বিশেষ সাইবার সেল দিয়ে প্রতারকদের খুঁজে শাস্তি দেওয়া উচিত।', 1, 'অপরাধ দমনের সরাসরি পদক্ষেপ'],
    ['Mobile phones should be banned.', 'মোবাইল ফোন নিষিদ্ধ করা উচিত।', 0, 'চরম ও অবাস্তব']]],
  ['Attendance in the government schools of a block is falling.', 'একটি ব্লকের সরকারি স্কুলগুলোতে উপস্থিতি কমছে।', [
    ['The causes, such as distance, poverty or poor teaching, should be studied and addressed.', 'দূরত্ব, দারিদ্র্য বা পড়ানোর মান — কারণগুলো খুঁজে সমাধান করা উচিত।', 1, 'মূল কারণ খোঁজা'],
    ['Mid-day meals and scholarships could be used to encourage attendance.', 'উপস্থিতি বাড়াতে মিড-ডে মিল ও বৃত্তি কাজে লাগানো যায়।', 1, 'প্রমাণিত উৎসাহব্যঞ্জক ব্যবস্থা'],
    ['These schools should be closed immediately.', 'এই স্কুলগুলো এখনই বন্ধ করা উচিত।', 0, 'সমস্যা আরও বাড়াবে']]],
  ['Emergency wards of the city’s hospitals are overcrowded.', 'শহরের হাসপাতালগুলোর জরুরি বিভাগে উপচে পড়া ভিড়।', [
    ['More beds and doctors should be provided in emergency wards.', 'জরুরি বিভাগে আরও শয্যা ও ডাক্তার দেওয়া উচিত।', 1, 'সরাসরি সমাধান'],
    ['Patients with minor problems could be directed to local clinics.', 'ছোটখাটো সমস্যার রোগীদের স্থানীয় ক্লিনিকে পাঠানো যায়।', 1, 'চাপ কমানোর বাস্তব উপায়'],
    ['People should be told not to fall ill.', 'মানুষকে অসুস্থ না হতে বলা উচিত।', 0, 'হাস্যকর ও অবাস্তব']]],
  ['A batch of packaged drinking water was found to contain harmful bacteria.', 'প্যাকেটজাত পানীয় জলের একটি ব্যাচে ক্ষতিকর ব্যাকটেরিয়া পাওয়া গেছে।', [
    ['The batch should be withdrawn from the market and the company investigated.', 'ব্যাচটি বাজার থেকে তুলে নিয়ে কোম্পানির তদন্ত করা উচিত।', 1, 'জনস্বাস্থ্য রক্ষার প্রত্যক্ষ পদক্ষেপ'],
    ['All bottled-water companies should be shut down.', 'সব বোতলজাত জলের কোম্পানি বন্ধ করা উচিত।', 0, 'একটি ব্যাচের জন্য সবাইকে শাস্তি — চরম'],
    ['People should stop drinking water.', 'মানুষের জল খাওয়া বন্ধ করা উচিত।', 0, 'অসম্ভব']]],
  ['Garbage is piling up on the streets of a town.', 'একটি শহরের রাস্তায় আবর্জনার স্তূপ জমছে।', [
    ['The municipality should collect garbage regularly and place more bins.', 'পুরসভার নিয়মিত আবর্জনা তোলা ও আরও ডাস্টবিন বসানো উচিত।', 1, 'সরাসরি সমাধান'],
    ['Citizens should be made aware of separating and disposing of waste properly.', 'নাগরিকদের বর্জ্য আলাদা করে ঠিকভাবে ফেলার ব্যাপারে সচেতন করা উচিত।', 1, 'দীর্ঘমেয়াদি কার্যকর পদক্ষেপ'],
    ['Everybody who drops a piece of paper should be jailed.', 'কাগজের একটা টুকরো ফেললেও জেল হওয়া উচিত।', 0, 'অপরাধের তুলনায় চরম শাস্তি']]],
  ['The price of onions has doubled in a month.', 'এক মাসে পেঁয়াজের দাম দ্বিগুণ হয়েছে।', [
    ['The government should release onions from its buffer stock to increase supply.', 'সরবরাহ বাড়াতে সরকারের মজুত ভাণ্ডার থেকে পেঁয়াজ ছাড়া উচিত।', 1, 'দাম কমানোর সরাসরি উপায়'],
    ['Action should be taken against hoarders.', 'মজুতদারদের বিরুদ্ধে ব্যবস্থা নেওয়া উচিত।', 1, 'কৃত্রিম সংকট রোধ'],
    ['The sale of onions should be banned.', 'পেঁয়াজ বিক্রি নিষিদ্ধ করা উচিত।', 0, 'সমস্যা আরও বাড়াবে']]],
  ['Many students were found copying in the examination at one centre.', 'একটি পরীক্ষাকেন্দ্রে বহু ছাত্রকে টুকলি করতে দেখা গেছে।', [
    ['Invigilation at the centre should be made stricter.', 'কেন্দ্রে নজরদারি আরও কড়া করা উচিত।', 1, 'প্রতিরোধমূলক'],
    ['Students caught copying should be dealt with as per the rules.', 'ধরা পড়া ছাত্রদের বিরুদ্ধে নিয়ম অনুযায়ী ব্যবস্থা নেওয়া উচিত।', 1, 'ন্যায্য শাস্তি'],
    ['Examinations should be abolished.', 'পরীক্ষাব্যবস্থা তুলে দেওয়া উচিত।', 0, 'চরম']]],
  ['A school building developed cracks after an earthquake.', 'ভূমিকম্পের পরে একটি স্কুলবাড়িতে ফাটল দেখা দিয়েছে।', [
    ['Engineers should inspect the building before classes resume.', 'ক্লাস শুরুর আগে ইঞ্জিনিয়ারদের দিয়ে বাড়িটি পরীক্ষা করানো উচিত।', 1, 'নিরাপত্তা আগে'],
    ['Students should be shifted to a safe building until repairs are done.', 'মেরামত না হওয়া পর্যন্ত ছাত্রদের নিরাপদ বাড়িতে সরানো উচিত।', 1, 'বাস্তব ও নিরাপদ'],
    ['The school should be closed for ever.', 'স্কুলটি চিরতরে বন্ধ করে দেওয়া উচিত।', 0, 'চরম']]],
  ['The number of dengue cases has increased in the city.', 'শহরে ডেঙ্গির সংখ্যা বেড়েছে।', [
    ['Mosquito-breeding sites should be cleared and fogging carried out.', 'মশার বংশবৃদ্ধির জায়গা পরিষ্কার করে ধোঁয়া দেওয়া উচিত।', 1, 'রোগের উৎসে আঘাত'],
    ['Hospitals should be prepared to treat more patients.', 'বেশি রোগীর চিকিৎসার জন্য হাসপাতাল প্রস্তুত রাখা উচিত।', 1, 'প্রস্তুতিমূলক'],
    ['All residents should leave the city.', 'সব বাসিন্দার শহর ছেড়ে চলে যাওয়া উচিত।', 0, 'অবাস্তব']]],
  ['Farmers in a district are not getting fair prices for their vegetables.', 'এক জেলার কৃষকেরা সবজির ন্যায্য দাম পাচ্ছেন না।', [
    ['Cold storages and farmers’ markets should be set up in the district.', 'জেলায় হিমঘর ও কৃষক বাজার গড়ে তোলা উচিত।', 1, 'মূল সমস্যার সমাধান'],
    ['Farmers should stop growing vegetables.', 'কৃষকদের সবজি চাষ বন্ধ করা উচিত।', 0, 'চরম, সমস্যা এড়িয়ে যাওয়া'],
    ['Vegetables should be distributed free to everyone.', 'সবাইকে বিনামূল্যে সবজি দেওয়া উচিত।', 0, 'কৃষকের সমস্যা আরও বাড়াবে']]],
  ['Many senior citizens living alone have become victims of theft.', 'একা থাকা বহু প্রবীণ নাগরিক চুরির শিকার হচ্ছেন।', [
    ['Police should keep a list of such senior citizens and visit them regularly.', 'পুলিশের এমন প্রবীণদের তালিকা রেখে নিয়মিত খোঁজ নেওয়া উচিত।', 1, 'বাস্তব নিরাপত্তা ব্যবস্থা'],
    ['Neighbourhood watch groups could be encouraged.', 'পাড়ায় নজরদারি দল গড়তে উৎসাহ দেওয়া যায়।', 1, 'সহজ ও কার্যকর'],
    ['Senior citizens should not be allowed to live alone.', 'প্রবীণদের একা থাকতে দেওয়া উচিত নয়।', 0, 'অধিকার খর্ব — অবাস্তব']]],
  ['Many passengers travel without tickets on local trains.', 'লোকাল ট্রেনে বহু যাত্রী বিনা টিকিটে যাতায়াত করেন।', [
    ['Ticket checking should be intensified and fines collected.', 'টিকিট পরীক্ষা জোরদার করে জরিমানা আদায় করা উচিত।', 1, 'সরাসরি প্রতিরোধ'],
    ['Buying tickets should be made easier, for example through mobile apps.', 'টিকিট কাটা সহজ করা উচিত, যেমন মোবাইল অ্যাপে।', 1, 'বিনা টিকিটের একটা কারণ দূর করে'],
    ['Local trains should be stopped.', 'লোকাল ট্রেন বন্ধ করে দেওয়া উচিত।', 0, 'চরম']]],
  ['A factory is releasing untreated waste into a river.', 'একটি কারখানা অশোধিত বর্জ্য নদীতে ফেলছে।', [
    ['Pollution-control authorities should inspect the factory and act as per law.', 'দূষণ নিয়ন্ত্রণ কর্তৃপক্ষের কারখানা পরিদর্শন করে আইনমতো ব্যবস্থা নেওয়া উচিত।', 1, 'আইনি ও কার্যকর'],
    ['The factory should be required to set up a waste-treatment plant.', 'কারখানাকে বর্জ্য-শোধন প্ল্যান্ট বসাতে বাধ্য করা উচিত।', 1, 'স্থায়ী সমাধান'],
    ['All factories in the state should be closed.', 'রাজ্যের সব কারখানা বন্ধ করা উচিত।', 0, 'একটির দোষে সবাইকে শাস্তি — চরম']]],
  ['A railway overbridge in the city has been declared unsafe.', 'শহরের একটি রেল-উড়ালপুলকে বিপজ্জনক ঘোষণা করা হয়েছে।', [
    ['Heavy vehicles should be stopped from using it and repairs started at once.', 'ভারী যান চলাচল বন্ধ করে এখনই মেরামত শুরু করা উচিত।', 1, 'নিরাপত্তা ও সমাধান'],
    ['Alternative routes should be announced for traffic.', 'বিকল্প পথ ঘোষণা করা উচিত।', 1, 'জনদুর্ভোগ কমায়'],
    ['The railway line under the bridge should be removed.', 'সেতুর নিচের রেললাইন তুলে ফেলা উচিত।', 0, 'অবাস্তব']]],
  ['Many patients complain that private hospitals overcharge them.', 'বহু রোগী অভিযোগ করেন যে বেসরকারি হাসপাতাল বেশি টাকা নেয়।', [
    ['The government should ensure transparent billing and fixed rates for common procedures.', 'সরকারের সাধারণ চিকিৎসার নির্দিষ্ট দর ও স্বচ্ছ বিলিং নিশ্চিত করা উচিত।', 1, 'বাস্তব নিয়ন্ত্রণ'],
    ['All private hospitals should be taken over by the government.', 'সব বেসরকারি হাসপাতাল সরকারের অধিগ্রহণ করা উচিত।', 0, 'চরম'],
    ['Patients should stop going to hospitals.', 'রোগীদের হাসপাতালে যাওয়া বন্ধ করা উচিত।', 0, 'অবাস্তব']]],
  ['Children in a slum are suffering from malnutrition.', 'একটি বস্তির শিশুরা অপুষ্টিতে ভুগছে।', [
    ['Nutrition programmes such as Anganwadi services should be strengthened there.', 'সেখানে অঙ্গনওয়াড়ির মতো পুষ্টি কর্মসূচি জোরদার করা উচিত।', 1, 'প্রত্যক্ষ সমাধান'],
    ['Parents should be made aware of low-cost balanced diets.', 'বাবা-মাকে কম খরচের সুষম খাদ্য সম্পর্কে সচেতন করা উচিত।', 1, 'টেকসই সমাধান'],
    ['The slum should be demolished.', 'বস্তিটি ভেঙে দেওয়া উচিত।', 0, 'সমস্যা আরও বাড়াবে']]],
  ['Many farmers cannot repay their bank loans because their crops failed.', 'ফসল নষ্ট হওয়ায় বহু কৃষক ব্যাংকঋণ শোধ করতে পারছেন না।', [
    ['Loan repayment could be rescheduled for the affected farmers.', 'ক্ষতিগ্রস্ত কৃষকদের ঋণ শোধের সময়সূচি পুনর্বিন্যাস করা যায়।', 1, 'তাৎক্ষণিক স্বস্তি'],
    ['Crop insurance should be promoted among farmers.', 'কৃষকদের মধ্যে ফসলবিমা প্রচার করা উচিত।', 1, 'ভবিষ্যতের ঝুঁকি কমায়'],
    ['Banks should stop lending to farmers.', 'ব্যাংকের কৃষকদের ঋণ দেওয়া বন্ধ করা উচিত।', 0, 'চরম, সমস্যা বাড়াবে']]],
  ['The number of tourists visiting a heritage site has fallen sharply.', 'একটি ঐতিহ্যবাহী স্থানে পর্যটক অনেক কমে গেছে।', [
    ['The reasons should be studied and facilities and publicity improved.', 'কারণ খুঁজে সুযোগসুবিধা ও প্রচার বাড়ানো উচিত।', 1, 'মূল কারণের সমাধান'],
    ['The heritage site should be demolished.', 'ঐতিহ্যবাহী স্থানটি ভেঙে ফেলা উচিত।', 0, 'অযৌক্তিক'],
    ['Entry should be made free for ever.', 'প্রবেশ চিরকালের জন্য বিনামূল্যে করা উচিত।', 0, 'কারণ না জেনে চরম ব্যবস্থা']]],
  ['There is an acute shortage of drinking water in a town every summer.', 'প্রতি গ্রীষ্মে একটি শহরে পানীয় জলের তীব্র অভাব হয়।', [
    ['Water should be supplied by tankers to the affected areas.', 'ক্ষতিগ্রস্ত এলাকায় ট্যাংকারে জল পাঠানো উচিত।', 1, 'তাৎক্ষণিক স্বস্তি'],
    ['Rainwater harvesting should be promoted for the long term.', 'দীর্ঘমেয়াদে বৃষ্টির জল সংরক্ষণে উৎসাহ দেওয়া উচিত।', 1, 'স্থায়ী সমাধান'],
    ['People should be told to move to another town.', 'মানুষকে অন্য শহরে চলে যেতে বলা উচিত।', 0, 'অবাস্তব']]],
  ['Many villagers are being cheated by fake seed sellers.', 'বহু গ্রামবাসী ভুয়ো বীজ বিক্রেতার কাছে প্রতারিত হচ্ছেন।', [
    ['Seed sellers should be licensed and their seeds checked regularly.', 'বীজ বিক্রেতাদের লাইসেন্স দিয়ে নিয়মিত বীজ পরীক্ষা করা উচিত।', 1, 'প্রতারণা রোধের কার্যকর ব্যবস্থা'],
    ['Farmers should be taught to buy certified seeds and keep bills.', 'কৃষকদের প্রত্যয়িত বীজ কেনা ও রসিদ রাখা শেখানো উচিত।', 1, 'সচেতনতা'],
    ['Farmers should stop buying seeds.', 'কৃষকদের বীজ কেনা বন্ধ করা উচিত।', 0, 'অবাস্তব']]],
];

// ================================================================ BANK 3: cause & effect  [A en, A bn, B en, B bn, code]
// code 0: A cause, B effect · 1: B cause, A effect · 3: effects of independent causes · 4: effects of a common cause
const CE5 = ['Statement A is the cause and B is its effect', 'Statement B is the cause and A is its effect', 'Both A and B are independent causes', 'Both A and B are effects of independent causes', 'Both A and B are effects of some common cause'];
const CE = [
  ['Heavy rain lashed the city for three days.', 'তিন দিন ধরে শহরে প্রবল বৃষ্টি হয়েছে।', 'Several low-lying areas of the city are waterlogged.', 'শহরের বেশ কিছু নিচু এলাকা জলমগ্ন।', 0, 'বৃষ্টিতেই জল জমেছে'],
  ['The prices of petrol and diesel have been raised.', 'পেট্রোল-ডিজেলের দাম বাড়ানো হয়েছে।', 'Bus fares in the city have been increased.', 'শহরে বাসভাড়া বাড়ানো হয়েছে।', 0, 'জ্বালানির খরচ বাড়ায় ভাড়া বেড়েছে'],
  ['Schools in the coastal districts have been closed for two days.', 'উপকূলের জেলাগুলোতে দুদিন স্কুল বন্ধ রাখা হয়েছে।', 'Fishermen have been asked not to venture into the sea.', 'মৎস্যজীবীদের সমুদ্রে যেতে নিষেধ করা হয়েছে।', 4, 'দুটোই একটা সাধারণ কারণের (ঘূর্ণিঝড়ের সতর্কতা) ফল'],
  ['The government has increased the tax on cigarettes.', 'সরকার সিগারেটের উপর কর বাড়িয়েছে।', 'Sales of cigarettes have gone down.', 'সিগারেটের বিক্রি কমেছে।', 0, 'কর বাড়ায় দাম বেড়েছে, বিক্রি কমেছে'],
  ['A large number of students failed in the board examination this year.', 'এ বছর বোর্ড পরীক্ষায় বহু ছাত্র ফেল করেছে।', 'The state government has raised the salaries of its employees.', 'রাজ্য সরকার কর্মচারীদের বেতন বাড়িয়েছে।', 3, 'দুটো ঘটনার কোনো যোগ নেই — দুটোই নিজের নিজের কারণের ফল'],
  ['The river is flowing above the danger mark.', 'নদী বিপদসীমার ওপর দিয়ে বইছে।', 'Heavy rain has been falling in the catchment area for a week.', 'এক সপ্তাহ ধরে অববাহিকায় ভারী বৃষ্টি হচ্ছে।', 1, 'বৃষ্টির জলেই নদী ফুলেছে'],
  ['Vegetable prices have shot up in the city markets.', 'শহরের বাজারে সবজির দাম আকাশছোঁয়া।', 'Truck operators have been on an indefinite strike.', 'ট্রাক মালিকরা অনির্দিষ্টকালের ধর্মঘটে।', 1, 'যোগান বন্ধ হওয়ায় দাম বেড়েছে'],
  ['The cricket match was called off.', 'ক্রিকেট ম্যাচ বাতিল হয়েছে।', 'It rained heavily throughout the day.', 'সারাদিন ভারী বৃষ্টি হয়েছে।', 1, 'বৃষ্টির জন্যই খেলা বাতিল'],
  ['The municipality has started a cleanliness and fogging drive.', 'পুরসভা পরিচ্ছন্নতা ও ধোঁয়া দেওয়ার অভিযান শুরু করেছে।', 'Many cases of dengue have been reported in the city.', 'শহরে বহু ডেঙ্গি রোগী পাওয়া গেছে।', 1, 'ডেঙ্গির প্রকোপই অভিযানের কারণ'],
  ['The bank has cut interest rates on fixed deposits.', 'ব্যাংক স্থায়ী আমানতে সুদ কমিয়েছে।', 'The state government has announced holidays for Durga Puja.', 'রাজ্য সরকার দুর্গাপুজোর ছুটি ঘোষণা করেছে।', 3, 'দুটো সম্পর্কহীন সিদ্ধান্ত'],
  ['Schools in the state have been closed for a week.', 'রাজ্যে এক সপ্তাহ স্কুল বন্ধ।', 'Hospitals have reported a rise in heat-stroke cases.', 'হাসপাতালে হিটস্ট্রোকের রোগী বেড়েছে।', 4, 'দুটোই তীব্র তাপপ্রবাহের ফল'],
  ['The price of onions has fallen sharply.', 'পেঁয়াজের দাম অনেক কমে গেছে।', 'There has been a bumper onion crop this year.', 'এ বছর পেঁয়াজের বাম্পার ফলন হয়েছে।', 1, 'যোগান বাড়ায় দাম কমেছে'],
  ['The government has banned single-use plastic.', 'সরকার একবার-ব্যবহারযোগ্য প্লাস্টিক নিষিদ্ধ করেছে।', 'Drains in the city often get choked with plastic waste.', 'শহরের নর্দমা প্রায়ই প্লাস্টিকে আটকে যায়।', 1, 'সমস্যাটাই নিষেধের কারণ'],
  ['The company has announced a 20% salary hike for its employees.', 'কোম্পানি কর্মীদের 20% বেতনবৃদ্ধি ঘোষণা করেছে।', 'The company’s profits have doubled this year.', 'এ বছর কোম্পানির লাভ দ্বিগুণ হয়েছে।', 1, 'লাভ বাড়ায় বেতন বেড়েছে'],
  ['Many flights were cancelled at the airport this morning.', 'আজ সকালে বিমানবন্দরে বহু উড়ান বাতিল হয়েছে।', 'Many trains in the region ran several hours late this morning.', 'আজ সকালে অঞ্চলের বহু ট্রেন কয়েক ঘণ্টা দেরিতে চলেছে।', 4, 'দুটোই একই কারণের (ঘন কুয়াশা) ফল'],
  ['The sale of woollen garments has gone up.', 'পশমের পোশাকের বিক্রি বেড়েছে।', 'The sale of room heaters has increased.', 'রুম হিটারের বিক্রি বেড়েছে।', 4, 'দুটোই শৈত্যপ্রবাহের ফল'],
  ['The local MLA has started a hunger strike.', 'স্থানীয় বিধায়ক অনশন শুরু করেছেন।', 'The main road of the area has not been repaired for five years.', 'এলাকার প্রধান রাস্তা পাঁচ বছর মেরামত হয়নি।', 1, 'রাস্তার দুরবস্থাই প্রতিবাদের কারণ'],
  ['The number of visitors to the zoo rose sharply this month.', 'এ মাসে চিড়িয়াখানায় দর্শক অনেক বেড়েছে।', 'A white tiger cub was born in the zoo last month.', 'গত মাসে চিড়িয়াখানায় একটি সাদা বাঘের শাবক জন্মেছে।', 1, 'নতুন আকর্ষণে দর্শক বেড়েছে'],
  ['The government lowered the GST on electric vehicles.', 'সরকার বৈদ্যুতিক গাড়িতে GST কমিয়েছে।', 'Sales of electric vehicles rose sharply.', 'বৈদ্যুতিক গাড়ির বিক্রি অনেক বেড়েছে।', 0, 'দাম কমায় বিক্রি বেড়েছে'],
  ['The state received very little rain this year.', 'এ বছর রাজ্যে খুব কম বৃষ্টি হয়েছে।', 'The state government has declared many districts drought-hit.', 'রাজ্য সরকার বহু জেলাকে খরাকবলিত ঘোষণা করেছে।', 0, 'বৃষ্টির অভাবই খরা ঘোষণার কারণ'],
  ['Ramesh scored the highest marks in his class.', 'রমেশ ক্লাসে সর্বোচ্চ নম্বর পেয়েছে।', 'Ramesh’s uncle bought a new scooter.', 'রমেশের কাকা নতুন স্কুটার কিনেছেন।', 3, 'সম্পর্কহীন দুটো ঘটনা'],
  ['The railways have added more AC coaches to long-distance trains.', 'রেল দূরপাল্লার ট্রেনে আরও AC কোচ জুড়েছে।', 'Demand for AC travel has risen steadily.', 'AC যাত্রার চাহিদা ক্রমাগত বেড়েছে।', 1, 'চাহিদাই সিদ্ধান্তের কারণ'],
  ['Police have increased patrolling in the area.', 'পুলিশ এলাকায় টহল বাড়িয়েছে।', 'There has been a rise in chain-snatching in the area.', 'এলাকায় হার ছিনতাই বেড়েছে।', 1, 'অপরাধ বাড়ায় টহল বেড়েছে'],
  ['The supply of LPG cylinders has been irregular for weeks.', 'কয়েক সপ্তাহ ধরে রান্নার গ্যাসের সিলিন্ডার অনিয়মিত।', 'Long queues are seen outside gas agencies.', 'গ্যাস এজেন্সির সামনে লম্বা লাইন।', 0, 'সরবরাহ কম বলে লাইন'],
  ['A large number of fish died in the lake.', 'হ্রদে প্রচুর মাছ মারা গেছে।', 'A nearby factory released toxic waste into the lake.', 'কাছের এক কারখানা হ্রদে বিষাক্ত বর্জ্য ফেলেছে।', 1, 'বিষাক্ত বর্জ্যে মাছ মরেছে'],
  ['Prices of cotton clothes have increased.', 'সুতির জামাকাপড়ের দাম বেড়েছে।', 'Pests damaged a large part of the cotton crop this year.', 'এ বছর পোকায় তুলোর ফসলের বড় অংশ নষ্ট হয়েছে।', 1, 'কাঁচামাল কম, তাই দাম বেশি'],
  ['Students of the college went on strike.', 'কলেজের ছাত্ররা ধর্মঘট করেছে।', 'The college increased its fees steeply.', 'কলেজ ফি অনেক বাড়িয়েছে।', 1, 'ফি বৃদ্ধির প্রতিবাদে ধর্মঘট'],
  ['Many people in the area suffered from cholera.', 'এলাকায় বহু মানুষ কলেরায় আক্রান্ত।', 'Sewage got mixed with the area’s drinking-water supply.', 'এলাকার পানীয় জলে নর্দমার জল মিশেছে।', 1, 'দূষিত জলেই কলেরা'],
  ['Helmets were made compulsory for pillion riders.', 'পেছনের আরোহীর জন্য হেলমেট বাধ্যতামূলক করা হয়েছে।', 'Sales of helmets went up in the city.', 'শহরে হেলমেটের বিক্রি বেড়েছে।', 0, 'নিয়মের ফলে চাহিদা বেড়েছে'],
  ['Mobile networks were down across the city.', 'সারা শহরে মোবাইল নেটওয়ার্ক বন্ধ ছিল।', 'Online payments failed at many shops.', 'বহু দোকানে অনলাইন পেমেন্ট ব্যর্থ হয়েছে।', 0, 'নেটওয়ার্ক না থাকায় পেমেন্ট আটকেছে'],
  ['The state announced free bicycles for girl students of Class IX.', 'রাজ্য নবম শ্রেণির ছাত্রীদের বিনামূল্যে সাইকেল দেওয়ার ঘোষণা করেছে।', 'The enrolment of girls in secondary schools rose.', 'মাধ্যমিক স্কুলে ছাত্রীর ভর্তি বেড়েছে।', 0, 'যাতায়াত সহজ হওয়ায় ভর্তি বেড়েছে'],
  ['Many parts of the state are flooded.', 'রাজ্যের বহু অংশ বন্যাকবলিত।', 'Several rivers in the state have breached their embankments.', 'রাজ্যের কয়েকটি নদীর বাঁধ ভেঙেছে।', 1, 'বাঁধ ভাঙাতেই বন্যা'],
  ['Heavy snowfall blocked the national highway.', 'প্রবল তুষারপাতে জাতীয় সড়ক বন্ধ হয়ে গেছে।', 'Supplies of essential goods to the hill town were cut off.', 'পাহাড়ি শহরে নিত্যপ্রয়োজনীয় জিনিসের যোগান বন্ধ।', 0, 'রাস্তা বন্ধ, তাই যোগান বন্ধ'],
  ['Metro fares were increased this month.', 'এ মাসে মেট্রোর ভাড়া বেড়েছে।', 'The national football team won an international cup.', 'জাতীয় ফুটবল দল একটি আন্তর্জাতিক কাপ জিতেছে।', 3, 'সম্পর্কহীন দুটো ঘটনা'],
  ['Most shops in the market remained closed today.', 'আজ বাজারের বেশিরভাগ দোকান বন্ধ ছিল।', 'The traders’ association called a bandh against a new local tax.', 'নতুন স্থানীয় করের প্রতিবাদে ব্যবসায়ী সমিতি বনধ ডেকেছিল।', 1, 'বনধের জন্য দোকান বন্ধ'],
  ['Mangrove forests along the coast were cleared for fish farms.', 'মাছ চাষের জন্য উপকূলের ম্যানগ্রোভ কেটে ফেলা হয়েছে।', 'The latest cyclone caused far greater damage to coastal villages than earlier ones.', 'সাম্প্রতিক ঘূর্ণিঝড়ে উপকূলের গ্রামগুলোর ক্ষতি আগের চেয়ে অনেক বেশি হয়েছে।', 0, 'প্রাকৃতিক ঢাল সরে যাওয়ায় ক্ষতি বেড়েছে'],
  ['Universities have postponed their examinations.', 'বিশ্ববিদ্যালয়গুলো পরীক্ষা পিছিয়ে দিয়েছে।', 'Cinema halls have been closed for two weeks.', 'দুই সপ্তাহের জন্য সিনেমা হল বন্ধ।', 4, 'দুটোই একই কারণের (যেমন সংক্রমণ বা বিধিনিষেধ) ফল'],
  ['The farmer could not sell his crop at a fair price.', 'কৃষক ন্যায্য দামে ফসল বেচতে পারেননি।', 'The farmer could not repay his bank loan.', 'কৃষক ব্যাংকঋণ শোধ করতে পারেননি।', 0, 'আয় কম হওয়ায় ঋণ শোধ হয়নি'],
  ['The city recorded its highest temperature in fifty years.', 'শহরে পঞ্চাশ বছরের সর্বোচ্চ তাপমাত্রা রেকর্ড হয়েছে।', 'Demand for electricity in the city reached a record level.', 'শহরে বিদ্যুতের চাহিদা রেকর্ড ছুঁয়েছে।', 0, 'গরমে পাখা-AC বেশি চলায় চাহিদা বেড়েছে'],
  ['The new teacher made science lessons lively with experiments.', 'নতুন শিক্ষক পরীক্ষা-নিরীক্ষা দিয়ে বিজ্ঞানের ক্লাস প্রাণবন্ত করেছেন।', 'Students’ interest in science increased.', 'ছাত্রদের বিজ্ঞানে আগ্রহ বেড়েছে।', 0, 'পড়ানোর ধরনে আগ্রহ বেড়েছে'],
  ['A popular singer’s concert was cancelled.', 'এক জনপ্রিয় গায়কের অনুষ্ঠান বাতিল হয়েছে।', 'A new flyover was opened in another part of the city.', 'শহরের অন্য প্রান্তে একটি নতুন উড়ালপুল খুলেছে।', 3, 'সম্পর্কহীন দুটো ঘটনা'],
  ['Long queues were seen at petrol pumps across the state.', 'রাজ্য জুড়ে পেট্রোল পাম্পে লম্বা লাইন দেখা গেছে।', 'Prices of petrol were reported to be going up from midnight.', 'মাঝরাত থেকে পেট্রোলের দাম বাড়ার খবর ছিল।', 1, 'দাম বাড়ার আগে কিনে রাখার ভিড়'],
];

// ================================================================ BANK 4: strengthen / weaken  [arg en, bn, S, W, N1, N2, whyS, whyW]
const SW = [
  ['The city should build more flyovers because traffic jams waste commuters’ time.', 'যানজট যাত্রীদের সময় নষ্ট করে, তাই শহরে আরও উড়ালপুল বানানো উচিত।',
    'A study found that flyovers built last year cut travel time on those routes by 30%.', 'Studies show that new flyovers attract more cars and jams return within two years.',
    'The flyovers in the city are painted every year.', 'Many commuters listen to music while travelling.', 'উড়ালপুল সত্যিই সময় বাঁচায় — প্রমাণ', 'উড়ালপুল দীর্ঘমেয়াদে যানজট কমায় না'],
  ['Making yoga compulsory in schools will improve students’ health.', 'স্কুলে যোগব্যায়াম বাধ্যতামূলক করলে ছাত্রদের স্বাস্থ্য ভালো হবে।',
    'Schools that introduced daily yoga reported fewer sick-leave days among students.', 'Medical surveys found no difference in fitness between students who did yoga and those who did not.',
    'Yoga has a long history in India.', 'Many students like to play cricket.', 'যোগব্যায়াম ও স্বাস্থ্যের যোগ দেখায়', 'যোগব্যায়ামের কোনো প্রভাব নেই দেখায়'],
  ['A four-day working week will raise the company’s productivity.', 'চার দিনের কর্মসপ্তাহে কোম্পানির উৎপাদনশীলতা বাড়বে।',
    'Firms that tried a four-day week produced the same output with fewer working hours.', 'In a trial, employees’ output fell by 20% after the four-day week was introduced.',
    'Employees prefer the office canteen for lunch.', 'The company was founded twenty years ago.', 'একই কাজ কম সময়ে — উৎপাদনশীলতা বাড়ে', 'উৎপাদন কমেছে — দাবির বিপরীত প্রমাণ'],
  ['Banning firecrackers will reduce air pollution in the city during Diwali.', 'বাজি নিষিদ্ধ করলে দীপাবলিতে শহরের বায়ুদূষণ কমবে।',
    'In years when fewer crackers were burst, pollution on Diwali night was much lower.', 'Most of the city’s pollution at Diwali time comes from stubble burning in nearby states.',
    'Firecrackers come in many colours.', 'Diwali is celebrated across India.', 'বাজি কমলে দূষণ কমে — প্রমাণ', 'দূষণের প্রধান উৎস অন্য — নিষেধে বেশি লাভ নেই'],
  ['Free bus travel for women will increase the number of women in paid jobs.', 'মহিলাদের বিনামূল্যে বাসযাত্রা দিলে চাকরিতে মহিলার সংখ্যা বাড়বে।',
    'A survey found that travel cost was the main reason women gave up jobs far from home.', 'Surveys show women’s job decisions depend mainly on safety and childcare, not on travel cost.',
    'City buses are painted blue.', 'Bus drivers work in shifts.', 'যে বাধা সরানো হচ্ছে সেটাই প্রধান বাধা', 'আসল বাধা অন্য — যাত্রাভাড়া নয়'],
  ['Installing CCTV cameras will reduce crime in the market.', 'CCTV লাগালে বাজারে অপরাধ কমবে।',
    'In a nearby market, thefts fell by half within six months of installing CCTV.', 'Most thefts in this market happen in crowded lanes that cameras cannot cover.',
    'CCTV cameras are made by many companies.', 'The market has about 300 shops.', 'অনুরূপ জায়গায় কাজ করেছে', 'ক্যামেরা অপরাধস্থল ঢাকতে পারবে না'],
  ['Raising the price of cigarettes will reduce smoking among young people.', 'সিগারেটের দাম বাড়ালে তরুণদের ধূমপান কমবে।',
    'Studies show young smokers cut down sharply when prices rise because they have little money.', 'Most young smokers buy loose cigarettes from vendors who do not raise prices.',
    'Cigarettes are packed in boxes of ten.', 'Tobacco is grown in several states.', 'তরুণরা দামে সংবেদনশীল — প্রমাণ', 'দাম বাড়লেও তরুণদের খরচ বাড়বে না'],
  ['Teaching in the mother tongue at primary level will improve learning.', 'প্রাথমিক স্তরে মাতৃভাষায় পড়ালে শেখা ভালো হবে।',
    'In a national survey, children taught in their home language scored higher in reading tests.', 'A large study found no difference in learning between children taught in their mother tongue and in English.',
    'Many languages are spoken in India.', 'Primary schools have summer vacations.', 'মাতৃভাষায় ফল ভালো — প্রমাণ', 'কোনো পার্থক্য নেই — দাবির বিরুদ্ধে'],
  ['Online classes are as effective as classroom teaching.', 'অনলাইন ক্লাস শ্রেণিকক্ষের পড়ানোর মতোই কার্যকর।',
    'Students taking the same course online and offline got similar marks in the final exam.', 'Teachers report that most students in online classes keep their cameras off and do not participate.',
    'Online classes need a laptop or a phone.', 'Classrooms have blackboards.', 'ফল একই — সমান কার্যকর', 'অংশগ্রহণ কম — কার্যকারিতা প্রশ্নের মুখে'],
  ['Planting trees along roads will reduce summer temperatures in the city.', 'রাস্তার ধারে গাছ লাগালে শহরের গরম কমবে।',
    'Streets with tree cover were found to be 3–4 °C cooler than streets without trees.', 'Experts say the city’s heat comes mostly from concrete buildings, and roadside trees make no measurable difference.',
    'Neem trees grow fast.', 'The city has many roads.', 'গাছের নিচের রাস্তা ঠান্ডা — প্রমাণ', 'গাছের প্রভাব নগণ্য'],
  ['The new medicine is effective in treating malaria.', 'নতুন ওষুধটি ম্যালেরিয়া চিকিৎসায় কার্যকর।',
    'In a controlled trial, 90% of patients given the medicine recovered, compared with 50% given a dummy pill.', 'Patients in the trial were also given another proven anti-malarial drug along with the new medicine.',
    'The medicine is sold in strips of ten tablets.', 'Malaria is spread by mosquitoes.', 'তুলনামূলক পরীক্ষায় স্পষ্ট পার্থক্য', 'সেরে ওঠার কৃতিত্ব অন্য ওষুধেরও হতে পারে'],
  ['Opening a metro line will reduce road traffic in the city.', 'মেট্রো লাইন চালু হলে শহরের রাস্তার যানজট কমবে।',
    'After the first metro line opened, traffic on the parallel road fell by 25%.', 'Metro fares are so high that most commuters say they will keep using buses and two-wheelers.',
    'Metro trains are air-conditioned.', 'Metro construction uses steel.', 'আগের অভিজ্ঞতায় যানজট কমেছে', 'মানুষ মেট্রো ব্যবহার করবে না'],
  ['Longer school hours will improve students’ results.', 'স্কুলের সময় বাড়ালে ছাত্রদের ফল ভালো হবে।',
    'Schools that added an extra hour of guided study saw average marks rise.', 'Research shows tired students learn less, and results fell in schools that lengthened the day.',
    'Schools start at 10 am.', 'Many students walk to school.', 'বাড়তি সময়ে ফল ভালো — প্রমাণ', 'বাড়তি সময়ে ফল খারাপ — উল্টো প্রমাণ'],
  ['Reducing GST on two-wheelers will increase their sales.', 'দুচাকার GST কমালে বিক্রি বাড়বে।',
    'When GST on cars was cut earlier, car sales rose sharply.', 'Dealers say two-wheeler buyers decide on the basis of monthly instalments, which a small tax cut hardly changes.',
    'Two-wheelers come in many colours.', 'Most two-wheelers run on petrol.', 'অনুরূপ ক্ষেত্রে কাজ করেছে', 'ক্রেতার সিদ্ধান্তে কর কমার প্রভাব নগণ্য'],
  ['Drinking green tea helps people lose weight.', 'গ্রিন টি খেলে ওজন কমে।',
    'In a study, people who drank green tea daily lost more weight than a similar group who did not.', 'People in the study who drank green tea also exercised more, while the other group did not.',
    'Green tea is grown in Darjeeling and Assam.', 'Green tea is sold in packets.', 'তুলনীয় দলে পার্থক্য — প্রমাণ', 'অন্য কারণও (ব্যায়াম) ফল দিতে পারে'],
  ['Cash rewards for good marks will improve students’ results.', 'ভালো নম্বরে নগদ পুরস্কার দিলে ছাত্রদের ফল ভালো হবে।',
    'In a pilot scheme, schools that gave cash rewards saw a clear rise in pass rates.', 'Experts found that cash rewards made students focus on copying rather than learning, and results did not improve.',
    'Cash can also be given by cheque.', 'Students wear uniforms.', 'পরীক্ষামূলক প্রকল্পে কাজ করেছে', 'ফল বাড়েনি, উল্টে খারাপ অভ্যাস'],
  ['The new highway will boost the economy of the villages along it.', 'নতুন হাইওয়ে আশপাশের গ্রামের অর্থনীতি চাঙ্গা করবে।',
    'Villages near an earlier highway saw new shops, markets and jobs within three years.', 'The highway will have no exits near these villages, so traffic will simply pass them by.',
    'The highway will have four lanes.', 'Highways are given numbers.', 'অনুরূপ ক্ষেত্রে উন্নতি হয়েছে', 'গ্রামগুলো হাইওয়ের সুবিধা পাবে না'],
  ['Banning junk food in school canteens will reduce obesity among students.', 'স্কুল ক্যান্টিনে জাঙ্ক ফুড বন্ধ করলে ছাত্রদের স্থূলতা কমবে।',
    'Schools that removed junk food from canteens saw obesity rates fall over two years.', 'Most students buy junk food from shops just outside the school gate.',
    'Canteens also sell water bottles.', 'Students have a break at noon.', 'অনুরূপ স্কুলে কাজ করেছে', 'নিষেধে খাওয়া কমবে না — বাইরে কিনবে'],
  ['Hiring more police officers will lower the crime rate in the city.', 'আরও পুলিশ নিয়োগ করলে শহরে অপরাধ কমবে।',
    'Districts that increased police strength saw a steady fall in crime.', 'Most crimes in the city happen inside homes, where street patrols make no difference.',
    'Police officers wear khaki uniforms.', 'The city has twelve police stations.', 'অনুরূপ জেলায় কাজ করেছে', 'অপরাধের ধরন অনুযায়ী টহল অকেজো'],
  ['Drip irrigation will increase the farmer’s income.', 'ড্রিপ সেচে কৃষকের আয় বাড়বে।',
    'Farmers in the district who switched to drip irrigation reported 30% higher yields and lower water bills.', 'The cost of setting up drip irrigation is more than what the extra yield earns in five years.',
    'Drip pipes are made of plastic.', 'The farmer grows tomatoes.', 'ফলন বেশি, খরচ কম — আয় বাড়ে', 'খরচ লাভকে ছাপিয়ে যায়'],
  ['A road through the forest will help the local people.', 'বনের মধ্য দিয়ে রাস্তা হলে স্থানীয় মানুষের উপকার হবে।',
    'Local people now walk 15 km to reach the nearest hospital; the road would cut this to minutes by bus.', 'The road will mainly carry long-distance trucks, and villagers will lose the forest land they depend on.',
    'The road will be built by a private company.', 'The project has a name.', 'স্থানীয়দের প্রত্যক্ষ সুবিধা', 'স্থানীয়দের ক্ষতিই বেশি'],
  ['Free Wi-Fi in public libraries will increase the number of library users.', 'সরকারি গ্রন্থাগারে বিনামূল্যে Wi-Fi দিলে পাঠক বাড়বে।',
    'Libraries that started free Wi-Fi last year saw their daily visitors double.', 'Surveys show that almost everyone in the area already has cheap mobile data at home.',
    'Libraries keep newspapers.', 'Wi-Fi routers need electricity.', 'অনুরূপ গ্রন্থাগারে কাজ করেছে', 'Wi-Fi কোনো নতুন আকর্ষণ নয়'],
];

// ================================================================ BANK 5: CSAT passages [en, bn, asm[right, w1, w2, w3], inf[...], theme[...]]
const CS = [
  ['India’s cities are growing faster than their infrastructure. Without planned public transport, affordable housing and waste management, urban growth will mean more slums, congestion and pollution rather than prosperity.', 'ভারতের শহরগুলো পরিকাঠামোর চেয়ে দ্রুত বাড়ছে। পরিকল্পিত গণপরিবহন, সাশ্রয়ী আবাসন ও বর্জ্য ব্যবস্থাপনা ছাড়া নগরায়ন সমৃদ্ধি নয়, বরং বস্তি, যানজট ও দূষণ বাড়াবে।',
    ['Urban growth can bring prosperity if it is supported by planned infrastructure.', 'Most Indians will live in cities within a few years.', 'Slums exist only because of migration.', 'Public transport is cheaper than private cars.'],
    ['Planning of urban infrastructure needs to keep pace with urban growth.', 'Urban growth should be stopped.', 'Pollution in cities is caused only by traffic.', 'Indian cities have no public transport at all.'],
    ['Making urbanisation beneficial through planned infrastructure', 'The history of Indian cities', 'Technology for controlling pollution', 'Problems of rural India']],
  ['Groundwater is being pumped out faster than rain can recharge it in many districts. Free or cheap electricity for farm pumps encourages over-irrigation, and water-guzzling crops are grown even in dry regions.', 'বহু জেলায় বৃষ্টি যত জল ভরাতে পারে তার চেয়ে দ্রুত ভূগর্ভস্থ জল তোলা হচ্ছে। সেচ-পাম্পে বিনামূল্যে বা সস্তায় বিদ্যুৎ অতিরিক্ত সেচে উৎসাহ দেয়, আর শুষ্ক অঞ্চলেও বেশি-জল-লাগা ফসল চাষ হয়।',
    ['The price of electricity influences how much groundwater farmers pump.', 'Farmers do not care about the future.', 'Rainfall in India is increasing every year.', 'Groundwater can never be recharged.'],
    ['Policies on power pricing and cropping patterns can affect the depletion of groundwater.', 'Electricity supply to farmers should be stopped completely.', 'All farmers grow water-guzzling crops.', 'Groundwater is not used for drinking.'],
    ['Over-use of groundwater and its policy causes', 'Benefits of free electricity', 'Rain-water harvesting in cities', 'Crop diseases in dry regions']],
  ['Many children in rural schools can read words but cannot understand a simple paragraph. Enrolment has risen, but learning has not improved at the same pace.', 'গ্রামের স্কুলের বহু শিশু শব্দ পড়তে পারে কিন্তু একটা সহজ অনুচ্ছেদ বুঝতে পারে না। ভর্তি বেড়েছে, কিন্তু শেখা সেই হারে বাড়েনি।',
    ['Being enrolled in school does not by itself ensure learning.', 'Rural children are less intelligent than urban children.', 'Teachers in rural schools are absent most days.', 'Reading words is of no use.'],
    ['Education policy should focus on the quality of learning, not only on enrolment.', 'Rural schools should be closed.', 'Enrolment in rural schools has fallen.', 'Children should not be taught to read words.'],
    ['The gap between school enrolment and actual learning', 'Rising enrolment in city schools', 'Salaries of rural teachers', 'History of rural education']],
  ['A healthy democracy needs informed citizens. When voters rely on rumours and one-sided news, they may elect leaders who do not serve their real interests.', 'সুস্থ গণতন্ত্রের জন্য তথ্যসচেতন নাগরিক দরকার। ভোটাররা গুজব ও একপেশে খবরের উপর নির্ভর করলে এমন নেতা বেছে নিতে পারেন যিনি তাঁদের প্রকৃত স্বার্থ দেখেন না।',
    ['The quality of information available to voters affects their choices.', 'All news is one-sided.', 'Voters never read newspapers.', 'Leaders always serve only themselves.'],
    ['Access to reliable information strengthens democracy.', 'Elections should be stopped.', 'Only educated people should vote.', 'Rumours always decide elections.'],
    ['Informed citizens are essential for democracy', 'History of elections in India', 'The role of political parties', 'Press freedom in other countries']],
  ['Mangrove forests along the coast act as a natural barrier against storm surges. Where mangroves have been cleared for fish farms and construction, cyclones have caused much greater damage to villages.', 'উপকূলের ম্যানগ্রোভ অরণ্য ঝড়ের জলোচ্ছ্বাসের প্রাকৃতিক ঢাল। যেখানে মাছচাষ ও নির্মাণের জন্য ম্যানগ্রোভ কাটা হয়েছে, সেখানে ঘূর্ণিঝড়ে গ্রামের ক্ষতি অনেক বেশি হয়েছে।',
    ['The protection given by mangroves is large enough to reduce cyclone damage noticeably.', 'Fish farming should be banned everywhere.', 'Cyclones occur only where mangroves have been cleared.', 'Mangroves can grow anywhere.'],
    ['Conserving mangroves can reduce the damage caused by coastal storms.', 'Cyclones can be prevented by planting mangroves.', 'All coastal villages have mangroves.', 'Construction near the coast is always illegal.'],
    ['Mangroves as natural protection for coastal communities', 'Growth of fish farming in India', 'How cyclones are formed', 'Tourism on Indian beaches']],
  ['Many small farmers sell their produce right after harvest at low prices because they lack storage and need cash. Traders who can store the produce sell it later at much higher prices.', 'বহু ক্ষুদ্র কৃষক গুদাম না থাকায় ও নগদ টাকার দরকারে ফসল তোলার পরপরই কম দামে বেচে দেন। যে ব্যবসায়ীরা মজুত রাখতে পারেন তাঁরা পরে অনেক বেশি দামে বেচেন।',
    ['Prices of farm produce are usually higher some time after the harvest.', 'Traders always cheat farmers.', 'Farmers do not want higher prices.', 'Storage costs nothing for traders.'],
    ['Access to storage and credit could help small farmers earn more.', 'Traders should be banned.', 'Farmers should stop farming.', 'All farmers are rich.'],
    ['Lack of storage and cash forces small farmers into distress sales', 'The benefits of trading', 'Crop varieties of India', 'Weather and harvests']],
  ['Antibiotics are often taken without a doctor’s advice and stopped midway. This helps bacteria develop resistance, so common infections become harder and costlier to treat.', 'প্রায়ই ডাক্তারের পরামর্শ ছাড়া অ্যান্টিবায়োটিক খাওয়া হয় এবং মাঝপথে বন্ধ করা হয়। এতে ব্যাকটেরিয়া প্রতিরোধক্ষমতা গড়ে তোলে, ফলে সাধারণ সংক্রমণের চিকিৎসাও কঠিন ও ব্যয়বহুল হয়ে যায়।',
    ['Bacteria that survive an incomplete course can multiply and pass on resistance.', 'Antibiotics should never be used.', 'Doctors always prescribe antibiotics correctly.', 'All infections are caused by bacteria.'],
    ['Antibiotics should be taken only as prescribed and for the full course.', 'Antibiotics are useless.', 'Common infections cannot be treated.', 'Resistance develops only in hospitals.'],
    ['Misuse of antibiotics and the threat of drug resistance', 'The discovery of antibiotics', 'The cost of hospital treatment', 'The role of doctors in society']],
  ['Women’s participation in the workforce has stayed low despite rising education. Lack of safe transport, childcare and flexible working hours are among the main barriers.', 'শিক্ষা বাড়লেও কর্মক্ষেত্রে মহিলাদের অংশগ্রহণ কম। নিরাপদ পরিবহন, শিশু-পরিচর্যা ও নমনীয় কর্মসময়ের অভাব এর প্রধান বাধা।',
    ['Many educated women would take up jobs if these barriers were removed.', 'Women do not want to work.', 'Education is not useful for women.', 'Men never need childcare.'],
    ['Improving safety, childcare and flexible work can raise women’s workforce participation.', 'Women should not be educated.', 'All women are already employed.', 'Transport has no effect on jobs.'],
    ['Barriers to women’s participation in the workforce', 'Rise in women’s education', 'Childcare in ancient India', 'Wages of men']],
  ['Single-use plastic is cheap and convenient, but most of it is not recycled. It ends up in drains, rivers and the sea, harming wildlife and causing urban flooding.', 'একবার-ব্যবহারযোগ্য প্লাস্টিক সস্তা ও সুবিধাজনক, কিন্তু বেশিরভাগই পুনর্ব্যবহৃত হয় না। তা নর্দমা, নদী ও সমুদ্রে গিয়ে বন্যপ্রাণীর ক্ষতি করে ও শহরে জল জমায়।',
    ['The convenience of single-use plastic does not outweigh its environmental costs.', 'All plastic can be recycled easily.', 'Wildlife does not live near cities.', 'Plastic is very expensive.'],
    ['Reducing single-use plastic and improving recycling can reduce environmental damage.', 'Plastic should be dumped in the sea.', 'Urban flooding is caused only by rain.', 'Plastic is not convenient.'],
    ['Environmental harm caused by single-use plastic', 'History of plastic', 'Profits of the recycling industry', 'Marine animals of India']],
  ['Startups in small towns struggle not because of a lack of ideas but because of poor access to finance, mentors and markets. Where incubation centres exist, more local ventures survive.', 'ছোট শহরের স্টার্টআপগুলো ভাবনার অভাবে নয়, অর্থ, পরামর্শদাতা ও বাজারে পৌঁছনোর অভাবে টিকতে পারে না। যেখানে ইনকিউবেশন সেন্টার আছে, সেখানে বেশি স্থানীয় উদ্যোগ টিকে থাকে।',
    ['Support such as finance and mentoring improves a startup’s chances of survival.', 'People in small towns have no new ideas.', 'All startups fail.', 'Big cities have no startups.'],
    ['Setting up incubation centres in small towns could help local startups.', 'Startups should be banned in small towns.', 'Ideas do not matter at all.', 'Every startup in an incubation centre succeeds.'],
    ['Support systems, not ideas, limit small-town startups', 'Famous startups of India', 'Problems of big-city life', 'History of entrepreneurship']],
  ['Indian languages carry a vast store of local knowledge about plants, farming and medicine. As fewer children learn their mother tongue, much of this knowledge risks being lost.', 'ভারতীয় ভাষাগুলো গাছপালা, চাষ ও চিকিৎসা সম্পর্কে বিপুল স্থানীয় জ্ঞান বহন করে। মাতৃভাষা শেখা শিশু কমলে এই জ্ঞানের অনেকটাই হারিয়ে যেতে পারে।',
    ['Much traditional knowledge is passed on through language.', 'English contains no knowledge of plants.', 'Children dislike their mother tongue.', 'All traditional medicine is correct.'],
    ['Preserving local languages can help preserve traditional knowledge.', 'Children should not learn English.', 'Traditional knowledge is useless.', 'All Indian languages are dying.'],
    ['Loss of local languages and the knowledge they carry', 'Grammar of Indian languages', 'Modern medicine', 'Farm machinery']],
  ['Many road-accident victims die because they do not reach a hospital within the first hour. Bystanders often hesitate to help, fearing police questioning and legal trouble.', 'বহু দুর্ঘটনাগ্রস্ত মানুষ প্রথম এক ঘণ্টার মধ্যে হাসপাতালে না পৌঁছনোয় মারা যান। পুলিশি জিজ্ঞাসাবাদ ও আইনি ঝামেলার ভয়ে পথচারীরা প্রায়ই সাহায্য করতে দ্বিধা করেন।',
    ['Quick medical help in the first hour can save many accident victims.', 'Bystanders do not care about others.', 'All accidents happen far from hospitals.', 'The police always harass helpers.'],
    ['Protecting helpers from legal harassment can save lives.', 'Accident victims cannot be saved.', 'Hospitals should be built on every road.', 'Police should not investigate accidents.'],
    ['Fear of legal trouble prevents timely help to accident victims', 'Causes of road accidents', 'Traffic rules in India', 'Hospital facilities in cities']],
  ['Millets need less water than rice and wheat and are rich in nutrients. Yet their consumption has fallen because they are seen as “poor man’s food” and are less available in ration shops.', 'মিলেটে ধান-গমের চেয়ে কম জল লাগে এবং পুষ্টিগুণ বেশি। তবু "গরিবের খাবার" বলে মনে করা ও রেশন দোকানে কম পাওয়ার জন্য এর ব্যবহার কমেছে।',
    ['People’s food choices are influenced by social image and availability.', 'Millets taste bad.', 'Rice and wheat contain no nutrients.', 'Ration shops sell only millets.'],
    ['Better availability and awareness could revive millet consumption.', 'Rice and wheat should be banned.', 'Millets need more water than rice.', 'Only poor people eat millets.'],
    ['Neglect of nutritious, water-saving millets', 'History of rice farming', 'Working of ration shops', 'Water needs of wheat']],
  ['Online classes helped students keep learning during school closures, but students without smartphones or internet access fell behind their classmates.', 'স্কুল বন্ধের সময় অনলাইন ক্লাসে পড়াশোনা চালু ছিল, কিন্তু যাদের স্মার্টফোন বা ইন্টারনেট ছিল না তারা সহপাঠীদের থেকে পিছিয়ে পড়েছে।',
    ['Access to devices and the internet was needed to benefit from online classes.', 'All students had smartphones.', 'Online classes are better than classroom teaching.', 'Students did not want to learn.'],
    ['Online education may widen learning gaps unless access is ensured for all.', 'Online classes should never be used.', 'No student learned anything during school closures.', 'Smartphones harm studies.'],
    ['The digital divide in online education', 'Benefits of smartphones', 'Reopening of schools', 'Teacher training']],
  ['Wetlands absorb excess rainwater and recharge groundwater. When wetlands around a city are filled for construction, the city floods more often during heavy rain.', 'জলাভূমি অতিরিক্ত বৃষ্টির জল ধরে রাখে ও ভূগর্ভস্থ জল ভরায়। শহরের চারপাশের জলাভূমি ভরাট করে নির্মাণ হলে ভারী বৃষ্টিতে শহর বেশি ঘন ঘন জলমগ্ন হয়।',
    ['Wetlands that are filled up can no longer hold excess rainwater.', 'All construction is harmful.', 'Cities never flood unless wetlands are filled.', 'Wetlands are useless land.'],
    ['Protecting urban wetlands can reduce flooding.', 'Rain should be prevented.', 'All cities have wetlands.', 'Groundwater is not needed.'],
    ['The role of wetlands in preventing urban floods', 'Construction technology', 'Rainfall patterns of India', 'Water supply in villages']],
  ['Many government schemes fail to reach the poor because eligible people do not know about them or cannot complete the paperwork.', 'বহু সরকারি প্রকল্প গরিবদের কাছে পৌঁছয় না, কারণ যোগ্য মানুষ সেগুলো জানেন না বা কাগজপত্রের কাজ শেষ করতে পারেন না।',
    ['Awareness and simple procedures are needed for schemes to reach the beneficiaries.', 'The poor do not want help.', 'All schemes are useless.', 'Officials always take bribes.'],
    ['Simplifying procedures and spreading awareness can improve the delivery of schemes.', 'Government schemes should be stopped.', 'Only literate people should get benefits.', 'Paperwork is never required.'],
    ['Barriers that keep welfare schemes from reaching the poor', 'The government’s budget', 'History of welfare schemes', 'Poverty in other countries']],
  ['Regular physical activity lowers the risk of diabetes and heart disease. Yet many city children spend most of their free time on screens and have little open space to play.', 'নিয়মিত শরীরচর্চা ডায়াবেটিস ও হৃদরোগের ঝুঁকি কমায়। তবু শহরের বহু শিশু অবসরের বেশিরভাগ সময় স্ক্রিনে কাটায় আর খেলার খোলা জায়গাও কম।',
    ['Lack of play and physical activity can harm children’s health.', 'Screens directly cause diabetes.', 'Village children never use screens.', 'All children dislike sports.'],
    ['Providing open spaces and limiting screen time can improve children’s health.', 'Screens should be banned everywhere.', 'City children are always unhealthy.', 'Physical activity causes heart disease.'],
    ['Declining physical activity among city children', 'Benefits of screens', 'Treatment of diabetes', 'Sports in villages']],
  ['Tourism brings income to hill towns, but unplanned hotels, heavy traffic and waste are damaging the fragile mountain environment that attracts tourists in the first place.', 'পর্যটন পাহাড়ি শহরে আয় আনে, কিন্তু অপরিকল্পিত হোটেল, ভারী যানজট ও বর্জ্য সেই ভঙ্গুর পাহাড়ি পরিবেশকেই নষ্ট করছে, যার টানে পর্যটকরা আসেন।',
    ['The mountain environment is a major reason why tourists visit hill towns.', 'Tourists dislike hills.', 'All hotels in hill towns are illegal.', 'Hill towns have no other source of income.'],
    ['Unplanned tourism may harm the very attraction on which it depends.', 'Tourism should be banned.', 'Mountains cannot be damaged.', 'Hill towns earn nothing from tourism.'],
    ['The need for sustainable tourism in hill towns', 'Profits of the hotel industry', 'History of hill stations', 'Mountain climbing']],
  ['Food is wasted at every stage — in the fields, in transport, in markets and in homes — while many people remain hungry.', 'মাঠ, পরিবহন, বাজার, বাড়ি — প্রতিটি ধাপে খাবার নষ্ট হয়, অথচ বহু মানুষ অভুক্ত থাকেন।',
    ['Reducing waste could make more food available.', 'The country does not produce enough food.', 'Hungry people do not want food.', 'Food is wasted only in homes.'],
    ['Better storage, transport and habits can reduce hunger to some extent.', 'Hunger cannot be reduced.', 'Food production should be cut.', 'Markets should be closed.'],
    ['Food waste existing side by side with hunger', 'Cooking methods', 'Crop production', 'The restaurant business']],
  ['Electric vehicles produce no exhaust, but if the electricity that charges them comes mainly from coal, their overall benefit to the climate is reduced.', 'বৈদ্যুতিক গাড়ি ধোঁয়া ছাড়ে না, কিন্তু যে বিদ্যুতে তা চার্জ হয় তা মূলত কয়লা থেকে এলে জলবায়ুর পক্ষে এর মোট সুবিধা কমে যায়।',
    ['Generating electricity from coal produces significant emissions.', 'Electric vehicles are useless.', 'All electricity in India comes from coal.', 'Petrol vehicles produce no pollution.'],
    ['The climate benefit of electric vehicles depends on how the electricity is generated.', 'Electric vehicles should be banned.', 'Coal produces no emissions.', 'Electric vehicles produce more exhaust than petrol cars.'],
    ['How the source of electricity decides the real benefit of electric vehicles', 'Prices of electric vehicles', 'Coal mining in India', 'Road safety']],
];

// ================================================================ bank question builders
const A2 = ['Only argument I is strong', 'Only argument II is strong', 'Both I and II are strong', 'Neither I nor II is strong'];
const A2E = 'Either I or II is strong';
const K2 = ['Only I follows', 'Only II follows', 'Both I and II follow', 'Neither I nor II follows'];
const code2 = (a, b) => (a && b ? 2 : a ? 0 : b ? 1 : 3);
function argQ2(kind) {
  const [q, qb, items] = pick(kind === 'arg' ? ARG : COA);
  const [a, b] = sample(items, 2), O = kind === 'arg' ? A2 : K2;
  const ans = O[code2(a[2], b[2])];
  const tag = (x) => (kind === 'arg' ? (x[2] ? 'strong ✔' : 'weak ✘') : x[2] ? 'follows ✔' : 'follows না ✘');
  return fixed({
    en: kind === 'arg' ? `Statement: ${q} Arguments: I. ${a[0]} II. ${b[0]} Which of the arguments is/are strong?` : `Statement: ${q} Courses of action: I. ${a[0]} II. ${b[0]} Which of the courses of action logically follow(s)?`,
    bn: kind === 'arg' ? `বিবৃতি: ${qb} যুক্তি: I. ${a[1]} II. ${b[1]} কোন যুক্তি(গুলি) জোরালো?` : `বিবৃতি: ${qb} করণীয়: I. ${a[1]} II. ${b[1]} কোন করণীয়(গুলি) যুক্তিসঙ্গত?`,
    opts: O, ans,
    steps: [
      kind === 'arg' ? 'জোরালো যুক্তির শর্ত: প্রশ্নের সাথে সরাসরি যুক্ত, গুরুত্বপূর্ণ, তথ্য/বাস্তবতায় ভিত্তি; দুর্বল: আবেগ, ব্যক্তিগত মত, অপ্রাসঙ্গিক, চরম সাধারণীকরণ, অনুকরণ' : 'যুক্তিসঙ্গত করণীয়: সমস্যা কমায় বা দূর করে, বাস্তবে করা সম্ভব, চরম বা অসমানুপাতিক নয়',
      `I: ${a[3]} → ${tag(a)}`,
      `II: ${b[3]} → ${tag(b)}`,
      `উত্তর: ${ans}`,
    ],
    trick: kind === 'arg' ? 'কেন কাজ করে: যে যুক্তি সিদ্ধান্তকে সত্যিই নাড়াতে পারে (বড় ক্ষতি/লাভ, বাস্তব প্রমাণ) সেটাই জোরালো। "সব/কখনো", "অন্য দেশ করে", "সুন্দর দেখায়" = দুর্বল।' : 'কেন কাজ করে: প্রশাসনের কাছে ভালো সিদ্ধান্ত মানে সমস্যার আকারের সাথে মানানসই, করা-সম্ভব পদক্ষেপ। "সব বন্ধ করো", "চিরতরে নিষিদ্ধ" = চরম, তাই ✘।',
  });
}
const setTxt = (ids) => (!ids.length ? 'None of them' : ids.length === 3 ? '1, 2 and 3' : ids.length === 1 ? `${ids[0]} only` : `${ids[0]} and ${ids[1]} only`);
const SUBS = [[], [1], [2], [3], [1, 2], [1, 3], [2, 3], [1, 2, 3]];
function argQ3(kind) {
  const [q, qb, items0] = pick((kind === 'arg' ? ARG : COA).filter((s) => s[2].length >= 3));
  const items = sample(items0, 3), good = items.map((x, i) => (x[2] ? i + 1 : 0)).filter(Boolean), ans = setTxt(good);
  return mkS({
    en: kind === 'arg' ? `Statement: ${q} Consider the following arguments: ${items.map((x, i) => `${i + 1}. ${x[0]}`).join(' ')} Which of the above arguments is/are strong?` : `Problem: ${q} Consider the following courses of action: ${items.map((x, i) => `${i + 1}. ${x[0]}`).join(' ')} Which of the above should be pursued?`,
    bn: kind === 'arg' ? `বিবৃতি: ${qb} যুক্তিগুলি: ${items.map((x, i) => `${i + 1}. ${x[1]}`).join(' ')} কোনটি/কোনগুলি জোরালো?` : `সমস্যা: ${qb} করণীয়গুলি: ${items.map((x, i) => `${i + 1}. ${x[1]}`).join(' ')} কোনটি/কোনগুলি নেওয়া উচিত?`,
    ans, wrong: shuffle(SUBS.map(setTxt).filter((s) => s !== ans)),
    steps: [kind === 'arg' ? 'প্রতিটি যুক্তি: প্রাসঙ্গিক + গুরুত্বপূর্ণ + বাস্তবভিত্তিক?' : 'প্রতিটি করণীয়: সমস্যা কমায়? করা সম্ভব? চরম নয়?', ...items.map((x, i) => `${i + 1}: ${x[3]} → ${x[2] ? '✔' : '✘'}`), `উত্তর: ${ans}`],
    trick: 'আগে নিশ্চিত ✘ (চরম/অপ্রাসঙ্গিক) বিকল্পটা খুঁজে যে উত্তরে সেটা আছে সেগুলো বাদ দাও।',
  });
}
function ceQ() {
  const it = pick(CE), swap = Math.random() < 0.5;
  const [a, ab, b, bb, c0, why] = swap ? [it[2], it[3], it[0], it[1], it[4] === 0 ? 1 : it[4] === 1 ? 0 : it[4], it[5]] : it;
  const ans = CE5[c0], drop = pick(CE5.filter((x, i) => x !== ans && i !== 3 && i !== 4 && i !== c0).concat(CE5.filter((x) => x !== ans)).slice(0, 2));
  return fixed({
    en: `Statement A: ${a} Statement B: ${b} Choose the correct relationship between the two statements.`,
    bn: `বিবৃতি A: ${ab} বিবৃতি B: ${bb} দুটি বিবৃতির মধ্যে সঠিক সম্পর্ক কোনটি?`,
    opts: CE5.filter((x) => x !== drop), ans,
    steps: [
      'ধাপ ১: কোনটা আগে ঘটেছে? কারণ সবসময় ফলের আগে আসে',
      'ধাপ ২: একটা অন্যটাকে ঘটাতে পারে কি? না পারলে — দুটোর পেছনে একই কারণ (কুয়াশা, তাপপ্রবাহ, ঘূর্ণিঝড়) আছে কিনা, নাকি দুটো সম্পর্কহীন',
      `এখানে: ${why}`,
      `উত্তর: ${ans}`,
    ],
    trick: 'কেন কাজ করে: "সরকার/কোম্পানির পদক্ষেপ" সাধারণত কোনো ঘটনার ফল (effect)। দুটো একই ধরনের প্রতিক্রিয়া (স্কুল বন্ধ + মাছ ধরা বন্ধ) হলে সাধারণ কারণ খোঁজো।',
  });
}
function ceFindQ() {
  const pool = CE.filter((x) => x[4] <= 1);
  const it = pick(pool), cause = it[4] === 0 ? [it[0], it[1]] : [it[2], it[3]], eff = it[4] === 0 ? [it[2], it[3]] : [it[0], it[1]];
  const askCause = Math.random() < 0.5;
  const others = sample(CE.filter((x) => x !== it), 3).map((x) => (Math.random() < 0.5 ? x[0] : x[2]));
  return mkS({
    en: askCause ? `Effect: ${eff[0]} Which of the following is the most likely cause of this?` : `Event: ${cause[0]} Which of the following is the most likely effect of this?`,
    bn: askCause ? `ফল: ${eff[1]} নিচের কোনটি এর সবচেয়ে সম্ভাব্য কারণ?` : `ঘটনা: ${cause[1]} নিচের কোনটি এর সবচেয়ে সম্ভাব্য ফল?`,
    ans: askCause ? cause[0] : eff[0], wrong: others,
    steps: [
      askCause ? 'কারণ হতে হলে ঘটনাটা ফলের আগে ঘটবে এবং ফলটাকে ঘটাতে পারবে' : 'ফল হতে হলে ঘটনাটা থেকে সরাসরি জন্মাতে হবে',
      `যোগসূত্র: ${it[5]}`,
      'বাকি বিকল্পগুলো অন্য বিষয়ের — এই ঘটনার সাথে কোনো যোগসূত্র নেই',
      `উত্তর: ${askCause ? cause[0] : eff[0]}`,
    ],
    trick: '"কারণ → ফল" বাক্যে জুড়ে পড়ো: "X হয়েছে, তাই Y" — অর্থপূর্ণ হলে মিলেছে।',
  });
}
function swQ() {
  const [arg, argb, S, Wk, N1, N2, wS, wW] = pick(SW), str = Math.random() < 0.5;
  const ans = str ? S : Wk;
  return mkS({
    en: `Argument: ${arg} Which of the following, if true, most ${str ? 'strengthens' : 'weakens'} the argument?`,
    bn: `যুক্তি: ${argb} নিচের কোনটি সত্য হলে যুক্তিটিকে সবচেয়ে ${str ? 'জোরালো' : 'দুর্বল'} করে?`,
    ans, wrong: [str ? Wk : S, N1, N2],
    steps: [
      'আগে দাবি (conclusion) আর তার ভিত্তি (premise) আলাদা করো',
      str ? 'Strengthen = এমন নতুন তথ্য যা দাবিকে আরও বিশ্বাসযোগ্য করে (প্রমাণ, অনুরূপ সফল উদাহরণ, বিকল্প কারণ বাদ)' : 'Weaken = এমন নতুন তথ্য যা দাবিকে সন্দেহজনক করে (বিপরীত প্রমাণ, অন্য কারণ, বাস্তবায়নের বাধা)',
      `সঠিক বিকল্প: ${str ? wS : wW}`,
      `অন্য দুটি তথ্য (${N1.replace(/\.$/, '')}; ${N2.replace(/\.$/, '')}) দাবির সাথে সম্পর্কহীন — প্রভাব নেই; আর একটি বিকল্প উল্টো কাজ করে`,
      `উত্তর: ${ans}`,
    ],
    trick: 'কেন কাজ করে: প্রতিটি বিকল্প পড়ে জিজ্ঞেস করো — "এটা জানার পর দাবিটা কি বেশি/কম বিশ্বাস করব?" যা বিশ্বাস বদলায় না সেটা neutral।',
  });
}
const CSQ = [
  ['Which one of the following is the most logical and rational assumption that can be made from the passage?', 'অনুচ্ছেদ থেকে সবচেয়ে যুক্তিসঙ্গত অনুমান (assumption) কোনটি?', 'Assumption = লেখক যা না বলে ধরে নিয়েছেন; উল্টোটা ধরলে যুক্তি ভেঙে পড়ে'],
  ['Which one of the following is the most logical and rational inference that can be drawn from the passage?', 'অনুচ্ছেদ থেকে সবচেয়ে যুক্তিসঙ্গত অনুমিতি (inference) কোনটি?', 'Inference = অনুচ্ছেদের তথ্য থেকে যা স্বাভাবিকভাবে বেরিয়ে আসে, চরম না হয়ে'],
  ['Which one of the following best reflects the central theme of the passage?', 'অনুচ্ছেদের মূল ভাব (central theme) কোনটি সবচেয়ে ভালোভাবে প্রকাশ করে?', 'Theme = পুরো অনুচ্ছেদ যা নিয়ে; খুব সংকীর্ণ (একটা খুঁটিনাটি) বা খুব বিস্তৃত (অন্য বিষয়) বিকল্প বাদ'],
];
function csQ() {
  const it = pick(CS), k = ri(0, 2), opts = it[2 + k], q = CSQ[k];
  return mkS({
    en: `Passage: ${it[0]} ${q[0]}`, bn: `অনুচ্ছেদ: ${it[1]} ${q[1]}`,
    ans: opts[0], wrong: opts.slice(1),
    steps: [
      q[2],
      'চরম শব্দ (all, never, always, only, should be banned/stopped) থাকা বিকল্পগুলো আগে বাদ — অনুচ্ছেদ এত জোর দিয়ে কিছু বলেনি',
      'যেটা অনুচ্ছেদের বাইরের বিষয়, সেটাও বাদ',
      `বাকি থাকে: ${opts[0]}`,
      `উত্তর: ${opts[0]}`,
    ],
    trick: 'CSAT কৌশল: সঠিক উত্তর প্রায় সবসময় পরিমিত ভাষায় লেখা ("can", "may", "needs to") আর পুরো অনুচ্ছেদের সারকথা ধরে।',
  });
}

// ================================================================ GENERATED: decision making (eligibility engine)
const MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const NAMES = [['Rakesh Sen', 'He', 'রাকেশ সেন'], ['Priya Das', 'She', 'প্রিয়া দাস'], ['Arnab Ghosh', 'He', 'অর্ণব ঘোষ'], ['Sumana Roy', 'She', 'সুমনা রায়'], ['Imran Ali', 'He', 'ইমরান আলি'], ['Neha Gupta', 'She', 'নেহা গুপ্তা'], ['Joydeep Paul', 'He', 'জয়দীপ পাল'], ['Ritika Saha', 'She', 'ঋতিকা সাহা'], ['Tanmoy Kar', 'He', 'তন্ময় কর'], ['Ayesha Khan', 'She', 'আয়েশা খান'], ['Subhajit Mondal', 'He', 'শুভজিৎ মণ্ডল'], ['Moumita Bose', 'She', 'মৌমিতা বসু']];
const POSTS = [['Management Trainee', 'a bank', 'ম্যানেজমেন্ট ট্রেনি', 'একটি ব্যাংক'], ['Marketing Officer', 'a company', 'মার্কেটিং অফিসার', 'একটি কোম্পানি'], ['Assistant Manager', 'a cooperative society', 'অ্যাসিস্ট্যান্ট ম্যানেজার', 'একটি সমবায় সমিতি'], ['Junior Analyst', 'a finance firm', 'জুনিয়র অ্যানালিস্ট', 'একটি আর্থিক সংস্থা']];
const REF = [1, 4, 2025]; // as on 1 April 2025
const ageOn = ([d, m, y]) => { let a = REF[2] - y; if (m > REF[1] || (m === REF[1] && d > REF[0])) a--; return a; };
const DEC = ['Selected', 'Not selected', 'Refer to the General Manager', 'Refer to the Chairman', 'Data inadequate'];
const DECB = ['নির্বাচিত', 'নির্বাচিত নয়', 'জেনারেল ম্যানেজারের কাছে পাঠাও', 'চেয়ারম্যানের কাছে পাঠাও', 'তথ্য অপর্যাপ্ত'];
function dmCase(level) {
  const G = pick([55, 60]), A1 = 21, A2 = pick([28, 30, 32]), T = pick([45, 50]), I = 40, E = pick([2, 3]), PG = 60, TH = 70;
  const useExp = level >= 2, useInt = level >= 2, exA = level >= 2, exB = level >= 3, allowMissing = level >= 2;
  // decide intended outcome to vary answers, then build data
  const want = pick(level === 1 ? [0, 1] : level === 2 ? [0, 1, 2, 4, 1] : [0, 1, 2, 3, 4, 4, 2]);
  const c = { g: true, a: true, t: true, i: true, e: true };
  let missing = null, pg = null, testHigh = false;
  const fails = ['g', 'a', 't'].concat(useInt ? ['i'] : []).concat(useExp ? ['e'] : []);
  if (want === 1) { for (const k of sample(fails, pick([1, 1, 2]))) c[k] = false; }
  if (want === 2) { c.g = false; pg = ri(PG, 75); }
  if (want === 3) { c.e = false; testHigh = true; }
  if (want === 4 && allowMissing) missing = pick(['g', 't', useExp ? 'e' : 'g', useInt ? 'i' : 't']);
  if (want === 1 && exA && !c.g && Math.random() < 0.5) pg = ri(45, PG - 1); // has PG but below the exception cut-off
  // numbers
  const g = c.g ? ri(G, 85) : ri(40, G - 1), t = testHigh ? ri(TH, 90) : c.t ? ri(T, 68) : ri(30, T - 1), iv = c.i ? ri(I, 80) : ri(25, I - 1);
  const e = c.e ? ri(E, E + 4) : ri(0, E - 1);
  let age = c.a ? ri(A1 + 1, A2 - 1) : pick([ri(A2 + 1, A2 + 6), A1 - 1]);
  const by = REF[2] - age - (Math.random() < 0.5 ? 0 : 1), bm = ri(1, 12), bd = ri(1, 28);
  const dob = [bd, bm, by];
  age = ageOn(dob);
  const name = pick(NAMES), post = pick(POSTS);
  return { G, A1, A2, T, I, E, PG, TH, useExp, useInt, exA, exB, g, t, iv, e, dob, age, pg, missing, name, post };
}
function decide(C) {
  // returns { code, lines } — evaluates every condition; unknown values are tried both ways
  const st = {
    g: C.missing === 'g' ? null : C.g >= C.G,
    a: C.age >= C.A1 && C.age <= C.A2,
    t: C.missing === 't' ? null : C.t >= C.T,
    i: !C.useInt ? true : C.missing === 'i' ? null : C.iv >= C.I,
    e: !C.useExp ? true : C.missing === 'e' ? null : C.e >= C.E,
  };
  const exAok = C.exA && C.pg != null && C.pg >= C.PG;
  const keys = Object.keys(st);
  const unknown = keys.filter((k) => st[k] === null);
  const outs = new Set();
  for (let m = 0; m < 1 << unknown.length; m++) {
    const v = { ...st };
    unknown.forEach((k, j) => { v[k] = !!((m >> j) & 1); });
    const tHigh = C.missing === 't' ? (v.t ? null : false) : C.t >= C.TH;
    const failed = keys.filter((k) => !v[k]);
    let code;
    if (!failed.length) code = 0;
    else if (failed.length === 1 && failed[0] === 'g' && exAok) code = 2;
    else if (failed.length === 1 && failed[0] === 'e' && C.exB && tHigh === null) code = -1; // depends on unknown test score
    else if (failed.length === 1 && failed[0] === 'e' && C.exB && tHigh) code = 3;
    else code = 1;
    if (code === -1) { outs.add(1); outs.add(3); } else outs.add(code);
  }
  return { code: outs.size === 1 ? [...outs][0] : 4, st };
}
function dmText(C) {
  const [nm, he] = C.name, his = he === 'He' ? 'his' : 'her';
  const [d, m, y] = C.dob;
  const s = [`${nm} was born on ${d} ${MON[m - 1]} ${y}.`];
  if (C.missing !== 'g') s.push(`${he} has secured ${C.g}% marks in graduation.`);
  else s.push(`${he} is a graduate.`);
  if (C.pg != null) s.push(`${he} also holds a post-graduate degree with ${C.pg}% marks.`);
  if (C.useExp) { if (C.missing !== 'e') s.push(`${he} has ${C.e === 0 ? 'no' : C.e} year${C.e === 1 ? '' : 's'} of work experience after graduation.`); else s.push(`${he} has been working in a private firm after graduation.`); }
  if (C.missing !== 't') s.push(`${he} scored ${C.t}% marks in the selection test.`);
  else s.push(`${he} has appeared in the selection test.`);
  if (C.useInt) { if (C.missing !== 'i') s.push(`${he} got ${C.iv}% marks in the interview.`); else s.push(`${he} has been interviewed.`); }
  const bns = [`${C.name[2]}-এর জন্ম ${d} ${MON[m - 1]} ${y}।`, C.missing !== 'g' ? `স্নাতকে ${C.g}% নম্বর।` : 'স্নাতক (নম্বর উল্লেখ নেই)।'];
  if (C.pg != null) bns.push(`স্নাতকোত্তরে ${C.pg}%।`);
  if (C.useExp) bns.push(C.missing !== 'e' ? `কাজের অভিজ্ঞতা ${C.e} বছর।` : 'একটি বেসরকারি সংস্থায় কাজ করছেন (কত বছর উল্লেখ নেই)।');
  bns.push(C.missing !== 't' ? `বাছাই পরীক্ষায় ${C.t}%।` : 'বাছাই পরীক্ষা দিয়েছেন (নম্বর উল্লেখ নেই)।');
  if (C.useInt) bns.push(C.missing !== 'i' ? `ইন্টারভিউতে ${C.iv}%।` : 'ইন্টারভিউ দিয়েছেন (নম্বর উল্লেখ নেই)।');
  return [s.join(' '), bns.join(' ')];
}
function rules(C) {
  const r = [`(i) be a graduate with at least ${C.G}% marks`, `(ii) be between ${C.A1} and ${C.A2} years of age as on 1 April 2025`];
  if (C.useExp) r.push(`(iii) have at least ${C.E} years of work experience after graduation`);
  r.push(`(${C.useExp ? 'iv' : 'iii'}) have secured at least ${C.T}% marks in the selection test`);
  if (C.useInt) r.push(`(${C.useExp ? 'v' : 'iv'}) have secured at least ${C.I}% marks in the interview`);
  let ex = '';
  if (C.exA) ex += ` However, if a candidate fulfils all the conditions except (i) but has a post-graduate degree with at least ${C.PG}% marks, refer the case to the General Manager.`;
  if (C.exB) ex += ` If a candidate fulfils all the conditions except (iii) but has secured at least ${C.TH}% marks in the selection test, refer the case to the Chairman.`;
  return `To be selected as ${C.post[0]} in ${C.post[1]}, a candidate must ${r.join(', ')}.${ex}`;
}
const rulesBn = (C) => `${C.post[3]}-তে ${C.post[2]} পদের শর্ত: (i) স্নাতকে অন্তত ${C.G}%, (ii) 1 এপ্রিল 2025-এ বয়স ${C.A1}–${C.A2} বছর${C.useExp ? `, (iii) স্নাতকের পর অন্তত ${C.E} বছর অভিজ্ঞতা` : ''}, (${C.useExp ? 'iv' : 'iii'}) বাছাই পরীক্ষায় অন্তত ${C.T}%${C.useInt ? `, (${C.useExp ? 'v' : 'iv'}) ইন্টারভিউতে অন্তত ${C.I}%` : ''}।${C.exA ? ` ব্যতিক্রম: (i) ছাড়া সব শর্ত পূর্ণ, কিন্তু স্নাতকোত্তরে অন্তত ${C.PG}% → জেনারেল ম্যানেজারের কাছে।` : ''}${C.exB ? ` (iii) ছাড়া সব পূর্ণ, কিন্তু বাছাই পরীক্ষায় অন্তত ${C.TH}% → চেয়ারম্যানের কাছে।` : ''}`;
function dmQ(level) {
  for (let g = 0; g < 50; g++) {
    const C = dmCase(level), { code, st } = decide(C);
    if (level === 1 && code > 1) continue;
    const [tx, txb] = dmText(C);
    const mark = (v) => (v === null ? '? (তথ্য নেই)' : v ? '✔' : '✘');
    const lines = [
      `বয়স: 1.4.2025 পর্যন্ত পূর্ণ বছর = ${C.age} (জন্মদিন ${C.dob[1] > 4 || (C.dob[1] === 4 && C.dob[0] > 1) ? 'এখনও আসেনি, তাই 2025 − জন্মসাল − 1' : 'পেরিয়ে গেছে, তাই 2025 − জন্মসাল'}) → (ii) ${mark(st.a)}`,
      `(i) স্নাতক ${C.missing === 'g' ? '?' : `${C.g}% vs ${C.G}%`} ${mark(st.g)}${C.exA ? `; স্নাতকোত্তর: ${C.pg == null ? 'নেই' : C.pg + '%'}` : ''}`,
      `${C.useExp ? `(iii) অভিজ্ঞতা ${C.missing === 'e' ? '?' : C.e + ' বছর'} vs ${C.E} ${mark(st.e)}; ` : ''}পরীক্ষা ${C.missing === 't' ? '?' : C.t + '%'} vs ${C.T}% ${mark(st.t)}${C.useInt ? `; ইন্টারভিউ ${C.missing === 'i' ? '?' : C.iv + '%'} vs ${C.I}% ${mark(st.i)}` : ''}`,
      code === 0 ? 'সব শর্ত পূর্ণ → নির্বাচিত' : code === 2 ? 'শুধু (i) পূর্ণ হয়নি, কিন্তু স্নাতকোত্তরের ব্যতিক্রম খাটে → জেনারেল ম্যানেজার' : code === 3 ? 'শুধু অভিজ্ঞতার শর্ত পূর্ণ হয়নি, কিন্তু পরীক্ষায় ৭০%+ → চেয়ারম্যান' : code === 4 ? 'একটি তথ্য নেই, আর সেই তথ্যের মান অনুযায়ী সিদ্ধান্ত বদলে যায় → তথ্য অপর্যাপ্ত' : 'অন্তত একটি শর্ত পূর্ণ হয়নি এবং কোনো ব্যতিক্রমও খাটে না → নির্বাচিত নয় (অজানা তথ্য থাকলেও সিদ্ধান্ত বদলায় না)',
      `উত্তর: ${DEC[code]}`,
    ];
    const pool = level === 1 ? [0, 1, 4, 2] : [0, 1, 2, 3, 4];
    const keep = level === 1 ? pool : [code, ...shuffle(pool.filter((x) => x !== code)).slice(0, 3)].sort((a, b) => a - b);
    return fixed({
      en: `${rules(C)} Candidate: ${tx} What is the decision?`,
      bn: `${rulesBn(C)} প্রার্থী: ${txb} সিদ্ধান্ত কী?`,
      opts: keep.map((k) => DEC[k]), ans: DEC[code], steps: lines,
      trick: 'কেন কাজ করে: আগে বয়স হিসাব করো (জন্মদিন ref-date-এর পরে হলে এক বছর কম), তারপর প্রতিটি শর্ত ✔/✘ লেখো। একাধিক শর্ত ✘ হলে ব্যতিক্রম খাটে না। তথ্য না থাকলেও যদি অন্য শর্তে ✘ থাকে তবে "নির্বাচিত নয়", "তথ্য অপর্যাপ্ত" নয়।',
    });
  }
  throw new Error('dmQ');
}
function dmCountQ() {
  const G = pick([55, 60]), A2 = pick([28, 30]), T = pick([45, 50]);
  const list = sample(NAMES, 5).map((n) => {
    const ok = Math.random() < 0.45;
    const fail = ok ? null : pick(['g', 'a', 't']);
    return { n, g: fail === 'g' ? ri(40, G - 1) : ri(G, 80), a: fail === 'a' ? pick([ri(A2 + 1, A2 + 5), 20]) : ri(22, A2), t: fail === 't' ? ri(30, T - 1) : ri(T, 85) };
  });
  const sel = list.filter((c) => c.g >= G && c.a >= 21 && c.a <= A2 && c.t >= T);
  const ans = String(sel.length), wrong = ['0', '1', '2', '3', '4', '5'].filter((x) => x !== ans);
  return mkS({
    en: `A candidate is selected if he/she has at least ${G}% in graduation, is 21–${A2} years old, and has at least ${T}% in the selection test. Candidates (graduation %, age, test %): ${list.map((c) => `${c.n[0]} (${c.g}%, ${c.a} yrs, ${c.t}%)`).join('; ')}. How many candidates are selected?`,
    bn: `নির্বাচনের শর্ত: স্নাতকে অন্তত ${G}%, বয়স 21–${A2}, বাছাই পরীক্ষায় অন্তত ${T}%। প্রার্থীরা (স্নাতক %, বয়স, পরীক্ষা %): ${list.map((c) => `${c.n[2]} (${c.g}%, ${c.a}, ${c.t}%)`).join('; ')}। কতজন নির্বাচিত?`,
    ans, wrong: shuffle(wrong),
    steps: [
      'প্রতি প্রার্থীর জন্য তিনটি শর্ত পরপর যাচাই — একটা ✘ হলেই বাদ (কেন: সব শর্ত "and" দিয়ে যুক্ত)',
      ...list.map((c) => `${c.n[2]}: ${c.g >= G ? '✔' : '✘'} ${c.a >= 21 && c.a <= A2 ? '✔' : '✘'} ${c.t >= T ? '✔' : '✘'}`).slice(0, 5),
      `উত্তর: ${ans} জন`,
    ].slice(0, 7),
    trick: 'সবচেয়ে সহজে ভাঙে যে শর্ত (বয়স সীমা) আগে দেখো; ✘ পেলেই বাকি শর্ত দেখার দরকার নেই।',
  });
}

// ================================================================ types
const types = [
  { id: 'arg2', lvl: 1, bn: 'বিবৃতি ও যুক্তি (Strong/Weak)', gen: () => argQ2('arg') },
  { id: 'coa2', lvl: 1, bn: 'বিবৃতি ও করণীয় (Course of action)', gen: () => argQ2('coa') },
  { id: 'cefind', lvl: 1, bn: 'সম্ভাব্য কারণ / ফল খোঁজা', gen: ceFindQ },
  { id: 'elig', lvl: 1, bn: 'যোগ্যতা যাচাই (সহজ সিদ্ধান্ত)', gen: () => dmQ(1) },
  { id: 'arg3', lvl: 2, bn: 'তিনটি যুক্তি (CSAT/Bank)', gen: () => argQ3('arg') },
  { id: 'coa3', lvl: 2, bn: 'তিনটি করণীয় (CSAT)', gen: () => argQ3('coa') },
  { id: 'ce', lvl: 2, bn: 'কারণ ও ফল (Cause & Effect)', gen: ceQ },
  { id: 'sw', lvl: 2, bn: 'যুক্তি জোরালো/দুর্বল করা (Strengthen/Weaken)', gen: swQ },
  { id: 'dmcount', lvl: 2, bn: 'কতজন নির্বাচিত (তালিকা)', gen: dmCountQ },
  { id: 'dm', lvl: 3, bn: 'সিদ্ধান্ত গ্রহণ: ব্যতিক্রম ও অপূর্ণ তথ্য', gen: () => dmQ(2) },
  { id: 'dmx', lvl: 3, bn: 'সিদ্ধান্ত গ্রহণ: দুই ব্যতিক্রম (Bank PO)', gen: () => dmQ(3) },
  { id: 'csat', lvl: 3, bn: 'CSAT অনুচ্ছেদ: অনুমান / অনুমিতি / মূল ভাব', gen: csQ },
];

// ================================================================ lessons
const lessons = [
  {
    t: 'Critical reasoning কী — একদম শুরু থেকে', lvl: 1, drill: ['arg2', 'coa2'],
    points: [
      'এই অধ্যায়ে একটা বিবৃতি বা সমস্যা দেওয়া থাকে; তোমাকে বিচার করতে হয় — কোন যুক্তি জোরালো, কোন পদক্ষেপ ঠিক, কোনটা কারণ আর কোনটা ফল।',
      'এটা মতামতের পরীক্ষা নয়; পরীক্ষা হলো যুক্তির মান মাপার — প্রাসঙ্গিক কিনা, গুরুত্বপূর্ণ কিনা, বাস্তব কিনা।',
      'কেন কাজ করে: প্রশাসন বা ব্যাংকে সিদ্ধান্ত নিতে হলে আবেগ নয়, যুক্তির ওজন দেখতে হয় — প্রশ্নগুলো ঠিক সেই দক্ষতা মাপে।',
      'চারটে সোনালি নিয়ম: প্রাসঙ্গিকতা, গুরুত্ব, বাস্তবতা, পরিমিতি (চরম নয়)।',
    ],
    exs: [{ q: `${ARG[0][1]} I. ${ARG[0][2][0][1]} II. ${ARG[0][2][3][1]}`, steps: [`I: ${ARG[0][2][0][3]} → জোরালো`, `II: ${ARG[0][2][3][3]} → দুর্বল`, 'উত্তর: শুধু I'] }],
  },
  {
    t: 'জোরালো বনাম দুর্বল যুক্তি', lvl: 1, drill: ['arg2', 'arg3'],
    points: [
      'জোরালো: প্রশ্নের সাথে সরাসরি যুক্ত, বড় লাভ/ক্ষতি দেখায়, তথ্য বা সর্বজনস্বীকৃত সত্যের উপর দাঁড়িয়ে।',
      'দুর্বল: ব্যক্তিগত মত/রুচি ("সুন্দর দেখায়"), আবেগ, অপ্রাসঙ্গিক, অস্পষ্ট, চরম সাধারণীকরণ ("সবাই", "কখনো"), অন্ধ অনুকরণ ("অন্য দেশ করে"), শুধু প্রথা।',
      'একই প্রশ্নে "হ্যাঁ" আর "না" দুটো যুক্তিই জোরালো হতে পারে।',
      'কেন কাজ করে: জোরালো যুক্তি এমন তথ্য দেয় যা জানলে একজন যুক্তিবাদী সিদ্ধান্ত-গ্রহীতা মত বদলাতে পারেন; দুর্বল যুক্তি কাউকে নাড়ায় না।',
    ],
    table: [['প্রাসঙ্গিক + গুরুত্বপূর্ণ + বাস্তব', 'Strong'], ['আবেগ / রুচি / প্রথা', 'Weak'], ['সব / কখনো / কেউ না', 'Weak'], ['অন্য দেশ করে', 'Weak']],
    exs: [{ q: `${ARG[1][1]}`, steps: ARG[1][2].map((x) => `${x[1]} → ${x[2] ? 'জোরালো' : 'দুর্বল'} (${x[3]})`) }],
  },
  {
    t: 'করণীয় (Course of action)', lvl: 1, drill: ['coa2', 'coa3'],
    points: [
      'ঠিক করণীয়: সমস্যা কমায় বা দূর করে, বাস্তবে করা সম্ভব, সমস্যার আকারের সাথে মানানসই।',
      'ভুল: চরম (সব বন্ধ, চিরতরে নিষিদ্ধ, সবাইকে বরখাস্ত), অবাস্তব (রাতারাতি বাঁধ), সমস্যা এড়িয়ে যাওয়া (অঙ্ক তুলে দাও)।',
      'তদন্ত, সচেতনতা, তাৎক্ষণিক ত্রাণ, দীর্ঘমেয়াদি প্রতিরোধ — এগুলো সাধারণত ঠিক।',
      'কেন কাজ করে: ভালো প্রশাসক আগে জীবন/স্বাস্থ্য রক্ষা করেন, তারপর কারণ খোঁজেন, শেষে স্থায়ী সমাধান করেন — শাস্তি সমস্যার মাপে।',
    ],
    exs: [{ q: COA[3][1], steps: COA[3][2].map((x) => `${x[1]} → ${x[2] ? '✔' : '✘'} (${x[3]})`) }],
  },
  {
    t: 'কারণ ও ফল (Cause & Effect)', lvl: 2, drill: ['ce', 'cefind'],
    points: [
      'পাঁচ সম্ভাবনা: A কারণ B ফল; B কারণ A ফল; দুটো স্বাধীন কারণ; দুটো আলাদা কারণের ফল; দুটো একই কারণের ফল।',
      'ধাপ: (১) কোনটা আগে ঘটেছে? (২) একটা কি অন্যটাকে ঘটাতে পারে? (৩) না পারলে দুটোর পেছনে একটা লুকানো সাধারণ কারণ আছে কি?',
      'সরকার/কোম্পানির ঘোষণা সাধারণত কোনো ঘটনার প্রতিক্রিয়া — তাই ফল।',
      'কেন কাজ করে: কারণ সবসময় সময়ে আগে আসে আর ফলকে ব্যাখ্যা করে; দুটো একই ধরনের প্রতিক্রিয়া হলে তারা একই উৎস থেকে এসেছে।',
    ],
    exs: [{ q: `A: ${CE[14][1]} B: ${CE[14][3]}`, steps: ['কোনটা অন্যটাকে ঘটায় না', 'দুটোই কুয়াশার মতো এক কারণের ফল', 'উত্তর: সাধারণ কারণের ফল'] }],
  },
  {
    t: 'যুক্তি জোরালো / দুর্বল করা (Strengthen / Weaken)', lvl: 2, drill: ['sw'],
    points: [
      'প্রথমে যুক্তির দাবি (conclusion) আর তার ভিত্তি (premise) আলাদা করো।',
      'Strengthen: নতুন প্রমাণ, অনুরূপ সফল উদাহরণ, বা বিকল্প ব্যাখ্যা বাদ দেওয়া।',
      'Weaken: বিপরীত প্রমাণ, অন্য কারণ (correlation ≠ causation), বা পরিকল্পনা কাজ না করার বাস্তব বাধা।',
      'Neutral: দাবির সাথে সম্পর্কহীন তথ্য (রং, ইতিহাস, সংখ্যা)।',
      'কেন কাজ করে: যুক্তি মানে "ভিত্তি → দাবি" একটা সেতু; সেতুকে মজবুত করে এমন তথ্য strengthen, সেতুতে ফাটল ধরায় এমন তথ্য weaken।',
    ],
    exs: [{ q: SW[14][1], steps: [`Strengthen: ${SW[14][2]}`, `Weaken: ${SW[14][3]} (অন্য কারণ — ব্যায়াম)`, 'Neutral: চা কোথায় জন্মায়'] }],
  },
  {
    t: 'সিদ্ধান্ত গ্রহণ (Decision making / Eligibility)', lvl: 2, drill: ['elig', 'dmcount', 'dm'],
    points: [
      'শর্তগুলোকে (i), (ii)… সংখ্যা দাও; প্রতিটি প্রার্থীর জন্য ✔ / ✘ / ? (তথ্য নেই) লেখো।',
      'বয়স: ref-date পর্যন্ত পূর্ণ বছর। জন্মদিন ref-date-এর পরে হলে (ref বছর − জন্মসাল − 1)।',
      'সব ✔ → নির্বাচিত। একাধিক ✘ → নির্বাচিত নয় (ব্যতিক্রম খাটে না)। ঠিক একটি ✘ এবং সেটার ব্যতিক্রম আছে → নির্দিষ্ট কর্তার কাছে পাঠাও।',
      '? থাকলে দেখো সিদ্ধান্ত বদলায় কিনা: অন্য শর্তে আগেই ✘ থাকলে "নির্বাচিত নয়"; না থাকলে "তথ্য অপর্যাপ্ত"।',
      'কেন কাজ করে: নিয়মগুলো "AND" দিয়ে যুক্ত, আর ব্যতিক্রম শুধু একটি নির্দিষ্ট শর্তের বদলি — তাই ক্রমানুসারে যাচাই করলে সিদ্ধান্ত একটাই দাঁড়ায়।',
    ],
    table: [['সব শর্ত ✔', 'Selected'], ['একটি ✘ + ব্যতিক্রম ✔', 'Refer to …'], ['যেকোনো ✘ (ব্যতিক্রম নেই)', 'Not selected'], ['শুধু ? যা সিদ্ধান্ত বদলায়', 'Data inadequate']],
    exs: [{ q: 'শর্ত: স্নাতকে 60%, বয়স 21–30 (1.4.2025), পরীক্ষায় 50%। জন্ম 15.08.1996, স্নাতক 64%, পরীক্ষা 48%।', steps: ['বয়স: 2025 − 1996 − 1 = 28 ✔', 'স্নাতক 64 ≥ 60 ✔', 'পরীক্ষা 48 < 50 ✘', 'উত্তর: Not selected'] }],
  },
  {
    t: 'CSAT অনুচ্ছেদ: Assumption, Inference, Theme', lvl: 3, drill: ['csat'],
    points: [
      'Assumption: লেখক যা না বলে ধরে নিয়েছেন — উল্টোটা ধরলে যুক্তি ভেঙে পড়ে।',
      'Inference: তথ্য থেকে যা স্বাভাবিকভাবে আসে, পরিমিত ভাষায় ("can", "may", "needs to")।',
      'Theme: পুরো অনুচ্ছেদের সারকথা — একটা খুঁটিনাটি নয়, আবার অন্য বড় বিষয়ও নয়।',
      'চরম শব্দ (all, never, should be banned) আর অনুচ্ছেদের বাইরের বিষয় থাকা বিকল্প প্রথমেই বাদ।',
      'কেন কাজ করে: UPSC "most logical / rational" চায় — অর্থাৎ অনুচ্ছেদ যতটা বলে ঠিক ততটা, বেশি নয় কমও নয়।',
    ],
    exs: [{ q: CS[4][1], steps: [`Assumption: ${CS[4][2][0]}`, `Inference: ${CS[4][3][0]}`, `Theme: ${CS[4][4][0]}`] }],
  },
  {
    t: '⚡ দ্রুত সমাধানের কৌশল', lvl: 3, drill: ['arg3', 'coa3', 'dmx', 'csat'],
    points: [
      'চরম-শব্দ ফিল্টার: all, never, always, completely, ban everything — দেখলেই ✘ (যুক্তি, করণীয়, CSAT সবখানে)।',
      'যুক্তিতে "কারণ" খোঁজো: যে বাক্যে নির্দিষ্ট লাভ/ক্ষতি আছে সেটা জোরালো; শুধু মত থাকলে দুর্বল।',
      'Cause–effect-এ সরকারি ঘোষণা = প্রায় সবসময় ফল।',
      'Strengthen/Weaken-এ প্রথমে দুটি neutral বিকল্প বাদ দাও (রং, ইতিহাস, সংখ্যা) — বাকি দুটির একটি S, একটি W।',
      'Decision making-এ বয়স আগে, তারপর "একাধিক ✘" খোঁজো — পেলেই "Not selected", বাকি পড়ার দরকার নেই।',
      'উত্তর যাচাই: বাছাই করা করণীয়টা প্রশাসক হিসেবে কাল সকালে কি সত্যিই করা যায়? হ্যাঁ হলে ঠিক।',
    ],
    exs: [{ q: COA[0][1], steps: ['"সব শিক্ষককে বরখাস্ত" — চরম ✘', '"অঙ্ক তুলে দাও" — সমস্যা এড়ানো ✘', 'কারণ খুঁজে বিশেষ ক্লাস ✔'] }],
  },
];

// ================================================================ notes
const P = (name, identify, method, ex, types, shortcut, trap) => ({ name, identify, method, ex, ...(types ? { types } : {}), ...(shortcut ? { shortcut } : {}), ...(trap ? { trap } : {}) });
const notes = {
  concept: [
    'Critical reasoning = যুক্তির ওজন মাপা: প্রাসঙ্গিকতা, গুরুত্ব, বাস্তবতা, পরিমিতি।',
    'জোরালো যুক্তি এমন তথ্য দেয় যা একজন যুক্তিবাদী সিদ্ধান্ত-গ্রহীতার মত বদলাতে পারে।',
    'ঠিক করণীয় সমস্যা কমায়, করা সম্ভব, আর সমস্যার মাপে মানানসই।',
    'কারণ সময়ে আগে আসে এবং ফলকে ব্যাখ্যা করে; একই ধরনের দুটি প্রতিক্রিয়ার পেছনে প্রায়ই একটি সাধারণ কারণ থাকে।',
    'Strengthen/Weaken = ভিত্তি থেকে দাবি পর্যন্ত সেতুকে মজবুত বা দুর্বল করা।',
    'Decision making = শর্তগুলো AND দিয়ে যুক্ত; ব্যতিক্রম শুধু একটি নির্দিষ্ট শর্তের বদলি।',
    'অজানা তথ্য তখনই "Data inadequate" যখন সেটা সিদ্ধান্ত বদলাতে পারে।',
    'CSAT: সঠিক উত্তর অনুচ্ছেদ যতটা বলে ঠিক ততটা বলে — চরম বা বাইরের কথা বলে না।',
  ],
  patterns: [
    P('নীতিগত প্রশ্নে যুক্তি', 'দেখলেই বুঝবে: "Should … be banned/made compulsory?"', ['প্রতিটি যুক্তিতে নির্দিষ্ট লাভ/ক্ষতি আছে কিনা', 'আবেগ/রুচি/প্রথা হলে দুর্বল'], { q: ARG[8][1], steps: [`${ARG[8][2][0][1]} → জোরালো`, `${ARG[8][2][2][1]} → দুর্বল`] }, ['arg2', 'arg3']),
    P('চরম সাধারণীকরণ ফাঁদ', 'দেখলেই বুঝবে: all, never, nobody, always।', ['দাবিটা অতিরঞ্জিত — দুর্বল'], { q: 'হ্যাঁ, সব ছাত্রই ফোনে সময় নষ্ট করে।', steps: ['"সব" — অতিরঞ্জন', 'দুর্বল'] }, ['arg2'], undefined, 'বাক্যটা আংশিক সত্য বলে জোরালো ধরে ফেলা।'),
    P('অনুকরণ / প্রথা', 'দেখলেই বুঝবে: "other countries do it", "it was always so"।', ['নিজের প্রেক্ষিতে কারণ নেই — দুর্বল'], { q: 'হ্যাঁ, অন্য দেশ করে।', steps: ['অন্ধ অনুকরণ', 'দুর্বল'] }, ['arg2']),
    P('দুদিকেই জোরালো', 'দেখলেই বুঝবে: হ্যাঁ ও না দুটো যুক্তিই বাস্তব লাভ/ক্ষতি দেখায়।', ['দুটোই স্বাধীনভাবে বিচার করো'], { q: ARG[3][1], steps: ['অভিজ্ঞতা কাজে লাগবে → জোরালো', 'তরুণদের চাকরি কমবে → জোরালো', 'উত্তর: দুটোই'] }, ['arg2']),
    P('করণীয়: চরম পদক্ষেপ', 'দেখলেই বুঝবে: "all … should be closed / banned / dismissed"।', ['সমস্যার মাপের তুলনায় বেশি → ✘'], { q: COA[2][1], steps: ['দেশের সব দোকান বন্ধ → ✘', 'নমুনা পরীক্ষা → ✔'] }, ['coa2', 'coa3']),
    P('করণীয়: তাৎক্ষণিক + দীর্ঘমেয়াদি', 'দেখলেই বুঝবে: দুর্যোগ বা জরুরি পরিস্থিতি।', ['জীবনরক্ষা/ত্রাণ ✔', 'স্থায়ী সমাধান ✔', 'অসম্ভব পদক্ষেপ ✘'], { q: COA[24][1], steps: ['ট্যাংকারে জল ✔', 'বৃষ্টির জল সংরক্ষণ ✔', 'শহর ছাড়ো ✘'] }, ['coa2']),
    P('কারণ → ফল', 'দেখলেই বুঝবে: একটা ঘটনা স্পষ্টভাবে অন্যটাকে ঘটায়।', ['সময়ক্রম দেখো', '"X, তাই Y" পড়ে দেখো'], { q: `${CE[0][1]} / ${CE[0][3]}`, steps: ['বৃষ্টি → জল জমা', 'A কারণ, B ফল'] }, ['ce', 'cefind']),
    P('প্রতিক্রিয়া = ফল', 'দেখলেই বুঝবে: সরকার/কোম্পানি/মানুষের পদক্ষেপ + একটা পরিস্থিতি।', ['পরিস্থিতিটাই কারণ'], { q: `${CE[8][1]} / ${CE[8][3]}`, steps: ['ডেঙ্গি → অভিযান', 'B কারণ, A ফল'] }, ['ce']),
    P('একই কারণের দুটি ফল', 'দেখলেই বুঝবে: দুটো একই ধরনের প্রতিক্রিয়া, একটা অন্যটাকে ঘটায় না।', ['লুকানো কারণ খোঁজো (কুয়াশা, তাপপ্রবাহ, শৈত্যপ্রবাহ)'], { q: `${CE[15][1]} / ${CE[15][3]}`, steps: ['দুটোই ঠান্ডার ফল'] }, ['ce']),
    P('সম্পর্কহীন দুটি ঘটনা', 'দেখলেই বুঝবে: দুটো বিষয়ের কোনো যোগ নেই।', ['দুটোই নিজের নিজের কারণের ফল'], { q: `${CE[20][1]} / ${CE[20][3]}`, steps: ['কোনো যোগ নেই', 'স্বাধীন কারণের ফল'] }, ['ce']),
    P('Strengthen', 'দেখলেই বুঝবে: "which most strengthens"।', ['দাবি চেনো', 'প্রমাণ/অনুরূপ সফল উদাহরণ খোঁজো'], { q: SW[10][1], steps: [`${SW[10][2]} → তুলনামূলক প্রমাণ`] }, ['sw']),
    P('Weaken: অন্য কারণ', 'দেখলেই বুঝবে: দাবি "X করলে Y হবে/হয়েছে"।', ['Y-এর অন্য কারণ দেখাও', 'বা X কাজ করবে না দেখাও'], { q: SW[14][1], steps: [`${SW[14][3]} → ব্যায়ামই কারণ হতে পারে`] }, ['sw'], undefined, 'Neutral তথ্যকে weaken ভাবা।'),
    P('Eligibility: সব শর্ত', 'দেখলেই বুঝবে: (i)…(v) শর্ত + প্রার্থীর তথ্য।', ['বয়স হিসাব', 'প্রতিটি শর্ত ✔/✘'], { q: 'স্নাতক 62% (≥60), বয়স 27 (21–30), পরীক্ষা 55% (≥50)', steps: ['সব ✔', 'Selected'] }, ['elig', 'dmcount']),
    P('Eligibility: ব্যতিক্রম (Refer to …)', 'দেখলেই বুঝবে: "However, if a candidate fulfils all except …"।', ['ঠিক একটি ✘ এবং সেটা ব্যতিক্রমের শর্ত কিনা', 'ব্যতিক্রমের শর্ত পূর্ণ কিনা'], { q: 'স্নাতক 52% (শর্ত 60%), স্নাতকোত্তর 65% (ব্যতিক্রম ≥60%), বাকি সব ✔', steps: ['শুধু (i) ✘', 'ব্যতিক্রম ✔', 'Refer to GM'] }, ['dm', 'dmx'], undefined, 'দুটি শর্ত ✘ থাকলেও ব্যতিক্রম খাটানো।'),
    P('Eligibility: তথ্য অপর্যাপ্ত', 'দেখলেই বুঝবে: কোনো নম্বর/অভিজ্ঞতার উল্লেখ নেই।', ['অন্য শর্তে ✘ আছে? → Not selected', 'নেই, আর অজানাটা সিদ্ধান্ত বদলায় → Data inadequate'], { q: 'বয়স 35 (সীমা 30), পরীক্ষার নম্বর উল্লেখ নেই', steps: ['বয়সেই ✘', 'Not selected (তথ্য অপর্যাপ্ত নয়)'] }, ['dm', 'dmx']),
    P('CSAT: Assumption / Inference / Theme', 'দেখলেই বুঝবে: "most logical and rational assumption / inference", "central theme"।', ['চরম ও বাইরের বিকল্প বাদ', 'পরিমিত, পুরো অনুচ্ছেদ-ছোঁয়া বিকল্প বাছো'], { q: CS[12][1], steps: [`Inference: ${CS[12][3][0]}`, `Theme: ${CS[12][4][0]}`] }, ['csat']),
  ],
  mistakes: [
    'নিজের মত অনুযায়ী যুক্তিকে জোরালো/দুর্বল বলা।',
    'আংশিক সত্য কিন্তু চরম সাধারণীকরণকে জোরালো ধরা।',
    'সমস্যার চেয়ে বড় (চরম) করণীয়কে ঠিক ধরা।',
    'সরকারি ঘোষণাকে কারণ ভাবা।',
    'Strengthen/Weaken-এ neutral তথ্য বেছে ফেলা।',
    'বয়স হিসাবে জন্মদিন পেরিয়েছে কিনা না দেখা।',
    'দুটি শর্ত ✘ থাকলেও ব্যতিক্রম খাটানো।',
    'অন্য শর্তে ✘ থাকা সত্ত্বেও "Data inadequate" দেওয়া।',
  ],
  revise: [
    'Strong = প্রাসঙ্গিক + গুরুত্বপূর্ণ + বাস্তব',
    'Weak = আবেগ / রুচি / প্রথা / অনুকরণ / চরম',
    'Course of action = সমস্যা কমায় + করা সম্ভব + চরম নয়',
    'Cause আগে, effect পরে; ঘোষণা = effect',
    'একই ধরনের দুই প্রতিক্রিয়া = common cause',
    'Strengthen = সেতু মজবুত; Weaken = অন্য কারণ / বাধা',
    'Age = ref year − birth year (− 1 যদি জন্মদিন আসেনি)',
    'একাধিক ✘ → Not selected; একটি ✘ + ব্যতিক্রম → Refer',
    '? শুধু তখনই Data inadequate যখন সিদ্ধান্ত বদলায়',
    'CSAT: চরম শব্দ = ভুল বিকল্প',
  ],
};

export default { id: 'critical', icon: '⚖', en: 'Critical Reasoning & Decision Making', bn: 'যুক্তি বিচার ও সিদ্ধান্ত গ্রহণ', color: '#be123c', types, lessons, notes, calcs: [] };
