/**
 * Hand-reviewed Hindi for Board Exams (user request 2026-12-07: every board, class and subject in Hindi, on the landing
 * page and in every dashboard). Three parts:
 *  - BOARD_TERMS: board, class, subject and examination names, as learners in Hindi-medium schools say them
 *    ("कक्षा 10", not the machine shard's "वर्ग 10"; "इंटरमीडिएट", not "मध्यम");
 *  - BOARD_CHAPTERS_HI: chapter names of the Class 9 and 11 packs and the Commerce packs, in NCERT's Hindi-medium titles;
 *  - BOARD_COPY_HI: Board Exams dashboard copy added since the shards were last published, including the sentence
 *    pieces components/board-exams.tsx renders around a board name (ExamContent translates each text node).
 * All of it is merged into EXAM_HINDI_REVIEWED (lib/locales/exam-hi-reviewed.ts), so the dictionary-driven dashboards
 * pick it up; components that do not use the exam dictionary call boardHi() directly.
 */
import type { ExamDictionary } from "../exam-locale";

const CLASS_IDS = ["9", "10", "11", "12"] as const;

export const BOARD_TERMS: ExamDictionary = {
  // Boards
  "UP Board": "यूपी बोर्ड", "CBSE Board": "सीबीएसई बोर्ड", "ICSE Board": "आईसीएसई बोर्ड", "ICSE / ISC": "आईसीएसई / आईएससी",
  "CBSE": "सीबीएसई", "ICSE": "आईसीएसई", "ISC": "आईएससी", "UP": "यूपी",
  "Uttar Pradesh Madhyamik Shiksha Parishad": "उत्तर प्रदेश माध्यमिक शिक्षा परिषद",
  "Central Board of Secondary Education": "केंद्रीय माध्यमिक शिक्षा बोर्ड",
  "Council for the Indian School Certificate Examinations": "काउंसिल फ़ॉर द इंडियन स्कूल सर्टिफ़िकेट एग्ज़ामिनेशंस",
  "Board exams": "बोर्ड परीक्षाएँ", "Board Exams": "बोर्ड परीक्षाएँ", "Board": "बोर्ड", "Boards": "बोर्ड",
  // Classes
  "Class": "कक्षा", "Classes": "कक्षाएँ",
  ...Object.fromEntries(CLASS_IDS.map(id => [`Class ${id}`, `कक्षा ${id}`])),
  ...Object.fromEntries(CLASS_IDS.map(id => [`ICSE Class ${id}`, `आईसीएसई कक्षा ${id}`])),
  ...Object.fromEntries(CLASS_IDS.map(id => [`ISC Class ${id}`, `आईएससी कक्षा ${id}`])),
  "High School": "हाई स्कूल", "Intermediate": "इंटरमीडिएट",
  "Secondary · Class 9": "माध्यमिक · कक्षा 9", "High School · Class 10": "हाई स्कूल · कक्षा 10",
  "Senior Secondary · Class 11": "उच्च माध्यमिक · कक्षा 11", "Intermediate · Class 12": "इंटरमीडिएट · कक्षा 12",
  // Examinations
  "Class 9 Annual Examination (school)": "कक्षा 9 वार्षिक परीक्षा (स्कूल)", "Class 11 Annual Examination (school)": "कक्षा 11 वार्षिक परीक्षा (स्कूल)",
  "ICSE Class 9 Annual Examination (school)": "आईसीएसई कक्षा 9 वार्षिक परीक्षा (स्कूल)", "ISC Class 11 Annual Examination (school)": "आईएससी कक्षा 11 वार्षिक परीक्षा (स्कूल)",
  "High School Examination (Class 10)": "हाई स्कूल परीक्षा (कक्षा 10)", "Intermediate Examination (Class 12)": "इंटरमीडिएट परीक्षा (कक्षा 12)",
  "Secondary School Examination (Class 10)": "सेकेंडरी स्कूल परीक्षा (कक्षा 10)", "Senior School Certificate Examination (Class 12)": "सीनियर स्कूल सर्टिफ़िकेट परीक्षा (कक्षा 12)",
  "ICSE Examination (Class 10)": "आईसीएसई परीक्षा (कक्षा 10)", "ISC Examination (Class 12)": "आईएससी परीक्षा (कक्षा 12)",
  // Subjects
  "Math": "गणित", "Maths": "गणित", "Mathematics": "गणित", "Physics": "भौतिकी", "Chemistry": "रसायन विज्ञान",
  "Organic Chemistry": "कार्बनिक रसायन", "Inorganic Chemistry": "अकार्बनिक रसायन", "English": "अंग्रेज़ी", "Commerce": "वाणिज्य",
  "Accountancy": "लेखाशास्त्र", "Business Studies": "व्यवसाय अध्ययन", "Banking": "बैंकिंग", "Financial Markets Management": "वित्तीय बाज़ार प्रबंधन", "FMM": "वित्तीय बाज़ार प्रबंधन",
  "Science": "विज्ञान", "Subject": "विषय", "Subjects": "विषय",
};

