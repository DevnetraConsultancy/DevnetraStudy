// United Nations system — one pin per body (group 'ir-un'). Rows: [name, lat, lng, place, note, type].
// Coordinates are the HQ building (approx. within the city where several bodies share a campus).
(function () {
  var G = 'ir-un';

  /* ======================= PRINCIPAL ORGANS + SPECIALIZED AGENCIES ======================= */
  GEO.add({
    id: 'un-core', group: G, title: 'UN — Principal Organs & Specialized Agencies', bn: 'জাতিসংঘ: প্রধান অঙ্গ ও বিশেষায়িত সংস্থা', icon: '🕊️', world: true,
    intro: 'জাতিসংঘ সনদের ৬টি প্রধান অঙ্গ এবং ১৫টি বিশেষায়িত সংস্থা (Specialized Agencies) — প্রতিটি আলাদা পিনে, সদর দপ্তরের শহরে। প্রতিষ্ঠার সাল ও মূল কাজ নোটে।',
    types: { organ: ['Principal organ (UN Charter)', '#0d47a1'], spec: ['Specialized agency', '#1e88e5'] },
    pts: [
      ['UN General Assembly', 40.7494, -73.9681, 'New York, USA', 'সব ১৯৩ সদস্য রাষ্ট্র, এক দেশ এক ভোট। প্রথম অধিবেশন ১৯৪৬, লন্ডন। বাজেট ও নতুন সদস্য ভর্তি অনুমোদন করে।', 'organ'],
      ['UN Security Council', 40.7489, -73.9675, 'New York, USA', '১৫ সদস্য: ৫ স্থায়ী (P5: USA, UK, France, Russia, China — ভেটো ক্ষমতা) + ১০ অস্থায়ী (২ বছর)। আন্তর্জাতিক শান্তি ও নিরাপত্তা।', 'organ'],
      ['Economic and Social Council (ECOSOC)', 40.7485, -73.9683, 'New York, USA', '৫৪ সদস্য (৩ বছরের মেয়াদ)। অর্থনৈতিক, সামাজিক ও পরিবেশগত বিষয়ের সমন্বয়।', 'organ'],
      ['Trusteeship Council', 40.7491, -73.9688, 'New York, USA', '১৯৯৪-এ শেষ অছি অঞ্চল পালাউ স্বাধীন হওয়ার পর কাজ স্থগিত।', 'organ'],
      ['UN Secretariat', 40.7493, -73.9677, 'New York, USA', 'প্রধান মহাসচিব (Secretary-General), ৫ বছরের মেয়াদ। প্রথম মহাসচিব ট্রিগভে লি (নরওয়ে)। আন্তোনিও গুতেরেস ২০১৭–২০২৬।', 'organ'],
      ['International Court of Justice (ICJ)', 52.0866, 4.2955, 'The Hague, Netherlands', 'জাতিসংঘের প্রধান বিচারিক অঙ্গ; পিস প্যালেস। ১৫ বিচারপতি, ৯ বছরের মেয়াদ। একমাত্র প্রধান অঙ্গ যা নিউ ইয়র্কে নয়। কুলভূষণ যাদব মামলা (২০১৯)।', 'organ'],
      ['WHO — World Health Organization', 46.2327, 6.1342, 'Geneva, Switzerland', '৭ এপ্রিল ১৯৪৮ (বিশ্ব স্বাস্থ্য দিবস)। ৬টি আঞ্চলিক অফিস; দক্ষিণ-পূর্ব এশিয়া অফিস নয়াদিল্লিতে।', 'spec'],
      ['ILO — International Labour Organization', 46.2275, 6.1371, 'Geneva, Switzerland', '১৯১৯, ভার্সাই চুক্তি থেকে; প্রাচীনতম বিশেষায়িত সংস্থা। ত্রিপাক্ষিক (সরকার-মালিক-শ্রমিক)। নোবেল শান্তি ১৯৬৯।', 'spec'],
      ['ITU — International Telecommunication Union', 46.2106, 6.1426, 'Geneva, Switzerland', '১৮৬৫, প্যারিস; বিশ্বের প্রাচীনতম আন্তর্জাতিক সংস্থাগুলির একটি। রেডিও স্পেকট্রাম ও উপগ্রহ কক্ষপথ বণ্টন।', 'spec'],
      ['WIPO — World Intellectual Property Organization', 46.2236, 6.1376, 'Geneva, Switzerland', '১৯৬৭ (১৯৭৪-এ বিশেষায়িত সংস্থা)। পেটেন্ট, ট্রেডমার্ক, কপিরাইট; Global Innovation Index প্রকাশ করে।', 'spec'],
      ['WMO — World Meteorological Organization', 46.2225, 6.1369, 'Geneva, Switzerland', '১৯৫০ (২৩ মার্চ — বিশ্ব আবহাওয়া দিবস)। পূর্বসূরি IMO (১৮৭৩)। ঘূর্ণিঝড়ের নামকরণ তালিকা অনুমোদন।', 'spec'],
      ['UNESCO', 48.8498, 2.3062, 'Paris, France', '১৬ নভেম্বর ১৯৪৫। শিক্ষা, বিজ্ঞান, সংস্কৃতি; World Heritage, Intangible Heritage, Creative Cities, Man & Biosphere। USA ২০২৬-এর শেষে আবার সরে যাচ্ছে বলে ঘোষণা করেছে।', 'spec'],
      ['FAO — Food and Agriculture Organization', 41.8831, 12.4895, 'Rome, Italy', '১৬ অক্টোবর ১৯৪৫ (বিশ্ব খাদ্য দিবস)। Codex Alimentarius (WHO-র সঙ্গে); State of Food Security রিপোর্ট।', 'spec'],
      ['IFAD — International Fund for Agricultural Development', 41.8285, 12.4729, 'Rome, Italy', '১৯৭৭; ১৯৭৪ বিশ্ব খাদ্য সম্মেলনের ফল। গ্রামীণ দরিদ্র কৃষকদের ঋণ ও অনুদান।', 'spec'],
      ['UNIDO — UN Industrial Development Organization', 48.2346, 16.4165, 'Vienna, Austria', '১৯৬৬ (১৯৮৫-এ বিশেষায়িত সংস্থা)। উন্নয়নশীল দেশে শিল্পায়ন।', 'spec'],
      ['IMF — International Monetary Fund', 38.8986, -77.0436, 'Washington, D.C., USA', 'ব্রেটন উডস ১৯৪৪, কাজ শুরু ১৯৪৫। SDR, বিশ্ব অর্থনৈতিক পূর্বাভাস (WEO)। প্রধান ঐতিহ্যগতভাবে ইউরোপীয়।', 'spec'],
      ['World Bank Group (IBRD, IDA, IFC, MIGA, ICSID)', 38.8990, -77.0425, 'Washington, D.C., USA', 'IBRD ১৯৪৪ (ব্রেটন উডস)। IDA ১৯৬০ (নরম ঋণ), IFC বেসরকারি খাত, MIGA বিনিয়োগ বিমা, ICSID বিরোধ নিষ্পত্তি। প্রধান ঐতিহ্যগতভাবে আমেরিকান।', 'spec'],
      ['ICAO — International Civil Aviation Organization', 45.5007, -73.5636, 'Montreal, Canada', 'শিকাগো কনভেনশন ১৯৪৪, কাজ শুরু ১৯৪৭। আকাশপথ ও বিমান নিরাপত্তার মান।', 'spec'],
      ['IMO — International Maritime Organization', 51.4941, -0.1202, 'London, UK', '১৯৪৮ কনভেনশন, ১৯৫৮ থেকে কার্যকর। জাহাজ নিরাপত্তা ও সমুদ্রদূষণ (MARPOL)। যুক্তরাজ্যে একমাত্র UN সংস্থা।', 'spec'],
      ['UPU — Universal Postal Union', 46.9361, 7.4447, 'Bern, Switzerland', '১৮৭৪, বার্ন চুক্তি; ৯ অক্টোবর বিশ্ব ডাক দিবস। দ্বিতীয় প্রাচীনতম আন্তর্জাতিক সংস্থা।', 'spec'],
      ['UN Tourism (formerly UNWTO)', 40.4380, -3.6850, 'Madrid, Spain', '১৯৭৫ (২০০৩-এ বিশেষায়িত সংস্থা); ২০২৪-এ নাম বদলে UN Tourism। ২৭ সেপ্টেম্বর বিশ্ব পর্যটন দিবস।', 'spec']
    ]
  });

  /* ======================= FUNDS, PROGRAMMES, OFFICES ======================= */
  GEO.add({
    id: 'un-funds', group: G, title: 'UN — Funds, Programmes, Offices & Institutes', bn: 'জাতিসংঘ: তহবিল, কর্মসূচি, দপ্তর ও প্রশিক্ষণ প্রতিষ্ঠান', icon: '🤝', world: true,
    intro: 'UNDP, UNICEF, UNHCR, UNEP-এর মতো তহবিল ও কর্মসূচি, সচিবালয়ের দপ্তর (OHCHR, UNODC, UNOOSA) এবং গবেষণা-প্রশিক্ষণ প্রতিষ্ঠান — প্রতিটি আলাদা পিনে।',
    types: { fund: ['Fund / Programme', '#00897b'], office: ['Secretariat office / UN office', '#6d4c41'], inst: ['Research & training institute', '#8e24aa'] },
    pts: [
      ['UNDP — UN Development Programme', 40.7507, -73.9697, 'New York, USA', '১৯৬৫। মানব উন্নয়ন সূচক (HDI) ও Human Development Report প্রকাশ করে।', 'fund'],
      ['UNICEF — UN Children\'s Fund', 40.7503, -73.9705, 'New York, USA', '১১ ডিসেম্বর ১৯৪৬; নোবেল শান্তি ১৯৬৫। State of the World\'s Children রিপোর্ট।', 'fund'],
      ['UNFPA — UN Population Fund', 40.7513, -73.9712, 'New York, USA', '১৯৬৯। State of World Population রিপোর্ট।', 'fund'],
      ['UN Women', 40.7525, -73.9716, 'New York, USA', '২০১০-এ চারটি সংস্থা মিলিয়ে গঠিত। লিঙ্গসমতা ও নারী ক্ষমতায়ন।', 'fund'],
      ['UNCDF — UN Capital Development Fund', 40.7519, -73.9700, 'New York, USA', '১৯৬৬। স্বল্পোন্নত দেশে ক্ষুদ্রঋণ ও স্থানীয় অর্থায়ন।', 'fund'],
      ['WFP — World Food Programme', 41.8239, 12.4219, 'Rome, Italy', '১৯৬১। বিশ্বের বৃহত্তম মানবিক খাদ্য সংস্থা; নোবেল শান্তি ২০২০।', 'fund'],
      ['UNEP — UN Environment Programme', -1.2335, 36.8167, 'Nairobi (Gigiri), Kenya', '১৯৭২ স্টকহোম সম্মেলনের ফল। Emissions Gap Report; ওজোন ও CITES সচিবালয় পরিচালনা।', 'fund'],
      ['UN-Habitat', -1.2340, 36.8175, 'Nairobi (Gigiri), Kenya', '১৯৭৮। নগরায়ণ ও আবাসন; World Cities Report।', 'fund'],
      ['UNHCR — UN Refugee Agency', 46.2269, 6.1383, 'Geneva, Switzerland', '১৯৫০; নোবেল শান্তি ১৯৫৪ ও ১৯৮১। ১৯৫১ শরণার্থী কনভেনশন (ভারত স্বাক্ষরকারী নয়)।', 'fund'],
      ['UNCTAD — UN Trade and Development', 46.2266, 6.1405, 'Geneva (Palais des Nations), Switzerland', '১৯৬৪। World Investment Report; উন্নয়নশীল দেশের বাণিজ্য।', 'fund'],
      ['UNAIDS', 46.2320, 6.1330, 'Geneva, Switzerland', '১৯৯৪ (কাজ শুরু ১৯৯৬)। HIV/AIDS মোকাবিলায় যৌথ কর্মসূচি।', 'fund'],
      ['UNRWA — Agency for Palestine Refugees', 31.9840, 35.8490, 'Amman, Jordan (and Gaza)', '১৯৪৯। ফিলিস্তিনি শরণার্থীদের শিক্ষা, স্বাস্থ্য ও ত্রাণ।', 'fund'],
      ['UNOPS — UN Office for Project Services', 55.7066, 12.5934, 'Copenhagen (UN City), Denmark', '১৯৭৩, ১৯৯৫-এ স্বতন্ত্র। প্রকল্প বাস্তবায়ন ও ক্রয়।', 'fund'],
      ['UNV — UN Volunteers', 50.7180, 7.1270, 'Bonn, Germany', '১৯৭০। ৫ ডিসেম্বর আন্তর্জাতিক স্বেচ্ছাসেবক দিবস।', 'fund'],
      ['UNOG — UN Office at Geneva (Palais des Nations)', 46.2266, 6.1410, 'Geneva, Switzerland', 'নিউ ইয়র্কের পরে দ্বিতীয় বৃহত্তম UN কেন্দ্র; আগে লিগ অব নেশনসের সদর দপ্তর।', 'office'],
      ['OHCHR — UN Human Rights Office', 46.2134, 6.1525, 'Geneva (Palais Wilson), Switzerland', '১৯৯৩। মানবাধিকার হাই কমিশনার; Human Rights Council (২০০৬)-কে সহায়তা।', 'office'],
      ['UNDRR — Office for Disaster Risk Reduction', 46.2230, 6.1395, 'Geneva, Switzerland', '১৯৯৯। সেনদাই ফ্রেমওয়ার্ক (২০১৫–২০৩০)।', 'office'],
      ['UNOV — UN Office at Vienna (Vienna International Centre)', 48.2346, 16.4170, 'Vienna, Austria', 'ভিয়েনা আন্তর্জাতিক কেন্দ্র: IAEA, UNIDO, UNODC, UNOOSA, CTBTO একই চত্বরে।', 'office'],
      ['UNODC — UN Office on Drugs and Crime', 48.2350, 16.4160, 'Vienna, Austria', '১৯৯৭। World Drug Report; ২৬ জুন মাদকবিরোধী দিবস।', 'office'],
      ['UNOOSA — UN Office for Outer Space Affairs', 48.2342, 16.4175, 'Vienna, Austria', '১৯৫৮। Outer Space Treaty (১৯৬৭); COPUOS-কে সহায়তা।', 'office'],
      ['UNON — UN Office at Nairobi', -1.2330, 36.8160, 'Nairobi, Kenya', 'গ্লোবাল সাউথে একমাত্র UN সদর দপ্তর-কেন্দ্র।', 'office'],
      ['UNU — UN University', 35.6625, 139.7085, 'Tokyo, Japan', '১৯৭৩। জাতিসংঘের গবেষণা ও শিক্ষা শাখা।', 'inst'],
      ['UNITAR — UN Institute for Training and Research', 46.2215, 6.1400, 'Geneva, Switzerland', '১৯৬৩। কূটনীতিক ও সরকারি কর্মীদের প্রশিক্ষণ।', 'inst'],
      ['UNRISD — UN Research Institute for Social Development', 46.2260, 6.1420, 'Geneva, Switzerland', '১৯৬৩। সামাজিক উন্নয়ন বিষয়ক গবেষণা।', 'inst'],
      ['UNIDIR — UN Institute for Disarmament Research', 46.2270, 6.1400, 'Geneva, Switzerland', '১৯৮০। নিরস্ত্রীকরণ গবেষণা।', 'inst'],
      ['UNICRI & UN System Staff College', 45.0245, 7.6655, 'Turin, Italy', 'UNICRI ১৯৬৮ (অপরাধ ও বিচার গবেষণা); UNSSC ২০০২ (কর্মী প্রশিক্ষণ)।', 'inst']
    ]
  });

  /* ======================= RELATED ORGANISATIONS, TREATY BODIES, COURTS ======================= */
  GEO.add({
    id: 'un-related', group: G, title: 'UN — Related Organisations, Convention Secretariats & Tribunals', bn: 'জাতিসংঘ: সম্পর্কিত সংস্থা, কনভেনশন সচিবালয় ও আদালত', icon: '⚖️', world: true,
    intro: 'IAEA, WTO, IOM-এর মতো সম্পর্কিত সংস্থা; জলবায়ু-জীববৈচিত্র্য কনভেনশনের সচিবালয়; সমুদ্র আইন ও আন্তর্জাতিক অপরাধের আদালত।',
    types: { rel: ['Related organisation', '#c62828'], conv: ['Convention secretariat / panel', '#2e7d32'], court: ['Court / tribunal', '#37474f'], fin: ['Climate & environment fund', '#f9a825'] },
    pts: [
      ['IAEA — International Atomic Energy Agency', 48.2352, 16.4155, 'Vienna, Austria', '১৯৫৭, "Atoms for Peace"। নিরাপত্তা তত্ত্বাবধান (safeguards)। নোবেল শান্তি ২০০৫।', 'rel'],
      ['CTBTO Preparatory Commission', 48.2340, 16.4180, 'Vienna, Austria', '১৯৯৬ সর্বাত্মক পরমাণু পরীক্ষা নিষিদ্ধ চুক্তি; এখনও কার্যকর হয়নি। ভারত স্বাক্ষর করেনি।', 'rel'],
      ['WTO — World Trade Organization', 46.2238, 6.1491, 'Geneva (Centre William Rappard), Switzerland', '১ জানুয়ারি ১৯৯৫, মারাকেশ চুক্তি; GATT (১৯৪৭)-এর উত্তরসূরি। ভারত প্রতিষ্ঠাতা সদস্য।', 'rel'],
      ['IOM — International Organization for Migration', 46.2240, 6.1366, 'Geneva, Switzerland', '১৯৫১; ২০১৬ থেকে UN সম্পর্কিত সংস্থা। World Migration Report।', 'rel'],
      ['OPCW — Organisation for the Prohibition of Chemical Weapons', 52.0912, 4.2833, 'The Hague, Netherlands', '১৯৯৭, রাসায়নিক অস্ত্র কনভেনশন। নোবেল শান্তি ২০১৩।', 'rel'],
      ['ISA — International Seabed Authority', 17.9670, -76.7930, 'Kingston, Jamaica', '১৯৯৪, UNCLOS। গভীর সমুদ্রতলের খনিজ; ভারতের মধ্য ভারত মহাসাগরে পলিমেটালিক নডিউল অনুসন্ধানের লাইসেন্স।', 'rel'],
      ['UNFCCC Secretariat', 50.7185, 7.1265, 'Bonn, Germany', 'জলবায়ু কনভেনশন, রিও ১৯৯২। কিয়োটো প্রোটোকল ১৯৯৭, প্যারিস চুক্তি ২০১৫; প্রতি বছর COP।', 'conv'],
      ['UNCCD Secretariat', 50.7175, 7.1275, 'Bonn, Germany', 'মরুকরণ প্রতিরোধ কনভেনশন, ১৯৯৪। COP14 গ্রেটার নয়ডা, ২০১৯।', 'conv'],
      ['CBD Secretariat (Convention on Biological Diversity)', 45.5027, -73.5600, 'Montreal, Canada', 'রিও ১৯৯২। কার্টাহেনা ও নাগোয়া প্রোটোকল; কুনমিং-মন্ট্রিল কাঠামো ২০২২ (৩০x৩০)। COP11 হায়দরাবাদ ২০১২।', 'conv'],
      ['IPCC — Intergovernmental Panel on Climate Change', 46.2333, 6.1350, 'Geneva (WMO building), Switzerland', '১৯৮৮, WMO ও UNEP। মূল্যায়ন রিপোর্ট (AR6 ২০২৩)। নোবেল শান্তি ২০০৭ (আল গোরের সঙ্গে)।', 'conv'],
      ['CITES Secretariat', 46.2200, 6.1380, 'Geneva, Switzerland', '১৯৭৩ ওয়াশিংটনে স্বাক্ষর, ১৯৭৫ থেকে কার্যকর। বিপন্ন প্রজাতির বাণিজ্য নিয়ন্ত্রণ (Appendix I–III)।', 'conv'],
      ['Basel, Rotterdam & Stockholm Conventions Secretariat', 46.2205, 6.1360, 'Geneva, Switzerland', 'বিপজ্জনক বর্জ্য (Basel ১৯৮৯), রাসায়নিক বাণিজ্য (Rotterdam ১৯৯৮), POPs (Stockholm ২০০১)।', 'conv'],
      ['Ozone Secretariat', -1.2338, 36.8170, 'Nairobi, Kenya', 'ভিয়েনা কনভেনশন ১৯৮৫, মন্ট্রিল প্রোটোকল ১৯৮৭; কিগালি সংশোধনী ২০১৬ (HFC)।', 'conv'],
      ['Ramsar Convention Secretariat', 46.4140, 6.2720, 'Gland, Switzerland', 'জলাভূমি কনভেনশন, রামসার (ইরান) ১৯৭১; IUCN-এর সঙ্গে একই ভবনে। UN-এর অংশ নয়।', 'conv'],
      ['CMS — Convention on Migratory Species', 50.7190, 7.1260, 'Bonn, Germany', 'বন কনভেনশন ১৯৭৯। COP13 গান্ধীনগর ২০২০।', 'conv'],
      ['GEF — Global Environment Facility', 38.8995, -77.0420, 'Washington, D.C., USA', '১৯৯১। জলবায়ু, জীববৈচিত্র্য, মরুকরণ কনভেনশনের আর্থিক ব্যবস্থা।', 'fin'],
      ['Green Climate Fund', 37.3920, 126.6390, 'Incheon (Songdo), South Korea', '২০১০ কানকুন COP16। উন্নয়নশীল দেশে জলবায়ু প্রকল্পে অর্থায়ন।', 'fin'],
      ['ITLOS — International Tribunal for the Law of the Sea', 53.5563, 9.8869, 'Hamburg, Germany', '১৯৯৬, UNCLOS (১৯৮২)। ২১ জন বিচারপতি।', 'court'],
      ['International Criminal Court (ICC)', 52.1050, 4.2650, 'The Hague, Netherlands', 'রোম সংবিধি ১৯৯৮, কাজ শুরু ২০০২। ব্যক্তির গণহত্যা ও যুদ্ধাপরাধের বিচার; UN অঙ্গ নয়। ভারত সদস্য নয়।', 'court'],
      ['Permanent Court of Arbitration (PCA)', 52.0868, 4.2958, 'The Hague (Peace Palace), Netherlands', '১৮৯৯। সিন্ধু জল চুক্তির কিষাণগঙ্গা সালিশি (২০১৩)।', 'court'],
      ['IRMCT — Residual Mechanism for Criminal Tribunals', -3.3700, 36.6900, 'Arusha, Tanzania (and The Hague)', 'রুয়ান্ডা (ICTR) ও যুগোস্লাভিয়া (ICTY) ট্রাইব্যুনালের উত্তরসূরি।', 'court']
    ]
  });

  /* ======================= REGIONAL COMMISSIONS, WHO REGIONS, UN IN INDIA ======================= */
  GEO.add({
    id: 'un-regional', group: G, title: 'UN — Regional Commissions, WHO Regions & UN in India', bn: 'জাতিসংঘ: আঞ্চলিক কমিশন, WHO আঞ্চলিক দপ্তর ও ভারতে UN', icon: '🌐', world: true,
    intro: 'ECOSOC-এর ৫টি আঞ্চলিক কমিশন, WHO-র ৬টি আঞ্চলিক অফিস, এবং ভারতে অবস্থিত জাতিসংঘের দপ্তর ও প্রতিষ্ঠান।',
    types: { rc: ['Regional commission (ECOSOC)', '#5e35b1'], who: ['WHO regional office', '#039be5'], india: ['UN in India', '#ef6c00'] },
    pts: [
      ['ECA — Economic Commission for Africa', 9.0170, 38.7610, 'Addis Ababa, Ethiopia', '১৯৫৮।', 'rc'],
      ['ECE — Economic Commission for Europe', 46.2262, 6.1400, 'Geneva, Switzerland', '১৯৪৭।', 'rc'],
      ['ECLAC — Economic Commission for Latin America & the Caribbean', -33.3925, -70.5960, 'Santiago, Chile', '১৯৪৮।', 'rc'],
      ['ESCAP — Economic and Social Commission for Asia & the Pacific', 13.7600, 100.5050, 'Bangkok, Thailand', '১৯৪৭ (তখন ECAFE)। ভারত এর অন্তর্ভুক্ত; বৃহত্তম আঞ্চলিক কমিশন।', 'rc'],
      ['ESCWA — Economic and Social Commission for Western Asia', 33.8960, 35.5040, 'Beirut, Lebanon', '১৯৭৩।', 'rc'],
      ['WHO SEARO — South-East Asia Region', 28.6280, 77.2190, 'New Delhi, India', 'ভারত, বাংলাদেশ, নেপাল, ভুটান, শ্রীলঙ্কা, মালদ্বীপ, মায়ানমার, থাইল্যান্ড, তিমুর-লেস্তে, উত্তর কোরিয়া। (ইন্দোনেশিয়া ২০২৫-এ পশ্চিম প্রশান্ত মহাসাগর অঞ্চলে সরে গেছে।)', 'who'],
      ['WHO AFRO — African Region', -4.2900, 15.2560, 'Brazzaville, Republic of the Congo', '', 'who'],
      ['WHO PAHO / AMRO — Region of the Americas', 38.8975, -77.0490, 'Washington, D.C., USA', 'PAHO (১৯০২) — বিশ্বের প্রাচীনতম আন্তর্জাতিক জনস্বাস্থ্য সংস্থা।', 'who'],
      ['WHO EURO — European Region', 55.7070, 12.5940, 'Copenhagen, Denmark', '', 'who'],
      ['WHO EMRO — Eastern Mediterranean Region', 30.0730, 31.4400, 'Cairo, Egypt', 'পাকিস্তান ও আফগানিস্তান এই অঞ্চলে।', 'who'],
      ['WHO WPRO — Western Pacific Region', 14.5730, 120.9830, 'Manila, Philippines', 'ইন্দোনেশিয়া ২০২৫-এ দক্ষিণ-পূর্ব এশিয়া অঞ্চল থেকে এখানে যোগ দেয়।', 'who'],
      ['UN House — UN Resident Coordinator, UNDP & UNIC India', 28.5920, 77.2260, 'New Delhi (55 Lodi Estate)', 'ভারতে জাতিসংঘ দলের সমন্বয়; UN Information Centre for India & Bhutan।', 'india'],
      ['UNESCO Regional Office for South Asia', 28.5960, 77.1840, 'New Delhi (Chanakyapuri)', 'ভারত, বাংলাদেশ, ভুটান, মালদ্বীপ, নেপাল, শ্রীলঙ্কা।', 'india'],
      ['UNESCO MGIEP', 28.6130, 77.2290, 'New Delhi', 'Mahatma Gandhi Institute of Education for Peace and Sustainable Development (২০১২) — UNESCO-র Category 1 প্রতিষ্ঠান।', 'india'],
      ['UNICEF India Country Office', 28.5930, 77.2240, 'New Delhi (73 Lodi Estate)', '', 'india'],
      ['ILO Decent Work Team for South Asia', 28.5893, 77.2253, 'New Delhi (India Habitat Centre)', '', 'india'],
      ['ESCAP APCTT', 28.5560, 77.2570, 'New Delhi', 'Asian and Pacific Centre for Transfer of Technology — ESCAP-এর আঞ্চলিক প্রতিষ্ঠান।', 'india'],
      ['CSSTEAP (UN-affiliated)', 30.3400, 78.0400, 'Dehradun, Uttarakhand', 'Centre for Space Science & Technology Education in Asia and the Pacific (১৯৯৫), IIRS চত্বরে।', 'india'],
      ['UNESCO C2C — World Natural Heritage Management (WII)', 30.2830, 78.0170, 'Dehradun (Wildlife Institute of India)', 'UNESCO Category 2 Centre, এশিয়া-প্রশান্ত মহাসাগর অঞ্চলের জন্য।', 'india'],
      ['Centre for UN Peacekeeping (CUNPK)', 28.5800, 77.1600, 'New Delhi', 'ভারতীয় সেনার শান্তিরক্ষা প্রশিক্ষণ কেন্দ্র (২০০০)।', 'india'],
      ['UNMOGIP field station — Srinagar', 34.0837, 74.7973, 'Srinagar, J&K', '১৯৪৯ থেকে ভারত-পাক যুদ্ধবিরতি রেখা পর্যবেক্ষণ; শীতে সদর দপ্তর ইসলামাবাদে। ভারত ১৯৭২ শিমলা চুক্তির পর এর ভূমিকা মানে না।', 'india']
    ]
  });

  /* ======================= PEACEKEEPING ======================= */
  GEO.add({
    id: 'un-peace', group: G, title: 'UN Peacekeeping Missions', bn: 'জাতিসংঘ শান্তিরক্ষা মিশন', icon: '🪖', world: true,
    intro: 'চলতি শান্তিরক্ষা মিশনের সদর দপ্তর এবং ভারতের ঐতিহাসিক ভূমিকা। ভারত সবচেয়ে বেশি সেনা পাঠানো দেশগুলির একটি; ১৯৫০ থেকে ২ লক্ষ ৯০ হাজারের বেশি সেনা পাঠিয়েছে।',
    types: { now: ['Current mission (HQ)', '#1565c0'], india: ['India in peacekeeping (history)', '#ff8f00'] },
    pts: [
      ['UNTSO — Truce Supervision (Middle East)', 31.7620, 35.2210, 'Jerusalem', '১৯৪৮ — প্রথম UN শান্তিরক্ষা অভিযান।', 'now'],
      ['UNMOGIP — India & Pakistan', 33.6844, 73.0479, 'Islamabad / Srinagar', '১৯৪৯; শীতে ইসলামাবাদ, গ্রীষ্মে শ্রীনগর।', 'now'],
      ['UNFICYP — Cyprus', 35.1600, 33.3300, 'Nicosia, Cyprus', '১৯৬৪; গ্রিক ও তুর্কি সাইপ্রিয়টদের মধ্যে বাফার জোন।', 'now'],
      ['UNDOF — Golan Heights', 33.3300, 35.9800, 'Camp Faouar, Golan', '১৯৭৪; সিরিয়া-ইসরায়েল বিচ্ছিন্নকরণ। ভারতীয় সেনা আছে।', 'now'],
      ['UNIFIL — Lebanon', 33.1180, 35.1390, 'Naqoura, Lebanon', '১৯৭৮; ভারতীয় ব্যাটালিয়ন আছে। ২০২৫ সালের নিরাপত্তা পরিষদ প্রস্তাব অনুযায়ী ম্যান্ডেট শেষ ৩১ ডিসেম্বর ২০২৬।', 'now'],
      ['MINURSO — Western Sahara', 27.1536, -13.2033, 'Laayoune, Western Sahara', '১৯৯১; গণভোটের জন্য গঠিত।', 'now'],
      ['UNMIK — Kosovo', 42.6629, 21.1655, 'Pristina, Kosovo', '১৯৯৯।', 'now'],
      ['MONUSCO — DR Congo', -4.3217, 15.3125, 'Kinshasa, DR Congo', '২০১০ (MONUC ১৯৯৯)। ভারতীয় ব্রিগেড উত্তর কিভু (গোমা)-তে।', 'now'],
      ['UNMISS — South Sudan', 4.8594, 31.5713, 'Juba, South Sudan', '২০১১; ভারত অন্যতম বৃহত্তম সেনা প্রদানকারী।', 'now'],
      ['UNISFA — Abyei', 9.5950, 28.4370, 'Abyei', '২০১১; সুদান-দক্ষিণ সুদান সীমান্ত। ভারতীয় সেনা আছে।', 'now'],
      ['MINUSCA — Central African Republic', 4.3947, 18.5582, 'Bangui, CAR', '২০১৪।', 'now'],
      ['UNEF I — Gaza & Sinai (1956–67)', 31.2600, 34.2500, 'Rafah / Sinai', 'প্রথম সশস্ত্র শান্তিরক্ষী বাহিনী (সুয়েজ সংকট); ভারতীয় সেনা দীর্ঘদিন ছিল।', 'india'],
      ['ONUC — Congo (1960–64)', -11.6600, 27.4800, 'Elisabethville (Lubumbashi), Katanga', 'ক্যাপ্টেন গুরবচন সিং সালারিয়া — শান্তিরক্ষায় একমাত্র পরমবীর চক্র (মরণোত্তর, ১৯৬১)।', 'india'],
      ['Korea — Custodian Force India (1953)', 37.9560, 126.6770, 'Panmunjom, Korea', 'যুদ্ধবন্দি বিনিময়ে নিরপেক্ষ দেশ প্রত্যাবাসন কমিশনের সভাপতি ভারত (জেনারেল থিমাইয়া)।', 'india'],
      ['UNMIL — Liberia: first all-women police unit (2007)', 6.3000, -10.8000, 'Monrovia, Liberia', 'ভারতের পাঠানো প্রথম সম্পূর্ণ মহিলা Formed Police Unit (২০০৭)।', 'india'],
      ['UNOSOM II — Somalia (1993–95)', 2.0469, 45.3182, 'Mogadishu, Somalia', 'ভারতীয় ব্রিগেড অংশ নেয়।', 'india']
    ]
  });

  /* ======================= CONFERENCES & TREATIES ======================= */
  GEO.add({
    id: 'un-conf', group: G, title: 'UN & Global Conferences, Treaties and Summits', bn: 'জাতিসংঘ ও বিশ্ব সম্মেলন, চুক্তির শহর', icon: '📜', world: true,
    intro: 'জাতিসংঘের জন্ম থেকে জলবায়ু COP পর্যন্ত — কোন শহরে কোন চুক্তি বা সম্মেলন। ভারতে আয়োজিত UN সম্মেলনগুলিও আলাদা রঙে।',
    types: { birth: ['Birth of the UN & Bretton Woods', '#0d47a1'], env: ['Environment & climate', '#2e7d32'], trade: ['Trade, disarmament & other', '#6a1b9a'], india: ['Held in India', '#ef6c00'] },
    pts: [
      ['Dumbarton Oaks Conference (1944)', 38.9140, -77.0630, 'Washington, D.C., USA', 'জাতিসংঘের খসড়া কাঠামো।', 'birth'],
      ['Bretton Woods Conference (1944)', 44.2580, -71.4410, 'Bretton Woods, New Hampshire, USA', 'IMF ও বিশ্বব্যাংকের জন্ম।', 'birth'],
      ['Yalta Conference (1945)', 44.4680, 34.1430, 'Livadia Palace, Yalta, Crimea', 'রুজভেল্ট, চার্চিল, স্তালিন; নিরাপত্তা পরিষদে ভেটো ব্যবস্থায় সম্মতি।', 'birth'],
      ['San Francisco Conference — UN Charter (1945)', 37.7786, -122.4211, 'San Francisco, USA', '২৬ জুন ১৯৪৫ সনদে স্বাক্ষর; ২৪ অক্টোবর ১৯৪৫ কার্যকর (UN Day)। ভারত প্রতিষ্ঠাতা সদস্য।', 'birth'],
      ['First UN General Assembly (1946)', 51.4999, -0.1300, 'Methodist Central Hall, London', '১০ জানুয়ারি ১৯৪৬।', 'birth'],
      ['Ramsar Convention (1971)', 36.9030, 50.6580, 'Ramsar, Iran', 'জলাভূমি সংরক্ষণ।', 'env'],
      ['Stockholm Conference on the Human Environment (1972)', 59.3293, 18.0686, 'Stockholm, Sweden', 'প্রথম বিশ্ব পরিবেশ সম্মেলন; UNEP-এর জন্ম, ৫ জুন বিশ্ব পরিবেশ দিবস। ইন্দিরা গান্ধী বক্তৃতা দেন।', 'env'],
      ['Vienna Convention for the Ozone Layer (1985)', 48.2082, 16.3738, 'Vienna, Austria', '', 'env'],
      ['Montreal Protocol (1987)', 45.5017, -73.5673, 'Montreal, Canada', 'ওজোন ক্ষয়কারী পদার্থ নিয়ন্ত্রণ; সবচেয়ে সফল পরিবেশ চুক্তি।', 'env'],
      ['Basel Convention (1989)', 47.5596, 7.5886, 'Basel, Switzerland', 'বিপজ্জনক বর্জ্যের আন্তঃসীমান্ত চলাচল।', 'env'],
      ['Rio Earth Summit (1992)', -22.9068, -43.1729, 'Rio de Janeiro, Brazil', 'UNFCCC, CBD, Agenda 21; Rio+20 (২০১২)-এ SDG প্রক্রিয়া শুরু।', 'env'],
      ['Kyoto Protocol (1997)', 35.0116, 135.7681, 'Kyoto, Japan', 'উন্নত দেশের বাধ্যতামূলক নির্গমন হ্রাস।', 'env'],
      ['Cartagena Protocol on Biosafety (2000)', 10.3910, -75.4794, 'Cartagena, Colombia', 'জিনগত পরিবর্তিত জীব (LMO)।', 'env'],
      ['Stockholm Convention on POPs (2001)', 59.3300, 18.0700, 'Stockholm, Sweden', 'দীর্ঘস্থায়ী জৈব দূষক।', 'env'],
      ['Copenhagen COP15 (2009)', 55.6761, 12.5683, 'Copenhagen, Denmark', 'Copenhagen Accord; ১০০ বিলিয়ন ডলার জলবায়ু তহবিলের প্রতিশ্রুতি।', 'env'],
      ['Nagoya Protocol (2010)', 35.1815, 136.9066, 'Nagoya, Japan', 'জিনগত সম্পদে প্রবেশ ও সুবিধা ভাগ (ABS)।', 'env'],
      ['Minamata Convention on Mercury (2013)', 32.2128, 130.4000, 'Minamata, Japan', 'পারদ দূষণ।', 'env'],
      ['Paris Agreement — COP21 (2015)', 48.9460, 2.4300, 'Le Bourget, Paris, France', 'উষ্ণতা ২°C-এর অনেক নিচে, ১.৫°C লক্ষ্য; NDC। ভারত-ফ্রান্স এখানে International Solar Alliance ঘোষণা করে।', 'env'],
      ['Kigali Amendment (2016)', -1.9441, 30.0619, 'Kigali, Rwanda', 'মন্ট্রিল প্রোটোকলে HFC পর্যায়ক্রমে বন্ধ।', 'env'],
      ['Glasgow COP26 (2021)', 55.8642, -4.2518, 'Glasgow, UK', 'ভারতের "পঞ্চামৃত" ও ২০৭০ নেট-জিরো লক্ষ্য; LiFE মিশন।', 'env'],
      ['Kunming–Montreal Biodiversity Framework — CBD COP15 (2022)', 25.0389, 102.7183, 'Kunming, China (talks held in Montreal)', '২০৩০-এর মধ্যে ৩০% স্থল ও সমুদ্র সংরক্ষণ (30x30)।', 'env'],
      ['Sharm el-Sheikh COP27 (2022)', 27.9158, 34.3300, 'Sharm el-Sheikh, Egypt', 'Loss and Damage তহবিলে সম্মতি।', 'env'],
      ['Dubai COP28 (2023)', 24.9600, 55.1500, 'Expo City, Dubai, UAE', 'প্রথম Global Stocktake; জীবাশ্ম জ্বালানি থেকে সরে আসার আহ্বান।', 'env'],
      ['Baku COP29 (2024)', 40.4093, 49.8671, 'Baku, Azerbaijan', 'নতুন জলবায়ু অর্থায়ন লক্ষ্য (NCQG)।', 'env'],
      ['Belém COP30 (2025)', -1.4558, -48.4902, 'Belém, Brazil', 'আমাজনের দরজায় প্রথম COP।', 'env'],
      ['Marrakesh Agreement — WTO (1994)', 31.6295, -7.9811, 'Marrakesh, Morocco', 'WTO প্রতিষ্ঠার চুক্তি।', 'trade'],
      ['Doha Development Round (2001)', 25.2854, 51.5310, 'Doha, Qatar', 'WTO-র উন্নয়ন বাণিজ্য আলোচনা।', 'trade'],
      ['Geneva Conventions (1949)', 46.2044, 6.1432, 'Geneva, Switzerland', 'যুদ্ধে আহত, বন্দি ও বেসামরিকদের সুরক্ষা; ICRC।', 'trade'],
      ['Rome Statute of the ICC (1998)', 41.9028, 12.4964, 'Rome, Italy', 'আন্তর্জাতিক অপরাধ আদালত গঠন।', 'trade'],
      ['Montego Bay — UNCLOS (1982)', 18.4762, -77.8939, 'Montego Bay, Jamaica', 'সমুদ্র আইন: ১২ নটিক্যাল মাইল আঞ্চলিক জলসীমা, ২০০ NM EEZ।', 'trade'],
      ['UN Millennium Summit & SDG Summit', 40.7489, -73.9680, 'New York, USA', 'MDG (২০০০, ৮টি লক্ষ্য); Agenda 2030 — ১৭টি SDG (২০১৫)।', 'trade'],
      ['UNFCCC COP8 — Delhi Declaration (2002)', 28.6139, 77.2090, 'New Delhi', 'জলবায়ু পরিবর্তন ও টেকসই উন্নয়ন বিষয়ক দিল্লি মন্ত্রী পর্যায়ের ঘোষণা।', 'india'],
      ['CBD COP11 (2012)', 17.3850, 78.4867, 'Hyderabad, Telangana', 'জীববৈচিত্র্য কনভেনশনের ১১তম সম্মেলন।', 'india'],
      ['UNCCD COP14 (2019)', 28.4744, 77.5040, 'Greater Noida, Uttar Pradesh', 'দিল্লি ঘোষণা; ২০৩০-এর মধ্যে ২.৬ কোটি হেক্টর জমি পুনরুদ্ধারের লক্ষ্য।', 'india'],
      ['CMS COP13 (2020)', 23.2156, 72.6369, 'Gandhinagar, Gujarat', 'পরিযায়ী প্রজাতি কনভেনশন; মাসকট "গিবি" (গ্রেট ইন্ডিয়ান বাস্টার্ড)।', 'india'],
      ['UNESCO World Heritage Committee — 46th session (2024)', 28.6129, 77.2295, 'Bharat Mandapam, New Delhi', 'ভারতে প্রথমবার; এই অধিবেশনে আসামের মৈদাম (চরাইদেও) তালিকাভুক্ত হয়।', 'india']
    ]
  });

  /* ======================= UNESCO IN INDIA: CREATIVE CITIES ======================= */
  GEO.add({
    id: 'unesco-creative', group: G, title: 'UNESCO Creative Cities of India', bn: 'ইউনেস্কো ক্রিয়েটিভ সিটি (ভারত)', icon: '🎭', world: false,
    intro: 'UNESCO Creative Cities Network (২০০৪)-এ ভারতের শহরগুলি — কোন শহর কোন ক্ষেত্রে। (World Heritage Sites ও Intangible Heritage আলাদা পাতায় আছে।)',
    types: { craft: ['Crafts & Folk Art', '#8d6e63'], music: ['Music', '#7b1fa2'], film: ['Film', '#c62828'], food: ['Gastronomy', '#ef6c00'], lit: ['Literature', '#1565c0'] },
    pts: [
      ['Jaipur', 26.9124, 75.7873, 'Rajasthan', 'Crafts & Folk Art, ২০১৫ — ভারতের প্রথম দুটি ক্রিয়েটিভ সিটির একটি।', 'craft'],
      ['Varanasi', 25.3176, 82.9739, 'Uttar Pradesh', 'Music, ২০১৫।', 'music'],
      ['Chennai', 13.0827, 80.2707, 'Tamil Nadu', 'Music, ২০১৭ — কর্ণাটকি সংগীত, ডিসেম্বর সংগীত মরসুম।', 'music'],
      ['Mumbai', 19.0760, 72.8777, 'Maharashtra', 'Film, ২০১৯ — বলিউড।', 'film'],
      ['Hyderabad', 17.3850, 78.4867, 'Telangana', 'Gastronomy, ২০১৯ — হায়দরাবাদি বিরিয়ানি, হালিম।', 'food'],
      ['Srinagar', 34.0837, 74.7973, 'Jammu & Kashmir', 'Crafts & Folk Art, ২০২১ — পশমিনা, পেপিয়ার-মাশে।', 'craft'],
      ['Kozhikode', 11.2588, 75.7804, 'Kerala', 'Literature, ২০২৩ — ভারতের প্রথম "City of Literature"।', 'lit'],
      ['Gwalior', 26.2183, 78.1828, 'Madhya Pradesh', 'Music, ২০২৩ — তানসেনের শহর, গোয়ালিয়র ঘরানা।', 'music'],
      ['Lucknow', 26.8467, 80.9462, 'Uttar Pradesh', 'Gastronomy, ২০২৫ — অওধি রান্না।', 'food']
    ]
  });
})();
