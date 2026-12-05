// Statement & Assumption, Statement & Conclusion, Inference from passages (DT/PT/DI/PF/DF),
// Assertion–Reason, Essential part (verification of truth), plus GENERATED logic types:
// conditional (if/only if/unless/either) via a truth-table evaluator, negation, numeric-data inference,
// comparison inference (brute-force over all orders).
import { ri, pick, shuffle, fixed, sample } from '../kit.js';
import { mkS } from '../../util.js';

// ================================================================ BANK 1: statement & assumptions
// [statement en, statement bn, [[assumption en, bn, implicit 1/0, why (Banglish)], ...]]
const ASM = [
  ['A colleague advises: “Take the metro if you want to reach office on time.”', 'এক সহকর্মী পরামর্শ দিলেন: “সময়ে অফিস পৌঁছতে চাইলে মেট্রো ধরো।”', [
    ['The metro is generally punctual.', 'মেট্রো সাধারণত সময়মতো চলে।', 1, 'মেট্রো সময়ে না চললে এই পরামর্শের কোনো মানে থাকে না'],
    ['Road traffic may delay other modes of travel.', 'রাস্তার যানজট অন্য যানবাহনে দেরি করাতে পারে।', 1, 'অন্য উপায়ে দেরি হতে পারে বলেই মেট্রোর কথা বলা হচ্ছে'],
    ['Everybody in the city owns a metro card.', 'শহরের প্রত্যেকের মেট্রো কার্ড আছে।', 0, '"প্রত্যেকের" — অতিরিক্ত দাবি; পরামর্শের জন্য এর দরকার নেই']]],
  ['The government has decided to set up more primary health centres in rural areas.', 'সরকার গ্রামাঞ্চলে আরও প্রাথমিক স্বাস্থ্যকেন্দ্র খোলার সিদ্ধান্ত নিয়েছে।', [
    ['Rural people need better access to health care.', 'গ্রামের মানুষের আরও ভালো স্বাস্থ্য পরিষেবা দরকার।', 1, 'প্রয়োজন না থাকলে কেউ নতুন কেন্দ্র খোলার সিদ্ধান্ত নেয় না'],
    ['The government has the resources to set up these centres.', 'এই কেন্দ্রগুলো খোলার মতো সম্পদ সরকারের আছে।', 1, 'যেকোনো সিদ্ধান্ত ধরে নেয় যে সেটা বাস্তবায়ন সম্ভব'],
    ['Hospitals in cities will be closed down.', 'শহরের হাসপাতালগুলো বন্ধ করে দেওয়া হবে।', 0, 'শহরের হাসপাতালের কথা statement-এ নেই — অপ্রাসঙ্গিক']]],
  ['Advertisement: “Learn spoken English in 30 days — join our institute.”', 'বিজ্ঞাপন: “30 দিনে স্পোকেন ইংলিশ শিখুন — আমাদের প্রতিষ্ঠানে ভর্তি হোন।”', [
    ['Many people want to learn spoken English.', 'অনেক মানুষ স্পোকেন ইংলিশ শিখতে চান।', 1, 'চাহিদা না থাকলে বিজ্ঞাপন দেওয়া অর্থহীন'],
    ['It is possible to learn spoken English in 30 days.', '30 দিনে স্পোকেন ইংলিশ শেখা সম্ভব।', 1, 'প্রতিষ্ঠান নিজের দাবি সম্ভব বলেই ধরে নিয়েছে'],
    ['No other institute teaches spoken English.', 'অন্য কোনো প্রতিষ্ঠান স্পোকেন ইংলিশ শেখায় না।', 0, '"কোনো" — চরম দাবি; বিজ্ঞাপনে প্রতিযোগী নেই এমন ধরে নেওয়ার দরকার নেই']]],
  ['Notice: “Submit your application before 31 March to be considered for the scholarship.”', 'নোটিশ: “বৃত্তির জন্য বিবেচিত হতে 31 মার্চের আগে আবেদন জমা দিন।”', [
    ['Students read the notices put up for them.', 'ছাত্রছাত্রীরা তাদের জন্য দেওয়া নোটিশ পড়ে।', 1, 'নোটিশ কেউ না পড়লে নোটিশ দেওয়ার কোনো মানে নেই'],
    ['Every applicant will get the scholarship.', 'প্রত্যেক আবেদনকারী বৃত্তি পাবে।', 0, '"বিবেচিত হতে" বলা হয়েছে, পাওয়ার নিশ্চয়তা নয়'],
    ['Applications are expected from interested students.', 'আগ্রহী ছাত্রছাত্রীদের কাছ থেকে আবেদন আশা করা হচ্ছে।', 1, 'আবেদন আশা না করলে শেষ তারিখ দেওয়ার দরকার হত না']]],
  ['The school has decided to make yoga compulsory for all students.', 'স্কুল সব ছাত্রছাত্রীর জন্য যোগব্যায়াম বাধ্যতামূলক করার সিদ্ধান্ত নিয়েছে।', [
    ['Yoga is beneficial for students.', 'যোগব্যায়াম ছাত্রছাত্রীদের জন্য উপকারী।', 1, 'উপকার না থাকলে বাধ্যতামূলক করার যুক্তি নেই'],
    ['Students will stop coming to school unless yoga is made compulsory.', 'যোগব্যায়াম বাধ্যতামূলক না হলে ছাত্ররা স্কুলে আসা বন্ধ করবে।', 0, 'অবাস্তব যোগসূত্র — statement-এ এর কোনো ইঙ্গিত নেই'],
    ['The school can arrange for yoga classes.', 'স্কুল যোগব্যায়ামের ক্লাসের ব্যবস্থা করতে পারবে।', 1, 'সিদ্ধান্ত মানেই বাস্তবায়ন সম্ভব বলে ধরা']]],
  ['Railway authorities have announced extra trains during the Puja holidays.', 'রেল কর্তৃপক্ষ পুজোর ছুটিতে অতিরিক্ত ট্রেন চালানোর ঘোষণা করেছে।', [
    ['The number of passengers increases during the Puja holidays.', 'পুজোর ছুটিতে যাত্রীসংখ্যা বাড়ে।', 1, 'ভিড় না বাড়লে অতিরিক্ত ট্রেনের দরকার নেই'],
    ['The railway can arrange coaches and staff for the extra trains.', 'অতিরিক্ত ট্রেনের জন্য কোচ ও কর্মী রেলের আছে।', 1, 'ঘোষণা মানেই এটা করা সম্ভব বলে ধরে নেওয়া'],
    ['Buses will stop running during the holidays.', 'ছুটির সময় বাস চলা বন্ধ থাকবে।', 0, 'বাসের কথা কোথাও নেই — অপ্রাসঙ্গিক']]],
  ['Poster: “Save electricity — switch off lights and fans when not in use.”', 'পোস্টার: “বিদ্যুৎ বাঁচান — দরকার না থাকলে আলো-পাখা বন্ধ রাখুন।”', [
    ['People often leave lights and fans on unnecessarily.', 'মানুষ প্রায়ই অকারণে আলো-পাখা চালিয়ে রাখে।', 1, 'এমন অভ্যাস না থাকলে পোস্টারের দরকার হত না'],
    ['Switching off lights will completely end the power shortage.', 'আলো বন্ধ করলেই বিদ্যুৎ সংকট পুরো মিটে যাবে।', 0, '"পুরো" — চরম; সাশ্রয় মানেই সংকট পুরো শেষ নয়'],
    ['Electricity is worth saving.', 'বিদ্যুৎ সাশ্রয় করার মতো মূল্যবান।', 1, 'মূল্যবান না হলে বাঁচানোর আবেদন অর্থহীন']]],
  ['Ravi told his friend: “If you want to clear WBCS, start with the NCERT books.”', 'রবি বন্ধুকে বলল: “WBCS পাশ করতে চাইলে NCERT বই দিয়ে শুরু করো।”', [
    ['NCERT books are useful for WBCS preparation.', 'WBCS প্রস্তুতিতে NCERT বই কাজে লাগে।', 1, 'কাজে না লাগলে রবি এই পরামর্শ দিত না'],
    ['Only NCERT books are needed to clear WBCS.', 'WBCS পাশ করতে শুধু NCERT বই-ই যথেষ্ট।', 0, '"start with" বলেছে, "only" নয়'],
    ['Ravi’s friend has decided to appear for WBCS.', 'রবির বন্ধু WBCS দেওয়ার সিদ্ধান্ত নিয়েছে।', 0, '"If you want" — শর্তসাপেক্ষ; বন্ধু চায় কিনা ধরে নেওয়া হয়নি']]],
  ['A bank has reduced the interest rate on home loans to attract more borrowers.', 'আরও ঋণগ্রহীতা টানতে একটি ব্যাংক গৃহঋণের সুদের হার কমিয়েছে।', [
    ['Lower interest rates attract more borrowers.', 'কম সুদ আরও ঋণগ্রহীতাকে টানে।', 1, 'এই বিশ্বাস না থাকলে সুদ কমানোর কারণই থাকে না'],
    ['Other banks will raise their interest rates.', 'অন্য ব্যাংকগুলো সুদ বাড়াবে।', 0, 'অন্য ব্যাংকের আচরণ নিয়ে কিছু ধরে নেওয়া হয়নি'],
    ['There are people who may take home loans.', 'গৃহঋণ নিতে পারেন এমন মানুষ আছেন।', 1, 'সম্ভাব্য গ্রাহক না থাকলে আকর্ষণ করার প্রশ্নই নেই']]],
  ['In view of rising dengue cases, the municipality has asked residents not to let water collect around their houses.', 'ডেঙ্গি বাড়ায় পুরসভা বাসিন্দাদের বাড়ির আশেপাশে জল জমতে না দিতে বলেছে।', [
    ['Stagnant water helps mosquitoes breed.', 'জমা জলে মশা বংশবৃদ্ধি করে।', 1, 'এই যোগসূত্র না থাকলে জল জমা নিয়ে সতর্কতা অর্থহীন'],
    ['Residents will follow the advice to some extent.', 'বাসিন্দারা কিছুটা হলেও পরামর্শ মানবেন।', 1, 'কেউ না মানলে আবেদন করার মানে থাকে না'],
    ['Dengue spreads only through stagnant water.', 'ডেঙ্গি শুধু জমা জল থেকেই ছড়ায়।', 0, '"শুধু" — চরম শব্দ; এর দরকার নেই']]],
  ['The company will give a bonus to employees who finish the project before the deadline.', 'যে কর্মীরা সময়সীমার আগে প্রকল্প শেষ করবেন তাদের বোনাস দেবে কোম্পানি।', [
    ['A bonus can motivate employees to work faster.', 'বোনাস কর্মীদের দ্রুত কাজে উৎসাহ দিতে পারে।', 1, 'উৎসাহ না দিলে বোনাস ঘোষণার উদ্দেশ্য থাকে না'],
    ['The project cannot be finished before the deadline.', 'সময়সীমার আগে প্রকল্প শেষ করা অসম্ভব।', 0, 'এটা statement-এর উল্টো — তাহলে বোনাসের ঘোষণা অর্থহীন'],
    ['Employees do not like bonuses.', 'কর্মীরা বোনাস পছন্দ করেন না।', 0, 'statement-এর উদ্দেশ্যের বিরোধী']]],
  ['Traffic police: “Wear a helmet while riding a two-wheeler.”', 'ট্রাফিক পুলিশ: “দুচাকা চালানোর সময় হেলমেট পরুন।”', [
    ['A helmet reduces the risk of head injury.', 'হেলমেট মাথায় আঘাতের ঝুঁকি কমায়।', 1, 'এই কারণেই হেলমেট পরতে বলা হচ্ছে'],
    ['Riders who wear helmets never meet with accidents.', 'যারা হেলমেট পরেন তাদের কখনো দুর্ঘটনা হয় না।', 0, '"কখনো" — চরম; হেলমেট দুর্ঘটনা নয়, আঘাত কমায়'],
    ['Some riders do not wear helmets.', 'কিছু চালক হেলমেট পরেন না।', 1, 'সবাই পরলে এই আবেদনের দরকার হত না']]],
  ['The college library will remain open till 10 pm during the examination month.', 'পরীক্ষার মাসে কলেজের লাইব্রেরি রাত 10টা পর্যন্ত খোলা থাকবে।', [
    ['Students will use the library late in the evening during exams.', 'পরীক্ষার সময় ছাত্ররা সন্ধ্যার পরেও লাইব্রেরি ব্যবহার করবে।', 1, 'ব্যবহার না হলে বেশি সময় খোলা রাখার মানে নেই'],
    ['Students do not study at home.', 'ছাত্ররা বাড়িতে পড়ে না।', 0, 'চরম ও অপ্রাসঙ্গিক — বাড়িতে পড়লেও লাইব্রেরি দরকার হতে পারে'],
    ['Library staff can be made available till 10 pm.', 'রাত 10টা পর্যন্ত লাইব্রেরি কর্মী পাওয়া যাবে।', 1, 'কর্মী ছাড়া লাইব্রেরি খোলা রাখা সম্ভব নয়']]],
  ['The city police has installed CCTV cameras at major crossings to check traffic violations.', 'ট্রাফিক আইন ভাঙা রুখতে শহরের পুলিশ বড় মোড়গুলোতে CCTV লাগিয়েছে।', [
    ['CCTV cameras can help detect traffic violations.', 'CCTV ট্রাফিক আইন ভাঙা ধরতে সাহায্য করে।', 1, 'না পারলে ক্যামেরা লাগানো অর্থহীন'],
    ['Traffic violations will stop completely.', 'ট্রাফিক আইন ভাঙা পুরোপুরি বন্ধ হয়ে যাবে।', 0, '"পুরোপুরি" — চরম; কমানো আর বন্ধ করা আলাদা'],
    ['Traffic rules are broken at these crossings.', 'এই মোড়গুলোতে ট্রাফিক আইন ভাঙা হয়।', 1, 'আইন ভাঙা না হলে নজরদারির দরকার নেই']]],
  ['A shop announces: “Buy two, get one free.”', 'এক দোকানের ঘোষণা: “দুটো কিনলে একটা ফ্রি।”', [
    ['The offer will increase the shop’s sales.', 'এই অফারে দোকানের বিক্রি বাড়বে।', 1, 'বিক্রি বাড়ানোই অফারের উদ্দেশ্য'],
    ['The shop is running at a loss.', 'দোকানটি লোকসানে চলছে।', 0, 'অফার লাভেও দেওয়া যায় — লোকসান ধরে নেওয়ার দরকার নেই'],
    ['Customers are attracted by free items.', 'ফ্রি জিনিস ক্রেতাদের আকর্ষণ করে।', 1, 'না করলে অফার কাজ করবে না']]],
  ['A mother tells her son: “Finish your homework before you go out to play.”', 'মা ছেলেকে বললেন: “খেলতে যাওয়ার আগে হোমওয়ার্ক শেষ করো।”', [
    ['The son has homework to do.', 'ছেলের হোমওয়ার্ক আছে।', 1, 'হোমওয়ার্ক না থাকলে কথাটাই অর্থহীন'],
    ['The son never does his homework.', 'ছেলে কখনো হোমওয়ার্ক করে না।', 0, '"কখনো" — চরম; মা শুধু আগে-পরে ঠিক করছেন'],
    ['The son wants to go out to play.', 'ছেলে খেলতে যেতে চায়।', 1, 'খেলতে যাওয়ার ইচ্ছা ধরে নিয়েই শর্তটা দেওয়া']]],
  ['The state government has banned thin plastic carry bags.', 'রাজ্য সরকার পাতলা প্লাস্টিকের ক্যারি ব্যাগ নিষিদ্ধ করেছে।', [
    ['Thin plastic bags harm the environment.', 'পাতলা প্লাস্টিক ব্যাগ পরিবেশের ক্ষতি করে।', 1, 'ক্ষতি না করলে নিষেধের কারণ নেই'],
    ['People will stop shopping altogether.', 'মানুষ কেনাকাটা করাই বন্ধ করে দেবে।', 0, 'অবাস্তব ফল — ধরে নেওয়ার প্রশ্ন নেই'],
    ['The ban can be enforced to a good extent.', 'নিষেধাজ্ঞা অনেকটা কার্যকর করা যাবে।', 1, 'কার্যকর না করা গেলে নিষেধ জারি অর্থহীন']]],
  ['To reduce road accidents, the speed limit on the highway has been lowered.', 'দুর্ঘটনা কমাতে হাইওয়েতে গতিসীমা কমানো হয়েছে।', [
    ['High speed is one of the causes of road accidents.', 'বেশি গতি দুর্ঘটনার একটি কারণ।', 1, 'এই যোগসূত্রই সিদ্ধান্তের ভিত্তি'],
    ['Many drivers will obey the new limit.', 'অনেক চালক নতুন সীমা মানবেন।', 1, 'কেউ না মানলে সিদ্ধান্ত কাজ করবে না'],
    ['There will be no accidents on the highway after this.', 'এরপর হাইওয়েতে কোনো দুর্ঘটনাই হবে না।', 0, '"কমানো" লক্ষ্য, "শূন্য" নয় — চরম দাবি']]],
  ['“Every citizen should vote in the election.”', '“প্রত্যেক নাগরিকের নির্বাচনে ভোট দেওয়া উচিত।”', [
    ['Voting is an important duty of citizens.', 'ভোট দেওয়া নাগরিকের গুরুত্বপূর্ণ কর্তব্য।', 1, '"উচিত" বলার পেছনে এই বিশ্বাস আছে'],
    ['All citizens already vote in every election.', 'সব নাগরিক ইতিমধ্যেই প্রতিটি নির্বাচনে ভোট দেন।', 0, 'তাহলে "উচিত" বলার দরকার হত না — statement-এর বিরোধী'],
    ['The election will be cancelled if anyone does not vote.', 'কেউ ভোট না দিলে নির্বাচন বাতিল হবে।', 0, 'অবাস্তব ও অপ্রাসঙ্গিক']]],
  ['A hospital has started an online appointment system to reduce waiting time.', 'অপেক্ষার সময় কমাতে একটি হাসপাতাল অনলাইন অ্যাপয়েন্টমেন্ট চালু করেছে।', [
    ['Patients have to wait long at the hospital now.', 'এখন হাসপাতালে রোগীদের অনেকক্ষণ অপেক্ষা করতে হয়।', 1, 'সমস্যা না থাকলে সমাধানের দরকার নেই'],
    ['Many patients can use the online system.', 'অনেক রোগী অনলাইন ব্যবস্থা ব্যবহার করতে পারবেন।', 1, 'ব্যবহার না করতে পারলে ব্যবস্থা কাজে আসবে না'],
    ['Doctors will see fewer patients.', 'ডাক্তাররা কম রোগী দেখবেন।', 0, 'উদ্দেশ্য অপেক্ষা কমানো, রোগী কমানো নয়']]],
  ['Notice: “Because of heavy rain, the school will remain closed tomorrow.”', 'নোটিশ: “প্রবল বৃষ্টির কারণে আগামীকাল স্কুল বন্ধ থাকবে।”', [
    ['Heavy rain can make it difficult or unsafe to attend school.', 'প্রবল বৃষ্টিতে স্কুলে আসা কঠিন বা বিপজ্জনক হতে পারে।', 1, 'না হলে বৃষ্টির জন্য ছুটি দেওয়ার কারণ নেই'],
    ['Students like holidays.', 'ছাত্ররা ছুটি পছন্দ করে।', 0, 'ছুটির কারণ বৃষ্টি, ছাত্রদের পছন্দ নয় — অপ্রাসঙ্গিক'],
    ['The school is not responsible for students’ safety.', 'ছাত্রদের নিরাপত্তার দায় স্কুলের নয়।', 0, 'উল্টো — নিরাপত্তার কথা ভেবেই বন্ধ']]],
  ['The ministry plans to give free laptops to meritorious students of Class XII.', 'মন্ত্রক দ্বাদশ শ্রেণির মেধাবী ছাত্রছাত্রীদের বিনামূল্যে ল্যাপটপ দেওয়ার পরিকল্পনা করেছে।', [
    ['Laptops will help students in their studies.', 'ল্যাপটপ পড়াশোনায় সাহায্য করবে।', 1, 'উপকার না থাকলে বিনামূল্যে দেওয়ার কারণ নেই'],
    ['Meritorious students can be identified.', 'মেধাবী ছাত্রছাত্রী চিহ্নিত করা সম্ভব।', 1, 'চিহ্নিত করা না গেলে কাকে দেবে?'],
    ['Other students do not need education.', 'অন্য ছাত্রদের শিক্ষার দরকার নেই।', 0, 'চরম ও অযৌক্তিক — পুরস্কার মেধাবীদের, তাই বলে অন্যদের শিক্ষা অপ্রয়োজনীয় নয়']]],
  ['Library rule: “A member can borrow up to three books at a time.”', 'লাইব্রেরির নিয়ম: “একজন সদস্য একবারে সর্বোচ্চ তিনটি বই নিতে পারেন।”', [
    ['The library has books to lend.', 'লাইব্রেরিতে ধার দেওয়ার মতো বই আছে।', 1, 'বই না থাকলে নিয়ম অর্থহীন'],
    ['Every member borrows exactly three books.', 'প্রত্যেক সদস্য ঠিক তিনটি বই নেন।', 0, '"up to" = সর্বোচ্চ; ঠিক তিনটি নয়'],
    ['Non-members are never allowed inside the library.', 'অ-সদস্যদের লাইব্রেরিতে ঢোকা নিষেধ।', 0, 'নিয়ম শুধু বই ধার নিয়ে, প্রবেশ নিয়ে নয়']]],
  ['The company has decided to hire experienced persons rather than freshers for its new branch.', 'নতুন শাখার জন্য কোম্পানি নতুনদের বদলে অভিজ্ঞ লোক নেওয়ার সিদ্ধান্ত নিয়েছে।', [
    ['Experienced persons will handle the new branch better.', 'অভিজ্ঞরা নতুন শাখা ভালো সামলাবেন।', 1, 'এই বিশ্বাসেই অভিজ্ঞদের বেছে নেওয়া'],
    ['Experienced persons are available for the job.', 'এই কাজের জন্য অভিজ্ঞ লোক পাওয়া যাবে।', 1, 'না পাওয়া গেলে সিদ্ধান্ত বাস্তবায়ন অসম্ভব'],
    ['Freshers are not intelligent.', 'নতুনরা বুদ্ধিমান নয়।', 0, 'অভিজ্ঞতা ও বুদ্ধি আলাদা — অযৌক্তিক চরম দাবি']]],
  ['Health advice: “Drink boiled water during the monsoon.”', 'স্বাস্থ্য পরামর্শ: “বর্ষায় ফোটানো জল খান।”', [
    ['Water may get contaminated during the monsoon.', 'বর্ষায় জল দূষিত হতে পারে।', 1, 'না হলে বর্ষার জন্য আলাদা পরামর্শের দরকার নেই'],
    ['Boiling makes water safer to drink.', 'ফোটালে জল পান করার পক্ষে নিরাপদ হয়।', 1, 'পরামর্শের ভিত্তিই এটা'],
    ['People do not drink water in other seasons.', 'অন্য ঋতুতে মানুষ জল খায় না।', 0, 'অযৌক্তিক — অপ্রাসঙ্গিক']]],
  ['A newspaper has raised its price by ₹2.', 'একটি সংবাদপত্র দাম ₹2 বাড়িয়েছে।', [
    ['Most readers will continue to buy the paper.', 'বেশিরভাগ পাঠক কাগজটি কিনতে থাকবেন।', 1, 'পাঠক হারানোর ভয় থাকলে দাম বাড়ানো হত না'],
    ['The cost of printing the paper has increased.', 'কাগজ ছাপার খরচ বেড়েছে।', 0, 'সম্ভাব্য কারণ, কিন্তু আবশ্যিক নয় — লাভ বাড়াতেও দাম বাড়ানো যায়'],
    ['Other newspapers will shut down.', 'অন্য সংবাদপত্রগুলো বন্ধ হয়ে যাবে।', 0, 'অপ্রাসঙ্গিক']]],
  ['Sita decided to take the train instead of the bus to Siliguri.', 'সীতা শিলিগুড়ি যেতে বাসের বদলে ট্রেন ধরার সিদ্ধান্ত নিল।', [
    ['There is a train service to Siliguri.', 'শিলিগুড়ি যাওয়ার ট্রেন আছে।', 1, 'ট্রেন না থাকলে সিদ্ধান্তই অসম্ভব'],
    ['The train suits Sita better than the bus in some way.', 'কোনো দিক থেকে ট্রেন সীতার পক্ষে বাসের চেয়ে সুবিধাজনক।', 1, 'বেছে নেওয়া মানেই সুবিধা বেশি মনে হওয়া'],
    ['Buses to Siliguri are unsafe.', 'শিলিগুড়ির বাস অনিরাপদ।', 0, 'কারণ সময়/আরাম/খরচ যা-কিছু হতে পারে — "অনিরাপদ" আবশ্যিক নয়']]],
  ['The coach asked the players to practise one extra hour daily before the final.', 'ফাইনালের আগে কোচ খেলোয়াড়দের রোজ এক ঘণ্টা বেশি অনুশীলন করতে বললেন।', [
    ['Extra practice will improve the team’s performance.', 'বাড়তি অনুশীলনে দলের পারফরম্যান্স ভালো হবে।', 1, 'না হলে বাড়তি অনুশীলন কেন?'],
    ['The team will certainly win the final.', 'দল নিশ্চয়ই ফাইনাল জিতবে।', 0, '"নিশ্চয়ই" — চরম; প্রস্তুতি মানে জয় নিশ্চিত নয়'],
    ['The players are physically able to practise more.', 'খেলোয়াড়রা শারীরিকভাবে বেশি অনুশীলন করতে সক্ষম।', 1, 'অক্ষম হলে নির্দেশ অর্থহীন']]],
  ['Due to a shortage of teachers, retired teachers will be re-employed on contract.', 'শিক্ষকের অভাবে অবসরপ্রাপ্ত শিক্ষকদের চুক্তিতে আবার নিয়োগ করা হবে।', [
    ['Retired teachers are willing to work on contract.', 'অবসরপ্রাপ্ত শিক্ষকরা চুক্তিতে কাজ করতে রাজি।', 1, 'রাজি না হলে পরিকল্পনা ব্যর্থ'],
    ['Retired teachers can still teach effectively.', 'অবসরপ্রাপ্ত শিক্ষকরা এখনও ভালো পড়াতে পারেন।', 1, 'না পারলে তাদের নেওয়ার মানে নেই'],
    ['No young person wants to become a teacher.', 'কোনো তরুণ শিক্ষক হতে চায় না।', 0, '"অভাব" মানে "কেউ নেই" নয় — চরম']]],
  ['This year, tickets for the cricket match will be sold only online.', 'এ বছর ক্রিকেট ম্যাচের টিকিট শুধু অনলাইনে বিক্রি হবে।', [
    ['Most buyers can book tickets online.', 'বেশিরভাগ ক্রেতা অনলাইনে টিকিট কাটতে পারবেন।', 1, 'না পারলে শুধু-অনলাইন বিক্রি অচল'],
    ['Online sale will reduce crowding at ticket counters.', 'অনলাইন বিক্রিতে কাউন্টারের ভিড় কমবে।', 0, 'সম্ভাব্য সুবিধা, কিন্তু সিদ্ধান্তের জন্য আবশ্যিক অনুমান নয়'],
    ['Nobody will come to watch the match.', 'কেউ ম্যাচ দেখতে আসবে না।', 0, 'statement-এর উদ্দেশ্যের বিরোধী']]],
  ['An agriculture officer advised a farmer to use drip irrigation.', 'কৃষি আধিকারিক এক কৃষককে ড্রিপ সেচ ব্যবহারের পরামর্শ দিলেন।', [
    ['Drip irrigation will benefit the farmer.', 'ড্রিপ সেচে কৃষকের উপকার হবে।', 1, 'উপকার না থাকলে পরামর্শ কেন?'],
    ['The farmer can arrange drip irrigation.', 'কৃষক ড্রিপ সেচের ব্যবস্থা করতে পারবেন।', 1, 'অসম্ভব জিনিসের পরামর্শ কেউ দেয় না'],
    ['The farmer has never irrigated his field.', 'কৃষক কখনো জমিতে সেচ দেননি।', 0, '"কখনো" — চরম; পদ্ধতি বদলের পরামর্শ হতে পারে']]],
  ['“Avoid using mobile phones while driving.”', '“গাড়ি চালানোর সময় মোবাইল ফোন ব্যবহার করবেন না।”', [
    ['Using a phone while driving can distract the driver.', 'চালানোর সময় ফোন ব্যবহারে মনোযোগ নষ্ট হয়।', 1, 'এই বিপদই নিষেধের কারণ'],
    ['Mobile phones are harmful in every situation.', 'মোবাইল ফোন সব অবস্থায় ক্ষতিকর।', 0, 'শুধু চালানোর সময়ের কথা — সাধারণীকরণ ভুল'],
    ['Some drivers use phones while driving.', 'কিছু চালক চালানোর সময় ফোন ব্যবহার করেন।', 1, 'কেউ না করলে সতর্কবার্তার দরকার নেই']]],
  ['The museum will be open free of charge on World Heritage Day.', 'বিশ্ব ঐতিহ্য দিবসে জাদুঘরে বিনামূল্যে প্রবেশ করা যাবে।', [
    ['On other days, visitors have to pay to enter the museum.', 'অন্য দিনগুলোতে প্রবেশমূল্য দিতে হয়।', 1, 'নইলে "বিনামূল্যে" আলাদা করে ঘোষণার মানে নেই'],
    ['Free entry will attract more visitors.', 'বিনামূল্যে প্রবেশে বেশি দর্শক আসবেন।', 1, 'এই আশাতেই ঘোষণা'],
    ['The museum earns nothing on other days.', 'অন্য দিনে জাদুঘরের কোনো আয় নেই।', 0, 'উল্টো — অন্য দিনে টিকিট আছে']]],
  ['Advertisement: “Our new soap removes 99% of germs — buy it today!”', 'বিজ্ঞাপন: “আমাদের নতুন সাবান 99% জীবাণু দূর করে — আজই কিনুন!”', [
    ['People want protection from germs.', 'মানুষ জীবাণু থেকে সুরক্ষা চায়।', 1, 'না চাইলে এই দাবিতে বিক্রি বাড়বে না'],
    ['Many people will believe the claim.', 'অনেকে এই দাবি বিশ্বাস করবেন।', 1, 'বিশ্বাস না করলে বিজ্ঞাপন কাজ করবে না'],
    ['No other soap removes germs.', 'অন্য কোনো সাবান জীবাণু দূর করে না।', 0, '"কোনো" — চরম; বিজ্ঞাপনের জন্য দরকার নেই']]],
  ['Considering the heat wave, office hours have been changed to 7 am – 1 pm.', 'তাপপ্রবাহের কারণে অফিসের সময় বদলে সকাল 7টা – দুপুর 1টা করা হয়েছে।', [
    ['Working in the afternoon heat is difficult.', 'দুপুরের গরমে কাজ করা কঠিন।', 1, 'এই কারণেই সময় এগোনো হয়েছে'],
    ['Employees can reach office by 7 am.', 'কর্মীরা সকাল 7টায় অফিস পৌঁছতে পারবেন।', 1, 'না পারলে নতুন সময় অচল'],
    ['The heat wave will continue throughout the year.', 'সারা বছর তাপপ্রবাহ চলবে।', 0, 'সাময়িক ব্যবস্থা — চরম অনুমান অপ্রয়োজনীয়']]],
  ['The teacher said: “Revise this chapter; questions from it will come in the test.”', 'শিক্ষক বললেন: “এই অধ্যায়টা ঝালিয়ে নাও; পরীক্ষায় এখান থেকে প্রশ্ন আসবে।”', [
    ['Revision helps in answering questions.', 'ঝালিয়ে নিলে প্রশ্নের উত্তর দিতে সুবিধা হয়।', 1, 'না হলে ঝালাতে বলার কারণ নেই'],
    ['Students will take the teacher’s advice.', 'ছাত্ররা শিক্ষকের কথা শুনবে।', 1, 'কেউ না শুনলে বলার মানে থাকে না'],
    ['All questions in the test will come from this chapter only.', 'পরীক্ষার সব প্রশ্ন শুধু এই অধ্যায় থেকেই আসবে।', 0, '"questions from it will come" — সব প্রশ্ন নয়']]],
  ['The municipal corporation has decided to plant one lakh trees along city roads.', 'পৌরনিগম শহরের রাস্তার ধারে এক লক্ষ গাছ লাগানোর সিদ্ধান্ত নিয়েছে।', [
    ['The city needs more green cover.', 'শহরে আরও সবুজ দরকার।', 1, 'প্রয়োজন থেকেই সিদ্ধান্ত'],
    ['Trees can grow along city roads.', 'শহরের রাস্তার ধারে গাছ বাঁচতে পারে।', 1, 'না বাঁচলে লাগানো অর্থহীন'],
    ['There are no trees in the city at present.', 'এখন শহরে কোনো গাছই নেই।', 0, '"কোনো" — চরম; আরও গাছ মানেই শূন্য থেকে শুরু নয়']]],
  ['“Book Tatkal tickets early, as seats fill up within minutes.”', '“তৎকাল টিকিট তাড়াতাড়ি কাটুন, কারণ কয়েক মিনিটেই আসন ভরে যায়।”', [
    ['Demand for Tatkal tickets is high.', 'তৎকাল টিকিটের চাহিদা বেশি।', 1, 'তাই মিনিটেই ভরে যায়'],
    ['Booking early improves the chance of getting a seat.', 'আগে কাটলে আসন পাওয়ার সম্ভাবনা বাড়ে।', 1, 'পরামর্শের ভিত্তিই এটা'],
    ['Tatkal tickets are free.', 'তৎকাল টিকিট বিনামূল্যে।', 0, 'অপ্রাসঙ্গিক ও ভিত্তিহীন']]],
  ['The Election Commission has attached VVPAT machines to EVMs.', 'নির্বাচন কমিশন EVM-এর সাথে VVPAT যন্ত্র জুড়েছে।', [
    ['VVPAT will increase voters’ trust in the voting process.', 'VVPAT ভোটপ্রক্রিয়ায় ভোটারদের আস্থা বাড়াবে।', 1, 'স্বচ্ছতা বাড়ানোই উদ্দেশ্য'],
    ['EVMs never work properly.', 'EVM কখনো ঠিকমতো কাজ করে না।', 0, '"কখনো" — চরম; তাহলে EVM-ই বাদ যেত'],
    ['Voters can check the VVPAT slip.', 'ভোটাররা VVPAT স্লিপ দেখে মিলিয়ে নিতে পারেন।', 1, 'না পারলে যন্ত্রের উদ্দেশ্য পূরণ হয় না']]],
  ['“Children should be taught first aid in schools.”', '“স্কুলে শিশুদের প্রাথমিক চিকিৎসা শেখানো উচিত।”', [
    ['First-aid knowledge is useful.', 'প্রাথমিক চিকিৎসার জ্ঞান কাজের।', 1, 'অকাজের জিনিস শেখানোর প্রস্তাব কেউ দেয় না'],
    ['Children are able to learn first aid.', 'শিশুরা প্রাথমিক চিকিৎসা শিখতে পারে।', 1, 'না পারলে প্রস্তাব অর্থহীন'],
    ['Doctors are not available anywhere.', 'কোথাও ডাক্তার পাওয়া যায় না।', 0, 'চরম ও ভিত্তিহীন — প্রাথমিক চিকিৎসা ডাক্তারের বিকল্প নয়']]],
  ['The government has asked citizens to link their bank accounts with Aadhaar.', 'সরকার নাগরিকদের ব্যাংক অ্যাকাউন্ট আধারের সাথে যুক্ত করতে বলেছে।', [
    ['Linking will serve some useful purpose for the government.', 'সংযুক্তিতে সরকারের কোনো কাজের উদ্দেশ্য পূরণ হবে।', 1, 'উদ্দেশ্য ছাড়া এমন নির্দেশ হয় না'],
    ['Most citizens have Aadhaar numbers.', 'বেশিরভাগ নাগরিকের আধার নম্বর আছে।', 1, 'না থাকলে নির্দেশ মানাই অসম্ভব'],
    ['All bank accounts are fake.', 'সব ব্যাংক অ্যাকাউন্ট ভুয়ো।', 0, 'চরম ও ভিত্তিহীন']]],
  ['Because the chairman is ill, the board meeting has been postponed.', 'চেয়ারম্যান অসুস্থ বলে বোর্ড মিটিং পিছিয়ে দেওয়া হয়েছে।', [
    ['The chairman’s presence is important for the meeting.', 'মিটিংয়ে চেয়ারম্যানের উপস্থিতি জরুরি।', 1, 'না হলে তাঁর অসুস্থতায় মিটিং পেছাত না'],
    ['The chairman is expected to recover.', 'চেয়ারম্যান সেরে উঠবেন বলে আশা করা হচ্ছে।', 1, '"postponed" (বাতিল নয়) — পরে হবে, অর্থাৎ সুস্থ হওয়ার আশা'],
    ['The other board members are also ill.', 'বোর্ডের অন্য সদস্যরাও অসুস্থ।', 0, 'statement-এ শুধু চেয়ারম্যানের কথা']]],
  ['“Use public transport to reduce air pollution in the city.”', '“শহরের বায়ুদূষণ কমাতে গণপরিবহন ব্যবহার করুন।”', [
    ['Private vehicles add to air pollution.', 'ব্যক্তিগত গাড়ি বায়ুদূষণ বাড়ায়।', 1, 'এই যোগসূত্রই আবেদনের ভিত্তি'],
    ['Public transport is available in the city.', 'শহরে গণপরিবহন আছে।', 1, 'না থাকলে ব্যবহার করতে বলা অর্থহীন'],
    ['Public transport causes no pollution at all.', 'গণপরিবহন একদমই দূষণ করে না।', 0, 'তুলনায় কম — "একদমই না" চরম']]],
];

