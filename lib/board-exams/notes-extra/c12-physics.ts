/* Class 12 Physics: more topics in English and Hindi (format: lib/board-exams/notes-authored.ts; index: ./index.ts). */
export const TEXT = `
unit: Electromagnetic waves and electronics || विद्युत चुंबकीय तरंगें और इलेक्ट्रॉनिकी

# Electromagnetic Waves || विद्युत चुंबकीय तरंगें *5
- Displacement current and Maxwell's correction to Ampere's law || विस्थापन धारा और ऐम्पियर नियम में मैक्सवेल का संशोधन
- Nature of EM waves: transverse, E ⊥ B ⊥ direction, speed c = 1/√(μ₀ε₀) || विद्युत चुंबकीय तरंगों की प्रकृति: अनुप्रस्थ, E ⊥ B ⊥ दिशा, चाल c = 1/√(μ₀ε₀)
- The electromagnetic spectrum: sources and uses in order of wavelength || विद्युत चुंबकीय स्पेक्ट्रम: तरंगदैर्ध्य के क्रम में स्रोत और उपयोग
? What is displacement current? :: The current that exists wherever the electric flux changes with time: I_d = ε₀ dΦ_E/dt. It makes the current continuous through a charging capacitor. || विस्थापन धारा क्या है? :: वह धारा जो विद्युत फ़्लक्स समय के साथ बदलने पर होती है: I_d = ε₀ dΦ_E/dt। यह आवेशित होते संधारित्र में धारा को सतत बनाती है।
* Order of spectrum || स्पेक्ट्रम का क्रम :: Radio > microwave > infrared > visible > ultraviolet > X-rays > gamma (decreasing wavelength). || रेडियो > सूक्ष्म तरंग > अवरक्त > दृश्य > पराबैंगनी > X-किरणें > गामा (घटती तरंगदैर्ध्य)।
* Uses || उपयोग :: Microwaves: radar, ovens. Infrared: remote controls, greenhouse effect. UV: sterilising water. X-rays: medical imaging. Gamma: cancer treatment. || सूक्ष्म तरंगें: रडार, ओवन। अवरक्त: रिमोट, ग्रीनहाउस प्रभाव। पराबैंगनी: जल का निर्जर्मीकरण। X-किरणें: चिकित्सा चित्रण। गामा: कैंसर उपचार।
* E₀/B₀ || E₀/B₀ :: E₀ = cB₀ || E₀ = cB₀
! A one-mark favourite: "Name the EM wave used for…"; learn one source and one use for each band. || एक अंक का प्रिय प्रश्न: "… के लिए प्रयुक्त विद्युत चुंबकीय तरंग का नाम बताइए"; हर बैंड का एक स्रोत और एक उपयोग याद करें।
= EM waves || विद्युत चुंबकीय तरंगें
| c = 1/√(μ₀ε₀) = 3 × 10⁸ m/s
| I_d = ε₀ dΦ_E/dt
| E₀ = cB₀,  c = νλ
| Ampere–Maxwell: ∮B·dl = μ₀(I_c + I_d)
Q5! What is displacement current? Why was it introduced? Show that it equals the conduction current in the leads of a charging capacitor. :: Ampere's law gave different answers for a surface through the wire and one through the capacitor gap, where no charge flows. Maxwell added I_d = ε₀ dΦ_E/dt. Between the plates E = q/(ε₀A), so Φ_E = EA = q/ε₀ and I_d = ε₀ d(q/ε₀)/dt = dq/dt = I_c. So the current is continuous. || विस्थापन धारा क्या है? इसे क्यों प्रस्तुत किया गया? दिखाइए कि यह आवेशित होते संधारित्र के तारों में चालन धारा के बराबर है। :: ऐम्पियर नियम तार से गुज़रने वाले पृष्ठ और संधारित्र के अंतराल से गुज़रने वाले पृष्ठ के लिए अलग उत्तर देता था, जहाँ आवेश नहीं बहता। मैक्सवेल ने I_d = ε₀ dΦ_E/dt जोड़ा। प्लेटों के बीच E = q/(ε₀A), अतः Φ_E = EA = q/ε₀ और I_d = ε₀ d(q/ε₀)/dt = dq/dt = I_c। इस प्रकार धारा सतत है।
Q2[5] Arrange in increasing order of wavelength: X-rays, microwaves, ultraviolet, radio waves. Give one use of each. :: X-rays < ultraviolet < microwaves < radio waves. Uses: X-rays for bone imaging; UV for sterilisation; microwaves for radar and ovens; radio waves for broadcasting. || तरंगदैर्ध्य के बढ़ते क्रम में लिखिए: X-किरणें, सूक्ष्म तरंगें, पराबैंगनी, रेडियो तरंगें। प्रत्येक का एक उपयोग बताइए। :: X-किरणें < पराबैंगनी < सूक्ष्म तरंगें < रेडियो तरंगें। उपयोग: X-किरणें हड्डियों के चित्र; पराबैंगनी निर्जर्मीकरण; सूक्ष्म तरंगें रडार और ओवन; रेडियो तरंगें प्रसारण।
Q2[4] Which EM waves are produced by (a) the sun's heat (b) a klystron (c) radioactive nuclei? :: (a) infrared (b) microwaves (c) gamma rays. || कौन-सी विद्युत चुंबकीय तरंगें उत्पन्न होती हैं (a) सूर्य की ऊष्मा से (b) क्लाइस्ट्रॉन से (c) रेडियोधर्मी नाभिकों से? :: (a) अवरक्त (b) सूक्ष्म तरंगें (c) गामा किरणें।
S2[4] The magnetic field of an EM wave has amplitude 2 × 10⁻⁸ T. Find the amplitude of the electric field. || एक विद्युत चुंबकीय तरंग के चुंबकीय क्षेत्र का आयाम 2 × 10⁻⁸ T है। विद्युत क्षेत्र का आयाम ज्ञात कीजिए।
> E₀ = cB₀ || E₀ = cB₀
> = 3 × 10⁸ × 2 × 10⁻⁸ || = 3 × 10⁸ × 2 × 10⁻⁸
=> 6 V/m || 6 V/m
U2[3] Why are infrared waves called heat waves? :: They are readily absorbed by water molecules and most materials, raising their temperature. :: Think of what happens when IR falls on your skin. || अवरक्त तरंगों को ऊष्मा तरंगें क्यों कहते हैं? :: जल अणु और अधिकांश पदार्थ इन्हें आसानी से अवशोषित करते हैं, जिससे ताप बढ़ता है। :: सोचें कि अवरक्त त्वचा पर पड़ने पर क्या होता है।
M[5] The EM waves used in radar are || रडार में प्रयुक्त विद्युत चुंबकीय तरंगें :: microwaves || सूक्ष्म तरंगें ;; X-rays || X-किरणें ;; ultraviolet || पराबैंगनी ;; gamma rays || गामा किरणें :: Short enough to reflect from aircraft, long enough to pass through cloud. || वायुयान से परावर्तित होने लायक छोटी, बादल पार करने लायक लंबी।
M[4] EM waves are || विद्युत चुंबकीय तरंगें हैं :: transverse || अनुप्रस्थ ;; longitudinal || अनुदैर्ध्य ;; both || दोनों ;; neither || कोई नहीं :: E and B are perpendicular to the direction of travel. || E और B गति की दिशा के लंबवत हैं।
M[4] Which has the shortest wavelength? || किसकी तरंगदैर्ध्य सबसे छोटी है? :: gamma rays || गामा किरणें ;; X-rays || X-किरणें ;; UV || पराबैंगनी ;; microwaves || सूक्ष्म तरंगें :: Gamma rays are at the top end of frequency. || गामा किरणें आवृत्ति के शीर्ष पर हैं।

# Logic Gates and Digital Electronics || लॉजिक गेट और डिजिटल इलेक्ट्रॉनिकी @ui *4
- Analog and digital signals; binary 0 and 1 || एनालॉग और डिजिटल संकेत; बाइनरी 0 और 1
- Basic gates OR, AND, NOT with truth tables and symbols || मूल गेट OR, AND, NOT, सत्यता सारणी और प्रतीक सहित
- Universal gates NAND and NOR; making other gates from them || सार्वत्रिक गेट NAND और NOR; इनसे अन्य गेट बनाना
? Why are NAND and NOR called universal gates? :: Any other gate (OR, AND, NOT) can be built using only NAND gates or only NOR gates. || NAND और NOR को सार्वत्रिक गेट क्यों कहते हैं? :: केवल NAND या केवल NOR गेटों से कोई भी अन्य गेट (OR, AND, NOT) बनाया जा सकता है।
* AND || AND :: Y = A·B: output 1 only when both inputs are 1. || Y = A·B: दोनों इनपुट 1 होने पर ही आउटपुट 1।
* OR || OR :: Y = A + B: output 1 when any input is 1. || Y = A + B: कोई भी इनपुट 1 होने पर आउटपुट 1।
* NAND || NAND :: Y = (A·B)′: output 0 only when both inputs are 1. || Y = (A·B)′: दोनों इनपुट 1 होने पर ही आउटपुट 0।
! Draw the symbol and the full truth table: a missing row or symbol costs marks. || प्रतीक और पूरी सत्यता सारणी बनाएँ: पंक्ति या प्रतीक छूटने पर अंक कटते हैं।
Q3! Show how a NAND gate can be used to make NOT, AND and OR gates. :: NOT: join both inputs of a NAND: Y = (A·A)′ = A′. AND: a NAND followed by a NAND-NOT: ((A·B)′)′ = A·B. OR: invert each input with a NAND-NOT, then NAND them: (A′·B′)′ = A + B (De Morgan). || दिखाइए कि NAND गेट से NOT, AND और OR गेट कैसे बनाए जाते हैं। :: NOT: NAND के दोनों इनपुट जोड़ें: Y = (A·A)′ = A′। AND: एक NAND के बाद NAND-NOT: ((A·B)′)′ = A·B। OR: हर इनपुट को NAND-NOT से उलटें, फिर NAND करें: (A′·B′)′ = A + B (डी मॉर्गन)।
Q2[4] Write the truth table of a NOR gate. :: A B Y: 0 0 1; 0 1 0; 1 0 0; 1 1 0. || NOR गेट की सत्यता सारणी लिखिए। :: A B Y: 0 0 1; 0 1 0; 1 0 0; 1 1 0।
S2[4] The inputs A = 1, B = 0 are fed to an AND gate whose output goes to a NOT gate. Find the final output. || इनपुट A = 1, B = 0 एक AND गेट को दिए गए, जिसका आउटपुट NOT गेट में जाता है। अंतिम आउटपुट ज्ञात कीजिए।
> AND: 1·0 = 0 || AND: 1·0 = 0
> NOT: 0′ = 1 || NOT: 0′ = 1
=> 1 (the combination is a NAND gate). || 1 (यह संयोजन NAND गेट है)।
U2[3] Identify the gate: output is 1 only when both inputs are 0. :: NOR gate :: Check each row of the OR gate and invert it. || गेट पहचानिए: दोनों इनपुट 0 होने पर ही आउटपुट 1 है। :: NOR गेट :: OR गेट की हर पंक्ति उलटकर देखें।
M[4] The Boolean expression for an OR gate is || OR गेट का बूलियन व्यंजक है :: Y = A + B || Y = A + B ;; Y = A·B || Y = A·B ;; Y = A′ || Y = A′ ;; Y = (A + B)′ || Y = (A + B)′ :: (A + B)′ is NOR. || (A + B)′, NOR है।
M[3] A NOT gate has || NOT गेट में होता है :: one input and one output || एक इनपुट और एक आउटपुट ;; two inputs || दो इनपुट ;; no input || कोई इनपुट नहीं ;; two outputs || दो आउटपुट :: It inverts its input. || यह इनपुट को उलटता है।

unit: Current electricity || धारा विद्युत

# Wheatstone Bridge, Metre Bridge and Potentiometer || व्हीटस्टोन सेतु, मीटर सेतु और विभवमापी @ui *4
- Kirchhoff's laws and the balance condition P/Q = R/S || किरचॉफ़ के नियम और संतुलन प्रतिबंध P/Q = R/S
- Metre bridge: finding an unknown resistance || मीटर सेतु: अज्ञात प्रतिरोध ज्ञात करना
- Potentiometer: comparing emfs and finding internal resistance || विभवमापी: विद्युत वाहक बलों की तुलना और आंतरिक प्रतिरोध ज्ञात करना
? Why is a potentiometer better than a voltmeter for measuring emf? :: At the balance point it draws no current from the cell, so it measures the true emf; a voltmeter draws some current and reads the terminal voltage. || विद्युत वाहक बल मापने में विभवमापी वोल्टमीटर से बेहतर क्यों है? :: संतुलन बिंदु पर यह सेल से धारा नहीं लेता, इसलिए वास्तविक विद्युत वाहक बल मापता है; वोल्टमीटर कुछ धारा लेकर टर्मिनल वोल्टता पढ़ता है।
* Metre bridge || मीटर सेतु :: S = R(100 − l)/l at balance length l. || संतुलन लंबाई l पर S = R(100 − l)/l।
* Comparing emfs || वि.वा.ब. की तुलना :: E₁/E₂ = l₁/l₂ || E₁/E₂ = l₁/l₂
* Internal resistance || आंतरिक प्रतिरोध :: r = R(l₁ − l₂)/l₂ || r = R(l₁ − l₂)/l₂
= Bridges || सेतु
| Wheatstone balance: P/Q = R/S
| Metre bridge: R/S = l/(100 − l)
| Potentiometer: V = kl,  E₁/E₂ = l₁/l₂,  r = R(l₁ − l₂)/l₂
Q5! State the principle of a Wheatstone bridge and derive the balance condition using Kirchhoff's laws. :: Four resistances P, Q, R, S form a loop with a galvanometer between B and D and a cell between A and C. At balance no current flows through the galvanometer. Loop ABDA: I₁P − I₂R = 0. Loop BCDB: I₁Q − I₂S = 0 (same currents continue as I_g = 0). Dividing: P/Q = R/S. || व्हीटस्टोन सेतु का सिद्धांत लिखिए और किरचॉफ़ के नियमों से संतुलन प्रतिबंध व्युत्पन्न कीजिए। :: चार प्रतिरोध P, Q, R, S एक पाश बनाते हैं, B और D के बीच गैल्वेनोमीटर और A तथा C के बीच सेल है। संतुलन पर गैल्वेनोमीटर में धारा नहीं बहती। पाश ABDA: I₁P − I₂R = 0। पाश BCDB: I₁Q − I₂S = 0 (I_g = 0 होने से वही धाराएँ आगे जाती हैं)। भाग देने पर: P/Q = R/S।
Q3[4] In a metre bridge the balance point is at 40 cm with a 10 Ω resistance in the left gap. Find the unknown resistance in the right gap. :: R/S = l/(100 − l): 10/S = 40/60, so S = 15 Ω. || मीटर सेतु में बाएँ अंतराल में 10 Ω प्रतिरोध के साथ संतुलन बिंदु 40 cm पर है। दाएँ अंतराल का अज्ञात प्रतिरोध ज्ञात कीजिए। :: R/S = l/(100 − l): 10/S = 40/60, अतः S = 15 Ω।
S3[4] A cell balances at 300 cm on a potentiometer. When a 9 Ω resistor is joined across it, the balance length becomes 270 cm. Find its internal resistance. || एक सेल विभवमापी पर 300 cm पर संतुलित होता है। उसके सिरों पर 9 Ω प्रतिरोध जोड़ने पर संतुलन लंबाई 270 cm हो जाती है। आंतरिक प्रतिरोध ज्ञात कीजिए।
> r = R(l₁ − l₂)/l₂ || r = R(l₁ − l₂)/l₂
> = 9 × (300 − 270)/270 = 9 × 30/270 || = 9 × (300 − 270)/270 = 9 × 30/270
=> r = 1 Ω || r = 1 Ω
U2[3] Two cells balance at 120 cm and 80 cm on a potentiometer. Compare their emfs. :: E₁/E₂ = 120/80 = 3 : 2. :: Emf is proportional to the balancing length. || दो सेल विभवमापी पर 120 cm और 80 cm पर संतुलित होते हैं। उनके विद्युत वाहक बलों की तुलना कीजिए। :: E₁/E₂ = 120/80 = 3 : 2। :: वि.वा.ब. संतुलन लंबाई के समानुपाती है।
M[4] At the balance point of a Wheatstone bridge, the galvanometer current is || व्हीटस्टोन सेतु के संतुलन बिंदु पर गैल्वेनोमीटर में धारा :: zero || शून्य ;; maximum || अधिकतम ;; equal to the cell current || सेल धारा के बराबर ;; half the cell current || सेल धारा का आधा :: B and D are at the same potential. || B और D समान विभव पर हैं।
M[3] The sensitivity of a potentiometer increases when || विभवमापी की सुग्राहिता बढ़ती है जब :: the potential gradient decreases || विभव प्रवणता घटती है ;; the wire is shortened || तार छोटा किया जाए ;; the current is increased || धारा बढ़ाई जाए ;; a thicker cell is used || मोटा सेल लिया जाए :: A longer wire gives a smaller gradient. || लंबा तार कम प्रवणता देता है।
`;
