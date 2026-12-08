/* Class 12 Mathematics: more topics in English and Hindi (format: lib/board-exams/notes-authored.ts; index: ./index.ts). */
export const TEXT = `
unit: Calculus || कलन

# Application of Integrals || समाकलों के अनुप्रयोग *5
- Area under a curve between x = a and x = b, and between a curve and the y-axis || x = a और x = b के बीच वक्र के नीचे का क्षेत्रफल, और वक्र तथा y-अक्ष के बीच
- Area of a circle, an ellipse and a parabola using integrals || समाकल से वृत्त, दीर्घवृत्त और परवलय का क्षेत्रफल
- Area between a line and a curve || रेखा और वक्र के बीच का क्षेत्रफल
? What is the area bounded by y = f(x), the x-axis and x = a, x = b? :: A = ∫ₐᵇ |f(x)| dx; a part below the x-axis is taken with its absolute value. || y = f(x), x-अक्ष और x = a, x = b से घिरा क्षेत्रफल क्या है? :: A = ∫ₐᵇ |f(x)| dx; x-अक्ष के नीचे का भाग निरपेक्ष मान से लिया जाता है।
* Area of ellipse || दीर्घवृत्त का क्षेत्रफल :: x²/a² + y²/b² = 1 encloses πab. || x²/a² + y²/b² = 1 द्वारा घिरा क्षेत्रफल πab।
* Standard integral || मानक समाकल :: ∫√(a² − x²) dx = (x/2)√(a² − x²) + (a²/2) sin⁻¹(x/a) + C || ∫√(a² − x²) dx = (x/2)√(a² − x²) + (a²/2) sin⁻¹(x/a) + C
! Always draw a rough sketch, shade the region and find the points of intersection first; the sketch carries a mark. || सदा कच्चा चित्र बनाएँ, क्षेत्र छायांकित करें और पहले प्रतिच्छेद बिंदु निकालें; चित्र का एक अंक होता है।
! Use symmetry: for a circle or ellipse find the area in the first quadrant and multiply by 4. || सममिति का प्रयोग करें: वृत्त या दीर्घवृत्त के लिए पहले चतुर्थांश का क्षेत्रफल निकालकर 4 से गुणा करें।
= Areas || क्षेत्रफल
| A = ∫ₐᵇ y dx  (about x-axis),  A = ∫_c^d x dy  (about y-axis)
| Between curves: A = ∫ₐᵇ [f(x) − g(x)] dx, f ≥ g
| Circle x² + y² = a²: πa²;  ellipse: πab
W5 Find the area of the ellipse x²/16 + y²/9 = 1 by integration. || समाकलन से दीर्घवृत्त x²/16 + y²/9 = 1 का क्षेत्रफल ज्ञात कीजिए।
> In the first quadrant y = (3/4)√(16 − x²), 0 ≤ x ≤ 4. || पहले चतुर्थांश में y = (3/4)√(16 − x²), 0 ≤ x ≤ 4।
> A = 4 × (3/4) ∫₀⁴ √(16 − x²) dx || A = 4 × (3/4) ∫₀⁴ √(16 − x²) dx
> ∫₀⁴ √(16 − x²) dx = [ (x/2)√(16 − x²) + 8 sin⁻¹(x/4) ]₀⁴ = 8 × π/2 = 4π || ∫₀⁴ √(16 − x²) dx = [ (x/2)√(16 − x²) + 8 sin⁻¹(x/4) ]₀⁴ = 8 × π/2 = 4π
> A = 3 × 4π || A = 3 × 4π
=> 12π square units || 12π वर्ग इकाई
Q5! Find the area of the region bounded by the parabola y = x² and the line y = x. :: Intersections: x² = x gives x = 0, 1. Area = ∫₀¹ (x − x²) dx = [x²/2 − x³/3]₀¹ = 1/2 − 1/3 = 1/6 sq. units. || परवलय y = x² और रेखा y = x से घिरे क्षेत्र का क्षेत्रफल ज्ञात कीजिए। :: प्रतिच्छेद: x² = x से x = 0, 1। क्षेत्रफल = ∫₀¹ (x − x²) dx = [x²/2 − x³/3]₀¹ = 1/2 − 1/3 = 1/6 वर्ग इकाई।
Q5[5] Find the area enclosed by the circle x² + y² = a² using integration. :: First quadrant: ∫₀ᵃ √(a² − x²) dx = [(x/2)√(a² − x²) + (a²/2) sin⁻¹(x/a)]₀ᵃ = πa²/4. Total = 4 × πa²/4 = πa². || समाकलन से वृत्त x² + y² = a² द्वारा घिरा क्षेत्रफल ज्ञात कीजिए। :: पहला चतुर्थांश: ∫₀ᵃ √(a² − x²) dx = [(x/2)√(a² − x²) + (a²/2) sin⁻¹(x/a)]₀ᵃ = πa²/4। कुल = 4 × πa²/4 = πa²।
Q3[4] Find the area under y = x² between x = 1 and x = 3. :: ∫₁³ x² dx = [x³/3]₁³ = 9 − 1/3 = 26/3 sq. units. || x = 1 और x = 3 के बीच y = x² के नीचे का क्षेत्रफल ज्ञात कीजिए। :: ∫₁³ x² dx = [x³/3]₁³ = 9 − 1/3 = 26/3 वर्ग इकाई।
S4[5] Find the area of the region bounded by y² = 4x and the line x = 3. || y² = 4x और रेखा x = 3 से घिरे क्षेत्र का क्षेत्रफल ज्ञात कीजिए।
> The region is symmetric about the x-axis: A = 2∫₀³ 2√x dx. || क्षेत्र x-अक्ष के सापेक्ष सममित है: A = 2∫₀³ 2√x dx।
> = 4 [ (2/3) x^(3/2) ]₀³ = (8/3) × 3√3 || = 4 [ (2/3) x^(3/2) ]₀³ = (8/3) × 3√3
=> 8√3 square units || 8√3 वर्ग इकाई
U4[4] Find the area bounded by the curve y = sin x and the x-axis from x = 0 to x = 2π. :: 4 square units :: Split at π: the part from π to 2π is below the axis; take its absolute value. || x = 0 से x = 2π तक वक्र y = sin x और x-अक्ष से घिरा क्षेत्रफल ज्ञात कीजिए। :: 4 वर्ग इकाई :: π पर बाँटें: π से 2π का भाग अक्ष के नीचे है; उसका निरपेक्ष मान लें।
M[5] The area of the ellipse x²/a² + y²/b² = 1 is || दीर्घवृत्त x²/a² + y²/b² = 1 का क्षेत्रफल है :: πab || πab ;; πa² || πa² ;; 2πab || 2πab ;; πab/4 || πab/4 :: Four times the first-quadrant area. || पहले चतुर्थांश के क्षेत्रफल का चार गुना।
M[4] Area bounded by y = x, the x-axis and x = 2 is || y = x, x-अक्ष और x = 2 से घिरा क्षेत्रफल :: 2 || 2 ;; 4 || 4 ;; 1 || 1 ;; 8 || 8 :: ∫₀² x dx = 2. || ∫₀² x dx = 2।
M[3] The area between y = x² and y = x is || y = x² और y = x के बीच का क्षेत्रफल :: 1/6 || 1/6 ;; 1/3 || 1/3 ;; 1/2 || 1/2 ;; 1 || 1 :: ∫₀¹ (x − x²) dx. || ∫₀¹ (x − x²) dx।

# Definite Integrals: Properties || निश्चित समाकल: गुणधर्म *5
- Fundamental theorem of calculus and evaluation by substitution || कलन का मूलभूत प्रमेय और प्रतिस्थापन से मान
- Properties P₀ to P₇, especially ∫₀ᵃ f(x) dx = ∫₀ᵃ f(a − x) dx || गुणधर्म P₀ से P₇, विशेषकर ∫₀ᵃ f(x) dx = ∫₀ᵃ f(a − x) dx
- Even and odd functions over −a to a || −a से a तक सम और विषम फलन
? When is ∫₋ₐᵃ f(x) dx equal to zero? :: When f is odd: f(−x) = −f(x). If f is even, it equals 2∫₀ᵃ f(x) dx. || ∫₋ₐᵃ f(x) dx कब शून्य होता है? :: जब f विषम हो: f(−x) = −f(x)। यदि f सम हो तो यह 2∫₀ᵃ f(x) dx है।
* King's property || किंग गुणधर्म :: ∫ₐᵇ f(x) dx = ∫ₐᵇ f(a + b − x) dx || ∫ₐᵇ f(x) dx = ∫ₐᵇ f(a + b − x) dx
* Splitting || विभाजन :: ∫ₐᵇ f = ∫ₐᶜ f + ∫ᶜᵇ f; useful with |x| and [x]. || ∫ₐᵇ f = ∫ₐᶜ f + ∫ᶜᵇ f; |x| और [x] के साथ उपयोगी।
! When the integrand has sin x and cos x over 0 to π/2, apply x → π/2 − x and add the two forms. || 0 से π/2 तक sin x और cos x वाले समाकल्य में x → π/2 − x लगाकर दोनों रूप जोड़ें।
= Properties || गुणधर्म
| ∫ₐᵇ f(x) dx = −∫ᵇₐ f(x) dx
| ∫₀ᵃ f(x) dx = ∫₀ᵃ f(a − x) dx
| ∫₀²ᵃ f(x) dx = 2∫₀ᵃ f(x) dx if f(2a − x) = f(x), else 0 if f(2a − x) = −f(x)
| ∫₋ₐᵃ f(x) dx = 2∫₀ᵃ f(x) dx (even), 0 (odd)
Q4! Evaluate ∫₀^(π/2) √(sin x)/(√(sin x) + √(cos x)) dx. :: Let I be the integral. Using x → π/2 − x, I = ∫₀^(π/2) √(cos x)/(√(cos x) + √(sin x)) dx. Adding: 2I = ∫₀^(π/2) 1 dx = π/2, so I = π/4. || ∫₀^(π/2) √(sin x)/(√(sin x) + √(cos x)) dx का मान ज्ञात कीजिए। :: समाकल I मानें। x → π/2 − x से I = ∫₀^(π/2) √(cos x)/(√(cos x) + √(sin x)) dx। जोड़ने पर: 2I = ∫₀^(π/2) 1 dx = π/2, अतः I = π/4।
Q4[5] Evaluate ∫₀^π x sin x/(1 + cos²x) dx. :: Using x → π − x: I = ∫₀^π (π − x) sin x/(1 + cos²x) dx. Adding: 2I = π∫₀^π sin x/(1 + cos²x) dx. Put cos x = t: = π∫₋₁¹ dt/(1 + t²) = π[tan⁻¹t]₋₁¹ = π²/2. So I = π²/4. || ∫₀^π x sin x/(1 + cos²x) dx का मान ज्ञात कीजिए। :: x → π − x से: I = ∫₀^π (π − x) sin x/(1 + cos²x) dx। जोड़ने पर: 2I = π∫₀^π sin x/(1 + cos²x) dx। cos x = t रखें: = π∫₋₁¹ dt/(1 + t²) = π[tan⁻¹t]₋₁¹ = π²/2। अतः I = π²/4।
Q3[4] Evaluate ∫₋₁¹ x³ cos x dx. :: x³ cos x is odd (x³ odd, cos x even), so the integral is 0. || ∫₋₁¹ x³ cos x dx का मान ज्ञात कीजिए। :: x³ cos x विषम है (x³ विषम, cos x सम), अतः समाकल 0।
S3[4] Evaluate ∫₋₂² |x| dx. || ∫₋₂² |x| dx का मान ज्ञात कीजिए।
> |x| is even, so I = 2∫₀² x dx. || |x| सम है, अतः I = 2∫₀² x dx।
> = 2 [x²/2]₀² = 2 × 2 || = 2 [x²/2]₀² = 2 × 2
=> 4 || 4
U3[4] Evaluate ∫₀^(π/2) log(tan x) dx. :: 0 :: Apply x → π/2 − x: tan becomes cot, and log tan x + log cot x = 0. || ∫₀^(π/2) log(tan x) dx का मान ज्ञात कीजिए। :: 0 :: x → π/2 − x लगाएँ: tan, cot बन जाता है, और log tan x + log cot x = 0।
M[5] ∫₋π^π sin³x dx equals || ∫₋π^π sin³x dx बराबर है :: 0 || 0 ;; π || π ;; 2 || 2 ;; 4/3 || 4/3 :: sin³x is an odd function. || sin³x विषम फलन है।
M[4] ∫₀^(π/2) sin²x dx equals || ∫₀^(π/2) sin²x dx बराबर है :: π/4 || π/4 ;; π/2 || π/2 ;; 1/2 || 1/2 ;; π || π :: Add it to the cos²x form: 2I = π/2. || cos²x रूप से जोड़ें: 2I = π/2।

unit: Probability || प्रायिकता

# Bayes' Theorem and Probability Distributions || बेज़ प्रमेय और प्रायिकता बंटन *5
- Conditional probability and the multiplication rule; independent events || सप्रतिबंध प्रायिकता और गुणन नियम; स्वतंत्र घटनाएँ
- Theorem of total probability and Bayes' theorem || संपूर्ण प्रायिकता प्रमेय और बेज़ प्रमेय
- Random variable, its probability distribution and mean || यादृच्छिक चर, उसका प्रायिकता बंटन और माध्य
? When are two events independent? :: When P(A ∩ B) = P(A) × P(B); then P(A|B) = P(A). || दो घटनाएँ स्वतंत्र कब होती हैं? :: जब P(A ∩ B) = P(A) × P(B); तब P(A|B) = P(A)।
* Total probability || संपूर्ण प्रायिकता :: P(A) = Σ P(Eᵢ) P(A|Eᵢ) over a partition E₁, E₂, … || P(A) = Σ P(Eᵢ) P(A|Eᵢ), विभाजन E₁, E₂, … पर
* Mean of a random variable || यादृच्छिक चर का माध्य :: E(X) = Σ xᵢ pᵢ; Σ pᵢ = 1. || E(X) = Σ xᵢ pᵢ; Σ pᵢ = 1।
! In Bayes problems, list E₁, E₂, … and A in words first, then make a table of P(Eᵢ), P(A|Eᵢ) and their product. || बेज़ प्रश्नों में पहले E₁, E₂, … और A को शब्दों में लिखें, फिर P(Eᵢ), P(A|Eᵢ) और उनके गुणनफल की तालिका बनाएँ।
= Probability || प्रायिकता
| P(A|B) = P(A ∩ B)/P(B)
| P(Eᵢ|A) = P(Eᵢ)P(A|Eᵢ) / Σ P(Eⱼ)P(A|Eⱼ)
| E(X) = Σ xᵢpᵢ
Q5! Bag I has 3 red and 4 black balls; Bag II has 5 red and 6 black balls. A bag is chosen at random and a ball drawn is red. Find the probability that it came from Bag II. :: P(E₁) = P(E₂) = 1/2; P(R|E₁) = 3/7, P(R|E₂) = 5/11. P(E₂|R) = (½ × 5/11)/(½ × 3/7 + ½ × 5/11) = (5/11)/(3/7 + 5/11) = (35/77)/(68/77) = 35/68. || थैले I में 3 लाल और 4 काली, थैले II में 5 लाल और 6 काली गेंदें हैं। एक थैला यादृच्छया चुनकर निकाली गई गेंद लाल है। प्रायिकता ज्ञात कीजिए कि वह थैले II से थी। :: P(E₁) = P(E₂) = 1/2; P(R|E₁) = 3/7, P(R|E₂) = 5/11। P(E₂|R) = (½ × 5/11)/(½ × 3/7 + ½ × 5/11) = (5/11)/(3/7 + 5/11) = (35/77)/(68/77) = 35/68।
Q5[5] A factory has machines A, B, C producing 25%, 35% and 40% of bolts, with 5%, 4% and 2% defective. A bolt is found defective. Find the probability it was made by B. :: P(D) = 0.25 × 0.05 + 0.35 × 0.04 + 0.40 × 0.02 = 0.0125 + 0.014 + 0.008 = 0.0345. P(B|D) = 0.014/0.0345 = 28/69. || एक कारख़ाने में मशीनें A, B, C क्रमशः 25%, 35% और 40% बोल्ट बनाती हैं, जिनमें 5%, 4% और 2% दोषपूर्ण हैं। एक बोल्ट दोषपूर्ण निकला। प्रायिकता ज्ञात कीजिए कि वह B ने बनाया। :: P(D) = 0.25 × 0.05 + 0.35 × 0.04 + 0.40 × 0.02 = 0.0125 + 0.014 + 0.008 = 0.0345। P(B|D) = 0.014/0.0345 = 28/69।
Q3[4] Two cards are drawn without replacement from a pack of 52. Find the probability distribution of the number of aces. :: X = 0, 1, 2. P(0) = (48/52)(47/51) = 188/221; P(1) = 2 × (4/52)(48/51) = 32/221; P(2) = (4/52)(3/51) = 1/221. || 52 पत्तों की गड्डी से बिना प्रतिस्थापन दो पत्ते निकाले गए। इक्कों की संख्या का प्रायिकता बंटन ज्ञात कीजिए। :: X = 0, 1, 2। P(0) = (48/52)(47/51) = 188/221; P(1) = 2 × (4/52)(48/51) = 32/221; P(2) = (4/52)(3/51) = 1/221।
S3[4] If P(A) = 0.6, P(B) = 0.3 and P(A ∩ B) = 0.2, find P(A|B) and P(B|A). || यदि P(A) = 0.6, P(B) = 0.3 और P(A ∩ B) = 0.2 हो, तो P(A|B) और P(B|A) ज्ञात कीजिए।
> P(A|B) = 0.2/0.3 = 2/3 || P(A|B) = 0.2/0.3 = 2/3
> P(B|A) = 0.2/0.6 = 1/3 || P(B|A) = 0.2/0.6 = 1/3
=> 2/3 and 1/3 || 2/3 और 1/3
U3[4] Find the mean of the number obtained on throwing a fair die. :: 3.5 :: E(X) = (1 + 2 + … + 6)/6. || एक निष्पक्ष पासा फेंकने पर प्राप्त संख्या का माध्य ज्ञात कीजिए। :: 3.5 :: E(X) = (1 + 2 + … + 6)/6।
M[5] If A and B are independent, P(A ∩ B) equals || यदि A और B स्वतंत्र हैं, तो P(A ∩ B) बराबर है :: P(A)P(B) || P(A)P(B) ;; P(A) + P(B) || P(A) + P(B) ;; P(A|B) || P(A|B) ;; 0 || 0 :: Definition of independence. || स्वतंत्रता की परिभाषा।
M[4] For a probability distribution, Σ pᵢ equals || प्रायिकता बंटन के लिए Σ pᵢ बराबर है :: 1 || 1 ;; 0 || 0 ;; the mean || माध्य ;; n || n :: All outcomes together are certain. || सभी परिणाम मिलकर निश्चित घटना।
`;
