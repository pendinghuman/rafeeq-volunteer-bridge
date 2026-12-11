import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type Language = "en" | "ur";

const LANGUAGE_STORAGE_KEY = "rafiq_lang";

const URDU_TRANSLATIONS: Record<string, string> = {
  // Brand & Global Metadata
  "Jamiat Ulama-i-Hind": "جمعیۃ علماء ہند",
  "JAMIAT ULAMA-I-HIND": "جمعیۃ علماء ہند",
  Rafiq: "رفیق",
  RAFIQ: "رفیق",
  "Volunteer Bridge": "رضاکار رابطہ",
  "Volunteer Network": "رضاکار نیٹ ورک",
  "Rafiq Volunteer Network": "رفیق رضاکار نیٹ ورک",
  "Rafiq Registration — Jamiat Ulama-i-Hind": "رفیق رجسٹریشن — جمعیۃ علماء ہند",
  "Rafiq — National Volunteer Network | Jamiat Ulama-i-Hind":
    "رفیق — قومی رضاکار نیٹ ورک | جمعیۃ علماء ہند",
  "Volunteer Registration — Rafiq | Jamiat Ulama-i-Hind":
    "رضاکارانہ رجسٹریشن — رفیق | جمعیۃ علماء ہند",
  "Member Login – Rafiq (Jamiat Ulama-i-Hind)": "ممبر لاگ اِن — رفیق (جمعیۃ علماء ہند)",
  "Member Login — Rafeeq | Jamiat Ulama-i-Hind": "ممبر لاگ اِن — رفیق | جمعیۃ علماء ہند",
  "Member Login — Rafiq | Jamiat Ulama-i-Hind": "ممبر لاگ اِن — رفیق | جمعیۃ علماء ہند",
  "Member Dashboard — Rafiq | Jamiat Ulama-i-Hind": "ممبر ڈیش بورڈ — رفیق | جمعیۃ علماء ہند",
  "Register as a Rafiq volunteer with Jamiat Ulama-i-Hind.":
    "جمعیۃ علماء ہند کے رفیق رضاکار کے طور پر رجسٹر ہوں۔",
  "Join Rafiq, the nationwide community service and volunteer initiative of Jamiat Ulama-i-Hind.":
    "جمعیۃ علماء ہند کی ملک گیر رضاکارانہ اور سماجی خدمت کی مہم رفیق میں شامل ہوں۔",
  "Dedicated to peace, national integration, disaster relief, education, legal aid, and grassroots community service across India.":
    "ہندوستان بھر میں امن، قومی یکجہتی، آفات سے امداد، تعلیم، قانونی مدد اور عوامی سطح پر سماجی خدمت کے لیے وقف۔",
  "Page not found": "صفحہ نہیں ملا",
  "The page you're looking for doesn't exist or has been moved.":
    "آپ کا مطلوبہ صفحہ موجود نہیں یا منتقل کر دیا گیا ہے۔",
  "Go home": "مرکزی صفحے پر جائیں",
  "This page didn't load": "یہ صفحہ لوڈ نہیں ہو سکا",
  "Something went wrong on our end. You can try refreshing or head back home.":
    "ہماری جانب سے کچھ مسئلہ پیش آیا۔ صفحہ تازہ کریں یا مرکزی صفحے پر واپس جائیں۔",
  "Try again": "دوبارہ کوشش کریں",

  // Top Bar, Navigation & Shared CTAs
  "Est. 1919 • Service to Humanity": "قیام 1919 • انسانیت کی خدمت",
  "Spirit of Service": "خدمت کا جذبہ",
  "Four Categories": "چار اقسام",
  "Areas of Service": "خدمات کے شعبے",
  "Why Rafiq": "رفیق کیوں؟",
  Principles: "اصول و ضوابط",
  "About Rafiq": "رفیق کے بارے میں",
  "How It Works": "طریقۂ کار",
  Join: "شامل ہوں",
  "Join Now": "ابھی شامل ہوں",
  "Join as Volunteer": "رضاکار بنیں",
  "Visit Official Website (": "سرکاری ویب سائٹ دیکھیں (",
  ") →": ") →",
  " Volunteer Initiative. All rights reserved.": " رضاکارانہ مہم۔ جملہ حقوق محفوظ ہیں۔",
  " All rights reserved.": " جملہ حقوق محفوظ ہیں۔",
  " Member Dashboard": " ممبر ڈیش بورڈ",

  // Homepage — Section 1 (Hero)
  "Official Grassroots Volunteer Initiative • ": "باضابطہ عوامی رضاکارانہ مہم • ",
  "Official Grassroots Volunteer Initiative • Jamiat Ulama-i-Hind":
    "جمعیۃ علماء ہند کی باضابطہ عوامی رضاکارانہ مہم",
  "Be a Rafiq in Service of Your Community & Nation":
    "اپنی برادری اور وطن کی خدمت میں رفیق بنیں",
  "An organised system connecting dedicated individuals—according to their interest, ability, time, and resources—with the masjid, ":
    "ایک منظم نظام جو مخلص افراد کو ان کی دلچسپی، صلاحیت، وقت اور وسائل کے مطابق مسجد، ",
  ", and religious, communal, social, and welfare services.":
    " اور دینی، ملی، سماجی اور فلاحی خدمات سے جوڑتا ہے۔",
  "CENTRAL VISION": "مرکزی وژن",
  "Central Vision": "مرکزی وژن",
  "Every individual becomes a Rafiq, every ability a strength, and every relationship a means of service.":
    "ہر فرد رفیق بن جائے، ہر صلاحیت قوت بن جائے، اور ہر تعلق خدمت کا ذریعہ بن جائے۔",
  Companionship: "رفاقت",
  Guidance: "رہنمائی",
  Welfare: "فلاح",
  Leadership: "قیادت",
  Unity: "یکجہتی",
  "Register as a Volunteer": "رضاکار کے طور پر رجسٹر ہوں",
  "Why Rafiq?": "رفیق کیوں؟",
  "Model Masjid • Local Reach": "مثالی مسجد • مقامی رسائی",
  "Organised at the Mohalla & Masjid Level": "محلہ اور مسجد کی سطح پر منظم",
  "Organising Rafiqs of every locality through the nearest masjid so every person can take part in service with their time, ability, and resources.":
    "ہر بستی کے رفقاء کو قریبی مسجد کے ذریعے منظم کرنا تاکہ ہر فرد اپنے وقت، صلاحیت اور وسائل کے ساتھ خدمت میں حصہ لے سکے۔",
  "100+ Yrs": "100 سے زائد سال",
  "National Service Heritage": "قومی خدمت کی روایت",
  "28+ States": "28 سے زائد ریاستیں",
  "& Union Territories Covered": "اور مرکز کے زیرِ انتظام علاقے",
  "Masjid-Linked": "مساجد سے مربوط",
  "Hyper-local Neighbourhood Units": "محلے کی مقامی اکائیاں",
  "4 Categories": "4 اقسام",
  "Workers, Students, Experts & Supporters": "کارکنان، طلبہ، ماہرین اور معاونین",

  // Homepage — Section 2 (Cooperation, Unity & Reward of Service)
  "Cooperation, Unity & Reward of Service": "تعاون، اتحاد اور خدمت کا اجر",
  "Standing Together in Righteousness & Community Support":
    "نیکی اور سماجی بہبود میں شانہ بشانہ کھڑا ہونا",
  "The nature of a Rafiq is goodwill, mutual help, and service—giving every individual the opportunity to be of benefit to others according to their capacity.":
    "رفیق کی فطرت خیرخواہی، باہمی تعاون اور خدمت ہے—تاکہ ہر فرد کو اپنی استطاعت کے مطابق دوسروں کے کام آنے کا موقع ملے۔",
  "Qur'anic Guidance • Surah Al-Ma'idah: 2 & At-Tawbah: 71":
    "قرآنی رہنمائی • سورۃ المائدہ: 2 و التوبہ: 71",
  "“Help one another in righteousness and piety.”":
    "”نیکی اور تقویٰ کے کاموں میں ایک دوسرے کی مدد کرو۔“",
  "Connect people with good deeds, improve one another's abilities, and build the spirit of working together for a shared purpose.":
    "لوگوں کو نیکی کے کاموں سے جوڑیں، ایک دوسرے کی صلاحیتوں کو نکھاریں، اور مشترکہ مقصد کے لیے مل کر کام کرنے کا جذبہ پیدا کریں۔",
  "Prophetic Guidance • Sahih Muslim: 2699 & Bukhari: 481":
    "نبوی رہنمائی • صحیح مسلم: 2699 و بخاری: 481",
  "“Allah helps His servant as long as the servant helps his brother.”":
    "”اللہ تعالیٰ بندے کی مدد میں رہتا ہے جب تک بندہ اپنے بھائی کی مدد میں لگا رہتا ہے۔“",
  "A believer is to another believer like a building, each part strengthening the other—turning individual sincerity into collective strength.":
    "مومن دوسرے مومن کے لیے عمارت کی مانند ہے جس کا ایک حصہ دوسرے کو مضبوط کرتا ہے—جو انفرادی اخلاص کو اجتماعی قوت میں بدل دیتا ہے۔",

  // Homepage — Section 3 (Model Masjid & Four Categories)
  "Model Masjid • Four Categories of Rafiqs": "مثالی مسجد • رفقاء کی چار اقسام",
  "Every Role Has a Place in": "ہر کردار کے لیے جگہ ہے",
  "Shoba-e-Rafiq": "شعبۂ رفیق",
  "Organised through your local masjid so every person can take part with their time, ability, and resources:":
    "آپ کی مقامی مسجد کے ذریعے منظم تاکہ ہر فرد اپنے وقت، صلاحیت اور وسائل کے ساتھ حصہ لے سکے:",
  "Choose Your Category": "اپنا شعبہ منتخب کریں",
  "Organisational Rafiqs": "تنظیمی رفقاء",
  "Organisational workers, office-bearers, and people associated with local units and departments.":
    "تنظیمی کارکنان، ذمہ داران اور مقامی یونٹس و شعبہ جات سے وابستہ افراد۔",
  "Focus: Regular ground & unit service": "مرکزِ توجہ: باقاعدہ زمینی و یونٹ خدمت",
  "Educational Rafiqs": "تعلیمی رفقاء",
  "Students, ulama, graduates, and people with scholarly ability contributing fresh energy and guidance.":
    "طلبہ، علماء، گریجویٹس اور علمی صلاحیت رکھنے والے افراد جو نئی توانائی اور رہنمائی فراہم کرتے ہیں۔",
  "Focus: Youth & academic engagement": "مرکزِ توجہ: نوجوانوں اور علمی حلقوں کی شمولیت",
  "Professional Rafiqs": "پیشہ ور رفقاء",
  "Doctors, engineers, lawyers, IT experts, journalists, teachers, traders, and specialists offering skilled help.":
    "ڈاکٹرز، انجینئرز، وکلاء، آئی ٹی ماہرین، صحافی، اساتذہ، تاجر اور دیگر ماہرین جو پیشہ ورانہ تعاون پیش کرتے ہیں۔",
  "Focus: Skill & domain expertise": "مرکزِ توجہ: مہارت اور پیشہ ورانہ تجربہ",
  "Financial Supporter Rafiqs": "مالی معاون رفقاء",
  "People who give financial support to religious, communal, social, and welfare services.":
    "وہ حضرات جو دینی، ملی، سماجی اور فلاحی خدمات کے لیے مالی تعاون فراہم کرتے ہیں۔",
  "Focus: Sustainable welfare funding": "مرکزِ توجہ: پائیدار فلاحی مالی معاونت",

  // Homepage — Section 4 (Areas of Service)
  "Key Pillars of Service": "خدمت کے اہم شعبے",
  "Where Rafiq Volunteers Serve": "رفیق رضاکار کہاں خدمت کرتے ہیں",
  "Putting knowledge, experience, profession, time, and resources to work across vital community needs:":
    "علم، تجربہ، پیشہ، وقت اور وسائل کو معاشرے کی اہم ضروریات میں بروئے کار لانا:",
  "Disaster Relief & Rehabilitation": "آفات سے امداد اور بحالی",
  "Immediate ground response, emergency food kits, medical aid, and housing rehabilitation across affected districts.":
    "متاثرہ اضلاع میں فوری امدادی کارروائی، ہنگامی غذائی پیکٹ، طبی امداد اور رہائشی بحالی۔",
  "Education & Youth Empowerment": "تعلیم اور نوجوانوں کو بااختیار بنانا",
  "Scholarships, career guidance, literacy drives, and community learning centers supporting underserved students.":
    "ضرورت مند طلبہ کے لیے وظائف، پیشہ ورانہ رہنمائی، خواندگی مہمات اور کمیونٹی تعلیمی مراکز۔",
  "Legal Aid & Civic Guidance": "قانونی امداد اور شہری رہنمائی",
  "Constitutional awareness, documentation assistance, and grassroots legal support for marginalized citizens.":
    "آئینی آگاہی، دستاویزی معاونت اور محروم شہریوں کے لیے بنیادی سطح پر قانونی مدد۔",
  "Social Harmony & Healthcare": "سماجی ہم آہنگی اور صحت",
  "Interfaith peace initiatives, blood donation drives, and free medical camps coordinated at the mohalla and mosque level.":
    "محلے اور مسجد کی سطح پر بین المذاہب امن کی کوششیں، خون کے عطیات اور مفت طبی کیمپ۔",

  // Homepage — Section 5 (Purpose & Need)
  "Purpose & Need": "مقصد اور ضرورت",
  Why: "کیوں",
  "? Turning Goodwill Into Collective Strength":
    "؟ خیرخواہی کو اجتماعی قوت میں بدلنا",
  "Many people have the spirit of service but lack organised contact. ":
    "بہت سے لوگوں میں خدمت کا جذبہ موجود ہے لیکن منظم رابطے کی کمی ہے۔ ",
  " turns scattered individuals into an organised collective force—strengthening every person's bond with the masjid and ":
    " بکھرے ہوئے افراد کو ایک منظم اجتماعی قوت میں بدلتا ہے—جو ہر فرد کا تعلق مسجد اور ",
  ".": " سے مضبوط کرتا ہے۔",
  "Connects students, scholars, professionals, and supporters with suitable local service.":
    "طلبہ، علماء، ماہرین اور معاونین کو موزوں مقامی خدمت سے جوڑتا ہے۔",
  "Builds lasting ties between every individual, the masjid, and community welfare.":
    "ہر فرد، مسجد اور سماجی فلاح و بہبود کے درمیان مضبوط تعلق قائم کرتا ہے۔",
  "Ensures service work gains continuity, order, and mutual trust.":
    "خدمت کے کاموں میں تسلسل، نظم و ضبط اور باہمی اعتماد کو یقینی بناتا ہے۔",
  "Strengthen Connections": "روابط کی مضبوطی",
  "Build a lasting bond between every individual, the masjid, and structured service.":
    "ہر فرد، مسجد اور منظم خدمت کے درمیان پائیدار تعلق استوار کرنا۔",
  "Recognise Abilities": "صلاحیتوں کی پہچان",
  "Put knowledge, profession, experience, time, and financial resources to collective use.":
    "علم، پیشہ، تجربہ، وقت اور مالی وسائل کو اجتماعی خدمت میں استعمال کرنا۔",
  "Practical Outcome": "عملی نتیجہ",
  "Organised individuals, strong ties, and effective services suited to local needs.":
    "منظم افراد، مضبوط روابط اور مقامی ضروریات کے مطابق مؤثر خدمات۔",

  // Homepage — Section 6 (Voluntary Principles & Final CTA)
  "Voluntary Principles & Trust": "رضاکارانہ اصول اور اعتماد",
  "Voluntary, Respectful & Transparent by Design":
    "رضاکارانہ، باوقار اور شفاف نظام",
  "Voluntary service—not employment, and never an undue financial or administrative burden.":
    "یہ خالص رضاکارانہ خدمت ہے—ملازمت نہیں، اور نہ ہی کوئی غیر ضروری مالی یا انتظامی بوجھ۔",
  "Respect for every associate's dignity, time, interests, and personal capacity.":
    "ہر رفیق کے وقار، وقت، دلچسپی اور ذاتی استطاعت کا مکمل احترام۔",
  "Clear association with your local masjid, unit, and relevant service departments.":
    "آپ کی مقامی مسجد، یونٹ اور متعلقہ خدمتی شعبہ جات کے ساتھ واضح وابستگی۔",
  "Transparent accounting and regular receipts for every financial contribution.":
    "ہر مالی تعاون کا شفاف حساب کتاب اور باقاعدہ رسیدوں کا نظام۔",
  "Ready to join the Rafiq network?": "کیا آپ رفیق نیٹ ورک میں شامل ہونے کے لیے تیار ہیں؟",
  "Connect every individual, make use of every ability—complete your profile in under 2 minutes.":
    "ہر فرد کو جوڑیں، ہر صلاحیت سے فائدہ اٹھائیں—2 منٹ سے بھی کم وقت میں اپنا پروفائل مکمل کریں۔",
  "Open Volunteer Registration Form": "رضاکارانہ رجسٹریشن فارم کھولیں",

  // Footer
  "Quick Links": "فوری روابط",
  "Why Rafiq? (Meaning)": "رفیق کیوں؟ (مفہوم)",
  "Volunteer Registration Form": "رضاکارانہ رجسٹریشن فارم",
  "Member Portal →": "ممبر پورٹل →",
  "Central Office & Official Portal": "مرکزی دفتر اور سرکاری پورٹل",
  "Phone: ": "فون: ",
  "Email: ": "ای میل: ",

  // Registration Page (/register)
  "Volunteer Enrollment • Jamiat Ulama-i-Hind": "رضاکارانہ اندراج • جمعیۃ علماء ہند",
  "Volunteer Enrollment": "رضاکارانہ اندراج",
  "Back to Home": "مرکزی صفحے پر واپس جائیں",
  "Rafiq Volunteer Registration Form": "رفیق رضاکارانہ رجسٹریشن فارم",
  "Please fill in all 15 details accurately so our local unit can connect with you.":
    "براہِ کرم تمام 15 تفصیلات درست درج کریں تاکہ ہماری مقامی اکائی آپ سے رابطہ کر سکے۔",
  "JazakAllah Khair! Registration Received": "جزاک اللہ خیراً! آپ کی رجسٹریشن موصول ہو گئی",
  "Thank you, ": "شکریہ، ",
  ". Your details have been registered with the ": "۔ آپ کی تفصیلات ",
  " Volunteer Network for ": " رضاکار نیٹ ورک میں درج کر دی گئی ہیں: ",
  "Reference ID: ": "حوالہ نمبر: ",
  "Register Another Volunteer": "ایک اور رضاکار رجسٹر کریں",
  "Return to Home Page": "مرکزی صفحے پر واپس جائیں",
  "1. Personal & Contact Information": "1۔ ذاتی اور رابطے کی معلومات",
  "1. Full Name *": "1۔ پورا نام *",
  "Enter your full name": "اپنا پورا نام درج کریں",
  "2. Email Address *": "2۔ ای میل ایڈریس *",
  "name@example.com": "name@example.com",
  "3. Date of Birth *": "3۔ تاریخِ پیدائش *",
  "4. Calling Phone Number *": "4۔ رابطے کا فون نمبر *",
  "5. WhatsApp Number *": "5۔ واٹس ایپ نمبر *",
  "Same as calling number": "رابطے کے نمبر جیسا ہی",
  "2. Residential Address & Nearest Mosque": "2۔ رہائشی پتہ اور قریبی مسجد",
  "6. State / Union Territory *": "6۔ ریاست / مرکز کے زیرِ انتظام علاقہ *",
  "Select your state": "اپنی ریاست منتخب کریں",
  "7. City / District *": "7۔ شہر / ضلع *",
  "e.g., Bengaluru, New Delhi, Lucknow": "مثلاً بنگلورو، نئی دہلی، لکھنؤ",
  "8. Pincode *": "8۔ پن کوڈ *",
  "6-digit pincode": "6 ہندسوں کا پن کوڈ",
  "9. Area / Locality Name *": "9۔ علاقے / محلے کا نام *",
  "e.g., Shivajinagar, Okhla": "مثلاً شیواجی نگر، اوکھلا",
  "10. Street / Mohalla Name *": "10۔ گلی / محلے کا نام *",
  "House / Street / Landmark": "مکان / گلی / قریبی نشانی",
  "11. Nearest Mosque *": "11۔ قریبی مسجد *",
  "Name of your nearest Masjid": "اپنی قریبی مسجد کا نام",
  "3. Membership, Profession & Contribution": "3۔ رکنیت، پیشہ اور تعاون",
  "12. Are you an existing JUH Member? *": "12۔ کیا آپ جمعیۃ علماء ہند کے موجودہ رکن ہیں؟ *",
  Yes: "جی ہاں",
  No: "نہیں",
  "13. Profession *": "13۔ پیشہ *",
  "Select profession": "اپنا پیشہ منتخب کریں",
  "14. Highest Qualification *": "14۔ اعلیٰ ترین تعلیمی قابلیت *",
  "Select qualification": "تعلیمی قابلیت منتخب کریں",
  "15. Willingness to Contribute *": "15۔ تعاون کی آمادگی *",
  "Willing to contribute your time?": "کیا آپ اپنا وقت دے سکتے ہیں؟",
  "Willing to contribute financially? (Minimum ₹50/month)":
    "کیا آپ مالی تعاون کر سکتے ہیں؟ (کم از کم ₹50 ماہانہ)",
  "Yes (Minimum ₹50/month)": "جی ہاں (کم از کم ₹50 ماہانہ)",
  "Submitting Registration...": "رجسٹریشن جمع ہو رہی ہے...",
  "Submit Rafiq Volunteer Registration": "رفیق رضاکارانہ رجسٹریشن جمع کریں",

  // Validation & System Messages
  "Please enter your full name.": "براہِ کرم اپنا پورا نام درج کریں۔",
  "Full name must be 120 characters or fewer.": "پورا نام 120 حروف یا اس سے کم ہونا چاہیے۔",
  "Please enter your email address.": "براہِ کرم اپنا ای میل ایڈریس درج کریں۔",
  "Email must be 255 characters or fewer.": "ای میل 255 حروف یا اس سے کم ہونا چاہیے۔",
  "Please enter a valid email address.": "براہِ کرم درست ای میل ایڈریس درج کریں۔",
  "Please select your date of birth.": "براہِ کرم اپنی تاریخِ پیدائش منتخب کریں۔",
  "Please enter a valid date of birth.": "براہِ کرم درست تاریخِ پیدائش درج کریں۔",
  "Please enter a valid calling phone number (at least 10 digits).":
    "براہِ کرم رابطے کا درست فون نمبر درج کریں (کم از کم 10 ہندسے)۔",
  "Please enter a valid WhatsApp phone number (at least 10 digits).":
    "براہِ کرم واٹس ایپ کا درست نمبر درج کریں (کم از کم 10 ہندسے)۔",
  "Please enter your state.": "براہِ کرم اپنی ریاست درج کریں۔",
  "State must be 100 characters or fewer.": "ریاست کا نام 100 حروف یا اس سے کم ہونا چاہیے۔",
  "Please enter your city or district.": "براہِ کرم اپنا شہر یا ضلع درج کریں۔",
  "City must be 100 characters or fewer.": "شہر کا نام 100 حروف یا اس سے کم ہونا چاہیے۔",
  "Please enter a valid 6-digit pincode.": "براہِ کرم درست 6 ہندسوں کا پن کوڈ درج کریں۔",
  "Please enter your area or locality name.": "براہِ کرم اپنے علاقے یا محلے کا نام درج کریں۔",
  "Area name must be 120 characters or fewer.": "علاقے کا نام 120 حروف یا اس سے کم ہونا چاہیے۔",
  "Please enter your street name.": "براہِ کرم اپنی گلی کا نام درج کریں۔",
  "Street name must be 150 characters or fewer.": "گلی کا نام 150 حروف یا اس سے کم ہونا چاہیے۔",
  "Please enter your nearest mosque name.": "براہِ کرم اپنی قریبی مسجد کا نام درج کریں۔",
  "Mosque name must be 150 characters or fewer.": "مسجد کا نام 150 حروف یا اس سے کم ہونا چاہیے۔",
  "Please select Yes or No.": "براہِ کرم جی ہاں یا نہیں منتخب کریں۔",
  "Please select your profession.": "براہِ کرم اپنا پیشہ منتخب کریں۔",
  "Please select your qualification.": "براہِ کرم اپنی تعلیمی قابلیت منتخب کریں۔",
  "Please enter both your email address and password.":
    "براہِ کرم اپنا ای میل ایڈریس اور پاس ورڈ دونوں درج کریں۔",
  "Unable to sign in. Please check your credentials.":
    "سائن اِن نہیں ہو سکا۔ براہِ کرم اپنی لاگ اِن معلومات چیک کریں۔",
  "Invalid login credentials": "لاگ اِن کی معلومات درست نہیں ہیں۔",
  "Email not confirmed": "ای میل کی تصدیق نہیں ہوئی۔",
  "User not found": "صارف نہیں ملا۔",
  "Password should be at least 6 characters": "پاس ورڈ کم از کم 6 حروف کا ہونا چاہیے۔",
  "New password should be different from the old password":
    "نیا پاس ورڈ پرانے پاس ورڈ سے مختلف ہونا چاہیے۔",
  "Email rate limit exceeded": "ای میل کی درخواستوں کی حد پوری ہو گئی ہے۔",
  "Too many requests": "بہت زیادہ درخواستیں بھیجی گئی ہیں۔",
  "Failed to fetch": "سرور سے رابطہ نہیں ہو سکا۔",
  "Network request failed": "نیٹ ورک کی درخواست ناکام ہو گئی۔",
  "Failed to load volunteer registrations.": "رضاکاروں کی رجسٹریشن لوڈ نہیں ہو سکیں۔",
  "We could not save your registration right now. Please try again.":
    "آپ کی رجسٹریشن فی الحال محفوظ نہیں ہو سکی۔ براہِ کرم دوبارہ کوشش کریں۔",
  "Unable to load volunteer registrations from Supabase.": "رضاکاروں کی رجسٹریشن لوڈ نہیں ہو سکیں۔",
  "Unable to submit your registration. Please try again.":
    "آپ کی رجسٹریشن جمع نہیں ہو سکی۔ براہِ کرم دوبارہ کوشش کریں۔",

  // Login Page (/login)
  "Authorized Member Access": "مجاز اراکین کے لیے رسائی",
  "Coordinator & Member Portal": "رابطہ کار اور اراکین کا پورٹل",
  "Sign in to Dashboard": "ڈیش بورڈ میں سائن اِن کریں",
  "Enter your authorized credentials to view volunteer registrations and manage portal settings.":
    "رضاکاروں کی رجسٹریشن دیکھنے اور پورٹل کی ترتیبات سنبھالنے کے لیے اپنی مجاز لاگ اِن معلومات درج کریں۔",
  "Email Address": "ای میل ایڈریس",
  Password: "پاس ورڈ",
  "Enter your password": "اپنا پاس ورڈ درج کریں",
  "Signing in...": "سائن اِن ہو رہا ہے...",
  "Sign In to Member Dashboard": "ممبر ڈیش بورڈ میں سائن اِن کریں",
  "Rafiq Volunteer Network for ": "رفیق رضاکار نیٹ ورک کے لیے ",
  "Verifying member credentials...": "ممبر کی لاگ اِن معلومات کی تصدیق ہو رہی ہے...",
  "Member Administration Portal": "ممبران کا انتظامی پورٹل",

  // Dashboard Page (/dashboard)
  "Member Dashboard": "ممبر ڈیش بورڈ",
  Home: "ہوم",
  Form: "فارم",
  Logout: "لاگ آؤٹ",
  "National Volunteer Coordination": "قومی رضاکارانہ رابطہ کاری",
  "Rafiq Volunteer Directory & Settings": "رفیق رضاکاروں کی فہرست اور ترتیبات",
  "Signed in as ": "سائن اِن شدہ صارف: ",
  "Registered Volunteers": "رجسٹرڈ رضاکار",
  "Website Settings": "ویب سائٹ کی ترتیبات",
  Refresh: "تازہ کریں",
  "Export CSV": "CSV برآمد کریں",
  "Total Volunteers": "کل رضاکار",
  States: "ریاستیں",
  "Union Territories": "مرکز کے زیرِ انتظام علاقے",
  "JUH Members": "جمعیۃ علماء ہند کے اراکین",
  "Non-Members": "غیر اراکین",
  "Search by name, phone, WhatsApp, city, pincode, mosque, or profession...":
    "نام، فون، واٹس ایپ، شہر، پن کوڈ، مسجد یا پیشے سے تلاش کریں...",
  "Clear Filters": "فلٹر صاف کریں",
  "Filter by States or Union Territories": "ریاست یا مرکز کے زیرِ انتظام علاقے کے لحاظ سے فلٹر کریں",
  "All Regions (States & UTs)": "تمام علاقے (ریاستیں اور مرکز کے زیرِ انتظام علاقے)",
  "States Only": "صرف ریاستیں",
  "Union Territories Only": "صرف مرکز کے زیرِ انتظام علاقے",
  "Select specific State or Union Territory": "مخصوص ریاست یا مرکز کے زیرِ انتظام علاقہ منتخب کریں",
  "All States": "تمام ریاستیں",
  "All Union Territories": "تمام مرکز کے زیرِ انتظام علاقے",
  "All States & UTs": "تمام ریاستیں اور مرکز کے زیرِ انتظام علاقے",
  "Filter by Profession": "پیشے کے لحاظ سے فلٹر کریں",
  "All Professions": "تمام پیشے",
  "Filter by Membership Status": "رکنیت کی حیثیت کے لحاظ سے فلٹر کریں",
  "All Membership Status": "رکنیت کی تمام حیثیتیں",
  "Existing JUH Members": "جمعیۃ علماء ہند کے موجودہ اراکین",
  "Non-Existing Members": "غیر اراکین",
  Volunteer: "رضاکار",
  "Contact & WhatsApp": "رابطہ اور واٹس ایپ",
  "Location & Region": "مقام اور علاقہ",
  "Nearest Mosque": "قریبی مسجد",
  "Profession & Education": "پیشہ اور تعلیم",
  "Membership Status": "رکنیت کی حیثیت",
  "Willing to Contribute Time": "وقت دینے کے لیے آمادگی",
  "Willing to Contribute Financially": "مالی تعاون کے لیے آمادگی",
  "Loading volunteer registrations...": "رضاکاروں کی رجسٹریشن لوڈ ہو رہی ہے...",
  "No volunteer registrations match your current filters.":
    "آپ کے موجودہ فلٹرز کے مطابق کوئی رضاکارانہ رجسٹریشن نہیں ملی۔",
  "DOB: ": "تاریخِ پیدائش: ",
  "WA: ": "واٹس ایپ: ",
  UT: "مرکز",
  State: "ریاست",
  "Existing JUH Member": "جمعیۃ علماء ہند کے موجودہ رکن",
  "Non-Existing Member": "غیر رکن",
  "Portal Customization": "پورٹل کی تخصیص",
  "Logo, Header & Footer Settings": "لوگو، ہیڈر اور فٹر کی ترتیبات",
  "Upload a logo directly from your computer and customize the organization titles, contact details, and footer description.":
    "اپنے کمپیوٹر سے لوگو اپ لوڈ کریں اور ادارے کے عنوانات، رابطے کی تفصیلات اور فٹر کی عبارت تبدیل کریں۔",
  "Institutional Logo (Upload from Computer)": "ادارے کا لوگو (کمپیوٹر سے اپ لوڈ کریں)",
  "Logo preview": "لوگو کا پیش منظر",
  "Choose Logo File": "لوگو فائل منتخب کریں",
  "Remove Logo": "لوگو ہٹائیں",
  "Supports PNG, JPG, SVG, or WebP up to 1.5 MB.":
    "PNG، JPG، SVG یا WebP فائل، زیادہ سے زیادہ 1.5 MB۔",
  "Please select a valid image file (PNG, JPG, SVG, or WebP).":
    "براہِ کرم درست تصویری فائل منتخب کریں (PNG، JPG، SVG یا WebP)۔",
  "Please choose an image smaller than 1.5 MB.": "براہِ کرم 1.5 MB سے چھوٹی تصویر منتخب کریں۔",
  "Organization Name": "ادارے کا نام",
  "Portal Main Title": "پورٹل کا مرکزی عنوان",
  "Portal Subtitle / Tagline": "پورٹل کا ذیلی عنوان / نعرہ",
  "Official Website URL": "سرکاری ویب سائٹ کا URL",
  "Office Location & Address (Top Bar & Footer)": "دفتر کا مقام اور پتہ (اوپری بار اور فٹر)",
  "Official Contact Phone": "سرکاری رابطہ فون",
  "Official Contact Email": "سرکاری رابطہ ای میل",
  "Footer About Description": "فٹر میں تعارفی عبارت",
  "Website logo & footer settings saved.": "ویب سائٹ کا لوگو اور فٹر کی ترتیبات محفوظ ہو گئیں۔",
  "Reset to default Jamiat Ulama-i-Hind settings.":
    "جمعیۃ علماء ہند کی طے شدہ ترتیبات بحال ہو گئیں۔",
  "Reset to Defaults": "طے شدہ ترتیبات بحال کریں",
  "Save Website Settings": "ویب سائٹ کی ترتیبات محفوظ کریں",
  "Member Credentials": "ممبر کی لاگ اِن معلومات",
  "Updating your password will sign you out immediately and require you to log in again with the new credentials.":
    "پاس ورڈ تبدیل کرنے سے آپ فوراً سائن آؤٹ ہو جائیں گے اور نئے پاس ورڈ سے دوبارہ لاگ اِن کرنا ہوگا۔",
  "New Password": "نیا پاس ورڈ",
  "Minimum 8 characters": "کم از کم 8 حروف",
  "Confirm New Password": "نئے پاس ورڈ کی تصدیق",
  "Re-enter new password": "نیا پاس ورڈ دوبارہ درج کریں",
  "New password must be at least 8 characters long.":
    "نئے پاس ورڈ میں کم از کم 8 حروف ہونے چاہییں۔",
  "Passwords do not match.": "پاس ورڈ ایک جیسے نہیں ہیں۔",
  "Failed to update password.": "پاس ورڈ تبدیل نہیں ہو سکا۔",
  "Updating...": "تبدیل ہو رہا ہے...",
  "Update Password & Re-Login": "پاس ورڈ تبدیل کریں اور دوبارہ لاگ اِن کریں",

  // Dropdown Options (Professions, Qualifications, States & UTs)
  Coordinators: "رابطہ کار",
  Students: "طلبہ",
  Student: "طالب علم / طالبہ",
  "Teacher / Professor / Lecturer": "استاد / پروفیسر / لیکچرر",
  "Islamic Scholar / Imam / Aalima": "اسلامی عالم / امام / عالمہ",
  "Doctor / Medical Professional": "ڈاکٹر / طبی ماہر",
  "Nurse / Paramedic / Healthcare Worker": "نرس / پیرامیڈک / طبی کارکن",
  "Engineer / IT Professional": "انجینئر / آئی ٹی ماہر",
  "Advocate / Legal Professional": "وکیل / قانونی ماہر",
  "Chartered Accountant / Finance": "چارٹرڈ اکاؤنٹنٹ / مالیات",
  "Business Owner / Entrepreneur": "کاروباری مالک / کاروباری شخصیت",
  "Shopkeeper / Trader": "دکاندار / تاجر",
  "Government / Public Sector Employee": "سرکاری / عوامی شعبے کا ملازم",
  "Private Sector Employee": "نجی شعبے کا ملازم",
  "Social Worker / NGO": "سماجی کارکن / غیر سرکاری تنظیم",
  "Journalist / Media": "صحافی / میڈیا",
  "Architect / Civil Contractor": "معمار / تعمیراتی ٹھیکیدار",
  "Skilled Technician / Artisan / Driver": "ماہر ٹیکنیشن / دستکار / ڈرائیور",
  "Farmer / Agriculture": "کسان / زراعت",
  Homemaker: "گھریلو خاتون / فرد",
  Retired: "ریٹائرڈ",
  Other: "دیگر",
  "Below 10th": "دسویں جماعت سے کم",
  "10th (SSLC / Matriculation)": "دسویں (ایس ایس ایل سی / میٹرک)",
  "12th (PUC / Higher Secondary)": "بارہویں (پی یو سی / ہائر سیکنڈری)",
  "ITI / Polytechnic Diploma": "آئی ٹی آئی / پولی ٹیکنک ڈپلومہ",
  "Madrasa Education (Hafiz / Aalim / Fazil / Mufti)": "مدرسہ تعلیم (حافظ / عالم / فاضل / مفتی)",
  "Undergraduate (BA / BSc / BCom / BCA / BBA / BE / BTech)":
    "انڈرگریجویٹ (بی اے / بی ایس سی / بی کام / بی سی اے / بی بی اے / بی ای / بی ٹیک)",
  "Postgraduate (MA / MSc / MCom / MCA / MBA / ME / MTech)":
    "پوسٹ گریجویٹ (ایم اے / ایم ایس سی / ایم کام / ایم سی اے / ایم بی اے / ایم ای / ایم ٹیک)",
  "Medical / Law Graduate (MBBS / BAMS / BDS / LLB)":
    "میڈیکل / قانون گریجویٹ (ایم بی بی ایس / بی اے ایم ایس / بی ڈی ایس / ایل ایل بی)",
  "Doctorate (PhD)": "ڈاکٹریٹ (پی ایچ ڈی)",
  "Andhra Pradesh": "آندھرا پردیش",
  "Arunachal Pradesh": "اروناچل پردیش",
  Assam: "آسام",
  Bihar: "بہار",
  Chhattisgarh: "چھتیس گڑھ",
  Goa: "گوا",
  Gujarat: "گجرات",
  Haryana: "ہریانہ",
  "Himachal Pradesh": "ہماچل پردیش",
  Jharkhand: "جھارکھنڈ",
  Karnataka: "کرناٹک",
  Kerala: "کیرلا",
  "Madhya Pradesh": "مدھیہ پردیش",
  Maharashtra: "مہاراشٹر",
  Manipur: "منی پور",
  Meghalaya: "میگھالیہ",
  Mizoram: "میزورم",
  Nagaland: "ناگالینڈ",
  Odisha: "اوڈیشہ",
  Punjab: "پنجاب",
  Rajasthan: "راجستھان",
  Sikkim: "سکم",
  "Tamil Nadu": "تمل ناڈو",
  Telangana: "تلنگانہ",
  Tripura: "تریپورہ",
  "Uttar Pradesh": "اتر پردیش",
  Uttarakhand: "اتراکھنڈ",
  "West Bengal": "مغربی بنگال",
  "Andaman and Nicobar Islands": "انڈمان اور نکوبار جزائر",
  Chandigarh: "چندی گڑھ",
  "Dadra and Nagar Haveli and Daman and Diu": "دادرا اور نگر حویلی اور دمن اور دیو",
  Delhi: "دہلی",
  "Jammu and Kashmir": "جموں و کشمیر",
  Ladakh: "لداخ",
  Lakshadweep: "لکشدیپ",
  Puducherry: "پڈوچیری",
};

