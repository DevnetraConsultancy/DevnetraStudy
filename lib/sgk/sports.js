// খেলাধুলা
export default [
  {
    id: 'cups', t: 'কাপ ও ট্রফি', icon: '🏆', h: ['কাপ / ট্রফি', 'খেলা'],
    q: '"{a}" কোন খেলার সঙ্গে যুক্ত?', r: 'নিচের কোনটি {b}-এর সঙ্গে যুক্ত?',
    d: `Durand Cup|Football|এশিয়ার প্রাচীনতম ফুটবল টুর্নামেন্ট (১৮৮৮)
Santosh Trophy|Football|জাতীয় রাজ্যভিত্তিক চ্যাম্পিয়নশিপ
Subroto Cup|Football|স্কুল স্তর
IFA Shield|Football
Copa America|Football|দক্ষিণ আমেরিকা
Merdeka Cup|Football|মালয়েশিয়া
Ranji Trophy|Cricket|প্রথম শ্রেণির জাতীয় চ্যাম্পিয়নশিপ
Duleep Trophy|Cricket
Irani Cup|Cricket
Vijay Hazare Trophy|Cricket|একদিনের ঘরোয়া
Syed Mushtaq Ali Trophy|Cricket|টি-টোয়েন্টি ঘরোয়া
Deodhar Trophy|Cricket
The Ashes|Cricket|ইংল্যান্ড বনাম অস্ট্রেলিয়া
Border-Gavaskar Trophy|Cricket|ভারত বনাম অস্ট্রেলিয়া
Beighton Cup|Hockey
Aga Khan Cup|Hockey
Rangaswami Cup|Hockey
Thomas Cup|Badminton|পুরুষ দল
Uber Cup|Badminton|মহিলা দল
Sudirman Cup|Badminton|মিশ্র দল
Davis Cup|Tennis|পুরুষ দল
Billie Jean King Cup|Tennis|মহিলা দল (আগে Fed Cup)
Ryder Cup|Golf|ইউরোপ বনাম আমেরিকা
Walker Cup|Golf|অপেশাদার
Swaythling Cup|Table Tennis|পুরুষ দল
Corbillon Cup|Table Tennis|মহিলা দল
Stanley Cup|Ice Hockey
America's Cup|Sailing (Yachting)
Webb Ellis Cup|Rugby|রাগবি বিশ্বকাপ
Tour de France|Cycling
Nehru Trophy|Boat Race|কেরলের পুন্নামাডা হ্রদ
Derby|Horse Racing`,
  },
  {
    id: 'players', t: 'দলে খেলোয়াড় সংখ্যা', icon: '👥', h: ['খেলা', 'প্রতি দলে খেলোয়াড়'],
    q: '{a} খেলায় মাঠে প্রতি দলে কতজন খেলোয়াড় থাকে?', norev: true,
    d: `Cricket|11
Football|11
Hockey|11
Basketball|5
Volleyball|6
Beach Volleyball|2
Kabaddi|7
Kho-Kho|9
Polo|4
Water Polo|7
Rugby Union|15
Rugby League|13
Netball|7
Handball|7
Baseball|9
Ice Hockey|6
Lacrosse (পুরুষ)|10`,
  },
  {
    id: 'terms', t: 'খেলার পরিভাষা', icon: '🏏', h: ['পরিভাষা', 'খেলা'],
    q: '"{a}" শব্দটি কোন খেলার সঙ্গে যুক্ত?', r: 'নিচের কোনটি {b}-এর পরিভাষা?',
    d: `Googly|Cricket
Popping Crease|Cricket
Silly Point|Cricket
Checkmate|Chess
Castling|Chess
Stalemate|Chess
Fool's Mate|Chess
Deuce|Tennis
Love|Tennis
Bully|Hockey
Penalty Corner|Hockey
Bogey|Golf
Birdie|Golf
Caddie|Golf
Hole in One|Golf
Slam Dunk|Basketball
Free Throw|Basketball
Spike|Volleyball
Do-or-Die Raid|Kabaddi
Jab|Boxing
Uppercut|Boxing
Bull's Eye|Shooting / Archery
Clean and Jerk|Weightlifting
Snatch|Weightlifting
Butterfly Stroke|Swimming
Half Nelson|Wrestling
Chukker|Polo
Pommel Horse|Gymnastics
Scrum|Rugby
Corner Kick|Football
Throw-in|Football
Cue|Billiards / Snooker
Spare|Bowling
Foil|Fencing`,
  },
  {
    id: 'olympics', t: 'অলিম্পিক আয়োজক শহর', icon: '🔥', h: ['সাল', 'আয়োজক শহর'],
    q: '{a} সালের গ্রীষ্মকালীন অলিম্পিক কোথায় হয়েছিল/হবে?', r: '{b}-এ কোন সালে গ্রীষ্মকালীন অলিম্পিক হয়েছিল/হবে?',
    d: `1896|Athens|প্রথম আধুনিক অলিম্পিক
1900|Paris|মহিলাদের প্রথম অংশগ্রহণ
1904|St. Louis
1908|London
1912|Stockholm
1920|Antwerp|অলিম্পিক পতাকা ও শপথ প্রথম
1924|Paris
1928|Amsterdam|ভারতের প্রথম হকি সোনা; অলিম্পিক মশাল প্রথম
1932|Los Angeles
1936|Berlin|ধ্যানচাঁদের অধিনায়কত্বে হকি সোনা
1948|London|স্বাধীন ভারতের প্রথম সোনা (হকি)
1952|Helsinki|কে.ডি. যাদবের ব্রোঞ্জ
1956|Melbourne
1960|Rome
1964|Tokyo|এশিয়ায় প্রথম অলিম্পিক
1968|Mexico City
1972|Munich
1976|Montreal
1980|Moscow|ভারতের অষ্টম হকি সোনা
1984|Los Angeles
1988|Seoul
1992|Barcelona
1996|Atlanta|লিয়েন্ডার পেজের ব্রোঞ্জ
2000|Sydney|কর্ণম মালেশ্বরীর ব্রোঞ্জ
2004|Athens
2008|Beijing|অভিনব বিন্দ্রার সোনা
2012|London
2016|Rio de Janeiro
2020|Tokyo|২০২১-এ অনুষ্ঠিত; নীরজ চোপড়ার সোনা
2024|Paris
2028|Los Angeles
2032|Brisbane`,
  },
  {
    id: 'sport-nick', t: 'খেলোয়াড়দের ডাকনাম', icon: '⚡', h: ['ডাকনাম', 'খেলোয়াড়'],
    q: '"{a}" নামে কে পরিচিত?', r: '{b}-এর ডাকনাম কী?',
    d: `The Wizard (হকির জাদুকর)|Dhyan Chand
Little Master|Sunil Gavaskar
Master Blaster|Sachin Tendulkar
Flying Sikh|Milkha Singh
Payyoli Express|P.T. Usha
Captain Cool|M.S. Dhoni
The Wall|Rahul Dravid
Haryana Hurricane|Kapil Dev
Prince of Kolkata (Dada)|Sourav Ganguly
Turbanator|Harbhajan Singh
Jumbo|Anil Kumble
Hitman|Rohit Sharma
Magnificent Mary|Mary Kom
Rawalpindi Express|Shoaib Akhtar
Sultan of Swing|Wasim Akram
The Don|Don Bradman
Black Pearl|Pele
Der Kaiser|Franz Beckenbauer
Lightning Bolt|Usain Bolt
Flying Fish|Michael Phelps`,
  },
  {
    id: 'stadiums', t: 'বিখ্যাত স্টেডিয়াম', icon: '🏟️', h: ['স্টেডিয়াম', 'শহর'],
    q: '{a} কোন শহরে অবস্থিত?', r: 'নিচের কোন স্টেডিয়ামটি {b}-এ অবস্থিত?',
    d: `Eden Gardens|Kolkata|ক্রিকেট
Vivekananda Yuba Bharati Krirangan (Salt Lake Stadium)|Kolkata|ফুটবল
Wankhede Stadium|Mumbai|ক্রিকেট
Brabourne Stadium|Mumbai|ক্রিকেট
Narendra Modi Stadium (Motera)|Ahmedabad|বিশ্বের বৃহত্তম ক্রিকেট স্টেডিয়াম; ২০২১-এ নাম বদল (আগে সর্দার প্যাটেল স্টেডিয়াম)
Arun Jaitley Stadium (Feroz Shah Kotla)|Delhi|২০১৯-এ নাম বদল
Jawaharlal Nehru Stadium|Delhi|২০১০ কমনওয়েলথ গেমসের প্রধান স্টেডিয়াম
Major Dhyan Chand National Stadium|Delhi|হকি
M. Chinnaswamy Stadium|Bengaluru
M.A. Chidambaram Stadium (Chepauk)|Chennai
Green Park|Kanpur
Barabati Stadium|Cuttack
Kalinga Stadium|Bhubaneswar|হকি বিশ্বকাপ ২০১৮ ও ২০২৩
Rajiv Gandhi International Stadium|Hyderabad
Holkar Stadium|Indore
Ekana Cricket Stadium|Lucknow
Lord's|London|"ক্রিকেটের মক্কা"
The Oval|London
Wembley Stadium|London|ফুটবল
Old Trafford|Manchester
Melbourne Cricket Ground (MCG)|Melbourne
Sydney Cricket Ground (SCG)|Sydney
The Gabba|Brisbane
Eden Park|Auckland
Maracana|Rio de Janeiro|ফুটবল
Camp Nou|Barcelona|ফুটবল
Santiago Bernabeu|Madrid|ফুটবল
Beijing National Stadium (Bird's Nest)|Beijing|২০০৮ অলিম্পিক`,
  },
  {
    id: 'sportspersons', t: 'ক্রীড়াবিদ ও খেলা', icon: '🏅', h: ['ক্রীড়াবিদ', 'খেলা'],
    q: '{a} কোন খেলার সঙ্গে যুক্ত?', r: 'নিচের কে {b}-এর খেলোয়াড়?',
    d: `Neeraj Chopra|Javelin Throw|টোকিও ২০২০ সোনা, প্যারিস ২০২৪ রুপো
Sumit Antil|Para Javelin Throw|প্যারালিম্পিকে পরপর দুটি সোনা (২০২০, ২০২৪)
Avinash Sable|Steeplechase
Hima Das|Athletics (Sprint)|"ঢিং এক্সপ্রেস"
P.V. Sindhu|Badminton|অলিম্পিকে দুটি পদক (২০১৬ রুপো, ২০২০ ব্রোঞ্জ)
Saina Nehwal|Badminton
Lakshya Sen|Badminton
Pullela Gopichand|Badminton
Mary Kom|Boxing|ছয়বারের বিশ্ব চ্যাম্পিয়ন
Lovlina Borgohain|Boxing
Nikhat Zareen|Boxing
Mirabai Chanu|Weightlifting
Karnam Malleswari|Weightlifting
Abhinav Bindra|Shooting|ভারতের প্রথম ব্যক্তিগত অলিম্পিক সোনা
Manu Bhaker|Shooting|প্যারিস ২০২৪-এ দুটি ব্রোঞ্জ
Avani Lekhara|Para Shooting
Sushil Kumar|Wrestling
Sakshi Malik|Wrestling
Bajrang Punia|Wrestling
Dipa Karmakar|Gymnastics|প্রোদুনোভা ভল্ট
Viswanathan Anand|Chess
D. Gukesh|Chess|২০২৪-এ সর্বকনিষ্ঠ বিশ্ব চ্যাম্পিয়ন
R. Praggnanandhaa|Chess
Koneru Humpy|Chess
Pankaj Advani|Billiards ও Snooker
Geet Sethi|Billiards ও Snooker
Leander Paes|Tennis
Sania Mirza|Tennis
Sunil Chhetri|Football|ভারতের সর্বাধিক আন্তর্জাতিক গোলদাতা
Baichung Bhutia|Football
Dhanraj Pillay|Hockey
P.R. Sreejesh|Hockey|গোলরক্ষক
Achanta Sharath Kamal|Table Tennis
Manika Batra|Table Tennis
Deepika Kumari|Archery
Aditi Ashok|Golf
Mithali Raj|Cricket`,
  },
];
