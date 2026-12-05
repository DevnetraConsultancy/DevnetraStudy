// সাহিত্য — each line: A|B|note (note optional). q = forward question, r = reverse question.
export default [
  {
    id: 'books-ancient', t: 'প্রাচীন ও মধ্যযুগের গ্রন্থ', icon: '📜', h: ['গ্রন্থ', 'রচয়িতা'],
    q: '"{a}" কে রচনা করেন?', r: '{b} রচিত গ্রন্থ কোনটি?',
    d: `Arthashastra|Kautilya (Chanakya)|মৌর্য যুগ, রাষ্ট্রনীতি ও অর্থনীতি
Indica|Megasthenes|চন্দ্রগুপ্ত মৌর্যের রাজসভায় গ্রিক দূত
Abhijnanashakuntalam|Kalidasa
Meghaduta|Kalidasa
Raghuvamsha|Kalidasa
Malavikagnimitram|Kalidasa
Mudrarakshasa|Vishakhadatta|চন্দ্রগুপ্ত মৌর্য ও চাণক্যের কাহিনি
Harshacharita|Banabhatta|হর্ষবর্ধনের জীবনী
Kadambari|Banabhatta
Rajatarangini|Kalhana|কাশ্মীরের ইতিহাস (১২শ শতক)
Gita Govinda|Jayadeva|লক্ষ্মণ সেনের সভাকবি
Mrichchhakatika|Shudraka
Buddhacharita|Ashvaghosha|কনিষ্কের সমসাময়িক
Kamasutra|Vatsyayana
Panchatantra|Vishnu Sharma
Ashtadhyayi|Panini|সংস্কৃত ব্যাকরণ
Mahabhashya|Patanjali|পাণিনির ব্যাকরণের ভাষ্য
Aryabhatiya|Aryabhata|গুপ্ত যুগ, গণিত ও জ্যোতির্বিদ্যা
Brihat Samhita|Varahamihira
Lilavati|Bhaskaracharya (Bhaskara II)
Charaka Samhita|Charaka|আয়ুর্বেদ (চিকিৎসা)
Sushruta Samhita|Sushruta|শল্যচিকিৎসা
Natyashastra|Bharata Muni|নাট্য ও সংগীতশাস্ত্র
Kiratarjuniya|Bharavi
Dashakumaracharita|Dandin
Swapnavasavadatta|Bhasa
Uttararamacharita|Bhavabhuti
Kathasaritsagara|Somadeva
Ratnavali|Harshavardhana
Nagananda|Harshavardhana
Vikramankadevacharita|Bilhana
Mitakshara|Vijnaneshwara|উত্তরাধিকার আইন
Dayabhaga|Jimutavahana|বাংলার উত্তরাধিকার আইন
Nitisara|Kamandaka
Tirukkural|Thiruvalluvar|তামিল নীতিকাব্য
Silappadikaram|Ilango Adigal|সঙ্গম যুগের মহাকাব্য
Manimekalai|Sittalai Sattanar
Amuktamalyada|Krishnadevaraya|বিজয়নগরের রাজা, তেলুগু কাব্য
Ramcharitmanas|Tulsidas|আকবরের সমসাময়িক
Prithviraj Raso|Chand Bardai
Padmavat|Malik Muhammad Jayasi
Ain-i-Akbari|Abul Fazl
Akbarnama|Abul Fazl
Baburnama (Tuzuk-i-Baburi)|Babur|তুর্কি ভাষায় আত্মজীবনী
Humayun-nama|Gulbadan Begum|বাবরের কন্যা
Tuzuk-i-Jahangiri|Jahangir
Kitab-ul-Hind (Tahqiq-i-Hind)|Al-Biruni|গজনির মাহমুদের সঙ্গে আসেন
Rihla|Ibn Battuta|মহম্মদ বিন তুঘলকের সময়
Tarikh-i-Firoz Shahi|Ziauddin Barani
Shahnameh|Firdausi
Tabaqat-i-Nasiri|Minhaj-us-Siraj`,
  },
  {
    id: 'books-indian', t: 'আধুনিক ভারতীয় বই ও লেখক', icon: '📚', h: ['বই', 'লেখক'],
    q: '"{a}" বইটির লেখক কে?', r: '{b}-এর লেখা বই কোনটি?',
    d: `The Discovery of India|Jawaharlal Nehru|আহমেদনগর দুর্গে বন্দি থাকাকালীন লেখা
Glimpses of World History|Jawaharlal Nehru|কন্যা ইন্দিরাকে লেখা চিঠি
India Wins Freedom|Maulana Abul Kalam Azad
Hind Swaraj|Mahatma Gandhi|১৯০৯, গুজরাটিতে লেখা
Poverty and Un-British Rule in India|Dadabhai Naoroji|Drain Theory
Gitanjali|Rabindranath Tagore|১৯১৩ নোবেল
Gora|Rabindranath Tagore
Anandamath|Bankim Chandra Chattopadhyay|"বন্দে মাতরম" এই উপন্যাস থেকে
Durgeshnandini|Bankim Chandra Chattopadhyay|বঙ্কিমের প্রথম বাংলা উপন্যাস (১৮৬৫)
Devdas|Sarat Chandra Chattopadhyay
Pather Panchali|Bibhutibhushan Bandyopadhyay
Neel Darpan|Dinabandhu Mitra|নীলচাষিদের দুর্দশা
Godaan|Munshi Premchand
Kamayani|Jaishankar Prasad
Madhushala|Harivansh Rai Bachchan
Rashmirathi|Ramdhari Singh Dinkar
Yama|Mahadevi Varma|জ্ঞানপীঠ পুরস্কার
Guide|R.K. Narayan
Malgudi Days|R.K. Narayan
Untouchable|Mulk Raj Anand
Train to Pakistan|Khushwant Singh
The God of Small Things|Arundhati Roy|১৯৯৭ বুকার
The Ministry of Utmost Happiness|Arundhati Roy
Midnight's Children|Salman Rushdie|১৯৮১ বুকার, "Booker of Bookers"
The Satanic Verses|Salman Rushdie
The White Tiger|Aravind Adiga|২০০৮ বুকার
The Inheritance of Loss|Kiran Desai|২০০৬ বুকার
A Suitable Boy|Vikram Seth
The Shadow Lines|Amitav Ghosh
The Glass Palace|Amitav Ghosh
Interpreter of Maladies|Jhumpa Lahiri|২০০০ পুলিৎজার (ফিকশন)
The Namesake|Jhumpa Lahiri
A House for Mr Biswas|V.S. Naipaul
The Argumentative Indian|Amartya Sen
The Idea of Justice|Amartya Sen
India 2020|A.P.J. Abdul Kalam
Ignited Minds|A.P.J. Abdul Kalam
The Emperor of All Maladies|Siddhartha Mukherjee|২০১১ পুলিৎজার
Annihilation of Caste|B.R. Ambedkar
The Problem of the Rupee|B.R. Ambedkar
Why I am an Atheist|Bhagat Singh
Gita Rahasya|Bal Gangadhar Tilak|মান্দালয় জেলে লেখা
The Arctic Home in the Vedas|Bal Gangadhar Tilak
Satyarth Prakash|Swami Dayananda Saraswati
Gulamgiri|Jyotiba Phule
Unhappy India|Lala Lajpat Rai
The Indian War of Independence 1857|V.D. Savarkar
The Indian Struggle|Subhas Chandra Bose
The Life Divine|Sri Aurobindo
Raag Darbari|Shrilal Shukla
Tamas|Bhisham Sahni
Tomb of Sand (Ret Samadhi)|Geetanjali Shree|২০২২ ইন্টারন্যাশনাল বুকার
An Era of Darkness|Shashi Tharoor
The Golden Threshold|Sarojini Naidu
Chemmeen|Thakazhi Sivasankara Pillai
Samskara|U.R. Ananthamurthy
Ghashiram Kotwal|Vijay Tendulkar
Tughlaq|Girish Karnad
India After Gandhi|Ramachandra Guha
Freedom at Midnight|Larry Collins & Dominique Lapierre
City of Joy|Dominique Lapierre
A Passage to India|E.M. Forster
Kim|Rudyard Kipling
The Jungle Book|Rudyard Kipling
The Immortals of Meluha|Amish Tripathi
Five Point Someone|Chetan Bhagat`,
  },
  {
    id: 'books-world', t: 'বিশ্বের বিখ্যাত বই', icon: '🌍', h: ['বই', 'লেখক'],
    q: '"{a}" বইটির লেখক কে?', r: '{b}-এর লেখা বই কোনটি?',
    d: `Hamlet|William Shakespeare
Romeo and Juliet|William Shakespeare
Paradise Lost|John Milton
Divine Comedy|Dante Alighieri
Iliad|Homer
Odyssey|Homer
The Republic|Plato
Politics|Aristotle
The Prince|Niccolo Machiavelli
Leviathan|Thomas Hobbes
The Social Contract|Jean-Jacques Rousseau
The Spirit of the Laws|Montesquieu|ক্ষমতার পৃথকীকরণ তত্ত্ব
Rights of Man|Thomas Paine
Das Kapital|Karl Marx
The Communist Manifesto|Karl Marx & Friedrich Engels|১৮৪৮
The Wealth of Nations|Adam Smith|১৭৭৬
On the Origin of Species|Charles Darwin|১৮৫৯
Principia Mathematica|Isaac Newton|১৬৮৭
A Brief History of Time|Stephen Hawking
War and Peace|Leo Tolstoy
Anna Karenina|Leo Tolstoy
Crime and Punishment|Fyodor Dostoevsky
Don Quixote|Miguel de Cervantes
Les Miserables|Victor Hugo
A Tale of Two Cities|Charles Dickens
Oliver Twist|Charles Dickens
Pride and Prejudice|Jane Austen
Nineteen Eighty-Four|George Orwell
Animal Farm|George Orwell
Gulliver's Travels|Jonathan Swift
Robinson Crusoe|Daniel Defoe
The Old Man and the Sea|Ernest Hemingway
Ulysses|James Joyce
Utopia|Thomas More
Mein Kampf|Adolf Hitler
The Alchemist|Paulo Coelho
One Hundred Years of Solitude|Gabriel Garcia Marquez
Harry Potter series|J.K. Rowling
The Da Vinci Code|Dan Brown
Uncle Tom's Cabin|Harriet Beecher Stowe|দাসপ্রথাবিরোধী উপন্যাস
Silent Spring|Rachel Carson|কীটনাশক (DDT) ও পরিবেশ
Faust|Johann Wolfgang von Goethe
Doctor Zhivago|Boris Pasternak
Mother|Maxim Gorky
Arms and the Man|George Bernard Shaw
The Waste Land|T.S. Eliot
Sapiens|Yuval Noah Harari
Gone with the Wind|Margaret Mitchell
To Kill a Mockingbird|Harper Lee
The Diary of a Young Girl|Anne Frank
Treasure Island|R.L. Stevenson
Frankenstein|Mary Shelley
Things Fall Apart|Chinua Achebe
The Art of War|Sun Tzu
The Good Earth|Pearl S. Buck
Lolita|Vladimir Nabokov`,
  },
  {
    id: 'autobio', t: 'আত্মজীবনী', icon: '🪞', h: ['আত্মজীবনী', 'যাঁর জীবনী'],
    q: '"{a}" কার আত্মজীবনী?', r: '{b}-এর আত্মজীবনী কোনটি?',
    d: `My Experiments with Truth|Mahatma Gandhi|মূল গুজরাটি "সত্যের প্রয়োগ"
An Autobiography (Toward Freedom)|Jawaharlal Nehru
Wings of Fire|A.P.J. Abdul Kalam
Atmakatha|Rajendra Prasad
An Indian Pilgrim|Subhas Chandra Bose|অসমাপ্ত আত্মজীবনী
Waiting for a Visa|B.R. Ambedkar
Jeevan Smriti (My Reminiscences)|Rabindranath Tagore
The Autobiography of an Unknown Indian|Nirad C. Chaudhuri
My Country My Life|L.K. Advani
Matters of Discretion|I.K. Gujral
Truth, Love and a Little Malice|Khushwant Singh
My Music, My Life|Ravi Shankar
Playing It My Way|Sachin Tendulkar
Unbreakable|Mary Kom
The Race of My Life|Milkha Singh
Ace Against Odds|Sania Mirza
Playing to Win|Saina Nehwal
281 and Beyond|V.V.S. Laxman
The Test of My Life|Yuvraj Singh
Sunny Days|Sunil Gavaskar
Straight from the Heart|Kapil Dev
A Shot at History|Abhinav Bindra
Golden Girl|P.T. Usha
Long Walk to Freedom|Nelson Mandela
The Story of My Life|Helen Keller
Dreams from My Father|Barack Obama
Becoming|Michelle Obama
I Am Malala|Malala Yousafzai
Faster than Lightning|Usain Bolt
Open|Andre Agassi
Out of My Comfort Zone|Steve Waugh`,
  },
  {
    id: 'pen-names', t: 'ছদ্মনাম', icon: '🖋️', h: ['ছদ্মনাম', 'আসল নাম'],
    q: '"{a}" কোন লেখকের ছদ্মনাম?', r: '{b}-এর ছদ্মনাম কী?',
    d: `Munshi Premchand|Dhanpat Rai Srivastava
Nirala|Suryakant Tripathi
Dinkar|Ramdhari Singh
Agyeya|Sachchidananda Hirananda Vatsyayan
Nagarjun|Vaidyanath Mishra
Sumitranandan Pant|Gosain Dutt
Gulzar|Sampooran Singh Kalra
Firaq Gorakhpuri|Raghupati Sahay
Sahir Ludhianvi|Abdul Hayee
Ghalib|Mirza Asadullah Baig Khan
Bhanusimha|Rabindranath Tagore|কৈশোরে লেখা "ভানুসিংহ ঠাকুরের পদাবলী"
Kamalakanta|Bankim Chandra Chattopadhyay
Anila Devi|Sarat Chandra Chattopadhyay
Banaphool|Balai Chand Mukhopadhyay
Parashuram|Rajshekhar Basu
Jarasandha|Charu Chandra Chakraborty
Mark Twain|Samuel Langhorne Clemens
George Orwell|Eric Arthur Blair
George Eliot|Mary Ann Evans
Lewis Carroll|Charles Lutwidge Dodgson
O. Henry|William Sydney Porter
Voltaire|François-Marie Arouet
Moliere|Jean-Baptiste Poquelin
Saki|Hector Hugh Munro
Maxim Gorky|Alexei Maximovich Peshkov
Pablo Neruda|Ricardo Eliecer Neftali Reyes Basoalto
Ayn Rand|Alisa Zinovyevna Rosenbaum
Dr. Seuss|Theodor Seuss Geisel
Lenin|Vladimir Ilyich Ulyanov
Stalin|Ioseb Jughashvili`,
  },
];