export const BOARD_CHAPTERS_HI: ExamDictionary = {
  // Mathematics
  "Number Systems": "संख्या पद्धति", "Rational and Irrational Numbers": "परिमेय और अपरिमेय संख्याएँ", "Introduction to Euclid's Geometry": "यूक्लिड की ज्यामिति का परिचय",
  "Lines and Angles": "रेखाएँ और कोण", "Quadrilaterals": "चतुर्भुज", "Heron's Formula": "हीरोन का सूत्र", "Pythagoras Theorem": "पाइथागोरस प्रमेय",
  "Compound Interest": "चक्रवृद्धि ब्याज", "Indices and Logarithms": "घातांक और लघुगणक", "Sets": "समुच्चय", "Trigonometric Functions": "त्रिकोणमितीय फलन",
  "Complex Numbers and Quadratic Equations": "सम्मिश्र संख्याएँ और द्विघातीय समीकरण", "Linear Inequalities": "रैखिक असमिकाएँ", "Binomial Theorem": "द्विपद प्रमेय",
  "Sequences and Series": "अनुक्रम तथा श्रेणी", "Straight Lines": "सरल रेखाएँ", "Conic Sections": "शंकु परिच्छेद",
  "Introduction to Three-dimensional Geometry": "त्रिविमीय ज्यामिति का परिचय", "Limits and Derivatives": "सीमा और अवकलज",
  // Physics
  "Motion": "गति", "Force and Laws of Motion": "बल तथा गति के नियम", "Gravitation": "गुरुत्वाकर्षण", "Work and Energy": "कार्य तथा ऊर्जा",
  "Measurements and Experimentation": "मापन और प्रयोग", "Fluids: Pressure and Upthrust": "तरल: दाब और उत्प्लावन", "Heat and Energy": "ऊष्मा और ऊर्जा",
  "Light: Reflection at Plane Surfaces": "प्रकाश: समतल सतहों पर परावर्तन", "Current Electricity and Magnetism": "धारा विद्युत और चुंबकत्व",
  "Units and Measurements": "मात्रक और मापन", "Motion in a Straight Line": "सरल रेखा में गति", "Motion in a Plane": "समतल में गति", "Laws of Motion": "गति के नियम",
  "System of Particles and Rotational Motion": "कणों के निकाय तथा घूर्णी गति", "Mechanical Properties of Solids": "ठोसों के यांत्रिक गुण",
  "Mechanical Properties of Fluids": "तरलों के यांत्रिक गुण", "Thermal Properties of Matter": "द्रव्य के तापीय गुण", "Thermodynamics": "ऊष्मागतिकी",
  "Kinetic Theory": "अणुगति सिद्धांत", "Oscillations": "दोलन", "Waves": "तरंगें",
  // Chemistry
  "Matter in Our Surroundings": "हमारे आस-पास के पदार्थ", "Is Matter Around Us Pure?": "क्या हमारे आस-पास के पदार्थ शुद्ध हैं?", "Atoms and Molecules": "परमाणु एवं अणु",
  "Structure of the Atom": "परमाणु की संरचना", "Structure of Atom": "परमाणु की संरचना", "Language of Chemistry": "रसायन विज्ञान की भाषा",
  "Chemical Changes and Reactions": "रासायनिक परिवर्तन और अभिक्रियाएँ", "Water": "जल", "Atmospheric Pollution": "वायुमंडलीय प्रदूषण", "The Periodic Table": "आवर्त सारणी",
  "Study of Gas Laws": "गैस नियमों का अध्ययन", "Study of the First Element: Hydrogen": "प्रथम तत्व का अध्ययन: हाइड्रोजन", "Hydrocarbons: A First Look": "हाइड्रोकार्बन: एक परिचय",
  "Organic Chemistry: A Head Start": "कार्बनिक रसायन: एक शुरुआत", "Some Basic Concepts of Chemistry": "रसायन विज्ञान की कुछ मूल अवधारणाएँ",
  "Classification of Elements and Periodicity": "तत्वों का वर्गीकरण एवं गुणधर्मों में आवर्तिता", "Chemical Bonding and Molecular Structure": "रासायनिक आबंधन तथा आण्विक संरचना",
  "States of Matter: Gases and Liquids": "द्रव्य की अवस्थाएँ: गैसें और द्रव", "Equilibrium": "साम्यावस्था", "Redox Reactions": "अपचयोपचय अभिक्रियाएँ",
  "The s-Block Elements": "s-ब्लॉक के तत्व", "The p-Block Elements": "p-ब्लॉक के तत्व",
  "Organic Chemistry: Some Basic Principles": "कार्बनिक रसायन: कुछ आधारभूत सिद्धांत", "Hydrocarbons": "हाइड्रोकार्बन",
  // Commerce: accountancy
  "Introduction to Accounting": "लेखांकन का परिचय", "Theory Base of Accounting": "लेखांकन के सैद्धांतिक आधार", "Accounting Equation": "लेखांकन समीकरण",
  "Book-keeping: Basic Concepts": "बहीखाता: मूल अवधारणाएँ", "Journal and Rules of Debit and Credit": "रोज़नामचा तथा नाम और जमा के नियम",
  "Recording of Transactions: Journal": "लेन-देनों का अभिलेखन: रोज़नामचा", "Cash Book and Subsidiary Books": "रोकड़ बही और सहायक बहियाँ",
  "Ledger and Trial Balance": "खाता बही और तलपट", "Trial Balance and Errors": "तलपट और त्रुटियाँ", "Bank Reconciliation Statement": "बैंक समाधान विवरण",
  "Depreciation": "मूल्यह्रास", "Depreciation, Provisions and Reserves": "मूल्यह्रास, प्रावधान और संचय", "Bills of Exchange": "विनिमय विपत्र",
  "Capital and Revenue Items": "पूँजीगत और आयगत मदें", "Final Accounts of a Sole Trader": "एकल व्यापारी के अंतिम खाते", "Financial Statements": "वित्तीय विवरण",
  "Partnership: Fundamentals": "साझेदारी: मूल तत्व", "Goodwill: Nature and Valuation": "ख्याति: प्रकृति और मूल्यांकन", "Change in Profit-Sharing Ratio": "लाभ-विभाजन अनुपात में परिवर्तन",
  "Admission of a Partner": "साझेदार का प्रवेश", "Retirement and Death of a Partner": "साझेदार की सेवानिवृत्ति और मृत्यु", "Dissolution of a Partnership Firm": "साझेदारी फ़र्म का विघटन",
  "Accounting for Share Capital": "अंश पूँजी के लिए लेखांकन", "Issue of Debentures": "ऋणपत्रों का निर्गमन", "Analysis of Financial Statements": "वित्तीय विवरणों का विश्लेषण",
  "Accounting Ratios": "लेखांकन अनुपात", "Cash Flow Statement": "रोकड़ प्रवाह विवरण", "GST": "जीएसटी",
  // Commerce: business studies
  "Introduction to Commerce and Business": "वाणिज्य और व्यवसाय का परिचय", "Nature and Purpose of Business": "व्यवसाय की प्रकृति एवं उद्देश्य",
  "Forms of Business Organisation": "व्यावसायिक संगठन के स्वरूप", "Public, Private and Global Enterprises": "सार्वजनिक, निजी एवं वैश्विक उपक्रम", "Business Services": "व्यावसायिक सेवाएँ",
  "Emerging Modes of Business": "व्यवसाय की उभरती पद्धतियाँ", "Social Responsibility and Business Ethics": "सामाजिक उत्तरदायित्व और व्यावसायिक नैतिकता",
  "Sources of Business Finance": "व्यावसायिक वित्त के स्रोत", "Entrepreneurship and Small Business": "उद्यमिता और लघु व्यवसाय", "Internal and International Trade": "आंतरिक और अंतर्राष्ट्रीय व्यापार",
  "Trade and Aids to Trade": "व्यापार और व्यापार के सहायक", "Banking Services": "बैंकिंग सेवाएँ", "Insurance and Risk": "बीमा और जोखिम", "Business Communication": "व्यावसायिक संचार",
  "Marketing and Advertising": "विपणन और विज्ञापन", "Marketing and Consumer Protection": "विपणन और उपभोक्ता संरक्षण", "Consumer Protection": "उपभोक्ता संरक्षण",
  "Nature and Significance of Management": "प्रबंध की प्रकृति एवं महत्त्व", "Principles of Management": "प्रबंध के सिद्धांत", "Business Environment": "व्यावसायिक पर्यावरण",
  "Planning and Organising": "नियोजन और संगठन", "Staffing, Directing and Controlling": "नियुक्तिकरण, निर्देशन और नियंत्रण", "Financial Management and Markets": "वित्तीय प्रबंध और बाज़ार",
};

