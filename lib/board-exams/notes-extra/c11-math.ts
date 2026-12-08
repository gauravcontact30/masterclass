/* Class 11 Mathematics: more topics in English and Hindi (format: lib/board-exams/notes-authored.ts; index: ./index.ts). */
export const TEXT = `
unit: Algebra || बीजगणित

# Principle of Mathematical Induction || गणितीय आगमन का सिद्धांत @ui *4
- Statement P(n) for natural numbers and the two steps of induction || प्राकृत संख्याओं के लिए कथन P(n) और आगमन के दो चरण
- Proving sum formulas and divisibility results || योग सूत्र और विभाज्यता परिणाम सिद्ध करना
- Proving inequalities such as 2ⁿ > n || 2ⁿ > n जैसी असमिकाएँ सिद्ध करना
? What are the two steps of mathematical induction? :: (1) Base case: show P(1) is true. (2) Inductive step: assume P(k) is true and prove P(k + 1). Then P(n) is true for all natural n. || गणितीय आगमन के दो चरण क्या हैं? :: (1) आधार: दिखाएँ कि P(1) सत्य है। (2) आगमन चरण: P(k) को सत्य मानकर P(k + 1) सिद्ध करें। तब P(n) सभी प्राकृत n के लिए सत्य है।
* Inductive hypothesis || आगमन परिकल्पना :: The assumption that P(k) is true for some natural k. || यह मान्यता कि किसी प्राकृत k के लिए P(k) सत्य है।
! In the inductive step, write P(k + 1) fully, then use P(k) to replace the first k terms: examiners look for that substitution. || आगमन चरण में P(k + 1) पूरा लिखें, फिर पहले k पदों के स्थान पर P(k) रखें: परीक्षक यही प्रतिस्थापन देखते हैं।
Q5! Prove by induction: 1 + 2 + 3 + … + n = n(n + 1)/2. :: P(1): 1 = 1·2/2, true. Assume 1 + … + k = k(k + 1)/2. Then 1 + … + k + (k + 1) = k(k + 1)/2 + (k + 1) = (k + 1)(k + 2)/2, which is P(k + 1). Hence true for all n ∈ N. || आगमन से सिद्ध कीजिए: 1 + 2 + 3 + … + n = n(n + 1)/2। :: P(1): 1 = 1·2/2, सत्य। मान लें 1 + … + k = k(k + 1)/2। तब 1 + … + k + (k + 1) = k(k + 1)/2 + (k + 1) = (k + 1)(k + 2)/2, जो P(k + 1) है। अतः सभी n ∈ N के लिए सत्य।
Q4[5] Prove that 3²ⁿ − 1 is divisible by 8 for all natural n. :: P(1): 9 − 1 = 8. Assume 3²ᵏ − 1 = 8m. Then 3²⁽ᵏ⁺¹⁾ − 1 = 9·3²ᵏ − 1 = 9(8m + 1) − 1 = 72m + 8 = 8(9m + 1), divisible by 8. || सिद्ध कीजिए कि सभी प्राकृत n के लिए 3²ⁿ − 1, 8 से विभाज्य है। :: P(1): 9 − 1 = 8। मान लें 3²ᵏ − 1 = 8m। तब 3²⁽ᵏ⁺¹⁾ − 1 = 9·3²ᵏ − 1 = 9(8m + 1) − 1 = 72m + 8 = 8(9m + 1), 8 से विभाज्य।
Q4[4] Prove: 1² + 2² + … + n² = n(n + 1)(2n + 1)/6. :: P(1) true. Assume for k. Add (k + 1)²: k(k + 1)(2k + 1)/6 + (k + 1)² = (k + 1)[k(2k + 1) + 6(k + 1)]/6 = (k + 1)(2k² + 7k + 6)/6 = (k + 1)(k + 2)(2k + 3)/6, which is P(k + 1). || सिद्ध कीजिए: 1² + 2² + … + n² = n(n + 1)(2n + 1)/6। :: P(1) सत्य। k के लिए मानें। (k + 1)² जोड़ें: k(k + 1)(2k + 1)/6 + (k + 1)² = (k + 1)[k(2k + 1) + 6(k + 1)]/6 = (k + 1)(2k² + 7k + 6)/6 = (k + 1)(k + 2)(2k + 3)/6, जो P(k + 1) है।
S4[4] Prove that 2ⁿ > n for all natural n. || सिद्ध कीजिए कि सभी प्राकृत n के लिए 2ⁿ > n।
> P(1): 2 > 1, true. || P(1): 2 > 1, सत्य।
> Assume 2ᵏ > k. Then 2ᵏ⁺¹ = 2·2ᵏ > 2k. || मान लें 2ᵏ > k। तब 2ᵏ⁺¹ = 2·2ᵏ > 2k।
> 2k = k + k ≥ k + 1 for k ≥ 1. || k ≥ 1 के लिए 2k = k + k ≥ k + 1।
=> 2ᵏ⁺¹ > k + 1, so P(k + 1) holds; true for all n. || 2ᵏ⁺¹ > k + 1, अतः P(k + 1) सत्य; सभी n के लिए सत्य।
U4[4] Prove that n(n + 1)(n + 2) is divisible by 6 for all natural n. :: P(1) = 6. P(k + 1) − P(k) = 3(k + 1)(k + 2), and (k + 1)(k + 2) is even, so the difference is divisible by 6. :: Write the (k + 1) expression and subtract the k expression. || सिद्ध कीजिए कि सभी प्राकृत n के लिए n(n + 1)(n + 2), 6 से विभाज्य है। :: P(1) = 6। P(k + 1) − P(k) = 3(k + 1)(k + 2), और (k + 1)(k + 2) सम है, अतः अंतर 6 से विभाज्य। :: (k + 1) वाला व्यंजक लिखकर k वाला घटाएँ।
M[4] The first step of induction is to prove the statement for || आगमन का पहला चरण कथन को सिद्ध करना है :: n = 1 || n = 1 के लिए ;; n = k || n = k के लिए ;; n = 0 always || सदा n = 0 के लिए ;; all n at once || सभी n के लिए एक साथ :: The base case. || आधार स्थिति।
M[3] 10ⁿ + 3·4ⁿ⁺² + 5 is divisible by || 10ⁿ + 3·4ⁿ⁺² + 5 विभाज्य है :: 9 || 9 से ;; 7 || 7 से ;; 5 || 5 से ;; 11 || 11 से :: n = 1: 10 + 192 + 5 = 207 = 9 × 23. || n = 1: 10 + 192 + 5 = 207 = 9 × 23।

unit: Trigonometry || त्रिकोणमिति

# Compound, Multiple and Sub-multiple Angles || संयुक्त, अपवर्त्य और अपवर्तक कोण *5
- sin, cos and tan of A ± B || A ± B के sin, cos और tan
- Double and triple angle formulas; half angles || द्विगुण और त्रिगुण कोण सूत्र; अर्धकोण
- Sum-to-product and product-to-sum formulas || योग से गुणनफल और गुणनफल से योग सूत्र
? Find sin 15°. :: sin(45° − 30°) = sin 45° cos 30° − cos 45° sin 30° = (√3 − 1)/(2√2). || sin 15° ज्ञात कीजिए। :: sin(45° − 30°) = sin 45° cos 30° − cos 45° sin 30° = (√3 − 1)/(2√2)।
* cos 2A || cos 2A :: cos²A − sin²A = 2cos²A − 1 = 1 − 2sin²A = (1 − tan²A)/(1 + tan²A) || cos²A − sin²A = 2cos²A − 1 = 1 − 2sin²A = (1 − tan²A)/(1 + tan²A)
* sin C + sin D || sin C + sin D :: 2 sin((C + D)/2) cos((C − D)/2) || 2 sin((C + D)/2) cos((C − D)/2)
* cos C − cos D || cos C − cos D :: −2 sin((C + D)/2) sin((C − D)/2) || −2 sin((C + D)/2) sin((C − D)/2)
! Identities with 3A: rewrite sin 3A = 3 sin A − 4 sin³A first; most proofs need only one substitution. || 3A वाली सर्वसमिकाओं में पहले sin 3A = 3 sin A − 4 sin³A लिखें; अधिकतर उपपत्तियों में एक प्रतिस्थापन काफ़ी है।
= Compound angles || संयुक्त कोण
| sin(A ± B) = sin A cos B ± cos A sin B
| cos(A ± B) = cos A cos B ∓ sin A sin B
| tan(A + B) = (tan A + tan B)/(1 − tan A tan B)
| sin 2A = 2 sin A cos A = 2 tan A/(1 + tan²A)
| tan 2A = 2 tan A/(1 − tan²A)
Q4! Prove: (sin 5x + sin 3x)/(cos 5x + cos 3x) = tan 4x. :: Numerator = 2 sin 4x cos x; denominator = 2 cos 4x cos x; ratio = tan 4x. || सिद्ध कीजिए: (sin 5x + sin 3x)/(cos 5x + cos 3x) = tan 4x। :: अंश = 2 sin 4x cos x; हर = 2 cos 4x cos x; अनुपात = tan 4x।
Q4[5] Prove: cos 4x = 1 − 8 sin²x cos²x. :: cos 4x = 1 − 2 sin²2x = 1 − 2(2 sin x cos x)² = 1 − 8 sin²x cos²x. || सिद्ध कीजिए: cos 4x = 1 − 8 sin²x cos²x। :: cos 4x = 1 − 2 sin²2x = 1 − 2(2 sin x cos x)² = 1 − 8 sin²x cos²x।
Q3[4] Find the value of tan 75°. :: tan(45° + 30°) = (1 + 1/√3)/(1 − 1/√3) = (√3 + 1)/(√3 − 1) = 2 + √3. || tan 75° का मान ज्ञात कीजिए। :: tan(45° + 30°) = (1 + 1/√3)/(1 − 1/√3) = (√3 + 1)/(√3 − 1) = 2 + √3।
S4[5] If tan x = 3/4 and x lies in the third quadrant, find sin 2x and cos 2x. || यदि tan x = 3/4 और x तीसरे चतुर्थांश में है, तो sin 2x और cos 2x ज्ञात कीजिए।
> In the third quadrant sin and cos are negative: sin x = −3/5, cos x = −4/5. || तीसरे चतुर्थांश में sin और cos ऋणात्मक: sin x = −3/5, cos x = −4/5।
> sin 2x = 2 sin x cos x = 2 × (−3/5)(−4/5) = 24/25 || sin 2x = 2 sin x cos x = 2 × (−3/5)(−4/5) = 24/25
> cos 2x = cos²x − sin²x = 16/25 − 9/25 = 7/25 || cos 2x = cos²x − sin²x = 16/25 − 9/25 = 7/25
=> sin 2x = 24/25, cos 2x = 7/25 || sin 2x = 24/25, cos 2x = 7/25
U3[4] Prove: sin 3x + sin x = 4 sin x cos²x. :: Sum-to-product: 2 sin 2x cos x = 2(2 sin x cos x) cos x = 4 sin x cos²x. :: Use sin C + sin D. || सिद्ध कीजिए: sin 3x + sin x = 4 sin x cos²x। :: योग से गुणनफल: 2 sin 2x cos x = 2(2 sin x cos x) cos x = 4 sin x cos²x। :: sin C + sin D लगाएँ।
M[5] sin 2A equals || sin 2A बराबर है :: 2 sin A cos A || 2 sin A cos A ;; sin²A − cos²A || sin²A − cos²A ;; 2 sin A || 2 sin A ;; 1 − 2 sin²A || 1 − 2 sin²A :: 1 − 2 sin²A is cos 2A. || 1 − 2 sin²A, cos 2A है।
M[4] cos 75° equals || cos 75° बराबर है :: (√3 − 1)/(2√2) || (√3 − 1)/(2√2) ;; (√3 + 1)/(2√2) || (√3 + 1)/(2√2) ;; √3/2 || √3/2 ;; 1/2 || 1/2 :: cos 75° = sin 15°. || cos 75° = sin 15°।
M[3] tan 2A = || tan 2A = :: 2 tan A/(1 − tan²A) || 2 tan A/(1 − tan²A) ;; 2 tan A/(1 + tan²A) || 2 tan A/(1 + tan²A) ;; tan²A − 1 || tan²A − 1 ;; 2 tan A || 2 tan A :: 2 tan A/(1 + tan²A) is sin 2A. || 2 tan A/(1 + tan²A), sin 2A है।

unit: Statistics and probability || सांख्यिकी और प्रायिकता

# Measures of Dispersion || प्रकीर्णन की माप *4
- Range, mean deviation about mean and median || परिसर, माध्य और माध्यिका के सापेक्ष माध्य विचलन
- Variance and standard deviation for ungrouped and grouped data; shortcut method || अवर्गीकृत और वर्गीकृत आँकड़ों के लिए प्रसरण और मानक विचलन; लघु विधि
- Coefficient of variation to compare two distributions || दो बंटनों की तुलना हेतु विचरण गुणांक
? Which series is more consistent? :: The one with the smaller coefficient of variation (CV = σ/x̄ × 100). || कौन-सी श्रेणी अधिक संगत है? :: जिसका विचरण गुणांक (CV = σ/x̄ × 100) कम हो।
* Variance || प्रसरण :: σ² = Σ(xᵢ − x̄)²/n = Σxᵢ²/n − x̄² || σ² = Σ(xᵢ − x̄)²/n = Σxᵢ²/n − x̄²
* Mean deviation || माध्य विचलन :: MD = Σ|xᵢ − a|/n, where a is the mean or median. || MD = Σ|xᵢ − a|/n, जहाँ a माध्य या माध्यिका है।
! Draw a table with columns xᵢ, fᵢ, dᵢ, fᵢdᵢ, fᵢdᵢ²: the table itself carries marks. || xᵢ, fᵢ, dᵢ, fᵢdᵢ, fᵢdᵢ² स्तंभों वाली तालिका बनाएँ: तालिका पर ही अंक मिलते हैं।
= Dispersion || प्रकीर्णन
| σ = √[Σfᵢ(xᵢ − x̄)²/N]
| Shortcut: σ = h√[Σfᵢyᵢ²/N − (Σfᵢyᵢ/N)²],  yᵢ = (xᵢ − A)/h
| CV = (σ / x̄) × 100
Q5! Find the mean and variance of 6, 7, 10, 12, 13, 4, 8, 12. :: x̄ = 72/8 = 9. Deviations: −3, −2, 1, 3, 4, −5, −1, 3; squares 9, 4, 1, 9, 16, 25, 1, 9 sum 74. Variance = 74/8 = 9.25. || 6, 7, 10, 12, 13, 4, 8, 12 का माध्य और प्रसरण ज्ञात कीजिए। :: x̄ = 72/8 = 9। विचलन: −3, −2, 1, 3, 4, −5, −1, 3; वर्ग 9, 4, 1, 9, 16, 25, 1, 9 योग 74। प्रसरण = 74/8 = 9.25।
Q3[4] Two series have means 60 and 70 and standard deviations 15 and 14. Which is more consistent? :: CV₁ = 15/60 × 100 = 25%; CV₂ = 14/70 × 100 = 20%. Series 2 is more consistent. || दो श्रेणियों के माध्य 60 और 70 तथा मानक विचलन 15 और 14 हैं। कौन अधिक संगत है? :: CV₁ = 15/60 × 100 = 25%; CV₂ = 14/70 × 100 = 20%। श्रेणी 2 अधिक संगत है।
S3[4] Find the mean deviation about the mean of 4, 7, 8, 9, 10, 12, 13, 17. || 4, 7, 8, 9, 10, 12, 13, 17 का माध्य के सापेक्ष माध्य विचलन ज्ञात कीजिए।
> x̄ = 80/8 = 10 || x̄ = 80/8 = 10
> |xᵢ − 10|: 6, 3, 2, 1, 0, 2, 3, 7; sum 24 || |xᵢ − 10|: 6, 3, 2, 1, 0, 2, 3, 7; योग 24
=> MD = 24/8 = 3 || MD = 24/8 = 3
U3[3] The mean of 5 observations is 4.4 and their variance is 8.24. If three are 1, 2 and 6, find the other two. :: 4 and 9 :: Sum = 22 gives a + b = 13; Σx² = 5(8.24 + 4.4²) = 138 gives a² + b² = 97. || 5 प्रेक्षणों का माध्य 4.4 और प्रसरण 8.24 है। यदि तीन प्रेक्षण 1, 2 और 6 हैं, तो शेष दो ज्ञात कीजिए। :: 4 और 9 :: योग = 22 से a + b = 13; Σx² = 5(8.24 + 4.4²) = 138 से a² + b² = 97।
M[4] Standard deviation is the || मानक विचलन है :: square root of variance || प्रसरण का वर्गमूल ;; square of variance || प्रसरण का वर्ग ;; mean of deviations || विचलनों का माध्य ;; range divided by 2 || परिसर का आधा :: σ = √(variance). || σ = √(प्रसरण)।
M[3] If each observation is increased by 5, the variance || यदि प्रत्येक प्रेक्षण में 5 जोड़ दें तो प्रसरण :: remains the same || वही रहता है ;; increases by 5 || 5 बढ़ता है ;; increases by 25 || 25 बढ़ता है ;; doubles || दुगुना होता है :: Shifting does not change the spread. || स्थानांतरण से फैलाव नहीं बदलता।
`;