// ================================================================ BANK 2: statement & conclusions
const CON = [
  ['The number of candidates appearing for the SSC examination has risen every year for the last five years.', 'গত পাঁচ বছর ধরে প্রতি বছর SSC পরীক্ষার্থীর সংখ্যা বেড়েছে।', [
    ['The SSC examination is popular among job seekers.', 'চাকরিপ্রার্থীদের মধ্যে SSC পরীক্ষা জনপ্রিয়।', 1, 'প্রতি বছর পরীক্ষার্থী বাড়া জনপ্রিয়তারই প্রমাণ'],
    ['The number will certainly rise next year too.', 'পরের বছরও সংখ্যাটা নিশ্চয়ই বাড়বে।', 0, 'অতীত প্রবণতা ভবিষ্যতের নিশ্চয়তা দেয় না'],
    ['Vacancies in SSC have been reduced.', 'SSC-তে শূন্যপদ কমানো হয়েছে।', 0, 'শূন্যপদের কোনো তথ্য নেই']]],
  ['All trains from Howrah to Delhi were cancelled today due to dense fog.', 'ঘন কুয়াশার জন্য আজ হাওড়া থেকে দিল্লির সব ট্রেন বাতিল হয়েছে।', [
    ['Dense fog can disrupt train services.', 'ঘন কুয়াশায় ট্রেন চলাচল ব্যাহত হতে পারে।', 1, 'statement নিজেই কুয়াশাকে কারণ বলেছে'],
    ['Nobody travelled from Howrah to Delhi today.', 'আজ কেউ হাওড়া থেকে দিল্লি যায়নি।', 0, 'বিমান/সড়ক পথ থাকতে পারে — চরম সিদ্ধান্ত'],
    ['Trains will run normally tomorrow.', 'কাল ট্রেন স্বাভাবিকভাবে চলবে।', 0, 'আগামীকালের কোনো তথ্য নেই']]],
  ['Ramesh is the tallest of the 40 boys in his class.', 'ক্লাসের 40 জন ছেলের মধ্যে রমেশ সবচেয়ে লম্বা।', [
    ['Ramesh is taller than each of the other 39 boys of his class.', 'রমেশ ক্লাসের বাকি 39 জন ছেলের প্রত্যেকের চেয়ে লম্বা।', 1, '"সবচেয়ে লম্বা"-র সরাসরি অর্থ'],
    ['Ramesh is the tallest student of his school.', 'রমেশ স্কুলের সবচেয়ে লম্বা ছাত্র।', 0, 'তথ্য শুধু ক্লাসের — স্কুলে সাধারণীকরণ চলে না'],
    ['Ramesh is the best player of basketball in his class.', 'রমেশ ক্লাসের সেরা বাস্কেটবল খেলোয়াড়।', 0, 'উচ্চতা থেকে দক্ষতা অনুমান করা যায় না']]],
  ['Only graduates can apply for this post. Mita has applied for it.', 'এই পদে শুধু স্নাতকরাই আবেদন করতে পারেন। মিতা আবেদন করেছেন।', [
    ['Mita is a graduate.', 'মিতা স্নাতক।', 1, 'যোগ্য না হলে আবেদন করতে পারতেন না'],
    ['Mita will get the post.', 'মিতা পদটি পাবেন।', 0, 'আবেদন মানেই নির্বাচন নয়'],
    ['Mita is a post-graduate.', 'মিতা স্নাতকোত্তর।', 0, 'স্নাতক জানা, স্নাতকোত্তর কিনা জানা নেই']]],
  ['Vegetable prices go up every year during the monsoon.', 'প্রতি বছর বর্ষায় সবজির দাম বাড়ে।', [
    ['Vegetables are cheaper in some other part of the year than in the monsoon.', 'বছরের অন্য কোনো সময় সবজি বর্ষার চেয়ে সস্তা থাকে।', 1, 'বর্ষায় দাম "বাড়ে" — মানে অন্য সময় কম'],
    ['Vegetable prices never come down.', 'সবজির দাম কখনো কমে না।', 0, '"কখনো" — চরম; বর্ষায় বাড়া মানে অন্য সময় কম'],
    ['People stop buying vegetables during the monsoon.', 'বর্ষায় মানুষ সবজি কেনা বন্ধ করে দেয়।', 0, 'দাম বাড়া মানে কেনা বন্ধ নয়']]],
  ['The museum is closed on Mondays and on national holidays.', 'জাদুঘর সোমবার ও জাতীয় ছুটির দিনে বন্ধ থাকে।', [
    ['One cannot visit the museum on a Monday.', 'সোমবার জাদুঘরে যাওয়া যায় না।', 1, 'সরাসরি statement থেকে'],
    ['The museum is closed on Sundays.', 'রবিবার জাদুঘর বন্ধ থাকে।', 0, 'রবিবারের কথা নেই'],
    ['The museum remains closed on 26 January.', '26 জানুয়ারি জাদুঘর বন্ধ থাকে।', 1, '26 জানুয়ারি জাতীয় ছুটি, তাই বন্ধ']]],
  ['Of the 50 students in the class, 30 are girls.', 'ক্লাসের 50 জন ছাত্রছাত্রীর মধ্যে 30 জন মেয়ে।', [
    ['There are 20 boys in the class.', 'ক্লাসে 20 জন ছেলে।', 1, '50 − 30 = 20'],
    ['Girls are better at studies than boys.', 'মেয়েরা পড়াশোনায় ছেলেদের চেয়ে ভালো।', 0, 'সংখ্যা থেকে যোগ্যতা বোঝা যায় না'],
    ['Girls form the majority of the class.', 'ক্লাসে মেয়েরা সংখ্যাগরিষ্ঠ।', 1, '30 > 25 (অর্ধেকের বেশি)']]],
  ['Every member of the team is above 18 years of age. Arun is 17.', 'দলের প্রত্যেক সদস্যের বয়স 18-র বেশি। অরুণের বয়স 17।', [
    ['Arun is not a member of the team.', 'অরুণ দলের সদস্য নয়।', 1, '17 বছর বয়সী কেউ সদস্য হতে পারে না'],
    ['Arun will join the team next year.', 'অরুণ পরের বছর দলে যোগ দেবে।', 0, 'ভবিষ্যতের কোনো তথ্য নেই'],
    ['Arun is younger than every member of the team.', 'অরুণ দলের প্রত্যেক সদস্যের চেয়ে ছোট।', 1, 'সবাই 18-র বেশি, অরুণ 17']]],
  ['The new flyover has cut travel time between the two areas by half.', 'নতুন উড়ালপুল দুই এলাকার মধ্যে যাতায়াতের সময় অর্ধেক করেছে।', [
    ['Travel between the two areas is quicker now.', 'এখন দুই এলাকার যাতায়াত দ্রুততর।', 1, 'সময় অর্ধেক মানেই দ্রুত'],
    ['The flyover was very expensive.', 'উড়ালপুলটি খুব ব্যয়বহুল ছিল।', 0, 'খরচের তথ্য নেই'],
    ['Accidents have increased on the flyover.', 'উড়ালপুলে দুর্ঘটনা বেড়েছে।', 0, 'দুর্ঘটনার তথ্য নেই']]],
  ['The literacy rate of a state rose from 68% to 77% in ten years.', 'দশ বছরে এক রাজ্যের সাক্ষরতার হার 68% থেকে বেড়ে 77% হয়েছে।', [
    ['A larger share of the state’s people can read and write now.', 'এখন রাজ্যের বেশি অংশের মানুষ লিখতে-পড়তে পারেন।', 1, 'হার বাড়া মানেই অনুপাত বাড়া'],
    ['Every person in the state is literate now.', 'এখন রাজ্যের প্রত্যেকে সাক্ষর।', 0, '77% ≠ 100%'],
    ['The population of the state has fallen.', 'রাজ্যের জনসংখ্যা কমেছে।', 0, 'জনসংখ্যার তথ্য নেই']]],
  ['This medicine should be taken only after food.', 'এই ওষুধ শুধু খাওয়ার পরে খেতে হবে।', [
    ['Taking it on an empty stomach is not advised.', 'খালি পেটে এটা খাওয়া উচিত নয়।', 1, '"only after food"-এর সরাসরি অর্থ'],
    ['The medicine tastes bitter.', 'ওষুধটা তেতো।', 0, 'স্বাদের কোনো তথ্য নেই'],
    ['The medicine is meant for stomach problems.', 'ওষুধটা পেটের রোগের জন্য।', 0, 'রোগের তথ্য নেই']]],
  ['In a one-day match, India scored 280 runs and Australia, batting second, were all out for 250.', 'একদিনের ম্যাচে ভারত 280 রান করে; পরে ব্যাট করে অস্ট্রেলিয়া 250 রানে অল আউট হয়।', [
    ['India won the match.', 'ভারত ম্যাচ জিতেছে।', 1, 'তাড়া করা দল কম রানে অল আউট'],
    ['India won by 30 runs.', 'ভারত 30 রানে জিতেছে।', 1, '280 − 250 = 30'],
    ['Australia’s fielding was poor.', 'অস্ট্রেলিয়ার ফিল্ডিং খারাপ ছিল।', 0, 'ফিল্ডিংয়ের তথ্য নেই']]],
  ['Most of the people who attended the seminar were teachers.', 'সেমিনারে যাঁরা এসেছিলেন তাঁদের বেশিরভাগ শিক্ষক।', [
    ['At least some teachers attended the seminar.', 'অন্তত কিছু শিক্ষক সেমিনারে এসেছিলেন।', 1, '"বেশিরভাগ শিক্ষক" মানে অন্তত কিছু শিক্ষক'],
    ['All the teachers of the city attended the seminar.', 'শহরের সব শিক্ষক সেমিনারে এসেছিলেন।', 0, 'শহরের শিক্ষকদের কোনো তথ্য নেই'],
    ['The seminar was on education.', 'সেমিনারের বিষয় ছিল শিক্ষা।', 0, 'শ্রোতা থেকে বিষয় নিশ্চিত হয় না']]],
  ['A bus leaves Kolkata at 8 am and takes 2 hours to reach Durgapur.', 'একটি বাস সকাল 8টায় কলকাতা ছাড়ে এবং দুর্গাপুর পৌঁছতে 2 ঘণ্টা লাগে।', [
    ['Without delay, the bus reaches Durgapur at about 10 am.', 'দেরি না হলে বাস প্রায় 10টায় দুর্গাপুর পৌঁছয়।', 1, '8 + 2 = 10'],
    ['The bus always runs late.', 'বাস সবসময় দেরিতে চলে।', 0, 'ভিত্তিহীন'],
    ['There is no train to Durgapur.', 'দুর্গাপুরে ট্রেন যায় না।', 0, 'ট্রেনের কোনো তথ্য নেই']]],
  ['Smoking in public places is a punishable offence.', 'প্রকাশ্য স্থানে ধূমপান দণ্ডনীয় অপরাধ।', [
    ['A person smoking on a railway platform can be punished.', 'রেল প্ল্যাটফর্মে ধূমপান করলে শাস্তি হতে পারে।', 1, 'প্ল্যাটফর্ম প্রকাশ্য স্থান'],
    ['Smoking at home is punishable.', 'বাড়িতে ধূমপান দণ্ডনীয়।', 0, 'বাড়ি প্রকাশ্য স্থান নয়'],
    ['Nobody smokes in public places.', 'প্রকাশ্য স্থানে কেউ ধূমপান করে না।', 0, 'আইন থাকা মানেই সবাই মানে না']]],
  ['All candidates scoring above 60% have been called for interview. Neha scored 72%.', '60%-এর বেশি পাওয়া সবাইকে ইন্টারভিউতে ডাকা হয়েছে। নেহা পেয়েছে 72%।', [
    ['Neha has been called for interview.', 'নেহাকে ইন্টারভিউতে ডাকা হয়েছে।', 1, '72 > 60'],
    ['Neha will be selected.', 'নেহা নির্বাচিত হবে।', 0, 'ইন্টারভিউ মানেই নির্বাচন নয়'],
    ['A candidate who scored 55% has been called too.', '55% পাওয়া একজনকেও ডাকা হয়েছে।', 0, 'নিয়ম শুধু 60%-এর বেশিদের কথা বলে; 55% সম্পর্কে নিশ্চিত কিছু নেই']]],
  ['The price of petrol was raised twice this month.', 'এ মাসে দুবার পেট্রোলের দাম বেড়েছে।', [
    ['Petrol costs more now than at the start of the month.', 'মাসের শুরুর চেয়ে এখন পেট্রোলের দাম বেশি।', 1, 'দুবার বৃদ্ধি'],
    ['People will stop using cars.', 'মানুষ গাড়ি চালানো বন্ধ করবে।', 0, 'চরম সিদ্ধান্ত'],
    ['The price of diesel was also raised.', 'ডিজেলের দামও বেড়েছে।', 0, 'ডিজেলের তথ্য নেই']]],
  ['No student who failed in Maths has been promoted. Raju has been promoted.', 'অঙ্কে ফেল করা কোনো ছাত্রকে প্রমোশন দেওয়া হয়নি। রাজু প্রমোশন পেয়েছে।', [
    ['Raju did not fail in Maths.', 'রাজু অঙ্কে ফেল করেনি।', 1, 'ফেল করলে প্রমোশন পেত না'],
    ['Raju passed in all subjects.', 'রাজু সব বিষয়ে পাস করেছে।', 0, 'শুধু অঙ্কের নিয়ম জানা'],
    ['Raju scored the highest marks in Maths.', 'রাজু অঙ্কে সর্বোচ্চ নম্বর পেয়েছে।', 0, 'পাস করা মানে সর্বোচ্চ নয়']]],
  ['The river has crossed the danger mark at three places.', 'নদীর জল তিনটি জায়গায় বিপদসীমা পেরিয়েছে।', [
    ['There is a risk of flooding near these places.', 'এই জায়গাগুলোর কাছে বন্যার ঝুঁকি আছে।', 1, '"বিপদসীমা" পেরোনোর মানেই এই ঝুঁকি'],
    ['The whole state is flooded.', 'পুরো রাজ্য বন্যায় ডুবেছে।', 0, 'তিনটি জায়গা থেকে পুরো রাজ্য — চরম'],
    ['It has not rained at all this year.', 'এ বছর একদম বৃষ্টি হয়নি।', 0, 'statement-এর সাথে বেমানান']]],
  ['Mohan earns more than Sohan, and Sohan earns more than Rohan.', 'মোহন সোহনের চেয়ে বেশি আয় করে, সোহন রোহনের চেয়ে বেশি।', [
    ['Mohan earns more than Rohan.', 'মোহন রোহনের চেয়ে বেশি আয় করে।', 1, 'M > S > R'],
    ['Rohan earns the least of the three.', 'তিনজনের মধ্যে রোহনের আয় সবচেয়ে কম।', 1, 'M > S > R'],
    ['Sohan earns twice as much as Rohan.', 'সোহন রোহনের দ্বিগুণ আয় করে।', 0, 'কত গুণ তা জানা নেই']]],
  ['The factory has been closed for three months because of a strike.', 'ধর্মঘটের কারণে কারখানা তিন মাস বন্ধ।', [
    ['The factory produced nothing in these three months.', 'এই তিন মাসে কারখানায় কোনো উৎপাদন হয়নি।', 1, 'বন্ধ কারখানায় উৎপাদন হয় না'],
    ['All the workers will lose their jobs.', 'সব শ্রমিক চাকরি হারাবেন।', 0, 'ভবিষ্যতের কোনো তথ্য নেই'],
    ['The strike was illegal.', 'ধর্মঘট বেআইনি ছিল।', 0, 'বৈধতার তথ্য নেই']]],
  ['Every year more tourists visit Darjeeling in summer than in winter.', 'প্রতি বছর দার্জিলিংয়ে শীতের চেয়ে গ্রীষ্মে বেশি পর্যটক যান।', [
    ['Darjeeling is a popular summer destination.', 'দার্জিলিং গ্রীষ্মের জনপ্রিয় গন্তব্য।', 1, 'গ্রীষ্মে বেশি পর্যটক'],
    ['No tourist visits Darjeeling in winter.', 'শীতে কোনো পর্যটক দার্জিলিং যান না।', 0, '"কম" মানে "শূন্য" নয়'],
    ['Darjeeling is hotter in winter than in summer.', 'শীতে দার্জিলিং গ্রীষ্মের চেয়ে গরম।', 0, 'তাপমাত্রার তথ্য নেই, আর অবাস্তব']]],
  ['A healthy diet and regular exercise reduce the risk of heart disease.', 'স্বাস্থ্যকর খাদ্য ও নিয়মিত ব্যায়াম হৃদরোগের ঝুঁকি কমায়।', [
    ['Exercise alone is enough to prevent heart disease.', 'শুধু ব্যায়ামেই হৃদরোগ আটকানো যায়।', 0, '"কমায়" — "আটকায়" নয়, আর খাদ্যও যুক্ত'],
    ['Heart disease is caused only by a poor diet.', 'হৃদরোগের একমাত্র কারণ খারাপ খাদ্য।', 0, '"একমাত্র" — চরম'],
    ['People who follow a healthy diet and exercise regularly are less likely to get heart disease.', 'যারা স্বাস্থ্যকর খাদ্য খান ও নিয়মিত ব্যায়াম করেন তাদের হৃদরোগের সম্ভাবনা কম।', 1, '"ঝুঁকি কমায়"-এর সরাসরি অর্থ']]],
  ['The shop is open from 10 am to 8 pm on all days except Sunday.', 'দোকান রবিবার ছাড়া প্রতিদিন সকাল 10টা থেকে রাত 8টা খোলা।', [
    ['The shop is closed on Sundays.', 'রবিবার দোকান বন্ধ।', 1, '"except Sunday"'],
    ['One can shop there at 9 pm on a Monday.', 'সোমবার রাত 9টায় সেখানে কেনাকাটা করা যায়।', 0, '8টায় বন্ধ হয়'],
    ['The shop is open at 11 am on a Friday.', 'শুক্রবার সকাল 11টায় দোকান খোলা।', 1, 'শুক্রবার, সময়ের মধ্যে']]],
  ['In the last election, voter turnout in the district was 82%.', 'গত নির্বাচনে জেলায় ভোটদানের হার ছিল 82%।', [
    ['18% of the registered voters did not vote.', 'নথিভুক্ত ভোটারদের 18% ভোট দেননি।', 1, '100 − 82 = 18'],
    ['The ruling party won in the district.', 'জেলায় শাসক দল জিতেছে।', 0, 'ফলের তথ্য নেই'],
    ['Voters of this district are more aware than those of other districts.', 'এই জেলার ভোটাররা অন্য জেলার চেয়ে বেশি সচেতন।', 0, 'অন্য জেলার তথ্য নেই']]],
  ['The scheme is open only to farmers who own less than 2 hectares of land.', 'প্রকল্পটি শুধু 2 হেক্টরের কম জমির মালিক কৃষকদের জন্য।', [
    ['A farmer owning 5 hectares cannot benefit from the scheme.', '5 হেক্টর জমির মালিক কৃষক এই প্রকল্পের সুবিধা পাবেন না।', 1, '5 ≥ 2'],
    ['All small farmers have joined the scheme.', 'সব ছোট কৃষক প্রকল্পে যোগ দিয়েছেন।', 0, 'যোগ্য মানেই যোগ দিয়েছেন নয়'],
    ['The scheme is meant for large landowners.', 'প্রকল্পটি বড় জমির মালিকদের জন্য।', 0, 'statement-এর উল্টো']]],
  ['The doctor advised Rina to walk for 30 minutes daily.', 'ডাক্তার রিনাকে রোজ 30 মিনিট হাঁটার পরামর্শ দিলেন।', [
    ['The doctor thinks walking will benefit Rina.', 'ডাক্তার মনে করেন হাঁটা রিনার উপকার করবে।', 1, 'নইলে পরামর্শ দিতেন না'],
    ['Rina is seriously ill.', 'রিনা গুরুতর অসুস্থ।', 0, 'হাঁটার পরামর্শ সুস্থ মানুষকেও দেওয়া হয়'],
    ['Rina never walks.', 'রিনা কখনো হাঁটে না।', 0, '"কখনো" — ভিত্তিহীন']]],
  ['This week gold prices rose sharply while silver prices fell.', 'এই সপ্তাহে সোনার দাম অনেক বেড়েছে, অথচ রুপোর দাম কমেছে।', [
    ['Gold and silver prices do not always move in the same direction.', 'সোনা ও রুপোর দাম সবসময় একই দিকে চলে না।', 1, 'এই সপ্তাহেই উল্টো দিকে চলেছে'],
    ['People sold all their gold this week.', 'মানুষ এ সপ্তাহে সব সোনা বেচে দিয়েছে।', 0, 'ভিত্তিহীন'],
    ['Silver prices will rise next week.', 'পরের সপ্তাহে রুপোর দাম বাড়বে।', 0, 'ভবিষ্যৎ অজানা']]],
  ['Anil is older than Bimal but younger than Chandan.', 'অনিল বিমলের চেয়ে বড়, কিন্তু চন্দনের চেয়ে ছোট।', [
    ['Chandan is the oldest of the three.', 'তিনজনের মধ্যে চন্দন সবচেয়ে বড়।', 1, 'C > A > B'],
    ['Bimal is the youngest of the three.', 'তিনজনের মধ্যে বিমল সবচেয়ে ছোট।', 1, 'C > A > B'],
    ['Anil is two years older than Bimal.', 'অনিল বিমলের চেয়ে দুই বছরের বড়।', 0, 'পার্থক্য কত জানা নেই']]],
  ['This year the company’s sales increased but its profit decreased.', 'এ বছর কোম্পানির বিক্রি বেড়েছে কিন্তু লাভ কমেছে।', [
    ['Higher sales do not always mean higher profit.', 'বেশি বিক্রি মানেই সবসময় বেশি লাভ নয়।', 1, 'এ বছরই তার উদাহরণ'],
    ['The company is going to close down.', 'কোম্পানি বন্ধ হয়ে যাবে।', 0, 'লাভ কমা মানে বন্ধ নয়'],
    ['Sales will fall next year.', 'পরের বছর বিক্রি কমবে।', 0, 'ভবিষ্যৎ অজানা']]],
  ['Only passengers with a valid ticket are allowed on the platform.', 'শুধু বৈধ টিকিটধারী যাত্রীরাই প্ল্যাটফর্মে ঢুকতে পারেন।', [
    ['A person without a valid ticket is not allowed on the platform.', 'বৈধ টিকিট ছাড়া কেউ প্ল্যাটফর্মে ঢুকতে পারেন না।', 1, '"only"-র সরাসরি অর্থ'],
    ['Every ticket holder will get a seat on the train.', 'প্রত্যেক টিকিটধারী ট্রেনে বসার জায়গা পাবেন।', 0, 'প্রবেশাধিকার আর আসন আলাদা'],
    ['Platform tickets are free.', 'প্ল্যাটফর্ম টিকিট বিনামূল্যে।', 0, 'দামের তথ্য নেই']]],
  ['Asha answered 18 of the 20 questions in the test correctly.', 'পরীক্ষার 20টি প্রশ্নের মধ্যে আশা 18টির সঠিক উত্তর দিয়েছে।', [
    ['Asha did not answer 2 questions correctly.', 'আশা 2টি প্রশ্নের সঠিক উত্তর দেয়নি।', 1, '20 − 18 = 2'],
    ['Asha topped the class.', 'আশা ক্লাসে প্রথম হয়েছে।', 0, 'অন্যদের নম্বর জানা নেই'],
    ['The test was easy.', 'পরীক্ষা সহজ ছিল।', 0, 'একজনের ফল থেকে কাঠিন্য বোঝা যায় না']]],
  ['In our city the metro carries more passengers daily than the buses do.', 'আমাদের শহরে বাসের চেয়ে মেট্রো রোজ বেশি যাত্রী বহন করে।', [
    ['Buses in the city carry fewer passengers daily than the metro.', 'শহরের বাস রোজ মেট্রোর চেয়ে কম যাত্রী বহন করে।', 1, 'একই তথ্য উল্টো দিক থেকে'],
    ['The metro is cheaper than the bus.', 'মেট্রো বাসের চেয়ে সস্তা।', 0, 'ভাড়ার তথ্য নেই'],
    ['Buses are not needed in the city.', 'শহরে বাসের দরকার নেই।', 0, 'কম যাত্রী মানে অপ্রয়োজনীয় নয়']]],
  ['Some birds cannot fly. The ostrich is a bird that cannot fly.', 'কিছু পাখি উড়তে পারে না। উটপাখি এমন একটি পাখি যে উড়তে পারে না।', [
    ['Not all birds can fly.', 'সব পাখি উড়তে পারে না।', 1, 'উটপাখিই প্রমাণ'],
    ['No bird can fly.', 'কোনো পাখি উড়তে পারে না।', 0, '"কিছু" থেকে "কোনো" — ভুল সাধারণীকরণ'],
    ['The ostrich is not a bird.', 'উটপাখি পাখি নয়।', 0, 'statement-এর উল্টো']]],
  ['Kolkata recorded 41 °C today, the highest temperature this year so far.', 'আজ কলকাতায় 41 °C, এ বছরের এখন পর্যন্ত সর্বোচ্চ তাপমাত্রা।', [
    ['No earlier day this year was hotter in Kolkata than today.', 'এ বছর আগের কোনো দিন কলকাতায় আজকের চেয়ে বেশি গরম ছিল না।', 1, '"সর্বোচ্চ"-র অর্থ'],
    ['Tomorrow will be hotter than today.', 'কাল আজকের চেয়ে বেশি গরম হবে।', 0, 'ভবিষ্যৎ অজানা'],
    ['Kolkata is the hottest city in India.', 'কলকাতা ভারতের সবচেয়ে গরম শহর।', 0, 'অন্য শহরের তথ্য নেই']]],
  ['Seats in the college are limited and are filled on the basis of marks.', 'কলেজে আসন সীমিত এবং নম্বরের ভিত্তিতে ভর্তি হয়।', [
    ['A student with higher marks has a better chance of admission.', 'বেশি নম্বর পাওয়া ছাত্রের ভর্তির সম্ভাবনা বেশি।', 1, 'নম্বরই মাপকাঠি'],
    ['Every applicant will get a seat.', 'প্রত্যেক আবেদনকারী আসন পাবে।', 0, '"সীমিত আসন"-এর বিরোধী'],
    ['Marks are the only thing that matters in life.', 'জীবনে নম্বরই একমাত্র জিনিস।', 0, 'অপ্রাসঙ্গিক সাধারণীকরণ']]],
  ['Ritu reached the station at 9:10 am, ten minutes after her train had left.', 'রিতু সকাল 9:10-এ স্টেশনে পৌঁছল, তার ট্রেন ছাড়ার দশ মিনিট পরে।', [
    ['Ritu’s train left at 9:00 am.', 'রিতুর ট্রেন সকাল 9:00-এ ছেড়েছিল।', 1, '9:10 − 10 মিনিট'],
    ['Ritu missed her train.', 'রিতু ট্রেন মিস করেছে।', 1, 'ট্রেন ছাড়ার পরে পৌঁছেছে'],
    ['Ritu took the next train.', 'রিতু পরের ট্রেন ধরেছে।', 0, 'পরে কী করেছে জানা নেই']]],
  ['Helmets are now compulsory for both the rider and the pillion rider.', 'এখন চালক ও পেছনের আরোহী — দুজনের জন্যই হেলমেট বাধ্যতামূলক।', [
    ['A pillion rider without a helmet is breaking the rule.', 'হেলমেট ছাড়া পেছনের আরোহী নিয়ম ভাঙছেন।', 1, 'নিয়ম দুজনের জন্যই'],
    ['Helmets are now distributed free.', 'এখন হেলমেট বিনামূল্যে দেওয়া হয়।', 0, 'তথ্য নেই'],
    ['Two-wheelers will be banned.', 'দুচাকা নিষিদ্ধ হবে।', 0, 'ভিত্তিহীন']]],
  ['The meeting has been postponed to next week.', 'মিটিং পরের সপ্তাহে পিছিয়ে দেওয়া হয়েছে।', [
    ['The meeting will not be held on the originally fixed date.', 'মূল নির্ধারিত দিনে মিটিং হবে না।', 1, '"postponed"-এর অর্থ'],
    ['The meeting has been cancelled for ever.', 'মিটিং চিরতরে বাতিল।', 0, 'পেছানো ≠ বাতিল'],
    ['The agenda of the meeting has changed.', 'মিটিংয়ের আলোচ্যসূচি বদলেছে।', 0, 'তথ্য নেই']]],
  ['All the members of the club are doctors. Some doctors are surgeons.', 'ক্লাবের সব সদস্য ডাক্তার। কিছু ডাক্তার সার্জন।', [
    ['Some members of the club are surgeons.', 'ক্লাবের কিছু সদস্য সার্জন।', 0, 'যে ডাক্তাররা সার্জন তারা ক্লাবের বাইরেও থাকতে পারেন'],
    ['No member of the club is an engineer who is not a doctor.', 'ক্লাবের এমন কোনো সদস্য নেই যিনি ডাক্তার নন।', 1, 'সব সদস্য ডাক্তার'],
    ['Every doctor is a member of the club.', 'প্রত্যেক ডাক্তার ক্লাবের সদস্য।', 0, 'All উল্টে লেখা যায় না']]],
];

