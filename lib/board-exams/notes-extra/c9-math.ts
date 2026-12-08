/* Class 9 Mathematics: more topics in English and Hindi (format: lib/board-exams/notes-authored.ts; index: ./index.ts). */
export const TEXT = `
unit: Algebra || बीजगणित

# Algebraic Identities and Factorisation || बीजीय सर्वसमिकाएँ और गुणनखंडन *5
- The standard identities for squares and cubes and how to use them || वर्गों और घनों की मानक सर्वसमिकाएँ और उनका उपयोग
- Factorising by splitting the middle term and by the factor theorem || मध्य पद विभाजन और गुणनखंड प्रमेय से गुणनखंडन
- The identity a³ + b³ + c³ − 3abc and the case a + b + c = 0 || सर्वसमिका a³ + b³ + c³ − 3abc और a + b + c = 0 की स्थिति
? What is the factor theorem? :: If p(a) = 0, then (x − a) is a factor of p(x); and if (x − a) is a factor, then p(a) = 0. || गुणनखंड प्रमेय क्या है? :: यदि p(a) = 0 हो, तो (x − a), p(x) का गुणनखंड है; और यदि (x − a) गुणनखंड है, तो p(a) = 0।
? What is the remainder when p(x) is divided by (x − a)? :: p(a) (remainder theorem). || p(x) को (x − a) से भाग देने पर शेषफल क्या है? :: p(a) (शेषफल प्रमेय)।
* (x + a)(x + b) || (x + a)(x + b) :: x² + (a + b)x + ab || x² + (a + b)x + ab
* (a + b + c)² || (a + b + c)² :: a² + b² + c² + 2ab + 2bc + 2ca || a² + b² + c² + 2ab + 2bc + 2ca
* If a + b + c = 0 || यदि a + b + c = 0 :: a³ + b³ + c³ = 3abc || a³ + b³ + c³ = 3abc
! To split the middle term of ax² + bx + c, find two numbers whose sum is b and product is ac. || ax² + bx + c का मध्य पद विभाजित करने के लिए ऐसी दो संख्याएँ खोजें जिनका योग b और गुणनफल ac हो।
! For "evaluate 104 × 96" or "(99)³", rewrite as (100 + 4)(100 − 4) or (100 − 1)³ and use an identity: the method earns the marks. || "104 × 96" या "(99)³" के लिए (100 + 4)(100 − 4) या (100 − 1)³ लिखकर सर्वसमिका लगाएँ: विधि पर अंक मिलते हैं।
= Identities || सर्वसमिकाएँ
| (a ± b)² = a² ± 2ab + b²
| (a ± b)³ = a³ ± b³ ± 3ab(a ± b)
| a³ ± b³ = (a ± b)(a² ∓ ab + b²)
| a³ + b³ + c³ − 3abc = (a + b + c)(a² + b² + c² − ab − bc − ca)
W3 Factorise 6x² + 17x + 5. || 6x² + 17x + 5 के गुणनखंड कीजिए।
>> ac = 30; find numbers with sum 17 and product 30: 15 and 2. || ac = 30; योग 17 और गुणनफल 30 वाली संख्याएँ: 15 और 2।
> 6x² + 15x + 2x + 5 || 6x² + 15x + 2x + 5
> = 3x(2x + 5) + 1(2x + 5) || = 3x(2x + 5) + 1(2x + 5)
=> (3x + 1)(2x + 5) || (3x + 1)(2x + 5)
Q4! Factorise x³ − 23x² + 142x − 120. :: p(1) = 1 − 23 + 142 − 120 = 0, so (x − 1) is a factor. Dividing gives x² − 22x + 120 = (x − 10)(x − 12). Answer: (x − 1)(x − 10)(x − 12). || x³ − 23x² + 142x − 120 के गुणनखंड कीजिए। :: p(1) = 1 − 23 + 142 − 120 = 0, अतः (x − 1) गुणनखंड है। भाग देने पर x² − 22x + 120 = (x − 10)(x − 12)। उत्तर: (x − 1)(x − 10)(x − 12)।
Q3[5] Without calculating the cubes, find (−12)³ + 7³ + 5³. :: Here −12 + 7 + 5 = 0, so the sum = 3abc = 3 × (−12) × 7 × 5 = −1260. || घन निकाले बिना (−12)³ + 7³ + 5³ का मान ज्ञात कीजिए। :: यहाँ −12 + 7 + 5 = 0, अतः योग = 3abc = 3 × (−12) × 7 × 5 = −1260।
Q3[4] If x + 1/x = 5, find x² + 1/x² and x³ + 1/x³. :: Squaring: x² + 2 + 1/x² = 25, so x² + 1/x² = 23. Cubing: x³ + 1/x³ + 3(x + 1/x) = 125, so x³ + 1/x³ = 125 − 15 = 110. || यदि x + 1/x = 5 हो, तो x² + 1/x² और x³ + 1/x³ ज्ञात कीजिए। :: वर्ग करने पर: x² + 2 + 1/x² = 25, अतः x² + 1/x² = 23। घन करने पर: x³ + 1/x³ + 3(x + 1/x) = 125, अतः x³ + 1/x³ = 125 − 15 = 110।
Q2[4] Evaluate 105 × 95 using an identity. :: (100 + 5)(100 − 5) = 100² − 5² = 10000 − 25 = 9975. || सर्वसमिका से 105 × 95 का मान ज्ञात कीजिए। :: (100 + 5)(100 − 5) = 100² − 5² = 10000 − 25 = 9975।
Q2[3] Find the value of k if (x − 2) is a factor of x² + kx + 6. :: p(2) = 4 + 2k + 6 = 0, so k = −5. || k का मान ज्ञात कीजिए यदि (x − 2), x² + kx + 6 का गुणनखंड है। :: p(2) = 4 + 2k + 6 = 0, अतः k = −5।
S3[5] Expand (2x − 3y)³. || (2x − 3y)³ का प्रसार कीजिए।
> (a − b)³ = a³ − b³ − 3ab(a − b) with a = 2x, b = 3y || (a − b)³ = a³ − b³ − 3ab(a − b), जहाँ a = 2x, b = 3y
> = 8x³ − 27y³ − 18xy(2x − 3y) || = 8x³ − 27y³ − 18xy(2x − 3y)
=> 8x³ − 27y³ − 36x²y + 54xy² || 8x³ − 27y³ − 36x²y + 54xy²
S3[4] Find the remainder when x³ + 3x² + 3x + 1 is divided by (x + 1). || x³ + 3x² + 3x + 1 को (x + 1) से भाग देने पर शेषफल ज्ञात कीजिए।
> By the remainder theorem, put x = −1. || शेषफल प्रमेय से x = −1 रखें।
> (−1)³ + 3(1) + 3(−1) + 1 = −1 + 3 − 3 + 1 || (−1)³ + 3(1) + 3(−1) + 1 = −1 + 3 − 3 + 1
=> 0, so (x + 1) is a factor. || 0, अतः (x + 1) गुणनखंड है।
U3[4] Factorise 27x³ + y³ + z³ − 9xyz. :: (3x + y + z)(9x² + y² + z² − 3xy − yz − 3xz) :: Use a³ + b³ + c³ − 3abc with a = 3x. || 27x³ + y³ + z³ − 9xyz के गुणनखंड कीजिए। :: (3x + y + z)(9x² + y² + z² − 3xy − yz − 3xz) :: a = 3x लेकर a³ + b³ + c³ − 3abc लगाएँ।
U2[3] Factorise 2y³ + y² − 2y − 1. :: (y − 1)(y + 1)(2y + 1) :: Group: y²(2y + 1) − 1(2y + 1). || 2y³ + y² − 2y − 1 के गुणनखंड कीजिए। :: (y − 1)(y + 1)(2y + 1) :: समूह बनाएँ: y²(2y + 1) − 1(2y + 1)।
M[5] If a + b + c = 0, then a³ + b³ + c³ equals || यदि a + b + c = 0 हो, तो a³ + b³ + c³ बराबर है :: 3abc || 3abc ;; 0 || 0 ;; abc || abc ;; 9abc || 9abc :: From a³ + b³ + c³ − 3abc = (a + b + c)(…). || a³ + b³ + c³ − 3abc = (a + b + c)(…) से।
M[4] The remainder when x² + 4 is divided by x − 1 is || x² + 4 को x − 1 से भाग देने पर शेषफल :: 5 || 5 ;; 4 || 4 ;; 3 || 3 ;; 0 || 0 :: p(1) = 1 + 4 = 5. || p(1) = 1 + 4 = 5।
M[4] (x + 3)(x − 3) equals || (x + 3)(x − 3) बराबर है :: x² − 9 || x² − 9 ;; x² + 9 || x² + 9 ;; x² − 6x − 9 || x² − 6x − 9 ;; x² − 3 || x² − 3 :: Difference of squares. || वर्गों का अंतर।
M[3] The degree of the zero polynomial is || शून्य बहुपद की घात है :: not defined || परिभाषित नहीं ;; 0 || 0 ;; 1 || 1 ;; −1 || −1 :: A non-zero constant has degree 0; the zero polynomial has none. || शून्येतर अचर की घात 0 है; शून्य बहुपद की कोई घात नहीं।

unit: Geometry || ज्यामिति

# Areas of Parallelograms and Triangles || समांतर चतुर्भुजों और त्रिभुजों के क्षेत्रफल @ui *4
- Figures on the same base and between the same parallels || समान आधार और समान समांतर रेखाओं के बीच की आकृतियाँ
- Parallelograms on the same base and between the same parallels are equal in area || समान आधार और समान समांतरों के बीच के समांतर चतुर्भुज क्षेत्रफल में बराबर होते हैं
- A triangle and a parallelogram on the same base between the same parallels: triangle = half || समान आधार और समांतरों के बीच त्रिभुज और समांतर चतुर्भुज: त्रिभुज = आधा
? What does a median do to the area of a triangle? :: It divides the triangle into two triangles of equal area. || माध्यिका त्रिभुज के क्षेत्रफल पर क्या प्रभाव डालती है? :: यह त्रिभुज को समान क्षेत्रफल वाले दो त्रिभुजों में बाँटती है।
* Same base, same parallels || समान आधार, समान समांतर :: Two triangles: equal areas. || दो त्रिभुज: समान क्षेत्रफल।
* Area of parallelogram || समांतर चतुर्भुज का क्षेत्रफल :: base × height || आधार × ऊँचाई
! In proofs, name the common base and the pair of parallels in the first line; then quote the theorem by name. || उपपत्ति में पहली पंक्ति में उभयनिष्ठ आधार और समांतर रेखाओं का युग्म लिखें; फिर प्रमेय का नाम लिखें।
Q5! Prove that parallelograms on the same base and between the same parallels are equal in area. :: Let ABCD and EFCD be parallelograms on base DC between parallels AF and DC. In △ADE and △BCF: AD = BC (opposite sides), ∠DAE = ∠CBF (corresponding angles, AD ∥ BC), ∠AED = ∠BFC (corresponding, ED ∥ FC). So △ADE ≅ △BCF (AAS) and their areas are equal. ar(ABCD) = ar(ADE) + ar(EDCB) = ar(BCF) + ar(EDCB) = ar(EFCD). || सिद्ध कीजिए कि समान आधार और समान समांतर रेखाओं के बीच के समांतर चतुर्भुज क्षेत्रफल में बराबर होते हैं। :: मान लें ABCD और EFCD आधार DC पर समांतर AF और DC के बीच समांतर चतुर्भुज हैं। △ADE और △BCF में: AD = BC (सम्मुख भुजाएँ), ∠DAE = ∠CBF (संगत कोण, AD ∥ BC), ∠AED = ∠BFC (संगत, ED ∥ FC)। अतः △ADE ≅ △BCF (AAS) और क्षेत्रफल बराबर। ar(ABCD) = ar(ADE) + ar(EDCB) = ar(BCF) + ar(EDCB) = ar(EFCD)।
Q3[4] In a parallelogram ABCD, AB = 16 cm, the altitude to AB is 8 cm and the altitude to AD is 10 cm. Find AD. :: Area = 16 × 8 = 128 cm² = AD × 10, so AD = 12.8 cm. || समांतर चतुर्भुज ABCD में AB = 16 cm, AB पर शीर्षलंब 8 cm और AD पर शीर्षलंब 10 cm है। AD ज्ञात कीजिए। :: क्षेत्रफल = 16 × 8 = 128 cm² = AD × 10, अतः AD = 12.8 cm।
Q3[4] Show that a diagonal of a parallelogram divides it into two triangles of equal area. :: The diagonal AC gives △ABC and △CDA with AB = CD, BC = DA and AC common, so they are congruent (SSS) and equal in area. || दिखाइए कि समांतर चतुर्भुज का विकर्ण उसे समान क्षेत्रफल वाले दो त्रिभुजों में बाँटता है। :: विकर्ण AC से △ABC और △CDA बनते हैं जिनमें AB = CD, BC = DA और AC उभयनिष्ठ है, अतः वे सर्वांगसम (SSS) हैं और क्षेत्रफल बराबर।
S3[4] D is the mid-point of BC of △ABC and E the mid-point of AD. Show that ar(BED) = ¼ ar(ABC). || △ABC की भुजा BC का मध्य-बिंदु D और AD का मध्य-बिंदु E है। दिखाइए कि ar(BED) = ¼ ar(ABC)।
> AD is a median of △ABC, so ar(ABD) = ½ ar(ABC). || AD, △ABC की माध्यिका है, अतः ar(ABD) = ½ ar(ABC)।
> BE is a median of △ABD, so ar(BED) = ½ ar(ABD). || BE, △ABD की माध्यिका है, अतः ar(BED) = ½ ar(ABD)।
=> ar(BED) = ½ × ½ ar(ABC) = ¼ ar(ABC) || ar(BED) = ½ × ½ ar(ABC) = ¼ ar(ABC)
U3[3] Triangles ABC and DBC are on the same base BC with A and D on opposite sides, and ar(ABC) = ar(DBC). Show that BC bisects AD. :: Draw perpendiculars AL and DM to BC; equal areas give AL = DM; △ALO ≅ △DMO (AAS), so AO = OD. :: Equal areas on the same base mean equal heights. || त्रिभुज ABC और DBC एक ही आधार BC पर हैं, A और D विपरीत ओर, और ar(ABC) = ar(DBC)। दिखाइए कि BC, AD को समद्विभाजित करता है। :: BC पर लंब AL और DM खींचें; समान क्षेत्रफल से AL = DM; △ALO ≅ △DMO (AAS), अतः AO = OD। :: समान आधार पर समान क्षेत्रफल का अर्थ समान ऊँचाई।
M[4] A median divides a triangle into two triangles of || माध्यिका त्रिभुज को बाँटती है :: equal area || समान क्षेत्रफल वाले दो त्रिभुजों में ;; equal perimeter || समान परिमाप वाले ;; congruent shape always || सदैव सर्वांगसम ;; areas in ratio 1 : 2 || 1 : 2 क्षेत्रफल वाले :: Equal bases and the same height. || समान आधार और समान ऊँचाई।
M[3] A triangle and a parallelogram on the same base and between the same parallels: area of triangle is || समान आधार और समांतरों के बीच त्रिभुज और समांतर चतुर्भुज: त्रिभुज का क्षेत्रफल है :: half the parallelogram || समांतर चतुर्भुज का आधा ;; equal to it || उसके बराबर ;; twice it || उसका दुगुना ;; one-third of it || उसका एक-तिहाई :: ½ × base × height against base × height. || ½ × आधार × ऊँचाई बनाम आधार × ऊँचाई।

unit: Statistics and probability || सांख्यिकी और प्रायिकता

# Probability: An Experimental Approach || प्रायिकता: एक प्रायोगिक दृष्टिकोण @ui *3
- Experiment, trial, outcome and event || प्रयोग, अभिप्रयोग, परिणाम और घटना
- Experimental probability = number of trials with the event / total trials || प्रायोगिक प्रायिकता = घटना वाले अभिप्रयोग / कुल अभिप्रयोग
- Probability lies between 0 and 1; the sum over all outcomes is 1 || प्रायिकता 0 और 1 के बीच होती है; सभी परिणामों का योग 1
? What is experimental probability? :: The ratio of the number of times an event occurs to the total number of trials actually performed. || प्रायोगिक प्रायिकता क्या है? :: किसी घटना के घटित होने की संख्या और वास्तव में किए गए कुल अभिप्रयोगों का अनुपात।
* Range || परिसर :: 0 ≤ P(E) ≤ 1 || 0 ≤ P(E) ≤ 1
* Sure and impossible || निश्चित और असंभव :: A sure event has P = 1, an impossible event P = 0. || निश्चित घटना P = 1, असंभव घटना P = 0।
= Probability || प्रायिकता
| P(E) = trials in which E happened / total trials
| P(E) + P(not E) = 1
Q3! A coin is tossed 1000 times: 455 heads and 545 tails. Find the probability of each. :: P(head) = 455/1000 = 0.455; P(tail) = 545/1000 = 0.545; the sum is 1. || एक सिक्का 1000 बार उछाला गया: 455 चित और 545 पट। प्रत्येक की प्रायिकता ज्ञात कीजिए। :: P(चित) = 455/1000 = 0.455; P(पट) = 545/1000 = 0.545; योग 1 है।
Q2[3] In a cricket match a batswoman hits a boundary 6 times out of 30 balls. Find the probability that she did not hit a boundary. :: P(no boundary) = 24/30 = 0.8. || एक क्रिकेट मैच में एक बल्लेबाज़ 30 गेंदों में 6 बार सीमा-रेखा पार शॉट मारती है। उसके द्वारा सीमा-रेखा पार न मारने की प्रायिकता ज्ञात कीजिए। :: P(बाउंड्री नहीं) = 24/30 = 0.8।
U2[3] Of 50 bulbs tested, 6 were defective. What is the probability that a bulb picked is not defective? :: 44/50 = 0.88 :: Count the good bulbs first. || परीक्षित 50 बल्बों में 6 ख़राब थे। चुना गया बल्ब ख़राब न होने की प्रायिकता क्या है? :: 44/50 = 0.88 :: पहले अच्छे बल्ब गिनें।
M[4] The probability of an event can be || किसी घटना की प्रायिकता हो सकती है :: 0.7 || 0.7 ;; 1.3 || 1.3 ;; −0.2 || −0.2 ;; 7/5 || 7/5 :: It lies from 0 to 1. || यह 0 से 1 तक होती है।
M[3] If P(E) = 0.35, then P(not E) is || यदि P(E) = 0.35, तो P(E नहीं) है :: 0.65 || 0.65 ;; 0.35 || 0.35 ;; 1.35 || 1.35 ;; 0 || 0 :: 1 − 0.35. || 1 − 0.35।
`;