export const BOARD_COPY_HI: ExamDictionary = {
  // Papers and patterns added for Class 9, Class 11 and Commerce
  "Accountancy, Business Studies": "लेखाशास्त्र, व्यवसाय अध्ययन", "Accountancy, Business Studies (school examination)": "लेखाशास्त्र, व्यवसाय अध्ययन (स्कूल परीक्षा)",
  "Accounts, Commerce": "लेखा, वाणिज्य", "Accounts, Commerce (school examination)": "लेखा, वाणिज्य (स्कूल परीक्षा)",
  "Book-keeping and Accountancy, Business Studies": "बहीखाता एवं लेखाशास्त्र, व्यवसाय अध्ययन", "Book-keeping and Accountancy, Business Studies (school examination)": "बहीखाता एवं लेखाशास्त्र, व्यवसाय अध्ययन (स्कूल परीक्षा)",
  "Elements of Book-keeping and Accountancy, Elements of Business": "बहीखाता एवं लेखाशास्त्र के तत्व, व्यवसाय के तत्व", "Elements of Book-keeping and Accountancy, Elements of Business (school examination)": "बहीखाता एवं लेखाशास्त्र के तत्व, व्यवसाय के तत्व (स्कूल परीक्षा)",
  "Commercial Studies": "वाणिज्यिक अध्ययन", "Commercial Studies (school examination)": "वाणिज्यिक अध्ययन (स्कूल परीक्षा)", "Commerce (school examination)": "वाणिज्य (स्कूल परीक्षा)",
  "Chemistry (Paper 1, Theory) (school examination)": "रसायन विज्ञान (प्रश्नपत्र 1, सिद्धांत) (स्कूल परीक्षा)", "Chemistry (Science Paper 2) (school examination)": "रसायन विज्ञान (विज्ञान प्रश्नपत्र 2) (स्कूल परीक्षा)",
  "Chemistry (school examination)": "रसायन विज्ञान (स्कूल परीक्षा)", "Physics (Paper 1, Theory) (school examination)": "भौतिकी (प्रश्नपत्र 1, सिद्धांत) (स्कूल परीक्षा)",
  "Physics (Science Paper 1) (school examination)": "भौतिकी (विज्ञान प्रश्नपत्र 1) (स्कूल परीक्षा)", "Physics (school examination)": "भौतिकी (स्कूल परीक्षा)",
  "Science (Chemistry portion) (school examination)": "विज्ञान (रसायन भाग) (स्कूल परीक्षा)", "Science (Physics portion) (school examination)": "विज्ञान (भौतिकी भाग) (स्कूल परीक्षा)",
  "Mathematics (Standard) (school examination)": "गणित (मानक) (स्कूल परीक्षा)", "Mathematics (school examination)": "गणित (स्कूल परीक्षा)",
  "English (school examination)": "अंग्रेज़ी (स्कूल परीक्षा)", "English Core (school examination)": "अंग्रेज़ी कोर (स्कूल परीक्षा)",
  "English Language (Paper 1) (school examination)": "अंग्रेज़ी भाषा (प्रश्नपत्र 1) (स्कूल परीक्षा)", "English Language and Literature (school examination)": "अंग्रेज़ी भाषा एवं साहित्य (स्कूल परीक्षा)",
  "Accountancy: MCQs, short and long answers · Business Studies: MCQs, case-based and long answers": "लेखाशास्त्र: बहुविकल्पीय, लघु और दीर्घ उत्तरीय प्रश्न · व्यवसाय अध्ययन: बहुविकल्पीय, केस-आधारित और दीर्घ उत्तरीय प्रश्न",
  "Accounts: short answers, then a choice of sections · Commerce: short and long answers": "लेखा: लघु उत्तरीय प्रश्न, फिर खंडों में विकल्प · वाणिज्य: लघु और दीर्घ उत्तरीय प्रश्न",
  "Multiple-choice, very short, short and long answer questions; journal entries, accounts and theory": "बहुविकल्पीय, अति लघु, लघु और दीर्घ उत्तरीय प्रश्न; रोज़नामचा प्रविष्टियाँ, खाते और सिद्धांत",
  "Objective, short answer and long answer questions on accounts and business": "लेखा और व्यवसाय पर वस्तुनिष्ठ, लघु उत्तरीय और दीर्घ उत्तरीय प्रश्न",
  "Part A: 20 one-mark multiple-choice questions · Part B: descriptive questions on book-keeping and commerce": "भाग अ: एक-एक अंक के 20 बहुविकल्पीय प्रश्न · भाग ब: बहीखाता और वाणिज्य पर वर्णनात्मक प्रश्न",
  // Sentence pieces around the board name (components/board-exams.tsx): "Class 9 | papers are set by … the | UP Board | pattern, …"
  "papers are set by your school on the": "के प्रश्नपत्र आपका स्कूल",
  "pattern, so there is no board archive for this year. Practise with the sample papers and timed tests here, and ask your school for its previous papers.": "के पैटर्न पर बनाता है, इसलिए इस वर्ष का कोई बोर्ड संग्रह नहीं है। यहाँ के नमूना प्रश्नपत्रों और समयबद्ध टेस्ट से अभ्यास करें, और पिछले प्रश्नपत्रों के लिए अपने स्कूल से पूछें।",
  "Question papers belong to": "प्रश्नपत्रों पर अधिकार",
  ", so they are not copied here. Recent years are usually online; for older years, ask your school or the board's regional office.": " का है, इसलिए उन्हें यहाँ कॉपी नहीं किया गया है। हाल के वर्षों के प्रश्नपत्र आम तौर पर ऑनलाइन मिलते हैं; पुराने वर्षों के लिए अपने स्कूल या बोर्ड के क्षेत्रीय कार्यालय से पूछें।",
  "examinations are held by your school, not by": "की परीक्षाएँ आपका स्कूल लेता है,",
  ". Most schools hold the annual examination between February and March; your school publishes the exact dates.": " नहीं। ज़्यादातर स्कूल वार्षिक परीक्षा फ़रवरी से मार्च के बीच लेते हैं; सही तारीखें आपका स्कूल बताता है।",
  "UP Board, CBSE and ICSE / ISC for Class 9, 10, 11 and 12: Maths, Physics, Chemistry (organic and inorganic), English and Commerce, chapter and topic wise. Every subject has 500+ questions with answers, 500+ objective questions with instant marking, the most asked questions with star ratings, worked solutions, timed tests, official past papers for 20 years and the upcoming exam dates.":
    "यूपी बोर्ड, सीबीएसई और आईसीएसई / आईएससी, कक्षा 9, 10, 11 और 12 के लिए: गणित, भौतिकी, रसायन विज्ञान (कार्बनिक और अकार्बनिक), अंग्रेज़ी और वाणिज्य, अध्याय और टॉपिक के अनुसार। हर विषय में उत्तर सहित 500+ प्रश्न, तुरंत जाँच वाले 500+ वस्तुनिष्ठ प्रश्न, स्टार रेटिंग के साथ सबसे ज़्यादा पूछे गए प्रश्न, हल किए गए उदाहरण, समयबद्ध टेस्ट, 20 वर्षों के आधिकारिक पिछले प्रश्नपत्र और आने वाली परीक्षा की तारीखें।",
  "Test Quiz": "टेस्ट क्विज़", "English medium": "अंग्रेज़ी माध्यम",
  // Paper patterns as the landing page's Board Exams showcase words them (lib/landing-showcase/board.ts)
  "Part A: 20 one-mark MCQs on the OMR sheet · Part B: 50 marks of descriptive questions": "भाग अ: OMR शीट पर एक-एक अंक के 20 बहुविकल्पीय प्रश्न · भाग ब: 50 अंकों के वर्णनात्मक प्रश्न",
  "Part A: 20 one-mark MCQs · Part B: descriptive questions across Physics, Chemistry and Biology": "भाग अ: एक-एक अंक के 20 बहुविकल्पीय प्रश्न · भाग ब: भौतिकी, रसायन और जीव विज्ञान के वर्णनात्मक प्रश्न",
  "Part A: 20 one-mark MCQs · Part B: reading, writing, grammar and literature": "भाग अ: एक-एक अंक के 20 बहुविकल्पीय प्रश्न · भाग ब: पठन, लेखन, व्याकरण और साहित्य",
  "Part A: 20 one-mark MCQs · Part B: descriptive questions on book-keeping and commerce": "भाग अ: एक-एक अंक के 20 बहुविकल्पीय प्रश्न · भाग ब: बहीखाता और वाणिज्य पर वर्णनात्मक प्रश्न",
  "Science (Physics portion)": "विज्ञान (भौतिकी भाग)", "Science (Chemistry portion)": "विज्ञान (रसायन भाग)",
  "Multiple-choice, very short, short and long answers with internal choice": "बहुविकल्पीय, अति लघु, लघु और दीर्घ उत्तरीय प्रश्न, आंतरिक विकल्प के साथ",
  "Multiple-choice, very short, short and long answers; numericals and derivations": "बहुविकल्पीय, अति लघु, लघु और दीर्घ उत्तरीय प्रश्न; आंकिक प्रश्न और व्युत्पत्तियाँ",
  "Multiple-choice, very short, short and long answers; reactions and numericals": "बहुविकल्पीय, अति लघु, लघु और दीर्घ उत्तरीय प्रश्न; अभिक्रियाएँ और आंकिक प्रश्न",
  "Reading, writing, grammar and literature": "पठन, लेखन, व्याकरण और साहित्य",
  "Multiple-choice, short and long answers; journal entries, accounts and theory": "बहुविकल्पीय, लघु और दीर्घ उत्तरीय प्रश्न; रोज़नामचा प्रविष्टियाँ, खाते और सिद्धांत",
  "A: MCQs and assertion–reason · B: 2 marks · C: 3 marks · D: 5 marks · E: case-based, 4 marks": "अ: बहुविकल्पीय और अभिकथन–कारण · ब: 2 अंक · स: 3 अंक · द: 5 अंक · य: केस-आधारित, 4 अंक",
  "A: MCQs · B: 2 marks · C: 3 marks · D: 5 marks · E: case-based": "अ: बहुविकल्पीय · ब: 2 अंक · स: 3 अंक · द: 5 अंक · य: केस-आधारित",
  "A: Reading · B: Writing and Grammar · C: Literature": "अ: पठन · ब: लेखन और व्याकरण · स: साहित्य",
  "Objective, short answer and long answer questions": "वस्तुनिष्ठ, लघु उत्तरीय और दीर्घ उत्तरीय प्रश्न",
  "Mathematics (Standard)": "गणित (मानक)", "English Language and Literature": "अंग्रेज़ी भाषा एवं साहित्य", "English Core": "अंग्रेज़ी कोर",
  "A: MCQs · B: 2 marks · C: 3 marks · D: case-based, 4 marks · E: 5 marks": "अ: बहुविकल्पीय · ब: 2 अंक · स: 3 अंक · द: केस-आधारित, 4 अंक · य: 5 अंक",
  "A: Reading · B: Creative Writing · C: Literature": "अ: पठन · ब: रचनात्मक लेखन · स: साहित्य",
  "MCQs, short answers, case-based and long answers": "बहुविकल्पीय, लघु उत्तरीय, केस-आधारित और दीर्घ उत्तरीय प्रश्न",
  "Section A: 40 marks, compulsory · Section B: 40 marks, any four questions": "खंड अ: 40 अंक, अनिवार्य · खंड ब: 40 अंक, कोई चार प्रश्न",
  "Composition · letter · notice and e-mail · comprehension · grammar": "निबंध · पत्र · सूचना और ई-मेल · अपठित बोध · व्याकरण",
  "Physics (Science Paper 1)": "भौतिकी (विज्ञान प्रश्नपत्र 1)", "Chemistry (Science Paper 2)": "रसायन विज्ञान (विज्ञान प्रश्नपत्र 2)", "English Language (Paper 1)": "अंग्रेज़ी भाषा (प्रश्नपत्र 1)",
  "Section A: compulsory · Section B or Section C: choose one": "खंड अ: अनिवार्य · खंड ब या खंड स: कोई एक चुनें",
  "A: objective · B: short answer · C: long answer · D: case or detailed answer": "अ: वस्तुनिष्ठ · ब: लघु उत्तरीय · स: दीर्घ उत्तरीय · द: केस या विस्तृत उत्तर",
  "Composition · directed writing · proposal · grammar · comprehension": "निबंध · निर्देशित लेखन · प्रस्ताव · व्याकरण · अपठित बोध",
  "Short answers, then a choice of sections": "लघु उत्तरीय प्रश्न, फिर खंडों में विकल्प",
  "Physics (Paper 1, Theory)": "भौतिकी (प्रश्नपत्र 1, सिद्धांत)", "Chemistry (Paper 1, Theory)": "रसायन विज्ञान (प्रश्नपत्र 1, सिद्धांत)",
};

/** Every hand-reviewed Board Exams string. */
export const BOARD_EXAM_HI: ExamDictionary = { ...BOARD_TERMS, ...BOARD_CHAPTERS_HI, ...BOARD_COPY_HI };

/** A board, class, subject or chapter name in the reader's language; anything not in the glossary stays as it is. */
export const boardHi = (text: string, hi: boolean) => hi ? BOARD_EXAM_HI[text] ?? text : text;