// ================================================================ BANK 3: passages → inference (5-way)
const INF5 = ['Definitely true', 'Probably true', 'Data inadequate', 'Probably false', 'Definitely false'];
const INF5B = { 'Definitely true': 'নিশ্চিত সত্য', 'Probably true': 'সম্ভবত সত্য', 'Data inadequate': 'তথ্য অপর্যাপ্ত', 'Probably false': 'সম্ভবত মিথ্যা', 'Definitely false': 'নিশ্চিত মিথ্যা' };
const PSG = [
  ['In the last five years, the number of two-wheelers in a city has doubled, while the length of its roads has grown by only 10%. Traffic jams in office hours have become common. The city does not have a metro yet.', 'গত পাঁচ বছরে এক শহরে দুচাকার সংখ্যা দ্বিগুণ হয়েছে, অথচ রাস্তার দৈর্ঘ্য বেড়েছে মাত্র 10%। অফিস টাইমে যানজট এখন সাধারণ ব্যাপার। শহরে এখনও মেট্রো নেই।', [
    ['Road space per vehicle in the city has decreased.', 'শহরে গাড়িপিছু রাস্তার জায়গা কমেছে।', 0, 'গাড়ি দ্বিগুণ, রাস্তা মাত্র 10% বেড়েছে — সরাসরি হিসাব'],
    ['Traffic jams in office hours were less common five years ago.', 'পাঁচ বছর আগে অফিস টাইমে যানজট কম হত।', 1, '"have become common" ইঙ্গিত দেয় আগে কম ছিল, তবে স্পষ্ট বলা নেই'],
    ['The city plans to build a metro next year.', 'শহর পরের বছর মেট্রো বানানোর পরিকল্পনা করেছে।', 2, 'পরিকল্পনার কোনো তথ্য নেই'],
    ['Public transport in the city is excellent and widely used.', 'শহরের গণপরিবহন চমৎকার ও বহুল ব্যবহৃত।', 3, 'দুচাকা দ্বিগুণ হওয়া ও মেট্রো না থাকা উল্টো ইঙ্গিত দেয়, তবে নিশ্চিত মিথ্যা বলা যায় না'],
    ['The city has a well-developed metro network.', 'শহরে উন্নত মেট্রো নেটওয়ার্ক আছে।', 4, '"does not have a metro yet" — সরাসরি বিরোধী']]],
  ['Tea production in the hills fell by 15% this year because of poor rainfall in the early months. Prices of good-quality tea at the auctions rose sharply. Most tea gardens there depend on rain rather than irrigation.', 'বছরের শুরুতে কম বৃষ্টির জন্য এ বছর পাহাড়ে চা উৎপাদন 15% কমেছে। নিলামে ভালো মানের চায়ের দাম অনেক বেড়েছে। সেখানকার বেশিরভাগ বাগান সেচ নয়, বৃষ্টির উপর নির্ভর করে।', [
    ['Rainfall affects tea production in the hills.', 'বৃষ্টিপাত পাহাড়ের চা উৎপাদনকে প্রভাবিত করে।', 0, 'কম বৃষ্টিকে উৎপাদন কমার কারণ বলা হয়েছে'],
    ['Consumers paid more for good-quality tea this year.', 'এ বছর ক্রেতাদের ভালো চায়ের জন্য বেশি দাম দিতে হয়েছে।', 1, 'নিলামের দাম বাড়া সাধারণত খুচরো দামে আসে, কিন্তু সরাসরি বলা নেই'],
    ['Tea exports to Europe increased this year.', 'এ বছর ইউরোপে চা রপ্তানি বেড়েছে।', 2, 'রপ্তানির তথ্য নেই'],
    ['Most tea gardens in the hills have large irrigation systems.', 'পাহাড়ের বেশিরভাগ বাগানে বড় সেচব্যবস্থা আছে।', 3, 'বাগানগুলো বৃষ্টিনির্ভর — তাই সম্ভবত নেই'],
    ['Tea production in the hills went up this year.', 'এ বছর পাহাড়ে চা উৎপাদন বেড়েছে।', 4, '15% কমেছে — সরাসরি বিরোধী']]],
  ['Last year a bank opened 40 branches in villages that had no bank earlier. Deposits at these branches were higher than expected, and the bank now plans to open 60 more such branches.', 'গত বছর একটি ব্যাংক এমন 40টি গ্রামে শাখা খুলেছে যেখানে আগে কোনো ব্যাংক ছিল না। এই শাখাগুলোতে আমানত প্রত্যাশার চেয়ে বেশি হয়েছে, এবং ব্যাংক এখন আরও 60টি এমন শাখা খোলার পরিকল্পনা করছে।', [
    ['These 40 villages had no bank branch before.', 'এই 40টি গ্রামে আগে কোনো ব্যাংক শাখা ছিল না।', 0, 'সরাসরি বলা আছে'],
    ['The bank considers its rural branches a success.', 'ব্যাংক গ্রামীণ শাখাগুলোকে সফল মনে করে।', 1, 'আরও শাখা খোলার পরিকল্পনা সাফল্যের ইঙ্গিত'],
    ['The bank is the largest bank in the country.', 'ব্যাংকটি দেশের বৃহত্তম ব্যাংক।', 2, 'আকারের তথ্য নেই'],
    ['Deposits at all 40 new branches were very poor.', '40টি নতুন শাখার সবগুলোতেই আমানত খুব কম ছিল।', 3, 'সামগ্রিক আমানত প্রত্যাশার বেশি — তাই সম্ভবত মিথ্যা'],
    ['The bank has decided to close all its village branches.', 'ব্যাংক সব গ্রামীণ শাখা বন্ধের সিদ্ধান্ত নিয়েছে।', 4, 'আরও শাখা খোলার পরিকল্পনার বিরোধী']]],
  ['Six months ago a state made travel in city buses free for women. Since then the number of women passengers has risen by 30%. The government pays the transport corporation for the fares it loses.', 'ছয় মাস আগে এক রাজ্য শহরের বাসে মহিলাদের যাত্রা বিনামূল্যে করেছে। তারপর থেকে মহিলা যাত্রী 30% বেড়েছে। হারানো ভাড়ার টাকা সরকার পরিবহন নিগমকে দেয়।', [
    ['Women do not pay fares in city buses of the state.', 'রাজ্যের শহরের বাসে মহিলারা ভাড়া দেন না।', 0, 'সরাসরি বলা আছে'],
    ['Free travel encouraged more women to use buses.', 'বিনামূল্যে যাত্রার জন্য বেশি মহিলা বাসে চড়ছেন।', 1, 'সময়ের মিল আছে, কিন্তু কারণ নিশ্চিতভাবে বলা নেই'],
    ['The scheme will be extended to rural buses next year.', 'পরের বছর গ্রামীণ বাসেও প্রকল্পটি চালু হবে।', 2, 'তথ্য নেই'],
    ['Men also travel free in these buses.', 'এই বাসে পুরুষরাও বিনামূল্যে যাতায়াত করেন।', 3, 'প্রকল্প মহিলাদের জন্য — তাই পুরুষদের সম্ভবত ভাড়া দিতে হয়'],
    ['The corporation now collects more fare money from women passengers.', 'নিগম এখন মহিলা যাত্রীদের কাছ থেকে বেশি ভাড়া আদায় করে।', 4, 'মহিলাদের যাত্রা বিনামূল্যে — ভাড়া আদায় শূন্য']]],
  ['All Class X students of a school appeared in the board examination and 92% passed. Of those who failed, most had attendance below 60%.', 'এক স্কুলের দশম শ্রেণির সবাই বোর্ড পরীক্ষা দিয়েছে, 92% পাস করেছে। যারা ফেল করেছে তাদের বেশিরভাগের উপস্থিতি 60%-এর কম ছিল।', [
    ['8% of the Class X students did not pass.', 'দশম শ্রেণির 8% পাস করেনি।', 0, '100 − 92 = 8'],
    ['Low attendance is linked with failing in this school.', 'এই স্কুলে কম উপস্থিতির সাথে ফেল করার যোগ আছে।', 1, 'ফেল করাদের বেশিরভাগ কম উপস্থিত — জোরালো ইঙ্গিত'],
    ['Every student with attendance below 60% failed.', '60%-এর কম উপস্থিতির প্রত্যেকে ফেল করেছে।', 2, 'কম উপস্থিত কতজন পাস করেছে তার তথ্য নেই'],
    ['Most students who failed had attendance above 90%.', 'ফেল করাদের বেশিরভাগের উপস্থিতি 90%-এর বেশি ছিল।', 4, 'বেশিরভাগের উপস্থিতি 60%-এর কম — তাই বেশিরভাগ 90%-এর বেশি হতে পারে না'],
    ['The school’s result was poor compared with most schools.', 'বেশিরভাগ স্কুলের তুলনায় এই স্কুলের ফল খারাপ।', 3, '92% পাস ভালো ফলই ইঙ্গিত করে, যদিও অন্য স্কুলের তথ্য নেই']]],
  ['The government cut the GST on a household appliance from 28% to 18%. Manufacturers passed on most of the cut to buyers, and within three months the appliance’s sales rose by 25%.', 'সরকার একটি গৃহস্থালি যন্ত্রে GST 28% থেকে কমিয়ে 18% করেছে। নির্মাতারা কমানোর বেশিরভাগটাই ক্রেতাদের দিয়েছে, আর তিন মাসে বিক্রি 25% বেড়েছে।', [
    ['Buyers pay less tax on the appliance after the cut.', 'কমানোর পরে ক্রেতারা যন্ত্রে কম কর দেন।', 0, 'হার 28% থেকে 18%'],
    ['Lower prices helped to increase sales.', 'কম দাম বিক্রি বাড়াতে সাহায্য করেছে।', 1, 'দাম কমা ও বিক্রি বাড়া একসাথে — সম্ভাব্য কারণ'],
    ['Total GST collected on the appliance fell.', 'যন্ত্রটি থেকে মোট GST আদায় কমেছে।', 2, 'হার কমেছে কিন্তু বিক্রি বেড়েছে — হিসাব করার তথ্য নেই'],
    ['Sales would have risen by 25% even without the tax cut.', 'কর না কমলেও বিক্রি 25% বাড়ত।', 3, 'দাম কমার প্রভাব ইঙ্গিত করে — সম্ভবত মিথ্যা'],
    ['Sales of the appliance fell after the tax cut.', 'কর কমানোর পরে বিক্রি কমেছে।', 4, '25% বেড়েছে — বিরোধী']]],
  ['A river-linking project will take 8 years and cost ₹40,000 crore. Environmental groups say it will submerge large forest areas. The project has not yet received environmental clearance.', 'একটি নদী-সংযোগ প্রকল্পে 8 বছর ও ₹40,000 কোটি লাগবে। পরিবেশ সংগঠনগুলো বলছে এতে বিশাল বনাঞ্চল ডুবে যাবে। প্রকল্পটি এখনও পরিবেশ ছাড়পত্র পায়নি।', [
    ['Some groups are worried about the project’s effect on forests.', 'কিছু সংগঠন বনের উপর প্রকল্পের প্রভাব নিয়ে চিন্তিত।', 0, 'সরাসরি বলা আছে'],
    ['The cost of the project may rise if it is delayed.', 'দেরি হলে প্রকল্পের খরচ বাড়তে পারে।', 1, 'বড় প্রকল্পে দেরিতে খরচ বাড়া স্বাভাবিক, তবে বলা নেই'],
    ['The project will benefit farmers in drought-hit areas.', 'প্রকল্পে খরাপ্রবণ এলাকার কৃষকেরা উপকৃত হবেন।', 2, 'উপকারের কোনো তথ্য নেই'],
    ['Construction work on the project is in full swing.', 'প্রকল্পের নির্মাণকাজ পুরোদমে চলছে।', 3, 'ছাড়পত্রই মেলেনি — তাই সম্ভবত শুরু হয়নি'],
    ['The project will be completed in two years.', 'প্রকল্পটি দুই বছরে শেষ হবে।', 4, '8 বছর লাগবে — বিরোধী']]],
  ['After a door-to-door screening drive and free medicines were introduced in a district, TB cases fell by 20%. However, cases among migrant workers did not fall.', 'এক জেলায় বাড়ি-বাড়ি পরীক্ষা ও বিনামূল্যে ওষুধ চালুর পর TB রোগী 20% কমেছে। তবে পরিযায়ী শ্রমিকদের মধ্যে রোগী কমেনি।', [
    ['The total number of TB cases in the district fell.', 'জেলায় মোট TB রোগী কমেছে।', 0, '20% কমেছে'],
    ['The drive reached migrant workers less effectively than others.', 'অভিযানটি পরিযায়ী শ্রমিকদের কাছে অন্যদের মতো কার্যকরভাবে পৌঁছয়নি।', 1, 'তাদের রোগী কমেনি — সম্ভাব্য ব্যাখ্যা'],
    ['The same drive will be started in neighbouring districts.', 'পাশের জেলাগুলোতেও একই অভিযান শুরু হবে।', 2, 'তথ্য নেই'],
    ['Free medicines played no part in the fall in cases.', 'রোগী কমায় বিনামূল্যের ওষুধের কোনো ভূমিকা নেই।', 3, 'ওষুধ চালুর পরেই রোগী কমেছে — সম্ভবত ভূমিকা আছে'],
    ['TB has been completely eliminated from the district.', 'জেলা থেকে TB পুরো নির্মূল হয়েছে।', 4, '20% কমেছে, আর পরিযায়ীদের রোগী কমেনি — নির্মূল নয়']]],
  ['Online payments in a small town grew rapidly after a telecom company began offering cheap mobile data. Small shopkeepers now display QR codes, though a few elderly residents still prefer cash.', 'এক টেলিকম সংস্থা সস্তায় মোবাইল ডেটা দেওয়া শুরুর পর এক ছোট শহরে অনলাইন পেমেন্ট দ্রুত বেড়েছে। ছোট দোকানদাররা এখন QR কোড রাখেন, যদিও কিছু বয়স্ক বাসিন্দা এখনও নগদ পছন্দ করেন।', [
    ['Some residents of the town still use cash.', 'শহরের কিছু বাসিন্দা এখনও নগদ ব্যবহার করেন।', 0, '"a few elderly residents still prefer cash"'],
    ['Cheaper mobile data helped online payments grow.', 'সস্তা ডেটা অনলাইন পেমেন্ট বাড়াতে সাহায্য করেছে।', 1, 'সময়ের মিল আছে — সম্ভাব্য কারণ'],
    ['The telecom company also gave away free smartphones.', 'টেলিকম সংস্থা বিনামূল্যে স্মার্টফোনও দিয়েছে।', 2, 'তথ্য নেই'],
    ['Small shopkeepers in the town refuse online payments.', 'শহরের ছোট দোকানদাররা অনলাইন পেমেন্ট নিতে চান না।', 3, 'তাঁরা QR কোড রাখেন — তাই সম্ভবত মিথ্যা'],
    ['Online payments in the town have decreased.', 'শহরে অনলাইন পেমেন্ট কমেছে।', 4, 'দ্রুত বেড়েছে — বিরোধী']]],
  ['A city’s air-quality index stays in the “poor” category for most of the winter. Studies show that vehicle smoke and road dust are the two biggest sources of this pollution. In summer and the monsoon the air is much cleaner.', 'এক শহরের বায়ুমান সূচক শীতের বেশিরভাগ সময় "খারাপ" থাকে। সমীক্ষা বলছে গাড়ির ধোঁয়া আর রাস্তার ধুলো এই দূষণের সবচেয়ে বড় দুটি উৎস। গ্রীষ্ম ও বর্ষায় বাতাস অনেক পরিষ্কার থাকে।', [
    ['Air quality in the city changes with the season.', 'শহরের বায়ুমান ঋতু অনুযায়ী বদলায়।', 0, 'শীতে খারাপ, গ্রীষ্ম-বর্ষায় পরিষ্কার'],
    ['Reducing vehicle smoke would improve winter air quality.', 'গাড়ির ধোঁয়া কমালে শীতের বায়ুমান ভালো হবে।', 1, 'সবচেয়ে বড় উৎস কমালে উন্নতি প্রত্যাশিত, তবে নিশ্চিত বলা নেই'],
    ['The city has the worst air in the country.', 'দেশে এই শহরের বাতাসই সবচেয়ে খারাপ।', 2, 'অন্য শহরের তথ্য নেই'],
    ['Factories are the largest source of the city’s air pollution.', 'কারখানাই শহরের বায়ুদূষণের সবচেয়ে বড় উৎস।', 3, 'বড় দুটি উৎস গাড়ি ও ধুলো — তাই সম্ভবত মিথ্যা (কারখানার নির্দিষ্ট তথ্য নেই)'],
    ['The air in the city is cleaner in winter than in the monsoon.', 'শহরে বর্ষার চেয়ে শীতে বাতাস বেশি পরিষ্কার।', 4, 'উল্টো বলা আছে']]],
];

