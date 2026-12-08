/* Class 10 Mathematics: more topics in English and Hindi (format: lib/board-exams/notes-authored.ts; index: ./index.ts). */
export const TEXT = `
unit: Mensuration || क्षेत्रमिति

# Areas Related to Circles || वृत्तों से संबंधित क्षेत्रफल @cu *5
- Perimeter and area of a circle, a sector and a segment || वृत्त, त्रिज्यखंड और वृत्तखंड का परिमाप और क्षेत्रफल
- Length of an arc and the angle it subtends at the centre || चाप की लंबाई और केंद्र पर अंतरित कोण
- Areas of combinations of plane figures (shaded regions) || समतल आकृतियों के संयोजन (छायांकित भाग) के क्षेत्रफल
? What is a sector of a circle? :: The region between two radii and the arc they cut off. The smaller one is the minor sector, the larger the major sector. || वृत्त का त्रिज्यखंड क्या है? :: दो त्रिज्याओं और उनके द्वारा काटे गए चाप के बीच का भाग। छोटा भाग लघु त्रिज्यखंड और बड़ा भाग दीर्घ त्रिज्यखंड कहलाता है।
? How do you find the area of a minor segment? :: Area of the sector minus the area of the triangle formed by the two radii and the chord. || लघु वृत्तखंड का क्षेत्रफल कैसे निकालते हैं? :: त्रिज्यखंड के क्षेत्रफल में से दोनों त्रिज्याओं और जीवा से बने त्रिभुज का क्षेत्रफल घटाकर।
* Area of sector || त्रिज्यखंड का क्षेत्रफल :: (θ/360°) × πr² || (θ/360°) × πr²
* Length of arc || चाप की लंबाई :: (θ/360°) × 2πr || (θ/360°) × 2πr
* Distance in one revolution || एक चक्कर में तय दूरी :: A wheel covers its circumference 2πr in one revolution. || पहिया एक चक्कर में अपनी परिधि 2πr के बराबर दूरी तय करता है।
! Use π = 22/7 when the radius is a multiple of 7, else 3.14, unless the question says otherwise. || जब त्रिज्या 7 का गुणज हो तो π = 22/7 लें, अन्यथा 3.14, जब तक प्रश्न अलग न कहे।
! In shaded-region questions, write "Area of shaded region = Area of outer figure − Area of unshaded parts" as the first line. || छायांकित भाग के प्रश्नों में पहली पंक्ति लिखें "छायांकित भाग का क्षेत्रफल = बाहरी आकृति का क्षेत्रफल − अछायांकित भागों का क्षेत्रफल"।
= Circles || वृत्त
| Circumference = 2πr,  Area = πr²
| Sector area = (θ/360°) × πr²
| Arc length = (θ/360°) × 2πr
| Segment area = (θ/360°) × πr² − ½ r² sin θ
| Area of a ring = π(R² − r²)
W3 Find the area of the sector of a circle of radius 6 cm with angle 60°. (π = 3.14) || 6 cm त्रिज्या वाले वृत्त के उस त्रिज्यखंड का क्षेत्रफल ज्ञात कीजिए जिसका कोण 60° है। (π = 3.14)
> Area = (θ/360°) × πr² || क्षेत्रफल = (θ/360°) × πr²
> = (60/360) × 3.14 × 36 || = (60/360) × 3.14 × 36
> = 3.14 × 6 = 18.84 || = 3.14 × 6 = 18.84
=> 18.84 cm² || 18.84 cm²
Q4! A chord of a circle of radius 10 cm subtends a right angle at the centre. Find the area of the minor segment. (π = 3.14) :: Sector = (90/360) × 3.14 × 100 = 78.5 cm². Triangle = ½ × 10 × 10 = 50 cm². Minor segment = 78.5 − 50 = 28.5 cm². || 10 cm त्रिज्या वाले वृत्त की एक जीवा केंद्र पर समकोण अंतरित करती है। लघु वृत्तखंड का क्षेत्रफल ज्ञात कीजिए। (π = 3.14) :: त्रिज्यखंड = (90/360) × 3.14 × 100 = 78.5 cm²। त्रिभुज = ½ × 10 × 10 = 50 cm²। लघु वृत्तखंड = 78.5 − 50 = 28.5 cm²।
Q3[5] The minute hand of a clock is 14 cm long. Find the area swept by it in 5 minutes. :: In 60 min it turns 360°, so in 5 min it turns 30°. Area = (30/360) × (22/7) × 14 × 14 = 154/3 ≈ 51.33 cm². || घड़ी की मिनट की सुई 14 cm लंबी है। 5 मिनट में इसके द्वारा रचित क्षेत्रफल ज्ञात कीजिए। :: 60 मिनट में यह 360° घूमती है, अतः 5 मिनट में 30°। क्षेत्रफल = (30/360) × (22/7) × 14 × 14 = 154/3 ≈ 51.33 cm²।
Q3[4] The wheels of a car have diameter 80 cm. How many complete revolutions does each wheel make in 10 minutes when the car travels at 66 km/h? :: Distance in 10 min = 66000 × 10/60 = 11000 m = 1100000 cm. Circumference = (22/7) × 80 = 1760/7 cm. Revolutions = 1100000 × 7/1760 = 4375. || एक कार के पहियों का व्यास 80 cm है। 66 km/h की चाल से चलने पर 10 मिनट में प्रत्येक पहिया कितने पूरे चक्कर लगाएगा? :: 10 मिनट में दूरी = 66000 × 10/60 = 11000 m = 1100000 cm। परिधि = (22/7) × 80 = 1760/7 cm। चक्कर = 1100000 × 7/1760 = 4375।
Q2[4] Find the area of a quadrant of a circle whose circumference is 22 cm. :: 2πr = 22 gives r = 3.5 cm. Quadrant = ¼ × (22/7) × 3.5 × 3.5 = 9.625 cm². || उस वृत्त के चतुर्थांश का क्षेत्रफल ज्ञात कीजिए जिसकी परिधि 22 cm है। :: 2πr = 22 से r = 3.5 cm। चतुर्थांश = ¼ × (22/7) × 3.5 × 3.5 = 9.625 cm²।
Q2[3] Find the perimeter of a semicircular protractor of diameter 14 cm. :: Perimeter = πr + 2r = (22/7) × 7 + 14 = 22 + 14 = 36 cm. || 14 cm व्यास वाले अर्धवृत्ताकार चाँदे का परिमाप ज्ञात कीजिए। :: परिमाप = πr + 2r = (22/7) × 7 + 14 = 22 + 14 = 36 cm।
S4[5] A square ABCD has side 14 cm. With each vertex as centre, quadrants of radius 7 cm are drawn inside it. Find the area of the region left. || वर्ग ABCD की भुजा 14 cm है। प्रत्येक शीर्ष को केंद्र मानकर उसके भीतर 7 cm त्रिज्या के चतुर्थांश खींचे गए। शेष भाग का क्षेत्रफल ज्ञात कीजिए।
>> Four quadrants of equal radius make one full circle. || समान त्रिज्या के चार चतुर्थांश मिलकर एक पूरा वृत्त बनाते हैं।
> Area of square = 14 × 14 = 196 cm² || वर्ग का क्षेत्रफल = 14 × 14 = 196 cm²
> Area of 4 quadrants = π × 7² = (22/7) × 49 = 154 cm² || 4 चतुर्थांशों का क्षेत्रफल = π × 7² = (22/7) × 49 = 154 cm²
> Remaining area = 196 − 154 = 42 cm² || शेष क्षेत्रफल = 196 − 154 = 42 cm²
=> 42 cm² || 42 cm²
S3[4] Find the area of a ring whose outer and inner radii are 10 cm and 6 cm. (π = 3.14) || उस वलय का क्षेत्रफल ज्ञात कीजिए जिसकी बाहरी और भीतरी त्रिज्याएँ 10 cm और 6 cm हैं। (π = 3.14)
> Area = π(R² − r²) = 3.14 × (100 − 36) || क्षेत्रफल = π(R² − r²) = 3.14 × (100 − 36)
> = 3.14 × 64 = 200.96 || = 3.14 × 64 = 200.96
=> 200.96 cm² || 200.96 cm²
U3[4] An arc of a circle of radius 21 cm subtends 60° at the centre. Find (i) the arc length, (ii) the area of the sector. :: (i) 22 cm (ii) 231 cm² :: Use θ/360° of the circumference and of the area. || 21 cm त्रिज्या वाले वृत्त का एक चाप केंद्र पर 60° का कोण बनाता है। (i) चाप की लंबाई, (ii) त्रिज्यखंड का क्षेत्रफल ज्ञात कीजिए। :: (i) 22 cm (ii) 231 cm² :: परिधि और क्षेत्रफल का θ/360° भाग लें।
U3[3] A horse is tied with a 5 m rope to a peg at one corner of a square field of side 15 m. Find the area it can graze. (π = 3.14) :: 19.625 m² :: The rope sweeps a quadrant of radius 5 m. || 15 m भुजा वाले वर्गाकार खेत के एक कोने पर खूँटे से 5 m रस्सी से एक घोड़ा बँधा है। वह कितने क्षेत्रफल में चर सकता है? (π = 3.14) :: 19.625 m² :: रस्सी 5 m त्रिज्या का एक चतुर्थांश बनाती है।
M[5] The area of a sector of angle θ of a circle of radius r is || r त्रिज्या वाले वृत्त के θ कोण वाले त्रिज्यखंड का क्षेत्रफल है :: (θ/360°) × πr² || (θ/360°) × πr² ;; (θ/180°) × πr² || (θ/180°) × πr² ;; (θ/360°) × 2πr || (θ/360°) × 2πr ;; (θ/720°) × πr² || (θ/720°) × πr² :: (θ/360°) × 2πr is the arc length. || (θ/360°) × 2πr चाप की लंबाई है।
M[4] If the circumference and area of a circle are numerically equal, the radius is || यदि किसी वृत्त की परिधि और क्षेत्रफल संख्यात्मक रूप से बराबर हों तो त्रिज्या है :: 2 units || 2 इकाई ;; π units || π इकाई ;; 4 units || 4 इकाई ;; 7 units || 7 इकाई :: 2πr = πr² gives r = 2. || 2πr = πr² से r = 2।
M[4] The angle described by the minute hand in 20 minutes is || 20 मिनट में मिनट की सुई द्वारा बनाया गया कोण है :: 120° || 120° ;; 60° || 60° ;; 90° || 90° ;; 240° || 240° :: 6° a minute × 20 = 120°. || प्रति मिनट 6° × 20 = 120°।
M[3] Area of a semicircle of diameter 14 cm is || 14 cm व्यास वाले अर्धवृत्त का क्षेत्रफल है :: 77 cm² || 77 cm² ;; 154 cm² || 154 cm² ;; 44 cm² || 44 cm² ;; 38.5 cm² || 38.5 cm² :: ½ × (22/7) × 7 × 7 = 77. || ½ × (22/7) × 7 × 7 = 77।

unit: Algebra (ICSE) || बीजगणित (ICSE)

# Matrices || आव्यूह @i *5
- Order of a matrix, types of matrices and equality || आव्यूह की कोटि, आव्यूहों के प्रकार और समानता
- Addition, subtraction and multiplication by a scalar || योग, अंतर और अदिश से गुणा
- Multiplication of two matrices (up to order 2 × 2) and its properties || दो आव्यूहों का गुणन (2 × 2 कोटि तक) और उसके गुण
? When can two matrices be multiplied? :: AB is defined only when the number of columns of A equals the number of rows of B; an m × n matrix times an n × p matrix gives an m × p matrix. || दो आव्यूहों का गुणन कब संभव है? :: AB तभी परिभाषित है जब A के स्तंभों की संख्या B की पंक्तियों की संख्या के बराबर हो; m × n आव्यूह को n × p से गुणा करने पर m × p आव्यूह मिलता है।
? Is matrix multiplication commutative? :: No. In general AB ≠ BA, even when both products are defined. || क्या आव्यूह गुणन क्रमविनिमेय है? :: नहीं। सामान्यतः AB ≠ BA, भले ही दोनों गुणनफल परिभाषित हों।
* Identity matrix || तत्समक आव्यूह :: I = [1 0; 0 1]; AI = IA = A. || I = [1 0; 0 1]; AI = IA = A।
* Zero matrix || शून्य आव्यूह :: Every element is 0; A + O = A. || हर अवयव 0; A + O = A।
* Transpose || परिवर्त :: Rows become columns: Aᵀ. || पंक्तियाँ स्तंभ बन जाती हैं: Aᵀ।
! Write the order of each matrix before multiplying: it tells you at once whether the product exists and its order. || गुणा करने से पहले हर आव्यूह की कोटि लिखें: इससे तुरंत पता चलता है कि गुणनफल संभव है या नहीं और उसकी कोटि क्या होगी।
! "Find X if 2X + A = B": treat it like an equation, X = ½(B − A), then compute element by element. || "X ज्ञात कीजिए यदि 2X + A = B": इसे समीकरण की तरह लें, X = ½(B − A), फिर अवयववार गणना करें।
= Matrices || आव्यूह
| (A + B)ᵢⱼ = aᵢⱼ + bᵢⱼ
| (kA)ᵢⱼ = k aᵢⱼ
| [a b; c d] × [p q; r s] = [ap + br  aq + bs; cp + dr  cq + ds]
| A² = A × A
Q4! If A = [2 3; 1 4] and B = [1 0; 2 1], find AB and BA. Is AB = BA? :: AB = [2+6 0+3; 1+8 0+4] = [8 3; 9 4]. BA = [2 3; 4+1 6+4] = [2 3; 5 10]. AB ≠ BA. || यदि A = [2 3; 1 4] और B = [1 0; 2 1] हो, तो AB और BA ज्ञात कीजिए। क्या AB = BA है? :: AB = [2+6 0+3; 1+8 0+4] = [8 3; 9 4]। BA = [2 3; 4+1 6+4] = [2 3; 5 10]। AB ≠ BA।
Q3[5] If A = [1 2; 3 4], find A² − 5A. :: A² = [1+6 2+8; 3+12 6+16] = [7 10; 15 22]. 5A = [5 10; 15 20]. A² − 5A = [2 0; 0 2] = 2I. || यदि A = [1 2; 3 4] हो, तो A² − 5A ज्ञात कीजिए। :: A² = [1+6 2+8; 3+12 6+16] = [7 10; 15 22]। 5A = [5 10; 15 20]। A² − 5A = [2 0; 0 2] = 2I।
Q3[4] Find x and y if [x 3; 2 y] + [1 −1; 0 2] = [4 2; 2 5]. :: x + 1 = 4 gives x = 3; y + 2 = 5 gives y = 3. || x और y ज्ञात कीजिए यदि [x 3; 2 y] + [1 −1; 0 2] = [4 2; 2 5]। :: x + 1 = 4 से x = 3; y + 2 = 5 से y = 3।
Q2[4] A is 2 × 3 and B is 3 × 1. Is AB defined? Is BA? Give the order where defined. :: AB: columns of A (3) = rows of B (3), so it is defined, order 2 × 1. BA: columns of B (1) ≠ rows of A (2), so it is not defined. || A की कोटि 2 × 3 और B की 3 × 1 है। क्या AB परिभाषित है? क्या BA? जहाँ परिभाषित हो वहाँ कोटि बताइए। :: AB: A के स्तंभ (3) = B की पंक्तियाँ (3), अतः परिभाषित, कोटि 2 × 1। BA: B के स्तंभ (1) ≠ A की पंक्तियाँ (2), अतः परिभाषित नहीं।
S3[5] Solve for matrix X: [2 1; 0 3] X = [5; 6], where X is 2 × 1. || आव्यूह X ज्ञात कीजिए: [2 1; 0 3] X = [5; 6], जहाँ X की कोटि 2 × 1 है।
>> Let X = [a; b] and multiply. || मान लें X = [a; b] और गुणा करें।
> [2a + b; 3b] = [5; 6] || [2a + b; 3b] = [5; 6]
> 3b = 6 gives b = 2 || 3b = 6 से b = 2
> 2a + 2 = 5 gives a = 3/2 || 2a + 2 = 5 से a = 3/2
=> X = [3/2; 2] || X = [3/2; 2]
U3[4] If A = [3 1; −1 2], show that A² − 5A + 7I = O. :: A² = [8 5; −5 3]; −5A = [−15 −5; 5 −10]; 7I = [7 0; 0 7]; the sum is [0 0; 0 0]. :: Find A² first, then add the three matrices element by element. || यदि A = [3 1; −1 2] हो, तो दिखाइए कि A² − 5A + 7I = O। :: A² = [8 5; −5 3]; −5A = [−15 −5; 5 −10]; 7I = [7 0; 0 7]; योग [0 0; 0 0] है। :: पहले A² निकालें, फिर तीनों आव्यूहों को अवयववार जोड़ें।
M[5] If A is 3 × 2 and B is 2 × 4, the order of AB is || यदि A की कोटि 3 × 2 और B की 2 × 4 हो, तो AB की कोटि है :: 3 × 4 || 3 × 4 ;; 2 × 2 || 2 × 2 ;; 4 × 3 || 4 × 3 ;; not defined || परिभाषित नहीं :: Rows of A × columns of B. || A की पंक्तियाँ × B के स्तंभ।
M[4] For any square matrix A, AI equals || किसी भी वर्ग आव्यूह A के लिए AI बराबर है :: A || A ;; I || I ;; O || O ;; 2A || 2A :: I is the identity for multiplication. || I गुणन का तत्समक है।
M[3] A matrix with only one row is called || केवल एक पंक्ति वाला आव्यूह कहलाता है :: a row matrix || पंक्ति आव्यूह ;; a column matrix || स्तंभ आव्यूह ;; a square matrix || वर्ग आव्यूह ;; a zero matrix || शून्य आव्यूह :: One column is a column matrix. || एक स्तंभ वाला स्तंभ आव्यूह है।

unit: Commercial mathematics (ICSE) || वाणिज्यिक गणित (ICSE)

# Banking: Recurring Deposit Accounts || बैंकिंग: आवर्ती जमा खाता @i *4
- Recurring deposit: a fixed sum deposited every month for a fixed period || आवर्ती जमा: निश्चित अवधि तक हर माह निश्चित राशि जमा करना
- Interest by the equivalent principal for one month || एक माह के समतुल्य मूलधन से ब्याज
- Maturity value = total deposit + interest || परिपक्वता मूल्य = कुल जमा + ब्याज
? How is interest on a recurring deposit calculated? :: The deposits stay for n, n − 1, …, 1 months, so the equivalent principal for one month is P × n(n + 1)/2. Interest = P × n(n + 1)/2 × r/(100 × 12). || आवर्ती जमा पर ब्याज कैसे निकालते हैं? :: जमा राशियाँ n, n − 1, …, 1 माह रहती हैं, अतः एक माह का समतुल्य मूलधन P × n(n + 1)/2 है। ब्याज = P × n(n + 1)/2 × r/(100 × 12)।
* Maturity value || परिपक्वता मूल्य :: MV = P × n + I || MV = P × n + I
* Monthly instalment || मासिक किस्त :: The fixed sum P deposited each month. || हर माह जमा की गई निश्चित राशि P।
! Convert years into months: a 2-year RD has n = 24. || वर्षों को महीनों में बदलें: 2 वर्ष के RD में n = 24।
= Recurring deposit || आवर्ती जमा
| I = P × n(n + 1)/(2 × 12) × r/100
| MV = Pn + I
W4 Mr Sharma deposits ₹600 a month for 2 years at 10% per annum. Find the maturity value. || श्री शर्मा 2 वर्ष तक 10% वार्षिक दर पर हर माह ₹600 जमा करते हैं। परिपक्वता मूल्य ज्ञात कीजिए।
> n = 24, P = 600, r = 10 || n = 24, P = 600, r = 10
> I = 600 × (24 × 25)/(2 × 12) × 10/100 = 600 × 25 × 0.1 = ₹1500 || I = 600 × (24 × 25)/(2 × 12) × 10/100 = 600 × 25 × 0.1 = ₹1500
> Total deposit = 600 × 24 = ₹14400 || कुल जमा = 600 × 24 = ₹14400
=> Maturity value = ₹15900 || परिपक्वता मूल्य = ₹15900
Q3! Ritu deposits ₹400 a month in a recurring deposit for 3 years at 8% p.a. Find the interest and the maturity value. :: n = 36. I = 400 × (36 × 37)/(24) × 8/100 = 400 × 55.5 × 0.08 = ₹1776. MV = 400 × 36 + 1776 = ₹16176. || ऋतु 3 वर्ष तक 8% वार्षिक दर पर आवर्ती जमा में हर माह ₹400 जमा करती है। ब्याज और परिपक्वता मूल्य ज्ञात कीजिए। :: n = 36। I = 400 × (36 × 37)/(24) × 8/100 = 400 × 55.5 × 0.08 = ₹1776। MV = 400 × 36 + 1776 = ₹16176।
Q4[5] A man gets ₹8088 at maturity of an RD of 3 years at 8% p.a. Find the monthly instalment. :: I = P × 36 × 37/24 × 8/100 = 4.44P. MV = 36P + 4.44P = 40.44P = 8088, so P = ₹200. || एक व्यक्ति को 8% वार्षिक दर पर 3 वर्ष के RD की परिपक्वता पर ₹8088 मिलते हैं। मासिक किस्त ज्ञात कीजिए। :: I = P × 36 × 37/24 × 8/100 = 4.44P। MV = 36P + 4.44P = 40.44P = 8088, अतः P = ₹200।
S3[4] Find the rate of interest if ₹500 a month for 1 year gives ₹6390 at maturity. || यदि 1 वर्ष तक ₹500 प्रति माह जमा करने पर परिपक्वता पर ₹6390 मिलें, तो ब्याज दर ज्ञात कीजिए।
> Total deposit = 500 × 12 = ₹6000, so I = ₹390 || कुल जमा = 500 × 12 = ₹6000, अतः I = ₹390
> 390 = 500 × (12 × 13)/24 × r/100 = 32.5r || 390 = 500 × (12 × 13)/24 × r/100 = 32.5r
=> r = 12% p.a. || r = 12% वार्षिक
U3[3] Find the time for which ₹300 a month must be deposited at 9% p.a. to earn interest of ₹675. :: n = 24 months, i.e. 2 years. :: Set up 300 × n(n + 1)/24 × 9/100 = 675 and solve n(n + 1) = 600. || ₹675 ब्याज पाने के लिए 9% वार्षिक दर पर ₹300 प्रति माह कितने समय जमा करने होंगे? :: n = 24 माह, अर्थात 2 वर्ष। :: 300 × n(n + 1)/24 × 9/100 = 675 लिखें और n(n + 1) = 600 हल करें।
M[4] For a 1-year RD, the value of n(n + 1)/2 is || 1 वर्ष के RD में n(n + 1)/2 का मान है :: 78 || 78 ;; 66 || 66 ;; 72 || 72 ;; 156 || 156 :: n = 12: 12 × 13/2 = 78. || n = 12: 12 × 13/2 = 78।
M[3] Maturity value of an RD equals || RD का परिपक्वता मूल्य बराबर है :: total deposit + interest || कुल जमा + ब्याज ;; interest only || केवल ब्याज ;; monthly instalment × rate || मासिक किस्त × दर ;; total deposit − interest || कुल जमा − ब्याज :: The bank returns the deposits with the interest earned. || बैंक जमा राशि ब्याज सहित लौटाता है।
`;