const ENGLISH_TRANSLATIONS = new Map(
  Object.entries(URDU_TRANSLATIONS).map(([english, urdu]) => [urdu, english]),
);

export function translateText(text: string, language: Language): string {
  if (language === "ur") return URDU_TRANSLATIONS[text] ?? text;
  return ENGLISH_TRANSLATIONS.get(text) ?? text;
}

interface LanguageContextValue {
  lang: Language;
  setLanguage: (language: Language) => void;
  t: (text: string) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Language>("en");

  useEffect(() => {
    try {
      const savedLanguage = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
      if (savedLanguage === "en" || savedLanguage === "ur") {
        setLang(savedLanguage);
      }
    } catch (error) {
      console.error("[Language] Failed to read saved language:", error);
    }

    const syncLanguage = (event: StorageEvent) => {
      if (
        event.key === LANGUAGE_STORAGE_KEY &&
        (event.newValue === "en" || event.newValue === "ur")
      ) {
        setLang(event.newValue);
      }
    };
    window.addEventListener("storage", syncLanguage);
    return () => window.removeEventListener("storage", syncLanguage);
  }, []);

  useEffect(() => {
    const syncDocumentLanguage = () => {
      // Keep LTR direction so Urdu maintains the exact same UI layout as English
      document.documentElement.dir = "ltr";
      document.documentElement.lang = lang;
      const title = translateText(document.title, lang);
      if (title !== document.title) document.title = title;
      document
        .querySelectorAll<HTMLMetaElement>(
          'meta[name="description"], meta[property="og:title"], meta[property="og:description"]',
        )
        .forEach((meta) => {
          const content = meta.getAttribute("content");
          if (content) {
            const translated = translateText(content, lang);
            if (translated !== content) meta.setAttribute("content", translated);
          }
        });
    };

    syncDocumentLanguage();
    const observer = new MutationObserver(syncDocumentLanguage);
    observer.observe(document.head, {
      attributes: true,
      attributeFilter: ["content"],
      characterData: true,
      childList: true,
      subtree: true,
    });
    return () => observer.disconnect();
  }, [lang]);

  const setLanguage = useCallback((language: Language) => {
    setLang(language);
    try {
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
    } catch (error) {
      console.error("[Language] Failed to save language:", error);
    }
  }, []);

  const t = useCallback((text: string) => translateText(text, lang), [lang]);
  const value = useMemo(() => ({ lang, setLanguage, t }), [lang, setLanguage, t]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageContextValue {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider.");
  }
  return context;
}