// ================================================================ BANK 4: assertion–reason
const ARO = [
  'Both A and R are true and R is the correct explanation of A',
  'Both A and R are true but R is not the correct explanation of A',
  'A is true but R is false',
  'A is false but R is true',
];
const AR = [
  ['The Sun appears to rise in the east.', 'পূর্ব দিকে সূর্যোদয় দেখা যায়।', 'The Earth rotates from west to east.', 'পৃথিবী পশ্চিম থেকে পূর্বে আবর্তন করে।', 0, 'পৃথিবী পশ্চিম→পূর্ব ঘোরে বলেই সূর্যকে পূর্বে উঠতে দেখি'],
  ['Ice floats on water.', 'বরফ জলে ভাসে।', 'Ice is less dense than water.', 'বরফের ঘনত্ব জলের চেয়ে কম।', 0, 'কম ঘনত্বের বস্তু ভাসে — R-ই কারণ'],
  ['We see lightning before we hear thunder.', 'বাজের শব্দ শোনার আগে বিদ্যুৎ চমকানো দেখি।', 'Light travels much faster than sound.', 'আলো শব্দের চেয়ে অনেক দ্রুত চলে।', 0, 'দুটোই একসাথে তৈরি, আলো আগে পৌঁছয়'],
  ['The Ganga is a perennial river.', 'গঙ্গা একটি নিত্যবহ নদী।', 'The Ganga is fed by Himalayan glaciers as well as by rain.', 'হিমালয়ের হিমবাহ ও বৃষ্টি দুটো থেকেই গঙ্গা জল পায়।', 0, 'হিমবাহের জলেই সারা বছর প্রবাহ থাকে'],
  ['Day and night are of nearly equal length everywhere on Earth around 21 March.', '21 মার্চের কাছাকাছি পৃথিবীর সর্বত্র দিন-রাত প্রায় সমান।', 'The Earth revolves around the Sun.', 'পৃথিবী সূর্যের চারদিকে প্রদক্ষিণ করে।', 1, 'দুটোই সত্য, কিন্তু বিষুব হয় তখন সূর্যরশ্মি নিরক্ষরেখায় লম্ব বলে — শুধু প্রদক্ষিণ দিয়ে ব্যাখ্যা হয় না'],
  ['Green plants need sunlight.', 'সবুজ উদ্ভিদের সূর্যালোক দরকার।', 'Green plants make their food by photosynthesis, which uses sunlight.', 'সবুজ উদ্ভিদ সূর্যালোক কাজে লাগিয়ে সালোকসংশ্লেষে খাদ্য তৈরি করে।', 0, 'খাদ্য তৈরিতেই সূর্যালোক লাগে'],
  ['Kolkata is the capital of West Bengal.', 'কলকাতা পশ্চিমবঙ্গের রাজধানী।', 'Kolkata lies on the bank of the Hooghly.', 'কলকাতা হুগলি নদীর তীরে।', 1, 'দুটোই সত্য, কিন্তু নদীর তীরে থাকা রাজধানী হওয়ার কারণ নয়'],
  ['Iron rusts in moist air.', 'আর্দ্র বাতাসে লোহায় মরচে পড়ে।', 'Rusting needs both oxygen and water.', 'মরচে পড়তে অক্সিজেন ও জল দুটোই লাগে।', 0, 'আর্দ্র বাতাসে দুটোই আছে'],
  ['Sound can travel through a vacuum.', 'শব্দ শূন্যস্থান দিয়ে যেতে পারে।', 'Sound needs a medium to travel.', 'শব্দ চলতে মাধ্যম লাগে।', 3, 'R সত্য, তাই A মিথ্যা'],
  ['Copper is used for making electric wires.', 'বৈদ্যুতিক তার তৈরিতে তামা ব্যবহৃত হয়।', 'Copper is a good conductor of electricity.', 'তামা বিদ্যুতের সুপরিবাহী।', 0, 'সুপরিবাহী বলেই তারে ব্যবহার'],
  ['The Moon has almost no atmosphere.', 'চাঁদে প্রায় কোনো বায়ুমণ্ডল নেই।', 'The Moon’s gravity is too weak to hold gases.', 'চাঁদের অভিকর্ষ গ্যাস ধরে রাখার পক্ষে খুব দুর্বল।', 0, 'দুর্বল অভিকর্ষে গ্যাস মহাশূন্যে পালিয়ে যায়'],
  ['Mount Everest is the highest peak in the world.', 'মাউন্ট এভারেস্ট বিশ্বের সর্বোচ্চ শৃঙ্গ।', 'Mount Everest is in the Himalayas.', 'মাউন্ট এভারেস্ট হিমালয়ে অবস্থিত।', 1, 'হিমালয়ে থাকা সর্বোচ্চ হওয়ার ব্যাখ্যা নয়'],
  ['Diamond is a good conductor of electricity.', 'হীরা বিদ্যুতের সুপরিবাহী।', 'Diamond is a form of carbon.', 'হীরা কার্বনের একটি রূপ।', 3, 'হীরা কুপরিবাহী — A মিথ্যা, R সত্য'],
  ['Bats can fly in the dark without hitting objects.', 'বাদুড় অন্ধকারে কোনো কিছুতে ধাক্কা না খেয়ে উড়তে পারে।', 'Bats locate objects using echoes of the sounds they make.', 'বাদুড় নিজের শব্দের প্রতিধ্বনি দিয়ে বস্তুর অবস্থান বোঝে।', 0, 'প্রতিধ্বনি-নির্ণয়ই কারণ'],
  ['The Constitution of India came into force on 26 January 1950.', 'ভারতের সংবিধান 26 জানুয়ারি 1950-এ কার্যকর হয়।', '26 January had been observed as Purna Swaraj Day since 1930.', '1930 থেকে 26 জানুয়ারি পূর্ণ স্বরাজ দিবস হিসেবে পালিত হত।', 0, 'সেই স্মৃতিতেই ওই দিনটি বেছে নেওয়া হয়'],
  ['Western Rajasthan receives low rainfall.', 'পশ্চিম রাজস্থানে বৃষ্টিপাত কম।', 'The Aravalli range lies parallel to the direction of the south-west monsoon winds.', 'আরাবল্লী পর্বতমালা দক্ষিণ-পশ্চিম মৌসুমি বায়ুর গতিপথের সমান্তরাল।', 0, 'সমান্তরাল বলে বায়ু বাধা পায় না, বৃষ্টি ঝরায় না'],
  ['Milk turns sour if kept for long.', 'অনেকক্ষণ রাখলে দুধ টকে যায়।', 'Bacteria convert lactose in milk into lactic acid.', 'ব্যাকটেরিয়া দুধের ল্যাকটোজকে ল্যাকটিক অ্যাসিডে বদলায়।', 0, 'ল্যাকটিক অ্যাসিডই টক স্বাদ দেয়'],
  ['A person sitting near a fire feels warm.', 'আগুনের কাছে বসলে গরম লাগে।', 'Heat from a fire reaches us mainly by conduction through air.', 'আগুনের তাপ মূলত বাতাসের মধ্য দিয়ে পরিবহনে আমাদের কাছে আসে।', 2, 'তাপ মূলত বিকিরণে আসে; বাতাস কুপরিবাহী — R মিথ্যা'],
  ['Salt is mixed with ice while making ice-cream at home.', 'ঘরে আইসক্রিম বানাতে বরফে নুন মেশানো হয়।', 'Salt lowers the freezing point of water.', 'নুন জলের হিমাঙ্ক কমিয়ে দেয়।', 0, 'হিমাঙ্ক কমায় মিশ্রণ আরও ঠান্ডা হয়'],
  ['The Sundarbans has mangrove forests.', 'সুন্দরবনে ম্যানগ্রোভ অরণ্য আছে।', 'Mangroves grow in salty, tidal coastal areas.', 'ম্যানগ্রোভ লবণাক্ত, জোয়ার-ভাটার উপকূলে জন্মায়।', 0, 'সুন্দরবন এমনই উপকূলীয় অঞ্চল'],
  ['Penguins are found naturally near the North Pole.', 'উত্তর মেরুর কাছে প্রাকৃতিকভাবে পেঙ্গুইন পাওয়া যায়।', 'Penguins are birds that cannot fly.', 'পেঙ্গুইন এমন পাখি যারা উড়তে পারে না।', 3, 'পেঙ্গুইন দক্ষিণ গোলার্ধে থাকে — A মিথ্যা'],
  ['The President of India is elected indirectly.', 'ভারতের রাষ্ট্রপতি পরোক্ষভাবে নির্বাচিত হন।', 'The President is chosen by an electoral college of elected MPs and MLAs.', 'নির্বাচিত সাংসদ ও বিধায়কদের নিয়ে গঠিত নির্বাচকমণ্ডলী রাষ্ট্রপতিকে নির্বাচন করে।', 0, 'জনগণ সরাসরি ভোট দেন না — তাই পরোক্ষ'],
  ['Food cooks faster in a pressure cooker.', 'প্রেশার কুকারে রান্না তাড়াতাড়ি হয়।', 'Higher pressure raises the boiling point of water.', 'বেশি চাপে জলের স্ফুটনাঙ্ক বাড়ে।', 0, 'বেশি তাপমাত্রায় রান্না দ্রুত'],
  ['Leaves of most plants are green.', 'বেশিরভাগ উদ্ভিদের পাতা সবুজ।', 'Leaves contain chlorophyll.', 'পাতায় ক্লোরোফিল থাকে।', 0, 'ক্লোরোফিলই সবুজ রং দেয়'],
  ['Places near the equator get strong sunlight throughout the year.', 'নিরক্ষরেখার কাছের জায়গায় সারা বছর প্রখর সূর্যালোক পড়ে।', 'The equator is the longest line of latitude.', 'নিরক্ষরেখা দীর্ঘতম অক্ষরেখা।', 1, 'দুটোই সত্য, কিন্তু দৈর্ঘ্য প্রখর রোদের কারণ নয় (কারণ প্রায়-লম্ব রশ্মি)'],
  ['Water is called a universal solvent.', 'জলকে সর্বজনীন দ্রাবক বলে।', 'Water dissolves a very large number of substances.', 'জল অসংখ্য পদার্থ দ্রবীভূত করে।', 0, 'R-ই নামের কারণ'],
  ['The Thar Desert lies in eastern India.', 'থর মরুভূমি পূর্ব ভারতে।', 'Deserts receive very little rainfall.', 'মরুভূমিতে খুব কম বৃষ্টি হয়।', 3, 'থর পশ্চিম ভারতে — A মিথ্যা'],
  ['Vaccination protects people against some diseases.', 'টিকা কিছু রোগ থেকে সুরক্ষা দেয়।', 'Vaccines help the body develop immunity.', 'টিকা শরীরে রোগপ্রতিরোধ ক্ষমতা গড়ে তোলে।', 0, 'প্রতিরোধ ক্ষমতাই সুরক্ষা'],
  ['Electrical switches should not be touched with wet hands.', 'ভেজা হাতে বৈদ্যুতিক সুইচ ছোঁয়া উচিত নয়।', 'Ordinary water containing impurities conducts electricity.', 'অশুদ্ধি-মেশানো সাধারণ জল বিদ্যুৎ পরিবহন করে।', 0, 'তাই শক লাগার ঝুঁকি'],
  ['The cheetah is the fastest land animal.', 'চিতা স্থলের দ্রুততম প্রাণী।', 'Cheetahs are naturally found in the Sundarbans.', 'সুন্দরবনে প্রাকৃতিকভাবে চিতা পাওয়া যায়।', 2, 'সুন্দরবন রয়্যাল বেঙ্গল টাইগারের জন্য পরিচিত — R মিথ্যা'],
  ['The Earth is called the blue planet.', 'পৃথিবীকে নীল গ্রহ বলে।', 'About 71% of the Earth’s surface is covered with water.', 'পৃথিবীর উপরিভাগের প্রায় 71% জলে ঢাকা।', 0, 'জলের জন্যই মহাকাশ থেকে নীল দেখায়'],
  ['A spoon dipped in a glass of water looks bent.', 'জলভর্তি গ্লাসে চামচ বাঁকা দেখায়।', 'Light bends when it passes from water into air.', 'জল থেকে বাতাসে যাওয়ার সময় আলো বেঁকে যায়।', 0, 'প্রতিসরণই কারণ'],
  ['Members of the Lok Sabha are directly elected by the people.', 'লোকসভার সদস্যরা জনগণের সরাসরি ভোটে নির্বাচিত।', 'The Rajya Sabha is a permanent house that is never dissolved.', 'রাজ্যসভা একটি স্থায়ী কক্ষ, যা কখনো ভেঙে দেওয়া হয় না।', 1, 'দুটোই সত্য, কিন্তু R অন্য কক্ষের কথা — A-র ব্যাখ্যা নয়'],
  ['Cutting down forests can increase soil erosion.', 'বন কাটলে মাটির ক্ষয় বাড়তে পারে।', 'Roots of trees hold the soil together.', 'গাছের শিকড় মাটি আটকে রাখে।', 0, 'শিকড় না থাকলে মাটি ধুয়ে যায়'],
  ['Kerala receives the monsoon before West Bengal does.', 'পশ্চিমবঙ্গের আগে কেরালায় বর্ষা আসে।', 'The south-west monsoon first reaches the southern tip of India.', 'দক্ষিণ-পশ্চিম মৌসুমি বায়ু প্রথমে ভারতের দক্ষিণ প্রান্তে পৌঁছয়।', 0, 'তাই কেরালা আগে পায়'],
  ['Glass is a good conductor of heat.', 'কাচ তাপের সুপরিবাহী।', 'Glass is transparent.', 'কাচ স্বচ্ছ।', 3, 'কাচ তাপের কুপরিবাহী — A মিথ্যা'],
  ['Camels can survive in deserts for days without water.', 'উট জল ছাড়া মরুভূমিতে অনেকদিন বাঁচতে পারে।', 'Camels store water in their humps.', 'উট কুঁজে জল জমিয়ে রাখে।', 2, 'কুঁজে চর্বি জমা থাকে, জল নয় — R মিথ্যা'],
  ['The Moon shines at night.', 'রাতে চাঁদ উজ্জ্বল দেখায়।', 'The Moon has its own light.', 'চাঁদের নিজস্ব আলো আছে।', 2, 'চাঁদ সূর্যের আলো প্রতিফলিত করে — R মিথ্যা'],
  ['A balloon filled with helium rises in air.', 'হিলিয়াম-ভরা বেলুন বাতাসে ওপরে ওঠে।', 'Helium is less dense than air.', 'হিলিয়ামের ঘনত্ব বাতাসের চেয়ে কম।', 0, 'কম ঘনত্বে উর্ধ্বমুখী বল'],
  ['Wet clothes dry faster on a windy day.', 'হাওয়ার দিনে ভেজা জামা তাড়াতাড়ি শুকোয়।', 'Wind increases the rate of evaporation.', 'বাতাস বাষ্পীভবনের হার বাড়ায়।', 0, 'বাষ্পীভবন দ্রুত হলেই শুকনো'],
  ['The Tropic of Cancer passes through West Bengal.', 'কর্কটক্রান্তি রেখা পশ্চিমবঙ্গের মধ্য দিয়ে গেছে।', 'The Tropic of Cancer passes through eight Indian states.', 'কর্কটক্রান্তি রেখা ভারতের আটটি রাজ্যের মধ্য দিয়ে গেছে।', 1, 'দুটোই সত্য, কিন্তু রাজ্যের সংখ্যা A-র ব্যাখ্যা নয়'],
  ['Nitrogen makes up most of the air.', 'বাতাসের বেশিরভাগই নাইট্রোজেন।', 'Nitrogen is a noble gas.', 'নাইট্রোজেন একটি নিষ্ক্রিয় (noble) গ্যাস।', 2, 'নাইট্রোজেন noble gas নয় — R মিথ্যা'],
  ['Gandhiji led the Dandi March in 1930.', '1930-এ গান্ধীজি ডান্ডি অভিযানের নেতৃত্ব দেন।', 'The march was a protest against the tax on salt.', 'অভিযানটি ছিল লবণ করের প্রতিবাদ।', 0, 'লবণ করের প্রতিবাদেই অভিযান'],
  ['Clouds float in the sky.', 'মেঘ আকাশে ভেসে থাকে।', 'Clouds are made of tiny water droplets or ice crystals kept up by rising air.', 'মেঘ অতি ছোট জলকণা বা বরফকণা দিয়ে তৈরি, যাদের ঊর্ধ্বমুখী বাতাস ধরে রাখে।', 0, 'কণা খুব ছোট আর বাতাস ওপরে ঠেলে বলে ভাসে'],
];

