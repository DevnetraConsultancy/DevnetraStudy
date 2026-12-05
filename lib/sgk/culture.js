// শিল্প ও সংস্কৃতি
export default [
  {
    id: 'dance-classical', t: 'শাস্ত্রীয় নৃত্য', icon: '💃', h: ['নৃত্য', 'রাজ্য'],
    q: '{a} কোন রাজ্যের শাস্ত্রীয় নৃত্য?', r: '{b}-এর শাস্ত্রীয় নৃত্য কোনটি?',
    d: `Bharatanatyam|Tamil Nadu|সংগীত নাটক আকাদেমি স্বীকৃত ৮টি শাস্ত্রীয় নৃত্যের একটি
Kathakali|Kerala
Mohiniyattam|Kerala
Kuchipudi|Andhra Pradesh
Odissi|Odisha
Kathak|Uttar Pradesh
Manipuri|Manipur
Sattriya|Assam|২০০০ সালে শাস্ত্রীয় স্বীকৃতি`,
  },
  {
    id: 'dance-folk', t: 'লোকনৃত্য', icon: '🪘', h: ['লোকনৃত্য', 'রাজ্য'],
    q: '{a} কোন রাজ্যের লোকনৃত্য?', r: 'নিচের কোনটি {b}-এর লোকনৃত্য?',
    d: `Bihu|Assam
Bagurumba|Assam
Garba|Gujarat
Dandiya Raas|Gujarat
Bhangra|Punjab
Giddha|Punjab
Lavani|Maharashtra
Tamasha|Maharashtra
Ghoomar|Rajasthan
Kalbelia|Rajasthan
Terah Taali|Rajasthan
Chhau|Jharkhand, Odisha ও West Bengal
Gambhira|West Bengal
Yakshagana|Karnataka
Dollu Kunitha|Karnataka
Theyyam|Kerala
Padayani|Kerala
Ottan Thullal|Kerala
Karakattam|Tamil Nadu
Jhumar|Jharkhand
Raut Nacha|Chhattisgarh
Panthi|Chhattisgarh
Cheraw (Bamboo dance)|Mizoram
Hojagiri|Tripura
Nongkrem|Meghalaya
Wangala|Meghalaya
Rouf|Jammu & Kashmir
Dumhal|Jammu & Kashmir
Nati|Himachal Pradesh
Bidesia|Bihar
Jat-Jatin|Bihar
Dalkhai|Odisha
Ghumura|Odisha
Fugdi|Goa
Dekhni|Goa
Matki|Madhya Pradesh
Perini Shivatandavam|Telangana
Singhi Chham|Sikkim
Pung Cholom|Manipur`,
  },
  {
    id: 'festivals', t: 'রাজ্যের উৎসব', icon: '🎉', h: ['উৎসব', 'রাজ্য'],
    q: '{a} মূলত কোন রাজ্যের উৎসব?', r: 'নিচের কোনটি {b}-এর উৎসব?',
    d: `Onam|Kerala
Thrissur Pooram|Kerala
Pongal|Tamil Nadu
Bihu|Assam
Ambubachi Mela|Assam|কামাখ্যা মন্দির
Hornbill Festival|Nagaland
Moatsu|Nagaland
Chapchar Kut|Mizoram
Wangala|Meghalaya
Hemis Festival|Ladakh
Losoong|Sikkim
Saga Dawa|Sikkim
Nyokum|Arunachal Pradesh
Kharchi Puja|Tripura
Sangai Festival|Manipur
Gudi Padwa|Maharashtra
Ganesh Chaturthi|Maharashtra
Bathukamma|Telangana
Chhath|Bihar
Nuakhai|Odisha
Rath Yatra|Odisha|পুরী
Konark Dance Festival|Odisha
Durga Puja|West Bengal|UNESCO অধরা সাংস্কৃতিক ঐতিহ্য (২০২১)
Lohri|Punjab
Hola Mohalla|Punjab
Pushkar Fair|Rajasthan
Gangaur|Rajasthan
Hareli|Chhattisgarh
Sarhul|Jharkhand
Shigmo|Goa
Sao Joao|Goa
Rann Utsav|Gujarat
Mysuru Dasara|Karnataka
Hampi Utsav|Karnataka
Khajuraho Dance Festival|Madhya Pradesh`,
  },
  {
    id: 'maestros', t: 'বাদ্যযন্ত্র ও শিল্পী', icon: '🎻', h: ['শিল্পী', 'বাদ্যযন্ত্র'],
    q: '{a} কোন বাদ্যযন্ত্রের সঙ্গে যুক্ত?', r: 'নিচের কে বিখ্যাত {b} বাদক?',
    d: `Ravi Shankar|Sitar
Vilayat Khan|Sitar
Shahid Parvez|Sitar
Budhaditya Mukherjee|Sitar
Amjad Ali Khan|Sarod
Ali Akbar Khan|Sarod
Bismillah Khan|Shehnai|ভারতরত্ন ২০০১
Zakir Hussain|Tabla
Alla Rakha|Tabla
Anindo Chatterjee|Tabla
Shivkumar Sharma|Santoor
Bhajan Sopori|Santoor
Rahul Sharma|Santoor
Hariprasad Chaurasia|Flute (Bansuri)
Pannalal Ghosh|Flute (Bansuri)
L. Subramaniam|Violin
N. Rajam|Violin
Lalgudi Jayaraman|Violin
Palghat Mani Iyer|Mridangam
Umayalpuram K. Sivaraman|Mridangam
Ram Narayan|Sarangi
Sultan Khan|Sarangi
Asad Ali Khan|Rudra Veena
Vishwa Mohan Bhatt|Mohan Veena|গ্র্যামি ১৯৯৪
Vikku Vinayakram|Ghatam
Kadri Gopalnath|Saxophone
U. Srinivas|Mandolin
Annapurna Devi|Surbahar`,
  },
  {
    id: 'paintings', t: 'বিখ্যাত চিত্র ও ভাস্কর্য', icon: '🎨', h: ['শিল্পকর্ম', 'শিল্পী'],
    q: '"{a}" কার সৃষ্টি?', r: '{b}-এর সৃষ্টি কোনটি?',
    d: `Mona Lisa|Leonardo da Vinci
The Last Supper|Leonardo da Vinci
The Starry Night|Vincent van Gogh
Sunflowers|Vincent van Gogh
Guernica|Pablo Picasso|স্পেনের গৃহযুদ্ধে বোমাবর্ষণ
The Scream|Edvard Munch
The Persistence of Memory|Salvador Dali
The Birth of Venus|Sandro Botticelli
Sistine Chapel ceiling|Michelangelo
The Creation of Adam|Michelangelo
The School of Athens|Raphael
The Night Watch|Rembrandt
Girl with a Pearl Earring|Johannes Vermeer
Water Lilies|Claude Monet
The Kiss|Gustav Klimt
Liberty Leading the People|Eugene Delacroix
American Gothic|Grant Wood
The Thinker (ভাস্কর্য)|Auguste Rodin
Bharat Mata|Abanindranath Tagore
Shakuntala|Raja Ravi Varma
Three Girls|Amrita Sher-Gil
Bindu series|S.H. Raza
Horses series|M.F. Husain
Santhal Family (ভাস্কর্য)|Ramkinkar Baij
সংবিধানের মূল পাণ্ডুলিপির চিত্রসজ্জা|Nandalal Bose`,
  },
  {
    id: 'monuments', t: 'স্থাপত্য ও নির্মাতা', icon: '🕌', h: ['স্থাপত্য', 'নির্মাতা'],
    q: '{a} কে নির্মাণ করান?', r: '{b} কোনটি নির্মাণ করান?',
    d: `Taj Mahal|Shah Jahan|মমতাজ মহলের স্মৃতিতে
Red Fort (Delhi)|Shah Jahan
Jama Masjid (Delhi)|Shah Jahan
Moti Masjid (Delhi, Red Fort)|Aurangzeb
Bibi Ka Maqbara|Azam Shah|ঔরঙ্গজেবের পুত্র, "দাক্ষিণাত্যের তাজ"
Fatehpur Sikri|Akbar
Buland Darwaza|Akbar|গুজরাট জয়ের স্মারক
Akbar's Tomb (Sikandra)|Jahangir
Itmad-ud-Daulah's Tomb|Nur Jahan
Humayun's Tomb|Hamida Banu Begum (Bega Begum)
Purana Qila|Sher Shah Suri
Qutub Minar (সূচনা)|Qutbuddin Aibak|শেষ করেন ইলতুৎমিশ
Alai Darwaza|Alauddin Khalji
Tughlaqabad Fort|Ghiyasuddin Tughlaq
Charminar|Muhammad Quli Qutb Shah
Gol Gumbaz|Muhammad Adil Shah
Sanchi Stupa (মূল)|Ashoka
Konark Sun Temple|Narasimhadeva I|পূর্ব গঙ্গ বংশ
Jagannath Temple (Puri)|Anantavarman Chodaganga Deva
Brihadeeswara Temple|Rajaraja Chola I
Kailasa Temple (Ellora)|Krishna I|রাষ্ট্রকূট
Shore Temple (Mahabalipuram)|Narasimhavarman II|পল্লব
Virupaksha Temple (Pattadakal)|Queen Lokamahadevi|চালুক্য
Khajuraho Temples|Chandela dynasty
Vijay Stambh (Chittorgarh)|Rana Kumbha
Jantar Mantar|Sawai Jai Singh II
Hawa Mahal|Sawai Pratap Singh
Golden Temple (ভিত্তি)|Guru Arjan Dev|সোনার আস্তরণ মহারাজা রণজিৎ সিংহের
India Gate|Edwin Lutyens (স্থপতি)
Gateway of India|George Wittet (স্থপতি)|১৯১১-এ রাজা পঞ্চম জর্জের আগমনের স্মারক
Victoria Memorial|Lord Curzon (পরিকল্পনা)`,
  },
  {
    id: 'folk-paintings', t: 'লোকচিত্রকলা', icon: '🖌️', h: ['চিত্রশৈলী', 'রাজ্য'],
    q: '{a} চিত্রকলা কোন রাজ্যের?', r: 'নিচের কোনটি {b}-এর চিত্রকলা?',
    d: `Madhubani (Mithila)|Bihar|মিথিলা অঞ্চল; GI ট্যাগপ্রাপ্ত
Manjusha|Bihar|ভাগলপুর; বিহুলা-বিষহরির কাহিনি
Warli|Maharashtra|ওয়ারলি উপজাতির জ্যামিতিক চিত্র
Phad|Rajasthan|কাপড়ে আঁকা লম্বা পট; পাবুজি ও দেবনারায়ণের কাহিনি
Pichwai|Rajasthan|নাথদ্বারা; শ্রীনাথজির পেছনে টাঙানো কাপড়ের চিত্র
Mandana|Rajasthan|মেঝে ও দেওয়ালে আঁকা
Cheriyal Scroll|Telangana|নাকাশি শিল্পের একটি ধারা
Kalamkari|Andhra Pradesh|কলম বা ব্লক দিয়ে কাপড়ে আঁকা
Pattachitra|Odisha|কাপড়/তালপাতায়; জগন্নাথ-কেন্দ্রিক (বাংলাতেও পটচিত্রের ধারা আছে)
Saura|Odisha|সাওরা উপজাতির দেওয়ালচিত্র
Sohrai|Jharkhand|হাজারিবাগ; ফসল-উৎসবের দেওয়ালচিত্র
Kalighat Pat|West Bengal|কালীঘাট মন্দিরকেন্দ্রিক, উনিশ শতক
Tanjore (Thanjavur)|Tamil Nadu|সোনার পাতের কাজ
Mysore Painting|Karnataka
Gond|Madhya Pradesh|গোণ্ড উপজাতি; বিন্দু ও রেখার নকশা
Kangra|Himachal Pradesh|পাহাড়ি চিত্রকলার ধারা
Aipan|Uttarakhand|কুমায়ুনের আলপনা-জাতীয় শিল্প
Rogan|Gujarat|কচ্ছ; রেড়ির তেলভিত্তিক রং দিয়ে কাপড়ে`,
  },
  {
    id: 'puppetry', t: 'পুতুলনাচ', icon: '🎎', h: ['পুতুলনাচ', 'রাজ্য'],
    q: '{a} পুতুলনাচ কোন রাজ্যের?', r: 'নিচের কোনটি {b}-এর পুতুলনাচ?',
    d: `Kathputli|Rajasthan|সুতোর পুতুল (string)
Kundhei|Odisha|সুতোর পুতুল; যাত্রার মতো পোশাক
Gombeyata|Karnataka|সুতোর পুতুল; যক্ষগানের প্রভাব
Bommalattam|Tamil Nadu|সুতো ও দণ্ডের পুতুল; ভারতের সবচেয়ে বড় ও ভারী মেরিওনেট
Tholu Bommalata|Andhra Pradesh|ছায়া-পুতুল (shadow)
Togalu Gombeyata|Karnataka|ছায়া-পুতুল (shadow)
Ravanachhaya|Odisha|ছায়া-পুতুল; হরিণের চামড়ার জোড়হীন পুতুল
Putul Nach|West Bengal|দণ্ডের পুতুল (rod)
Yampuri|Bihar|দণ্ডের পুতুল (rod)
Pavakathakali|Kerala|দস্তানা-পুতুল (glove); কথাকলির প্রভাব`,
  },
  {
    id: 'unesco-ich', t: 'UNESCO অধরা সাংস্কৃতিক ঐতিহ্য (ভারত)', icon: '🪔', h: ['ঐতিহ্য', 'তালিকাভুক্তির বছর'],
    q: '"{a}" কোন বছর UNESCO-র অধরা সাংস্কৃতিক ঐতিহ্যের তালিকায় স্থান পায়?', r: '{b} সালে ভারতের কোন ঐতিহ্য UNESCO-র অধরা সাংস্কৃতিক ঐতিহ্যের তালিকায় ওঠে?',
    d: `Kutiyattam|2008|কেরলের সংস্কৃত নাট্য
Tradition of Vedic Chanting|2008
Ramlila|2008|মূলত উত্তর ভারত
Ramman|2009|উত্তরাখণ্ডের গাড়োয়াল (সালুর-ডুংরা)
Mudiyettu|2010|কেরলের আচার-নাট্য
Kalbelia folk songs and dances|2010|রাজস্থান
Chhau dance|2010|পশ্চিমবঙ্গ, ঝাড়খণ্ড ও ওড়িশা
Buddhist chanting of Ladakh|2012
Sankirtana|2013|মণিপুরের আচার-সংগীত ও নৃত্য
Thathera brass and copper craft|2014|পাঞ্জাবের জান্ডিয়ালা গুরু
Navroz (Nowruz)|2016|বহুদেশীয় যৌথ তালিকা
Yoga|2016
Kumbh Mela|2017|হরিদ্বার, প্রয়াগরাজ, নাশিক ও উজ্জয়িনী
Durga Puja in Kolkata|2021
Garba of Gujarat|2023
Deepavali|2025|ভারতের ১৬তম অধরা ঐতিহ্য`,
  },
];
