/* Class 11 Commerce: more topics in English and Hindi (format: lib/board-exams/notes-authored.ts; index: ./index.ts). */
export const TEXT = `
branch: Accountancy
unit: Accounting process || लेखांकन प्रक्रिया

# Accounting for Goods and Services Tax || वस्तु एवं सेवा कर का लेखांकन *5
- Input CGST, SGST and IGST on purchases; output tax on sales || क्रय पर इनपुट CGST, SGST और IGST; बिक्री पर आउटपुट कर
- Order of setting off input tax credit || इनपुट टैक्स क्रेडिट समायोजन का क्रम
- Journal entries for purchase, sale, set-off and payment of GST || GST के क्रय, विक्रय, समायोजन और भुगतान की जर्नल प्रविष्टियाँ
? In what order is input IGST credit used? :: First against output IGST, then output CGST, then output SGST (in the proportion allowed by the rules). || इनपुट IGST क्रेडिट किस क्रम में प्रयोग होता है? :: पहले आउटपुट IGST, फिर आउटपुट CGST, फिर आउटपुट SGST के विरुद्ध (नियमों के अनुसार)।
? Which GST applies to a sale within the same state? :: CGST and SGST, in equal halves of the rate (for example 9% + 9% at 18%). || एक ही राज्य के भीतर बिक्री पर कौन-सा GST लगता है? :: CGST और SGST, दर के बराबर आधे (जैसे 18% पर 9% + 9%)।
? Is input GST an expense? :: No. It is an asset (a claim against the government) until it is set off against output GST. || क्या इनपुट GST व्यय है? :: नहीं। आउटपुट GST से समायोजित होने तक यह परिसंपत्ति (सरकार पर दावा) है।
*5 Input IGST credit || इनपुट IGST क्रेडिट :: Used first against output IGST, then CGST, then SGST. || पहले आउटपुट IGST, फिर CGST, फिर SGST के विरुद्ध।
* Output GST || आउटपुट GST :: Tax collected on sales; a liability until paid or set off. || बिक्री पर वसूला गया कर; भुगतान या समायोजन तक देयता।
* Input CGST credit || इनपुट CGST क्रेडिट :: Set off against output CGST, then output IGST; never against SGST. || आउटपुट CGST, फिर आउटपुट IGST के विरुद्ध; SGST के विरुद्ध कभी नहीं।
* Input SGST credit || इनपुट SGST क्रेडिट :: Set off against output SGST, then output IGST; never against CGST. || आउटपुट SGST, फिर आउटपुट IGST के विरुद्ध; CGST के विरुद्ध कभी नहीं।
! Check the place of supply first: same state means CGST + SGST, another state means IGST. || पहले आपूर्ति का स्थान देखें: एक ही राज्य में CGST + SGST, दूसरे राज्य में IGST।
! In journal entries show "Input CGST A/c Dr." and "Input SGST A/c Dr." separately with the purchase; do not add GST to the purchases account. || जर्नल प्रविष्टियों में क्रय के साथ "इनपुट CGST खाता नाम" और "इनपुट SGST खाता नाम" अलग दिखाएँ; GST को क्रय खाते में न जोड़ें।
= GST entries || GST प्रविष्टियाँ
| Purchase: Purchases A/c Dr., Input CGST A/c Dr., Input SGST A/c Dr. To Creditor/Cash || क्रय: क्रय खाता नाम, इनपुट CGST खाता नाम, इनपुट SGST खाता नाम, लेनदार/नकद से
| Sale: Debtor/Cash A/c Dr. To Sales, To Output CGST, To Output SGST || विक्रय: देनदार/नकद खाता नाम, विक्रय से, आउटपुट CGST से, आउटपुट SGST से
| Set-off: Output CGST A/c Dr. To Input CGST A/c || समायोजन: आउटपुट CGST खाता नाम, इनपुट CGST खाते से
| Payment: Output CGST A/c Dr., Output SGST A/c Dr. To Bank A/c || भुगतान: आउटपुट CGST खाता नाम, आउटपुट SGST खाता नाम, बैंक खाते से
W5 Ram of Delhi bought goods for ₹1,00,000 in Delhi and sold them in Delhi for ₹1,40,000. GST 18%. Pass entries for purchase, sale, set-off and payment. || दिल्ली के राम ने दिल्ली में ₹1,00,000 का माल ख़रीदा और दिल्ली में ₹1,40,000 में बेचा। GST 18%। क्रय, विक्रय, समायोजन और भुगतान की प्रविष्टियाँ कीजिए।
>> Intra-state: CGST 9% and SGST 9%. || राज्य के भीतर: CGST 9% और SGST 9%।
> Purchase: Purchases A/c Dr. 1,00,000; Input CGST A/c Dr. 9,000; Input SGST A/c Dr. 9,000 To Cash 1,18,000 || क्रय: क्रय खाता नाम 1,00,000; इनपुट CGST खाता नाम 9,000; इनपुट SGST खाता नाम 9,000, नकद से 1,18,000
> Sale: Cash A/c Dr. 1,65,200 To Sales 1,40,000, To Output CGST 12,600, To Output SGST 12,600 || विक्रय: नकद खाता नाम 1,65,200, विक्रय से 1,40,000, आउटपुट CGST से 12,600, आउटपुट SGST से 12,600
> Set-off: Output CGST Dr. 9,000 To Input CGST 9,000; Output SGST Dr. 9,000 To Input SGST 9,000 || समायोजन: आउटपुट CGST नाम 9,000, इनपुट CGST से 9,000; आउटपुट SGST नाम 9,000, इनपुट SGST से 9,000
> Payment: Output CGST Dr. 3,600, Output SGST Dr. 3,600 To Bank 7,200 || भुगतान: आउटपुट CGST नाम 3,600, आउटपुट SGST नाम 3,600, बैंक से 7,200
=> Net GST paid ₹7,200 (CGST ₹3,600 + SGST ₹3,600). || शुद्ध GST भुगतान ₹7,200 (CGST ₹3,600 + SGST ₹3,600)।
Q4! Journalise: Bought goods from Mohan (same state) ₹50,000 + 12% GST; sold goods to Sohan (another state) ₹80,000 + 12% IGST. :: Purchases A/c Dr. 50,000, Input CGST Dr. 3,000, Input SGST Dr. 3,000 To Mohan 56,000. Sohan Dr. 89,600 To Sales 80,000, To Output IGST 9,600. || जर्नल प्रविष्टियाँ कीजिए: मोहन (उसी राज्य) से ₹50,000 + 12% GST का माल ख़रीदा; सोहन (दूसरे राज्य) को ₹80,000 + 12% IGST पर माल बेचा। :: क्रय खाता नाम 50,000, इनपुट CGST नाम 3,000, इनपुट SGST नाम 3,000, मोहन से 56,000। सोहन नाम 89,600, विक्रय से 80,000, आउटपुट IGST से 9,600।
Q3[4] What are the advantages of input tax credit? :: Removes tax on tax (cascading), lowers the cost of goods, encourages businesses to buy from registered dealers, and brings transparency. || इनपुट टैक्स क्रेडिट के क्या लाभ हैं? :: कर पर कर (प्रपाती प्रभाव) हटाता है, माल की लागत घटाता है, पंजीकृत व्यापारियों से ख़रीद को प्रोत्साहित करता है और पारदर्शिता लाता है।
S3[4] Input IGST ₹10,000, output CGST ₹6,000, output SGST ₹6,000. How is the credit used and what is paid? || इनपुट IGST ₹10,000, आउटपुट CGST ₹6,000, आउटपुट SGST ₹6,000। क्रेडिट कैसे प्रयोग होगा और कितना भुगतान?
> No output IGST, so IGST credit goes to CGST first: ₹6,000. || आउटपुट IGST नहीं, अतः IGST क्रेडिट पहले CGST में: ₹6,000।
> The remaining ₹4,000 goes to SGST. || शेष ₹4,000 SGST में।
=> SGST payable ₹2,000; CGST nil. || SGST देय ₹2,000; CGST शून्य।
U3[3] Pass the entry for goods withdrawn by the owner for personal use, cost ₹5,000, input CGST and SGST ₹300 each claimed earlier. :: Drawings A/c Dr. 5,600 To Purchases 5,000, To Input CGST 300, To Input SGST 300. :: Credit already taken on goods used personally must be reversed. || स्वामी द्वारा निजी उपयोग हेतु ₹5,000 का माल निकाला, जिस पर पहले ₹300-₹300 इनपुट CGST और SGST लिया गया था। प्रविष्टि कीजिए। :: आहरण खाता नाम 5,600, क्रय से 5,000, इनपुट CGST से 300, इनपुट SGST से 300। :: निजी उपयोग के माल पर लिया क्रेडिट उलटना होता है।
Q2[4] Distinguish input GST from output GST. :: Input GST is paid on purchases and is an asset; output GST is collected on sales and is a liability. The difference, after set-off, is paid to the government. || इनपुट GST और आउटपुट GST में अंतर बताइए। :: इनपुट GST क्रय पर दिया जाता है और परिसंपत्ति है; आउटपुट GST बिक्री पर वसूला जाता है और देयता है। समायोजन के बाद अंतर सरकार को दिया जाता है।
M[4] GST at 18% on an intra-state sale is split as || राज्य के भीतर बिक्री पर 18% GST बँटता है :: CGST 9% + SGST 9% || CGST 9% + SGST 9% ;; IGST 18% || IGST 18% ;; CGST 18% || CGST 18% ;; SGST 18% || SGST 18% :: Equal central and state halves. || केंद्र और राज्य के बराबर आधे।
M[3] Input GST paid on purchases is shown as || क्रय पर दिया इनपुट GST दिखाया जाता है :: an asset || परिसंपत्ति ;; an expense || व्यय ;; income || आय ;; capital || पूँजी :: It is set off against output tax. || यह आउटपुट कर से समायोजित होता है।
M[3] GST replaced || GST ने प्रतिस्थापित किया :: many indirect taxes such as VAT and excise || VAT और उत्पाद शुल्क जैसे कई अप्रत्यक्ष कर ;; income tax || आयकर ;; customs on all goods || सभी माल पर सीमा शुल्क ;; property tax || संपत्ति कर :: One indirect tax from 1 July 2017. || 1 जुलाई 2017 से एक अप्रत्यक्ष कर।
M[5] Input CGST cannot be set off against || इनपुट CGST समायोजित नहीं हो सकता :: output SGST || आउटपुट SGST से ;; output CGST || आउटपुट CGST से ;; output IGST || आउटपुट IGST से ;; any output tax || किसी भी आउटपुट कर से :: Central and state credits are kept apart. || केंद्रीय और राज्य क्रेडिट अलग रखे जाते हैं।
M[4] A sale to another state attracts || दूसरे राज्य को बिक्री पर लगता है :: IGST || IGST ;; CGST and SGST || CGST और SGST ;; only SGST || केवल SGST ;; no GST || कोई GST नहीं :: Inter-state supply. || अंतरराज्यीय आपूर्ति।

# Computers in Accounting || लेखांकन में कंप्यूटर @cu *3
- Computerised accounting system: components and features || कंप्यूटरीकृत लेखांकन प्रणाली: घटक और विशेषताएँ
- Advantages and limitations compared with manual accounting || हस्तचालित लेखांकन की तुलना में लाभ और सीमाएँ
- Accounting software: ready-made, customised and tailor-made || लेखांकन सॉफ़्टवेयर: तैयार, अनुकूलित और विशेष रूप से निर्मित
? What is a computerised accounting system? :: A system that records, stores and processes accounting data on a computer using accounting software and a database, producing reports instantly. || कंप्यूटरीकृत लेखांकन प्रणाली क्या है? :: वह प्रणाली जो लेखांकन सॉफ़्टवेयर और डेटाबेस से कंप्यूटर पर लेखांकन आँकड़ों को अभिलेखित, संग्रहीत और संसाधित करती है और तुरंत रिपोर्ट देती है।
? Name three kinds of accounting software. :: Ready-made, customised and tailor-made. || लेखांकन सॉफ़्टवेयर के तीन प्रकार बताइए। :: तैयार, अनुकूलित और विशेष रूप से निर्मित।
? What is a database in accounting? :: An organised store of related accounting data that the software reads and updates. || लेखांकन में डेटाबेस क्या है? :: संबंधित लेखांकन आँकड़ों का व्यवस्थित भंडार जिसे सॉफ़्टवेयर पढ़ता और अद्यतन करता है।
* Customised software || अनुकूलित सॉफ़्टवेयर :: Ready-made software adjusted to a firm's needs; moderate cost. || फ़र्म की आवश्यकता अनुसार बदला गया तैयार सॉफ़्टवेयर; मध्यम लागत।
* Tailor-made software || विशेष निर्मित सॉफ़्टवेयर :: Built for one large firm; high cost, full flexibility. || एक बड़ी फ़र्म हेतु बना; ऊँची लागत, पूर्ण लचीलापन।
! Name the five components in order: procedure, data, people, hardware, software. || पाँचों घटक क्रम से लिखें: प्रक्रिया, आँकड़े, लोग, हार्डवेयर, सॉफ़्टवेयर।
! For limitations, always add data security and the cost of training. || सीमाओं में आँकड़ा सुरक्षा और प्रशिक्षण की लागत अवश्य जोड़ें।
* Components || घटक :: Procedure, data, people, hardware and software. || प्रक्रिया, आँकड़े, लोग, हार्डवेयर और सॉफ़्टवेयर।
* Ready-made software || तैयार सॉफ़्टवेयर :: Low cost, for small businesses, limited flexibility (for example Tally). || कम लागत, छोटे व्यवसायों के लिए, सीमित लचीलापन (जैसे Tally)।
Q4! State any four advantages of computerised accounting. :: Speed; accuracy; reports at any time; easy storage and retrieval; scalability; real-time updated information; less manpower. || कंप्यूटरीकृत लेखांकन के कोई चार लाभ बताइए। :: गति; शुद्धता; कभी भी रिपोर्ट; आसान भंडारण और पुनःप्राप्ति; विस्तार क्षमता; वास्तविक समय में अद्यतन सूचना; कम मानवश्रम।
Q3[3] Give three limitations of computerised accounting. :: High cost of installation and training; risk of system failure and data loss; security risks such as hacking and viruses; cannot detect errors of principle by itself. || कंप्यूटरीकृत लेखांकन की तीन सीमाएँ बताइए। :: स्थापना और प्रशिक्षण की ऊँची लागत; प्रणाली विफलता और आँकड़ा हानि का जोखिम; हैकिंग और वायरस जैसे सुरक्षा जोखिम; सैद्धांतिक त्रुटियाँ स्वयं नहीं पकड़ सकता।
U2[3] Distinguish ready-made and tailor-made software on cost and flexibility. :: Ready-made: low cost, little flexibility. Tailor-made: high cost, built exactly to the firm's needs. :: Think of off-the-shelf versus custom stitching. || तैयार और विशेष रूप से निर्मित सॉफ़्टवेयर में लागत और लचीलेपन पर अंतर बताइए। :: तैयार: कम लागत, कम लचीलापन। विशेष निर्मित: ऊँची लागत, फ़र्म की आवश्यकता के अनुसार बना। :: बाज़ार के तैयार कपड़े और नाप से सिले कपड़े की तुलना करें।
Q2[3] What are the components of a computerised accounting system? :: Procedure, data, people, hardware and software. || कंप्यूटरीकृत लेखांकन प्रणाली के घटक क्या हैं? :: प्रक्रिया, आँकड़े, लोग, हार्डवेयर और सॉफ़्टवेयर।
M[4] Which is NOT a component of a computerised accounting system? || कौन-सा कंप्यूटरीकृत लेखांकन प्रणाली का घटक नहीं है? :: ledger folio || खाता पृष्ठ ;; people || लोग ;; hardware || हार्डवेयर ;; data || आँकड़े :: The five components are procedure, data, people, hardware and software. || पाँच घटक प्रक्रिया, आँकड़े, लोग, हार्डवेयर और सॉफ़्टवेयर हैं।
M[3] Tailor-made software is best suited to || विशेष निर्मित सॉफ़्टवेयर किसके लिए उपयुक्त है :: large businesses || बड़े व्यवसाय ;; small shops || छोटी दुकानें ;; students || विद्यार्थी ;; households || परिवार :: High cost, built to need. || ऊँची लागत, आवश्यकता अनुसार निर्मित।
M[3] A major limitation of computerised accounting is || कंप्यूटरीकृत लेखांकन की प्रमुख सीमा :: risk of data loss and hacking || आँकड़ा हानि और हैकिंग का जोखिम ;; slow speed || धीमी गति ;; poor accuracy || कम शुद्धता ;; no reports || कोई रिपोर्ट नहीं :: Security needs backups and passwords. || सुरक्षा हेतु बैकअप और पासवर्ड चाहिए।
M[4] Reports in computerised accounting are available || कंप्यूटरीकृत लेखांकन में रिपोर्ट उपलब्ध होती हैं :: at any time || कभी भी ;; only at year end || केवल वर्ष के अंत में ;; only monthly || केवल मासिक ;; never || कभी नहीं :: Data is processed in real time. || आँकड़े वास्तविक समय में संसाधित होते हैं।
M[3] Tally is an example of || Tally उदाहरण है :: ready-made accounting software || तैयार लेखांकन सॉफ़्टवेयर का ;; tailor-made software || विशेष निर्मित सॉफ़्टवेयर का ;; hardware || हार्डवेयर का ;; an operating system || ऑपरेटिंग सिस्टम का :: Sold off the shelf to many users. || अनेक उपयोगकर्ताओं को तैयार बेचा जाता है।
`;