// ================================================================ BANK 5: essential part (verification of truth)
const ESS = [
  ['tree', 'গাছ', 'Roots', 'শিকড়', ['Fruits', 'Flowers', 'Leaves'], 'শীতে কিছু গাছের পাতা থাকে না, ফুল-ফল সবসময় নয়; শিকড় ছাড়া গাছ বাঁচে না'],
  ['book', 'বই', 'Pages', 'পাতা', ['Pictures', 'Index', 'Author’s photo'], 'ছবি/সূচি ছাড়া বই হয়, পাতা ছাড়া নয়'],
  ['school', 'স্কুল', 'Students', 'ছাত্রছাত্রী', ['Building', 'Playground', 'Library'], 'গাছতলাতেও স্কুল হয়; ছাত্র ছাড়া স্কুল হয় না'],
  ['hospital', 'হাসপাতাল', 'Doctors', 'ডাক্তার', ['Canteen', 'Lift', 'Garden'], 'ক্যান্টিন-লিফট ঐচ্ছিক; চিকিৎসক ছাড়া হাসপাতাল নয়'],
  ['game', 'খেলা', 'Rules', 'নিয়ম', ['Referee', 'Ball', 'Spectators'], 'বল বা দর্শক ছাড়াও খেলা হয় (দাবা); নিয়ম ছাড়া খেলা হয় না'],
  ['river', 'নদী', 'Water', 'জল', ['Fish', 'Bridge', 'Boats'], 'জল ছাড়া নদী নেই; বাকিগুলো থাকতেও পারে, নাও পারে'],
  ['election', 'নির্বাচন', 'Voters', 'ভোটার', ['Posters', 'Rallies', 'Violence'], 'ভোটার ছাড়া নির্বাচন অসম্ভব'],
  ['music', 'সংগীত', 'Sound', 'শব্দ/সুর', ['Singer', 'Instrument', 'Audience'], 'যন্ত্রসংগীতে গায়ক নেই, কণ্ঠসংগীতে যন্ত্র নাও থাকতে পারে; শব্দ সবসময় থাকে'],
  ['shoe', 'জুতো', 'Sole', 'সোল (তলা)', ['Laces', 'Buckle', 'Leather'], 'ফিতে/বকলস/চামড়া ছাড়াও জুতো হয়; তলা ছাড়া নয়'],
  ['newspaper', 'সংবাদপত্র', 'News', 'খবর', ['Advertisements', 'Cartoons', 'Photographs'], 'খবর ছাড়া সংবাদপত্র নয়'],
  ['knife', 'ছুরি', 'Blade', 'ফলা', ['Wooden handle', 'Sheath', 'Rust'], 'ফলা ছাড়া ছুরি হয় না; হাতল কাঠের নাও হতে পারে'],
  ['circle', 'বৃত্ত', 'Centre', 'কেন্দ্র', ['Corners', 'Sides', 'Diagonals'], 'বৃত্তের কোণ, বাহু, কর্ণ নেই; কেন্দ্র সবসময় আছে'],
  ['contract', 'চুক্তি', 'Agreement', 'সম্মতি', ['Lawyer', 'Stamp paper', 'Witness'], 'মৌখিক চুক্তিও হয়; উভয়পক্ষের সম্মতি ছাড়া নয়'],
  ['lake', 'হ্রদ', 'Water', 'জল', ['Boats', 'Fish', 'Ducks'], 'জল ছাড়া হ্রদ নেই'],
  ['desert', 'মরুভূমি', 'Very little rainfall', 'অতি কম বৃষ্টিপাত', ['Sand', 'Camels', 'Oasis'], 'বরফের (শীতল) মরুভূমিতে বালি নেই; কম বৃষ্টিপাতই মরুভূমির সংজ্ঞা'],
  ['language', 'ভাষা', 'Words', 'শব্দ', ['Script', 'Literature', 'Dictionary'], 'অনেক ভাষার লিপি নেই; শব্দ ছাড়া ভাষা নেই'],
  ['army', 'সেনাবাহিনী', 'Soldiers', 'সৈন্য', ['Tanks', 'War', 'Medals'], 'সৈন্য ছাড়া সেনাবাহিনী নয়'],
  ['leader', 'নেতা', 'Followers', 'অনুগামী', ['Political party', 'Votes', 'Microphone'], 'অনুগামী ছাড়া কেউ নেতা হয় না'],
  ['library', 'গ্রন্থাগার', 'Books', 'বই', ['Computers', 'Reading room', 'Newspapers'], 'বই ছাড়া গ্রন্থাগার নয়'],
  ['pen', 'কলম', 'Ink', 'কালি', ['Cap', 'Clip', 'Refill'], 'ঝরনা কলমে রিফিল নেই, অনেক কলমে ক্যাপ নেই; কালি সবসময় লাগে'],
  ['map', 'মানচিত্র', 'Scale', 'স্কেল', ['Colours', 'Mountains', 'Rivers'], 'সাদা-কালো মানচিত্রও হয়; স্কেল ছাড়া মানচিত্র অর্থহীন'],
  ['dance', 'নাচ', 'Body movement', 'অঙ্গসঞ্চালন', ['Music', 'Stage', 'Costume'], 'সংগীত বা মঞ্চ ছাড়াও নাচ হয়; নড়াচড়া ছাড়া নয়'],
  ['examination', 'পরীক্ষা', 'Questions', 'প্রশ্ন', ['Answer sheets', 'Examination hall', 'Ranks'], 'মৌখিক পরীক্ষায় উত্তরপত্র নেই; প্রশ্ন ছাড়া পরীক্ষা নয়'],
  ['shop', 'দোকান', 'Goods for sale', 'বিক্রির জিনিস', ['Signboard', 'Air-conditioner', 'Computer'], 'বিক্রির জিনিস ছাড়া দোকান নয়'],
  ['farmer', 'কৃষক', 'Land to cultivate', 'চাষের জমি', ['Tractor', 'Bullocks', 'Pump set'], 'ট্রাক্টর-বলদ ঐচ্ছিক; চাষের জমি ছাড়া চাষ নয়'],
  ['marriage', 'বিবাহ', 'Two persons', 'দুজন মানুষ', ['Dowry', 'Feast', 'Band party'], 'পণ-ভোজ ঐচ্ছিক (পণ তো বেআইনি); দুজন ছাড়া বিবাহ নয়'],
  ['island', 'দ্বীপ', 'Water all around', 'চারদিকে জল', ['Coconut trees', 'Beach', 'People'], 'চারদিকে জলে ঘেরা স্থলভাগই দ্বীপ'],
  ['fire', 'আগুন', 'Oxygen', 'অক্সিজেন', ['Wood', 'Smoke', 'Matchstick'], 'জ্বলনে অক্সিজেন লাগবেই; কাঠ ছাড়াও আগুন হয়'],
  ['bird', 'পাখি', 'Feathers', 'পালক', ['Ability to fly', 'Nest', 'Song'], 'উটপাখি উড়তে পারে না, কিন্তু সব পাখিরই পালক আছে'],
  ['fish', 'মাছ', 'Gills', 'কানকো', ['Scales', 'Teeth', 'Colourful body'], 'আঁশ ছাড়া মাছ আছে; কানকো সব মাছের'],
  ['computer', 'কম্পিউটার', 'Processor', 'প্রসেসর', ['Printer', 'Internet', 'Mouse'], 'প্রিন্টার-ইন্টারনেট ছাড়াও কম্পিউটার চলে; প্রসেসর ছাড়া নয়'],
  ['festival', 'উৎসব', 'Celebration', 'উদ্‌যাপন', ['Holiday', 'Crackers', 'New clothes'], 'উদ্‌যাপন ছাড়া উৎসব নয়; বাজি/ছুটি ঐচ্ছিক'],
  ['mountain', 'পর্বত', 'Height', 'উচ্চতা', ['Snow', 'Forest', 'River'], 'সব পর্বতে বরফ নেই; উচ্চতা সংজ্ঞার অংশ'],
  ['sentence', 'বাক্য', 'Words', 'শব্দ', ['Full stop', 'Comma', 'Adjective'], 'প্রশ্নবাক্যে দাঁড়ি নেই; শব্দ ছাড়া বাক্য নেই'],
  ['mirror', 'আয়না', 'Reflecting surface', 'প্রতিফলক তল', ['Frame', 'Glass', 'Stand'], 'ধাতুর পালিশ করা আয়নায় কাচ নেই; প্রতিফলক তল সবসময়'],
  ['debate', 'বিতর্ক', 'Opposing views', 'বিপরীত মত', ['Prize', 'Microphone', 'Audience'], 'বিপরীত মত ছাড়া বিতর্ক হয় না'],
  ['factory', 'কারখানা', 'Production of goods', 'পণ্য উৎপাদন', ['Chimney', 'Smoke', 'Canteen'], 'অনেক কারখানায় চিমনি-ধোঁয়া নেই; উৎপাদন ছাড়া কারখানা নয়'],
  ['bank', 'ব্যাংক', 'Money transactions', 'টাকার লেনদেন', ['ATM', 'Lockers', 'Security guard'], 'ATM/লকার ঐচ্ছিক; টাকার লেনদেনই ব্যাংকের কাজ'],
  ['rain', 'বৃষ্টি', 'Clouds', 'মেঘ', ['Thunder', 'Lightning', 'Wind'], 'বজ্র-বিদ্যুৎ ছাড়াও বৃষ্টি হয়; মেঘ ছাড়া নয়'],
  ['letter', 'চিঠি', 'Message', 'বার্তা', ['Envelope', 'Stamp', 'Postman'], 'হাতে দেওয়া চিঠিতে ডাকটিকিট লাগে না; বার্তা ছাড়া চিঠি নয়'],
  ['team', 'দল', 'Members', 'সদস্য', ['Captain', 'Uniform', 'Coach'], 'সদস্য ছাড়া দল হয় না'],
];

// ================================================================ bank question builders
const ROM = ['I', 'II'];
const A2 = ['Only I is implicit', 'Only II is implicit', 'Both I and II are implicit', 'Neither I nor II is implicit'];
const C2 = ['Only conclusion I follows', 'Only conclusion II follows', 'Both I and II follow', 'Neither I nor II follows'];
const code2 = (a, b) => (a && b ? 2 : a ? 0 : b ? 1 : 3);
function bank2(kind) {
  const [st, stb, items] = pick(kind === 'asm' ? ASM : CON);
  const [a, b] = sample(items, 2), O = kind === 'asm' ? A2 : C2, ans = O[code2(a[2], b[2])];
  const word = kind === 'asm' ? ['Assumptions', 'অনুমান'] : ['Conclusions', 'সিদ্ধান্ত'];
  const tag = (x) => (kind === 'asm' ? (x[2] ? 'implicit ✔' : 'implicit নয় ✘') : x[2] ? 'follows ✔' : 'follows না ✘');
  return fixed({
    en: `Statement: ${st} ${word[0]}: I. ${a[0]} II. ${b[0]} ${kind === 'asm' ? 'Which of the assumptions is/are implicit in the statement?' : 'Which of the conclusions logically follow(s) from the statement?'}`,
    bn: `বিবৃতি: ${stb} ${word[1]}: I. ${a[1]} II. ${b[1]} ${kind === 'asm' ? 'কোন অনুমান(গুলি) বিবৃতিতে অন্তর্নিহিত?' : 'কোন সিদ্ধান্ত(গুলি) বিবৃতি থেকে যুক্তিসঙ্গতভাবে আসে?'}`,
    opts: O, ans,
    steps: [
      kind === 'asm' ? 'পদ্ধতি (negation test): অনুমানের উল্টোটা সত্য ধরো — তাতে বিবৃতিটা অর্থহীন হয়ে গেলে অনুমানটা implicit' : 'পদ্ধতি: শুধু বিবৃতির তথ্য ব্যবহার করো; বাইরের জ্ঞান, ভবিষ্যৎ অনুমান বা "সব/কখনো" ধরনের চরম সাধারণীকরণ চলবে না',
      `I: ${a[3]} → ${tag(a)}`,
      `II: ${b[3]} → ${tag(b)}`,
      `উত্তর: ${ans}`,
    ],
    trick: kind === 'asm' ? 'কেন কাজ করে: বক্তা যা না মেনে কথাটা বলতেই পারতেন না, সেটাই assumption। "only, all, never, completely" দেখলে সাধারণত implicit নয়।' : 'কেন কাজ করে: সিদ্ধান্ত মানে বিবৃতি থেকে সরাসরি বা সামান্য যুক্তিতে যা আসে। "তথ্য নেই" বা "ভবিষ্যৎ" হলে follow করে না।',
  });
}
const setTxt = (ids) => (!ids.length ? 'None of them' : ids.length === 3 ? '1, 2 and 3' : ids.length === 1 ? `${ids[0]} only` : `${ids[0]} and ${ids[1]} only`);
const SUBSETS = [[], [1], [2], [3], [1, 2], [1, 3], [2, 3], [1, 2, 3]];
function bank3(kind) {
  const [st, stb, items] = pick(kind === 'asm' ? ASM : CON);
  const its = shuffle(items), good = its.map((x, i) => (x[2] ? i + 1 : 0)).filter(Boolean);
  const ans = setTxt(good), wrong = shuffle(SUBSETS.map(setTxt).filter((s) => s !== ans));
  const w = kind === 'asm' ? ['assumptions', 'অনুমান', 'implicit (valid)', 'অন্তর্নিহিত'] : ['conclusions', 'সিদ্ধান্ত', 'valid', 'যুক্তিসঙ্গত'];
  return mkS({
    en: `Statement: ${st} Consider the following ${w[0]}: ${its.map((x, i) => `${i + 1}. ${x[0]}`).join(' ')} Which of the above ${w[0]} is/are ${w[2]}?`,
    bn: `বিবৃতি: ${stb} নিচের ${w[1]}গুলি দেখো: ${its.map((x, i) => `${i + 1}. ${x[1]}`).join(' ')} কোনটি/কোনগুলি ${w[3]}?`,
    ans, wrong,
    steps: [
      kind === 'asm' ? 'প্রতিটি অনুমান আলাদা করে negation test করো' : 'প্রতিটি সিদ্ধান্ত বিবৃতির তথ্যের সাথে মিলিয়ে দেখো',
      ...its.map((x, i) => `${i + 1}: ${x[3]} → ${x[2] ? '✔' : '✘'}`),
      `উত্তর: ${ans}`,
    ],
    trick: 'CSAT কৌশল: যেটা নিশ্চিত ✘ (চরম শব্দ/তথ্য নেই) সেটা যে বিকল্পে আছে সেই বিকল্পগুলো আগে বাদ দাও — দুটো যাচাই করলেই সাধারণত উত্তর মিলে যায়।',
  });
}
function infQ() {
  const [p, pb, items] = pick(PSG), it = pick(items), ans = INF5[it[2]];
  const drop = pick(INF5.filter((x) => x !== ans));
  return fixed({
    en: `Passage: ${p} Inference: ${it[0]} Mark the inference as definitely true, probably true, data inadequate, probably false or definitely false in the light of the passage.`,
    bn: `অনুচ্ছেদ: ${pb} অনুমিতি: ${it[1]} অনুচ্ছেদের ভিত্তিতে অনুমিতিটি নিশ্চিত সত্য, সম্ভবত সত্য, তথ্য অপর্যাপ্ত, সম্ভবত মিথ্যা না নিশ্চিত মিথ্যা?`,
    opts: INF5.filter((x) => x !== drop), ans,
    steps: [
      'ধাপ ১: অনুচ্ছেদে সরাসরি বলা আছে বা হিসাব করে বের হয়? → নিশ্চিত সত্য; সরাসরি উল্টো বলা? → নিশ্চিত মিথ্যা',
      'ধাপ ২: সরাসরি নয় কিন্তু তথ্য একদিকে ইঙ্গিত দেয়? → সম্ভবত সত্য/মিথ্যা; কোনো তথ্যই নেই? → তথ্য অপর্যাপ্ত',
      `এখানে: ${it[3]}`,
      `উত্তর: ${ans} (${INF5B[ans]})`,
    ],
    trick: 'কেন কাজ করে: পাঁচটি স্তর আসলে "অনুচ্ছেদ কতটা জোর দিয়ে সমর্থন/বিরোধ করে" তার মাপ। আগে "তথ্য আছে কি নেই" ঠিক করো — নেই হলে সরাসরি Data inadequate।',
  });
}
function arQ() {
  const [a, ab, r, rb, k, why] = pick(AR);
  return fixed({
    en: `Assertion (A): ${a} Reason (R): ${r} Choose the correct option.`,
    bn: `বিবৃতি (A): ${ab} কারণ (R): ${rb} সঠিক বিকল্পটি বাছো।`,
    opts: ARO, ans: ARO[k],
    steps: [
      'ধাপ ১: A আলাদাভাবে সত্য না মিথ্যা? ধাপ ২: R আলাদাভাবে সত্য না মিথ্যা?',
      `A: ${k === 3 ? 'মিথ্যা' : 'সত্য'}; R: ${k === 2 ? 'মিথ্যা' : 'সত্য'}`,
      k <= 1 ? `ধাপ ৩ ("because" পরীক্ষা): "A, কারণ R" — ${why}` : `ব্যাখ্যা: ${why}`,
      `উত্তর: ${ARO[k]}`,
    ],
    trick: 'কেন কাজ করে: দুটো সত্য হলে "A because R" জোরে পড়ো — বাক্যটা অর্থপূর্ণ কারণ দেখালে (a), না হলে (b)। একটাও মিথ্যা হলে ব্যাখ্যার প্রশ্নই নেই।',
  });
}
function essQ() {
  const [x, xb, ans, ansb, wr, why] = pick(ESS);
  return mkS({
    en: `A ${x} always has:`, bn: `একটি ${xb}-এর সবসময় থাকে (অপরিহার্য অংশ):`,
    ans: `${ans}`, wrong: wr,
    steps: [
      'প্রতিটি বিকল্প বাদ দিয়ে ভাবো: এটা ছাড়া কি জিনিসটা হতে পারে?',
      `${why}`,
      `যা ছাড়া ${xb} হয় না: ${ansb}`,
      `উত্তর: ${ans}`,
    ],
    trick: 'কেন কাজ করে: "always" মানে কোনো ব্যতিক্রম চলবে না — একটা উদাহরণও (মরুভূমিতে বরফ, কলমে রিফিল নেই) পেলেই বিকল্প বাদ।',
  });
}

// ================================================================ GENERATED 1: conditional logic (truth table)
// variables as statements with negations
const V = [
  ['it rains', 'it does not rain', 'বৃষ্টি হয়', 'বৃষ্টি হয় না'],
  ['the match is cancelled', 'the match is not cancelled', 'খেলা বাতিল হয়', 'খেলা বাতিল হয় না'],
  ['Rina studies hard', 'Rina does not study hard', 'রিনা মন দিয়ে পড়ে', 'রিনা মন দিয়ে পড়ে না'],
  ['Rina passes the exam', 'Rina does not pass the exam', 'রিনা পরীক্ষায় পাস করে', 'রিনা পরীক্ষায় পাস করে না'],
  ['the train is late', 'the train is not late', 'ট্রেন দেরি করে', 'ট্রেন দেরি করে না'],
  ['Arun misses the meeting', 'Arun does not miss the meeting', 'অরুণ মিটিং মিস করে', 'অরুণ মিটিং মিস করে না'],
  ['the shop is open', 'the shop is not open', 'দোকান খোলা থাকে', 'দোকান খোলা থাকে না'],
  ['Mita buys milk', 'Mita does not buy milk', 'মিতা দুধ কেনে', 'মিতা দুধ কেনে না'],
  ['the power fails', 'the power does not fail', 'বিদ্যুৎ চলে যায়', 'বিদ্যুৎ চলে যায় না'],
  ['the generator runs', 'the generator does not run', 'জেনারেটর চলে', 'জেনারেটর চলে না'],
  ['prices rise', 'prices do not rise', 'দাম বাড়ে', 'দাম বাড়ে না'],
  ['sales fall', 'sales do not fall', 'বিক্রি কমে', 'বিক্রি কমে না'],
  ['the road is repaired', 'the road is not repaired', 'রাস্তা সারানো হয়', 'রাস্তা সারানো হয় না'],
  ['buses run on time', 'buses do not run on time', 'বাস সময়ে চলে', 'বাস সময়ে চলে না'],
  ['Ravi gets the job', 'Ravi does not get the job', 'রবি চাকরি পায়', 'রবি চাকরি পায় না'],
  ['Ravi moves to Pune', 'Ravi does not move to Pune', 'রবি পুনে চলে যায়', 'রবি পুনে যায় না'],
  ['the river floods', 'the river does not flood', 'নদীতে বন্যা হয়', 'নদীতে বন্যা হয় না'],
  ['the crops are damaged', 'the crops are not damaged', 'ফসল নষ্ট হয়', 'ফসল নষ্ট হয় না'],
];
const lit = (v, pos, lang = 0) => v[(pos ? 0 : 1) + (lang ? 2 : 0)];
// premise forms over p (index 0) and q (index 1) [and r (2)]
const FORMS = [
  { id: 'if', en: (p, q) => `If ${p[0]}, then ${q[0]}.`, bn: (p, q) => `যদি ${p[2]}, তবে ${q[2]}।`, f: (a, b) => !a || b, rule: 'If p then q', why: 'শর্ত (p) ঘটলে ফল (q) ঘটবেই; কিন্তু q ঘটলে p ঘটেছেই এমন নয়' },
  { id: 'onlyif', en: (p, q) => `${cap(p[0])} only if ${q[0]}.`, bn: (p, q) => `কেবল ${q[2]} হলেই ${p[2]} (only if)।`, f: (a, b) => !a || b, rule: 'p only if q = If p then q', why: '"only if"-এর পরের অংশটাই আবশ্যিক শর্ত: p হলে q অবশ্যই' },
  { id: 'unless', en: (p, q) => `Unless ${q[0]}, ${p[1]}.`, bn: (p, q) => `${q[3].replace(/ না$/, '')} না হলে ${p[3]} (unless)।`, f: (a, b) => !a || b, rule: 'Unless q, not p = If not q then not p = If p then q', why: '"Unless" = "if not"; তাই q না হলে p হবে না, অর্থাৎ p হলে q হয়েছে' },
  { id: 'either', en: (p, q) => `Either ${p[0]} or ${q[0]} (or both).`, bn: (p, q) => `হয় ${p[2]}, নয় ${q[2]} (দুটোও হতে পারে)।`, f: (a, b) => a || b, rule: 'Either p or q = If not p then q (and If not q then p)', why: 'অন্তত একটা ঘটবেই — একটা না ঘটলে অন্যটা নিশ্চিত' },
  { id: 'iff', en: (p, q) => `${cap(p[0])} if and only if ${q[0]}.`, bn: (p, q) => `${p[2]} যদি এবং কেবল যদি ${q[2]}।`, f: (a, b) => a === b, rule: 'p if and only if q: দুটো একসাথে ঘটে, একসাথে ঘটে না', why: 'দুদিকেই শর্ত — একটা জানলে অন্যটাও জানা' },
  { id: 'notboth', en: (p, q) => `${cap(p[0])} and ${q[0]} cannot both happen.`, bn: (p, q) => `${p[2]} এবং ${q[2]} — দুটো একসাথে হতে পারে না।`, f: (a, b) => !(a && b), rule: 'Not both p and q = If p then not q', why: 'একটা ঘটলে অন্যটা ঘটতে পারে না; কিন্তু দুটোই না-ও ঘটতে পারে' },
];
function cap(s) { return s[0].toUpperCase() + s.slice(1); }
function condQ(adv) {
  const forms = adv ? FORMS.slice(1) : FORMS.slice(0, 1).concat(FORMS.slice(3, 4));
  const F = pick(forms);
  const [i] = [ri(0, V.length / 2 - 1) * 2], p = V[i], q = V[i + 1];
  const factVar = ri(0, 1), factPos = Math.random() < 0.5;
  const ok = (a, b) => F.f(a, b) && (factVar === 0 ? a === factPos : b === factPos);
  const worlds = [[true, true], [true, false], [false, true], [false, false]].filter(([a, b]) => ok(a, b));
  if (!worlds.length) return condQ(adv);
  // candidate conclusions: literals about the other variable (and sometimes the same)
  const cands = [[1 - factVar, true], [1 - factVar, false]];
  const C = shuffle(cands);
  const val = ([v, pos]) => { const vs = worlds.map((w) => w[v] === pos); return vs.every(Boolean) ? 1 : vs.every((x) => !x) ? -1 : 0; };
  const vv = C.map(val);
  const fol = vv.map((x) => x === 1);
  const ans = C2[code2(fol[0], fol[1])];
  const txt = ([v, pos], lang) => cap(lit(v ? q : p, pos, lang));
  const fact = lit(factVar ? q : p, factPos), factB = lit(factVar ? q : p, factPos, 1);
  const why = (x, k) => (x === 1 ? 'নিশ্চিত সত্য ✔' : x === -1 ? 'নিশ্চিত মিথ্যা ✘' : 'সত্যও হতে পারে, মিথ্যাও — নিশ্চিত নয় ✘');
  return fixed({
    en: `Statements: ${F.en(p, q)} It is known that ${fact}. Conclusions: I. ${txt(C[0])}. II. ${txt(C[1])}.`,
    bn: `বিবৃতি: ${F.bn(p, q)} জানা গেছে যে ${factB}। সিদ্ধান্ত: I. ${txt(C[0], 1)}। II. ${txt(C[1], 1)}।`,
    opts: C2, ans,
    steps: [
      `রূপান্তর: ${F.rule} (এখানে p = "${p[0]}", q = "${q[0]}")`,
      `কেন কাজ করে: ${F.why}`,
      `দেওয়া তথ্য: ${fact} → সম্ভাব্য অবস্থা: ${worlds.map(([a, b]) => `p ${a ? 'ঘটে' : 'ঘটে না'}, q ${b ? 'ঘটে' : 'ঘটে না'}`).join(' / ')}`,
      `I: ${why(vv[0])}; II: ${why(vv[1])}`,
      `উত্তর: ${ans}`,
    ],
    trick: 'If p then q থেকে বৈধ: p ⇒ q, not q ⇒ not p। অবৈধ ফাঁদ: q ⇒ p, not p ⇒ not q।',
  });
}
// chain: if p then q, if q then r
const CH = [
  [['it rains', 'it does not rain', 'বৃষ্টি হয়', 'বৃষ্টি হয় না'], ['the ground gets wet', 'the ground does not get wet', 'মাঠ ভেজে', 'মাঠ ভেজে না'], ['the match is postponed', 'the match is not postponed', 'খেলা পিছিয়ে যায়', 'খেলা পিছোয় না']],
  [['Rahul wakes up late', 'Rahul does not wake up late', 'রাহুল দেরিতে ওঠে', 'রাহুল দেরিতে ওঠে না'], ['Rahul misses the bus', 'Rahul does not miss the bus', 'রাহুল বাস মিস করে', 'রাহুল বাস মিস করে না'], ['Rahul reaches office late', 'Rahul does not reach office late', 'রাহুল অফিসে দেরিতে পৌঁছয়', 'রাহুল অফিসে দেরিতে পৌঁছয় না']],
  [['fuel prices rise', 'fuel prices do not rise', 'জ্বালানির দাম বাড়ে', 'জ্বালানির দাম বাড়ে না'], ['transport costs go up', 'transport costs do not go up', 'পরিবহন খরচ বাড়ে', 'পরিবহন খরচ বাড়ে না'], ['vegetable prices rise', 'vegetable prices do not rise', 'সবজির দাম বাড়ে', 'সবজির দাম বাড়ে না']],
  [['the dam overflows', 'the dam does not overflow', 'বাঁধ উপচে পড়ে', 'বাঁধ উপচে পড়ে না'], ['the village is flooded', 'the village is not flooded', 'গ্রাম প্লাবিত হয়', 'গ্রাম প্লাবিত হয় না'], ['the school is closed', 'the school is not closed', 'স্কুল বন্ধ থাকে', 'স্কুল বন্ধ থাকে না']],
];
function chainQ() {
  const [p, q, r] = pick(CH), vars = [p, q, r];
  const fv = ri(0, 2), fp = Math.random() < 0.5;
  const worlds = [];
  for (let m = 0; m < 8; m++) { const w = [!!(m & 1), !!(m & 2), !!(m & 4)]; if ((!w[0] || w[1]) && (!w[1] || w[2]) && w[fv] === fp) worlds.push(w); }
  const cands = shuffle([0, 1, 2].filter((v) => v !== fv).flatMap((v) => [[v, true], [v, false]])).slice(0, 2);
  if (cands[0][0] === cands[1][0] && Math.random() < 0.5) return chainQ();
  const val = ([v, pos]) => { const vs = worlds.map((w) => w[v] === pos); return vs.every(Boolean) ? 1 : vs.every((x) => !x) ? -1 : 0; };
  const vv = cands.map(val), ans = C2[code2(vv[0] === 1, vv[1] === 1)];
  const t = ([v, pos], l) => cap(lit(vars[v], pos, l));
  const why = (x) => (x === 1 ? 'নিশ্চিত ✔' : x === -1 ? 'নিশ্চিত মিথ্যা ✘' : 'নিশ্চিত নয় ✘');
  return fixed({
    en: `Statements: If ${p[0]}, ${q[0]}. If ${q[0]}, ${r[0]}. It is known that ${lit(vars[fv], fp)}. Conclusions: I. ${t(cands[0])}. II. ${t(cands[1])}.`,
    bn: `বিবৃতি: যদি ${p[2]}, তবে ${q[2]}। যদি ${q[2]}, তবে ${r[2]}। জানা গেছে যে ${lit(vars[fv], fp, 1)}। সিদ্ধান্ত: I. ${t(cands[0], 1)}। II. ${t(cands[1], 1)}।`,
    opts: C2, ans,
    steps: [
      'শিকল: p → q → r, তাই p → r এবং উল্টো দিকে not r → not q → not p',
      `কেন কাজ করে: প্রতিটি "if" সামনের দিকে চলে (p থেকে r), আর "না" পেছনের দিকে চলে (not r থেকে not p)`,
      `দেওয়া: ${lit(vars[fv], fp)} → ${fp ? (fv === 2 ? 'r ঘটলে পেছনে কিছু নিশ্চিত হয় না' : 'সামনের দিকে সব নিশ্চিত') : fv === 0 ? 'p না ঘটলে সামনে কিছু নিশ্চিত হয় না' : 'পেছনের দিকে সব না-ঘটা নিশ্চিত'}`,
      `I: ${why(vv[0])}; II: ${why(vv[1])}`,
      `উত্তর: ${ans}`,
    ],
    trick: 'সামনে ঘটলে → পরেরগুলো ঘটবে; পেছনে না ঘটলে → আগেরগুলো ঘটেনি। বাকি সব "নিশ্চিত নয়"।',
  });
}

// ================================================================ GENERATED 2: negation of statements
const NS = [
  ['students', 'honest', 'ছাত্র', 'সৎ'], ['rivers', 'clean', 'নদী', 'পরিষ্কার'], ['shops', 'open', 'দোকান', 'খোলা'], ['trains', 'late', 'ট্রেন', 'দেরিতে'],
  ['players', 'fit', 'খেলোয়াড়', 'সুস্থ'], ['roads', 'safe', 'রাস্তা', 'নিরাপদ'], ['books', 'costly', 'বই', 'দামি'], ['teachers', 'strict', 'শিক্ষক', 'কড়া'],
  ['politicians', 'corrupt', 'রাজনীতিবিদ', 'দুর্নীতিগ্রস্ত'], ['phones', 'expensive', 'ফোন', 'দামি'], ['flowers', 'red', 'ফুল', 'লাল'], ['children', 'happy', 'শিশু', 'খুশি'],
];
function negQ() {
  const [X, Y, xb, yb] = pick(NS);
  const T = {
    all: [`All ${X} are ${Y}.`, `সব ${xb} ${yb}।`],
    no: [`No ${X} are ${Y}.`, `কোনো ${xb} ${yb} নয়।`],
    some: [`Some ${X} are ${Y}.`, `কিছু ${xb} ${yb}।`],
    not: [`Some ${X} are not ${Y}.`, `কিছু ${xb} ${yb} নয়।`],
  };
  const NEG = { all: 'not', not: 'all', some: 'no', no: 'some' };
  const k = pick(['all', 'no', 'some', 'not']), ans = T[NEG[k]][0];
  const wr = Object.keys(T).filter((x) => x !== NEG[k] && x !== k).map((x) => T[x][0]);
  wr.push(k === 'all' ? `All ${X} are not ${Y}.` : k === 'no' ? `Most ${X} are not ${Y}.` : `Most ${X} are ${Y}.`);
  return mkS({
    en: `Which of the following is the logical negation (contradiction) of the statement “${T[k][0]}”?`,
    bn: `“${T[k][1]}” — এই বিবৃতির যৌক্তিক বিপরীত (negation) কোনটি?`,
    ans, wrong: wr,
    steps: [
      'Negation = এমন বিবৃতি যা মূলটার সাথে কখনো একসাথে সত্য হয় না, আবার একসাথে মিথ্যাও হয় না',
      'জোড়া: All ↔ Some not, Some ↔ No (কেন: একটা ভুল প্রমাণ করতে ঠিক অন্যটার একটা উদাহরণই যথেষ্ট)',
      `"${T[k][0]}"-এর negation = "${ans}"`,
      k === 'all' ? `ফাঁদ: "No ${X} are ${Y}" বা "All ${X} are not ${Y}" — এগুলো বিপরীত (contrary), negation নয়; দুটোই একসাথে মিথ্যা হতে পারে` : 'ফাঁদ: বিপরীত শব্দ বসানো (contrary) আর negation এক নয়',
      `উত্তর: ${ans}`,
    ],
    trick: '"সব নয়" = "কিছু নয়" (Some not); "কোনোটাই নয়"-এর negation = "অন্তত একটি" (Some)।',
  });
}

// ================================================================ GENERATED 3: numeric data inference
const DI_OPTS = ['Definitely true', 'Definitely false', 'Cannot be determined', 'Probably true'];
function numQ() {
  const N = ri(4, 12) * 10, a = ri(Math.ceil(N * 0.5), Math.floor(N * 0.85)), b = ri(Math.ceil(N * 0.4), Math.floor(N * 0.85));
  const L = Math.max(0, a + b - N), H = Math.min(a, b);
  if (L === 0 || H - L < 3) return numQ();
  const [s1, s2, b1, b2] = pick([['cricket', 'football', 'ক্রিকেট', 'ফুটবল'], ['tea', 'coffee', 'চা', 'কফি'], ['Hindi', 'English', 'হিন্দি', 'ইংরেজি'], ['Maths', 'Science', 'অঙ্ক', 'বিজ্ঞান']]);
  const vb = { cricket: 'খেলে', tea: 'পছন্দ করে', Hindi: 'জানে', Maths: 'পছন্দ করে' }[s1], ve = { cricket: 'play', tea: 'like', Hindi: 'know', Maths: 'like' }[s1], ve3 = ve + 's';
  const claims = [
    [`At least ${L} of them ${ve} both.`, `অন্তত ${L} জন দুটোই ${vb}।`, 0, `দুই দল যতটা পারা যায় আলাদা রাখলেও ${a} + ${b} − ${N} = ${L} জন মিলবেই`],
    [`At least ${L + ri(1, H - L - 1)} of them ${ve} both.`, null, 2, `সর্বনিম্ন ${L}, সর্বোচ্চ ${H} — এর মাঝের দাবি নিশ্চিত নয়`],
    [`More than ${H} of them ${ve} both.`, `${H} জনের বেশি দুটোই ${vb}।`, 1, `দুটোই করে এমন লোক ছোট দলের (${H}) বেশি হতে পারে না`],
    [`Nobody ${ve3} both.`, `কেউই দুটো একসাথে ${vb} না।`, 1, `${a} + ${b} > ${N}, তাই কমপক্ষে ${L} জন দুটোই করে`],
    [`Exactly ${ri(L + 1, H - 1)} of them ${ve} both.`, null, 2, `সংখ্যাটা ${L} থেকে ${H}-এর মধ্যে যেকোনো হতে পারে`],
    [`At most ${H} of them ${ve} both.`, `সর্বাধিক ${H} জন দুটোই ${vb}।`, 0, `দুটোই করা লোক ছোট দলের চেয়ে বেশি হতে পারে না`],
  ];
  const c = pick(claims);
  const num = c[0].match(/\d+/g)?.slice(-1)[0];
  const cbn = c[1] || (c[0].startsWith('Exactly') ? `ঠিক ${num} জন দুটোই ${vb}।` : `অন্তত ${num} জন দুটোই ${vb}।`);
  return fixed({
    en: `Statement: In a group of ${N} people, ${a} ${ve} ${s1} and ${b} ${ve} ${s2}. Conclusion: ${c[0]} Is the conclusion definitely true, definitely false, or can it not be determined?`,
    bn: `বিবৃতি: ${N} জনের একটি দলে ${a} জন ${b1} ও ${b} জন ${b2} ${vb}। সিদ্ধান্ত: ${cbn} সিদ্ধান্তটি নিশ্চিত সত্য, নিশ্চিত মিথ্যা, না নির্ণয় করা যায় না?`,
    opts: DI_OPTS, ans: DI_OPTS[c[2]],
    steps: [
      `দুটোই এমন লোকের সর্বনিম্ন = ${a} + ${b} − ${N} = ${L} (কেন: মোট ${N} জনে ${a + b} টা "হ্যাঁ" ঢোকাতে গেলে ${L} জনকে দুবার গুনতেই হবে)`,
      `সর্বোচ্চ = min(${a}, ${b}) = ${H} (ছোট দলটা পুরো বড় দলের ভেতরে)`,
      `তাই "দুটোই" = ${L} থেকে ${H}-এর মধ্যে যেকোনো সংখ্যা`,
      `সিদ্ধান্ত: ${c[3]}`,
      `উত্তর: ${DI_OPTS[c[2]]}`,
    ],
    trick: 'সংখ্যার তথ্যে "Probably" প্রায় কখনো নয় — আগে সম্ভাব্য পরিসর (min–max) বের করো: পুরো পরিসরে সত্য → নিশ্চিত; কোথাও সত্য নয় → মিথ্যা; মাঝামাঝি → নির্ণয় করা যায় না।',
  });
}

// ================================================================ GENERATED 4: comparison inference (all orders checked)
const PPL = ['Amit', 'Bina', 'Chandan', 'Dipa', 'Esha', 'Farhan', 'Gopal', 'Hena'];
const ADJ = [['taller', 'shorter', 'লম্বা', 'বেঁটে'], ['older', 'younger', 'বড় (বয়সে)', 'ছোট (বয়সে)'], ['richer', 'poorer', 'ধনী', 'গরিব'], ['heavier', 'lighter', 'ভারী', 'হালকা']];
function perms(a) { if (a.length <= 1) return [a]; return a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map((p) => [x, ...p])); }
function ordQ() {
  const n = pick([4, 5]), P = sample(PPL, n), [up, dn, ub, db] = pick(ADJ);
  const truth = shuffle(P); // truth[0] is the most (tallest)
  const rk = (x, o) => o.indexOf(x);
  for (let g = 0; g < 200; g++) {
    const clues = [];
    const k = n - 1 - (Math.random() < 0.5 ? 1 : 0);
    while (clues.length < k) { const [x, y] = sample(P, 2); if (!clues.some((c) => (c[0] === x && c[1] === y) || (c[0] === y && c[1] === x))) clues.push(rk(x, truth) < rk(y, truth) ? [x, y] : [y, x]); }
    if (!P.every((z) => clues.some((c) => c.includes(z)))) continue;
    const all = perms(P).filter((o) => clues.every(([x, y]) => rk(x, o) < rk(y, o)));
    const pairs = [];
    for (const x of P) for (const y of P) if (x < y && !clues.some((c) => c.includes(x) && c.includes(y))) pairs.push([x, y]);
    if (!pairs.length) continue;
    const [x, y] = pick(pairs), word = Math.random() < 0.5;
    const claim = (o) => (word ? rk(x, o) < rk(y, o) : rk(x, o) > rk(y, o));
    const vs = all.map(claim), v = vs.every(Boolean) ? 0 : vs.every((z) => !z) ? 1 : 2;
    if (v === 2 && Math.random() < 0.4) continue;
    const say = ([a, b], i) => (i % 2 ? `${b} is ${dn} than ${a}` : `${a} is ${up} than ${b}`);
    const sayb = ([a, b], i) => (i % 2 ? `${b}, ${a}-এর চেয়ে ${db}` : `${a}, ${b}-এর চেয়ে ${ub}`);
    const ex = all[0];
    return fixed({
      en: `Statements: ${clues.map(say).join('; ')}. Conclusion: ${x} is ${word ? up : dn} than ${y}. Is the conclusion definitely true, definitely false, or can it not be determined?`,
      bn: `বিবৃতি: ${clues.map(sayb).join('; ')}। সিদ্ধান্ত: ${x}, ${y}-এর চেয়ে ${word ? ub : db}। সিদ্ধান্তটি নিশ্চিত সত্য, নিশ্চিত মিথ্যা, না নির্ণয় করা যায় না?`,
      opts: DI_OPTS, ans: DI_OPTS[v],
      steps: [
        `সব তথ্য একই দিকে লেখো (${up} > ${dn}): ${clues.map(([a, b]) => `${a} > ${b}`).join(', ')}`,
        `${x} থেকে ${y} পর্যন্ত ">"-এর একটানা শিকল আছে কিনা দেখো (কেন: শুধু শিকল থাকলেই তুলনা নিশ্চিত)`,
        v === 2 ? `শিকল নেই — যেমন ক্রম ${all.find(claim).join(' > ')} ও ${all.find((o) => !claim(o)).join(' > ')} দুটোই তথ্যের সাথে মেলে` : `শিকল আছে: সব সম্ভাব্য ক্রমে (${all.length}টি, যেমন ${ex.join(' > ')}) ${x} ${rk(x, ex) < rk(y, ex) ? 'ওপরে' : 'নিচে'}`,
        `উত্তর: ${DI_OPTS[v]}`,
      ],
      trick: 'দুজনের তুলনা নিশ্চিত শুধু যখন তাদের মধ্যে একই দিকের ">"-শিকল আছে; একজন দুজনেরই চেয়ে বড় হলেও ওই দুজনের নিজেদের ক্রম অজানা।',
    });
  }
  return ordQ();
}

// ================================================================ types
const types = [
  { id: 'asm2', lvl: 1, bn: 'বিবৃতি ও অনুমান (দুটি অনুমান)', gen: () => bank2('asm') },
  { id: 'con2', lvl: 1, bn: 'বিবৃতি ও সিদ্ধান্ত (দুটি সিদ্ধান্ত)', gen: () => bank2('con') },
  { id: 'ess', lvl: 1, bn: 'অপরিহার্য অংশ (Verification of truth)', gen: essQ },
  { id: 'neg', lvl: 1, bn: 'বিবৃতির যৌক্তিক বিপরীত (Negation)', gen: negQ },
  { id: 'asm3', lvl: 2, bn: 'তিনটি অনুমান (CSAT ধরন)', gen: () => bank3('asm') },
  { id: 'con3', lvl: 2, bn: 'তিনটি সিদ্ধান্ত (CSAT ধরন)', gen: () => bank3('con') },
  { id: 'inf5', lvl: 2, bn: 'অনুচ্ছেদ থেকে অনুমিতি (DT/PT/DI/PF/DF)', gen: infQ },
  { id: 'ar', lvl: 2, bn: 'বিবৃতি ও কারণ (Assertion–Reason)', gen: arQ },
  { id: 'cond', lvl: 2, bn: 'শর্তসাপেক্ষ বিবৃতি (If–then, Either–or)', gen: () => condQ(false) },
  { id: 'ordinf', lvl: 2, bn: 'তুলনা থেকে সিদ্ধান্ত (নিশ্চিত/নির্ণয় অযোগ্য)', gen: ordQ },
  { id: 'condx', lvl: 3, bn: 'Only if / Unless / Iff / শিকল', gen: () => (Math.random() < 0.35 ? chainQ() : condQ(true)) },
  { id: 'numinf', lvl: 3, bn: 'সংখ্যার তথ্য থেকে সিদ্ধান্ত (min–max)', gen: numQ },
];

// ================================================================ lessons
const ex2 = (b, i, j) => b[i][2][j];
const lessons = [
  {
    t: 'বিবৃতি-ভিত্তিক প্রশ্ন কী — একদম শুরু থেকে', lvl: 1, drill: ['asm2', 'con2'],
    points: [
      'একটি বিবৃতি (statement) দেওয়া থাকে — বক্তব্য, নোটিশ, বিজ্ঞাপন, খবর বা পরামর্শ। তারপর কয়েকটি অনুমান (assumption) বা সিদ্ধান্ত (conclusion)।',
      'Assumption = বক্তা যা মনে মনে ধরে নিয়েছেন কিন্তু বলেননি (না বলা ভিত্তি)। Conclusion = বিবৃতি থেকে যা বের করা যায় (ফলাফল)।',
      'কেন আলাদা: assumption বিবৃতির আগে আসে (ভিত্তি), conclusion পরে আসে (ফল)।',
      'নিয়ম: বিবৃতিকে সত্য ধরো; নিজের মতামত বা বাইরের জ্ঞান ঢোকাবে না।',
      'চরম শব্দ (only, all, never, completely, certainly) থাকলে বিকল্পটা সাধারণত implicit নয় / follow করে না।',
    ],
    exs: [{ q: `বিবৃতি: ${ASM[11][1]} অনুমান I. ${ex2(ASM, 11, 0)[1]} II. ${ex2(ASM, 11, 1)[1]}`, steps: [`I: ${ex2(ASM, 11, 0)[3]} → implicit`, `II: ${ex2(ASM, 11, 1)[3]} → implicit নয়`, 'উত্তর: শুধু I'] }],
  },
  {
    t: 'Assumption: Negation test ও চেনার নিয়ম', lvl: 1, drill: ['asm2', 'asm3'],
    points: [
      'Negation test: অনুমানের উল্টোটা ধরো। তাতে বিবৃতি/পরামর্শ অর্থহীন হয়ে গেলে অনুমানটা implicit।',
      'কেন কাজ করে: বক্তা যদি উল্টোটা বিশ্বাস করতেন, তিনি কথাটা বলতেনই না — তাই ওটা তাঁর না-বলা ভিত্তি।',
      'পরামর্শ/বিজ্ঞাপনে implicit: (১) ফলটা কাম্য, (২) পরামর্শ মানা সম্ভব, (৩) মানুষ শুনবে/সাড়া দেবে।',
      'সিদ্ধান্ত/নীতিতে implicit: (১) সমস্যা আছে, (২) পদক্ষেপ সমস্যা কমাবে, (৩) বাস্তবায়ন সম্ভব।',
      'Implicit নয়: চরম দাবি, অপ্রাসঙ্গিক বিষয়, বিবৃতির বিরোধী কথা, শুধু "সম্ভাব্য কারণ" (একাধিক কারণ থাকতে পারে)।',
    ],
    table: [['পরামর্শ / আবেদন', 'ফল কাম্য + মানা সম্ভব + মানুষ শুনবে'], ['নীতি / সিদ্ধান্ত', 'সমস্যা আছে + পদক্ষেপ কাজ করবে + সম্পদ আছে'], ['বিজ্ঞাপন', 'চাহিদা আছে + দাবি বিশ্বাসযোগ্য'], ['চরম শব্দ', 'only / all / never → সাধারণত implicit নয়']],
    exs: [{ q: `বিবৃতি: ${ASM[25][1]} — "${ex2(ASM, 25, 1)[1]}" কি implicit?`, steps: ['উল্টো ধরো: খরচ বাড়েনি', 'তবু দাম বাড়ানো যায় (লাভ বাড়াতে) — বিবৃতি অর্থহীন হয় না', 'তাই implicit নয়'] }],
  },
  {
    t: 'Conclusion: কী follow করে, কী করে না', lvl: 1, drill: ['con2', 'con3'],
    points: [
      'Follow করে: সরাসরি বলা কথা অন্যভাবে লেখা, সহজ হিসাব (50 − 30 = 20), নিয়ম প্রয়োগ (শুধু স্নাতক আবেদন করতে পারেন → আবেদনকারী স্নাতক)।',
      'Follow করে না: ভবিষ্যৎ ভবিষ্যদ্বাণী, কারণ অনুমান (যদি বলা না থাকে), অন্য জায়গায় সাধারণীকরণ (ক্লাস → স্কুল), চরম শব্দ।',
      'কেন কাজ করে: সিদ্ধান্তকে বিবৃতির "ভেতরে" থাকতে হবে — একটুও বাইরের তথ্য লাগলে সেটা সিদ্ধান্ত নয়।',
      '"Only A can do X; B did X" → B is A (নিয়ম মানা হয়েছে ধরা হয়)।',
    ],
    exs: [{ q: `বিবৃতি: ${CON[6][1]}`, steps: ['50 − 30 = 20 ছেলে → follows', 'মেয়েরা পড়াশোনায় ভালো → তথ্য নেই', '30 > 25 → মেয়েরা সংখ্যাগরিষ্ঠ follows'] }],
  },
  {
    t: 'অনুচ্ছেদ থেকে অনুমিতি: পাঁচ ধাপের মাপকাঠি', lvl: 2, drill: ['inf5'],
    points: [
      'Definitely true: সরাসরি বলা বা হিসাব করে নিশ্চিত। Definitely false: সরাসরি উল্টো বলা।',
      'Probably true / false: বলা নেই, কিন্তু তথ্য একদিকে জোরালো ইঙ্গিত দেয়।',
      'Data inadequate: বিষয়টা নিয়ে অনুচ্ছেদে কোনো তথ্যই নেই।',
      'কেন কাজ করে: প্রশ্নটা আসলে "অনুচ্ছেদ কতটা সমর্থন করে" তার মাপ — পূর্ণ সমর্থন, আংশিক, শূন্য, আংশিক বিরোধ, পূর্ণ বিরোধ।',
      'ক্রম: আগে দেখো তথ্য আছে কিনা (না থাকলে DI), তারপর সরাসরি কিনা (DT/DF), শেষে ইঙ্গিত (PT/PF)।',
    ],
    table: [['সরাসরি বলা / হিসাব', 'Definitely true'], ['ইঙ্গিত পক্ষে', 'Probably true'], ['কোনো তথ্য নেই', 'Data inadequate'], ['ইঙ্গিত বিপক্ষে', 'Probably false'], ['সরাসরি উল্টো', 'Definitely false']],
    exs: [{ q: `অনুচ্ছেদ: ${PSG[1][1]} — "${PSG[1][2][3][1]}"`, steps: ['সেচ নিয়ে সরাসরি কিছু নেই', 'কিন্তু বাগানগুলো "বৃষ্টিনির্ভর" — উল্টো ইঙ্গিত', 'উত্তর: Probably false'] }],
  },
  {
    t: 'Assertion–Reason: তিন ধাপ', lvl: 2, drill: ['ar'],
    points: [
      'ধাপ ১: A আলাদা করে সত্য কিনা। ধাপ ২: R আলাদা করে সত্য কিনা।',
      'ধাপ ৩ (দুটো সত্য হলে): "A, কারণ R" — বাক্যটা অর্থপূর্ণ ব্যাখ্যা দিলে (a), না দিলে (b)।',
      'A সত্য, R মিথ্যা → (c); A মিথ্যা, R সত্য → (d)।',
      'কেন কাজ করে: ব্যাখ্যা হতে হলে R-কে A-র "কেন"-র উত্তর দিতে হবে; দুটো আলাদা সত্য তথ্য হলেই চলবে না।',
      'ফাঁদ: R সত্য ও A-র বিষয়েই, কিন্তু অন্য দিকের কথা (যেমন A লোকসভা, R রাজ্যসভা) → (b)।',
    ],
    exs: [{ q: `A: ${AR[1][1]} R: ${AR[1][3]}`, steps: ['A সত্য, R সত্য', '"বরফ ভাসে, কারণ তার ঘনত্ব কম" — অর্থপূর্ণ', 'উত্তর (a)'] }, { q: `A: ${AR[36][1]} R: ${AR[36][3]}`, steps: ['A সত্য', 'R মিথ্যা (কুঁজে চর্বি)', 'উত্তর (c)'] }],
  },
  {
    t: 'শর্তসাপেক্ষ বিবৃতি: If, Only if, Unless, Either', lvl: 2, drill: ['cond', 'condx'],
    points: [
      'If p then q: p ঘটলে q নিশ্চিত (modus ponens); q না ঘটলে p ঘটেনি (contrapositive)।',
      'ফাঁদ: q ঘটলে p ঘটেছে — ভুল; p না ঘটলে q ঘটেনি — ভুল। কেন: q অন্য কারণেও ঘটতে পারে।',
      'p only if q = If p then q। Unless q, not p = If p then q। Either p or q = If not p then q।',
      'p if and only if q: দুদিকেই চলে। Not both p and q: একটা ঘটলে অন্যটা নয়।',
      'শিকল p → q → r: সামনে ঘটা ছড়ায় (p ⇒ r), পেছনে না-ঘটা ছড়ায় (not r ⇒ not p)।',
    ],
    formula: ['If p then q ≡ If not q then not p', 'p only if q ≡ If p then q', 'Unless q, not p ≡ If p then q', 'Either p or q ≡ If not p then q'],
    exs: [{ q: 'যদি বৃষ্টি হয়, খেলা বাতিল হয়। খেলা বাতিল হয়নি। I. বৃষ্টি হয়নি II. বৃষ্টি হয়েছে', steps: ['q না ঘটলে p ঘটেনি (contrapositive)', 'I নিশ্চিত, II মিথ্যা', 'উত্তর: শুধু I'] }],
  },
  {
    t: 'Negation, তুলনা ও সংখ্যার তথ্য', lvl: 2, drill: ['neg', 'ordinf', 'numinf'],
    points: [
      'Negation-জোড়া: All ↔ Some not, Some ↔ No। "সব X ভালো"-র negation "কিছু X ভালো নয়" — "কোনো X ভালো নয়" নয়।',
      'তুলনা: দুজনের মধ্যে একই দিকের ">"-শিকল থাকলেই সিদ্ধান্ত নিশ্চিত; নইলে নির্ণয় করা যায় না।',
      'সংখ্যা: দুটো দলেই আছে এমন লোক min = A + B − N, max = min(A, B)। পরিসরের ভেতরের নির্দিষ্ট দাবি "নির্ণয় করা যায় না"।',
      'কেন কাজ করে: নিশ্চিত হতে হলে তথ্যের সাথে মেলে এমন সব সম্ভাবনায় দাবি সত্য হতে হবে — একটা সম্ভাবনাতেও মিথ্যা হলে নিশ্চিত নয়।',
    ],
    exs: [{ q: '60 জনের 40 জন চা, 35 জন কফি খায়। "অন্তত 15 জন দুটোই খায়"?', steps: ['min = 40 + 35 − 60 = 15', 'সব সম্ভাবনায় ≥ 15', 'নিশ্চিত সত্য'] }],
  },
  {
    t: 'অপরিহার্য অংশ (Verification of truth)', lvl: 1, drill: ['ess'],
    points: [
      'প্রশ্ন: "X always has …" — এমন জিনিস বাছো যা ছাড়া X হতেই পারে না।',
      'পদ্ধতি: প্রতিটি বিকল্পের জন্য একটা ব্যতিক্রম খোঁজো (পাতাহীন গাছ, বালিহীন বরফ-মরুভূমি)। ব্যতিক্রম পেলে বাদ।',
      'কেন কাজ করে: "always" একটা সর্বজনীন দাবি — একটি ব্যতিক্রমই সেটাকে ভুল প্রমাণ করে।',
      'উত্তর সাধারণত সংজ্ঞার অংশ: নদী → জল, খেলা → নিয়ম, নেতা → অনুগামী।',
    ],
    exs: [{ q: 'A desert always has: Sand / Camels / Very little rainfall / Oasis', steps: ['বরফ-মরুভূমিতে বালি নেই, উট নেই', 'মরূদ্যান সব জায়গায় নয়', 'উত্তর: Very little rainfall'] }],
  },
  {
    t: '⚡ দ্রুত সমাধানের কৌশল', lvl: 3, drill: ['asm3', 'con3', 'condx', 'numinf'],
    points: [
      'চরম শব্দ স্ক্যান: only / all / never / always / completely / certainly → প্রায় সবসময় ✘ — আগে এগুলো বাদ।',
      'CSAT 3-বিকল্প: একটি নিশ্চিত ✘ পেলেই যে বিকল্পে সেটা আছে সব বাদ; প্রায়ই দুটি যাচাইয়েই উত্তর।',
      'Assumption বনাম Conclusion গুলিয়ো না: বিবৃতির "আগে" (ভিত্তি) না "পরে" (ফল)?',
      'If-then প্রশ্নে চার লাইন মুখস্থ: p ⇒ q ✔, not q ⇒ not p ✔, q ⇒ p ✘, not p ⇒ not q ✘।',
      'সংখ্যা/তুলনা প্রশ্নে "Probably" কখনো নয় — হয় নিশ্চিত, নয় নির্ণয় অযোগ্য।',
      'উত্তর যাচাই: বেছে নেওয়া assumption-এর উল্টো ধরে আরেকবার বিবৃতি পড়ো — অর্থহীন লাগলে ঠিক।',
    ],
    exs: [{ q: `বিবৃতি: ${ASM[28][1]} — 1, 2, 3-এর মধ্যে কোনগুলো implicit?`, steps: [`3: ${ASM[28][2][2][3]} → ✘`, '3 আছে এমন বিকল্প বাদ', '1 ও 2 negation test-এ ✔ → "1 and 2 only"'] }],
  },
];

// ================================================================ notes
const P = (name, identify, method, ex, types, shortcut, trap) => ({ name, identify, method, ex, ...(types ? { types } : {}), ...(shortcut ? { shortcut } : {}), ...(trap ? { trap } : {}) });
const notes = {
  concept: [
    'বিবৃতি সবসময় সত্য ধরে নিতে হয়; উত্তর শুধু বিবৃতির ভেতরের তথ্য থেকে।',
    'Assumption = না-বলা ভিত্তি (বিবৃতির আগে); Conclusion = বিবৃতির ফল (পরে); Inference = অনুচ্ছেদ কতটা সমর্থন করে তার মাপ।',
    'Negation test: অনুমানের উল্টোটা সত্য হলে বিবৃতি অর্থহীন হয় → implicit।',
    'চরম শব্দ (only, all, never) সাধারণত ভুল বিকল্পের চিহ্ন।',
    'Assertion–Reason: আগে A আর R আলাদা যাচাই, তারপর "because" পরীক্ষা।',
    'If p then q: p ⇒ q এবং not q ⇒ not p বৈধ; উল্টো দুটো অবৈধ।',
    'Only if / Unless / Either সবকিছুকে "If … then …"-এ রূপান্তর করে নিলে একই নিয়ম।',
    'সংখ্যা বা তুলনার তথ্যে সব সম্ভাবনা মিলিয়ে দেখো — সব জায়গায় সত্য হলে তবেই নিশ্চিত।',
  ],
  patterns: [
    P('পরামর্শ / আবেদনের অনুমান', 'দেখলেই বুঝবে: "Do this…", "Please…", "Use…"।', ['ফল কাম্য?', 'মানা সম্ভব?', 'মানুষ শুনবে?'], { q: ASM[0][1], steps: ['মেট্রো সময়ে চলে → implicit', 'সবার কার্ড আছে → চরম, নয়'] }, ['asm2']),
    P('সরকারি নীতি / সিদ্ধান্তের অনুমান', 'দেখলেই বুঝবে: "The government has decided…"', ['সমস্যা আছে', 'পদক্ষেপ কাজ করবে', 'সম্পদ আছে'], { q: ASM[1][1], steps: ['প্রয়োজন আছে → implicit', 'সম্পদ আছে → implicit', 'শহরের হাসপাতাল বন্ধ → অপ্রাসঙ্গিক'] }, ['asm2', 'asm3']),
    P('বিজ্ঞাপনের অনুমান', 'দেখলেই বুঝবে: "Advertisement: …"', ['চাহিদা আছে', 'দাবি বিশ্বাস করবে'], { q: ASM[2][1], steps: ['চাহিদা → implicit', '30 দিনে সম্ভব → implicit', 'অন্য প্রতিষ্ঠান নেই → নয়'] }, ['asm2'], undefined, '"No other…" ধরনের চরম বিকল্প।'),
    P('"সম্ভাব্য কারণ" ফাঁদ', 'দেখলেই বুঝবে: বিকল্প একটা কারণ দেয় যা অনেক কারণের একটি।', ['উল্টো ধরো: অন্য কারণেও কি বিবৃতি অর্থপূর্ণ?', 'হ্যাঁ হলে implicit নয়'], { q: ASM[25][1], steps: ['খরচ বৃদ্ধি একমাত্র কারণ নয়', 'implicit নয়'] }, ['asm2', 'asm3']),
    P('"If you want…" শর্ত ফাঁদ', 'দেখলেই বুঝবে: পরামর্শ শর্তসাপেক্ষ।', ['শর্তটা ঘটেছে ধরে নেওয়া হয়নি'], { q: ASM[7][1], steps: ['বন্ধু WBCS দিতে চায় — ধরে নেওয়া হয়নি'] }, ['asm2']),
    P('সরাসরি তথ্য / হিসাব সিদ্ধান্ত', 'দেখলেই বুঝবে: সংখ্যা, সময়, নিয়ম দেওয়া।', ['হিসাব করো', 'একই কথা অন্যভাবে'], { q: CON[13][1], steps: ['8 + 2 = 10 → follows'] }, ['con2']),
    P('নিয়ম প্রয়োগ (Only…can)', 'দেখলেই বুঝবে: "Only X can…; Y did…"', ['Y অবশ্যই X'], { q: CON[3][1], steps: ['মিতা স্নাতক → follows', 'পদ পাবে → নয়'] }, ['con2']),
    P('ভবিষ্যৎ ও সাধারণীকরণ', 'দেখলেই বুঝবে: next year, will, whole state, all teachers।', ['ভবিষ্যৎ অজানা', 'অংশ থেকে সমগ্র নয়'], { q: CON[0][1], steps: ['পরের বছরও বাড়বে → নয়'] }, ['con2', 'con3']),
    P('পাঁচ-স্তরের অনুমিতি', 'দেখলেই বুঝবে: DT / PT / DI / PF / DF বিকল্প।', ['তথ্য আছে? না → DI', 'সরাসরি? → DT/DF', 'ইঙ্গিত → PT/PF'], { q: PSG[0][1], steps: ['দুচাকা দ্বিগুণ, রাস্তা 10% → গাড়িপিছু জায়গা কমেছে: DT'] }, ['inf5']),
    P('Assertion–Reason', 'দেখলেই বুঝবে: A ও R দুটি বিবৃতি।', ['A সত্য?', 'R সত্য?', 'A because R?'], { q: 'A: লোহায় মরচে পড়ে। R: মরচেতে অক্সিজেন ও জল লাগে।', steps: ['দুটো সত্য', 'R-ই কারণ → (a)'] }, ['ar'], undefined, 'R সত্য ও প্রাসঙ্গিক কিন্তু ব্যাখ্যা নয় → (b)।'),
    P('অপরিহার্য অংশ', 'দেখলেই বুঝবে: "always has"।', ['প্রতি বিকল্পে ব্যতিক্রম খোঁজো'], { q: 'A bird always has: Ability to fly / Feathers / Nest / Song', steps: ['উটপাখি ওড়ে না', 'উত্তর: Feathers'] }, ['ess']),
    P('If–then (modus ponens / tollens)', 'দেখলেই বুঝবে: If…then + একটা তথ্য।', ['p ⇒ q', 'not q ⇒ not p', 'বাকিগুলো নিশ্চিত নয়'], { q: 'যদি বিদ্যুৎ যায়, জেনারেটর চলে। জেনারেটর চলছে না।', steps: ['not q ⇒ not p', 'বিদ্যুৎ যায়নি'] }, ['cond'], undefined, 'q ঘটেছে দেখে p ঘটেছে ধরা।'),
    P('Only if / Unless / Either', 'দেখলেই বুঝবে: "only if", "unless", "either…or"।', ['If-then-এ রূপান্তর', 'তারপর একই নিয়ম'], { q: 'রবি পুনে যাবে কেবল যদি চাকরি পায়। রবি পুনে যায়নি।', steps: ['p → q (পুনে → চাকরি)', 'not p থেকে কিছু নিশ্চিত নয়'] }, ['condx']),
    P('If-শিকল', 'দেখলেই বুঝবে: দুটি if-then যুক্ত।', ['p → q → r', 'সামনে ঘটা, পেছনে না-ঘটা'], { q: 'বাঁধ উপচালে গ্রাম ডোবে; গ্রাম ডুবলে স্কুল বন্ধ। স্কুল খোলা।', steps: ['not r ⇒ not q ⇒ not p', 'গ্রাম ডোবেনি, বাঁধ উপচায়নি'] }, ['condx']),
    P('Negation', 'দেখলেই বুঝবে: "logical negation / contradiction of"।', ['All ↔ Some not', 'Some ↔ No'], { q: '"সব নদী পরিষ্কার"-এর negation', steps: ['কিছু নদী পরিষ্কার নয়'] }, ['neg'], undefined, '"কোনো নদী পরিষ্কার নয়" বেছে ফেলা।'),
    P('তুলনা থেকে নিশ্চিত/নির্ণয় অযোগ্য', 'দেখলেই বুঝবে: taller/older তথ্য + একটি জোড়ার সিদ্ধান্ত।', ['সব তথ্য একদিকে লেখো', 'শিকল খোঁজো'], { q: 'A > B, A > C। B > C?', steps: ['B ও C-র শিকল নেই', 'নির্ণয় করা যায় না'] }, ['ordinf']),
    P('সংখ্যার তথ্য থেকে সিদ্ধান্ত', 'দেখলেই বুঝবে: মোট, দুটি দলের সংখ্যা, "at least / exactly / more than"।', ['min = A + B − N', 'max = min(A, B)', 'দাবিটা পরিসরের সাথে মেলাও'], { q: '80 জনে 50 ও 45 — "অন্তত 15 দুটোই"?', steps: ['min = 15', 'নিশ্চিত সত্য'] }, ['numinf']),
  ],
  mistakes: [
    'নিজের মতামত/বাস্তব জ্ঞান দিয়ে বিচার করা।',
    'সম্ভাব্য কারণকে আবশ্যিক অনুমান ধরা।',
    'শর্তসাপেক্ষ পরামর্শে ("If you want…") শর্তটা ঘটেছে ধরা।',
    'Conclusion-এ ভবিষ্যৎ বা সাধারণীকরণ মেনে নেওয়া।',
    'Inference-এ "তথ্য নেই" আর "সম্ভবত মিথ্যা" গুলিয়ে ফেলা।',
    'A ও R দুটো সত্য দেখেই (a) দিয়ে দেওয়া।',
    'If p then q থেকে q ⇒ p বা not p ⇒ not q ধরা।',
    '"সব"-এর negation হিসেবে "কোনোটাই নয়" লেখা।',
  ],
  revise: [
    'Assumption = না-বলা ভিত্তি; Negation test',
    'চরম শব্দ = সাধারণত ✘',
    'Conclusion = বিবৃতির ভেতরেই থাকতে হবে',
    'DT / PT / DI / PF / DF = সমর্থনের মাপ',
    'A-R: সত্য? সত্য? because?',
    'If p then q ≡ If not q then not p',
    'p only if q ≡ If p then q',
    'Unless q, not p ≡ If p then q',
    'Either p or q ≡ If not p then q',
    'All ↔ Some not, Some ↔ No (negation)',
    'min both = A + B − N; max both = min(A, B)',
  ],
};

export default { id: 'statements', icon: '💬', en: 'Statements: Assumptions, Conclusions & Inferences', bn: 'বিবৃতি: অনুমান, সিদ্ধান্ত ও অনুমিতি', color: '#b45309', types, lessons, notes, calcs: [] };
