/* Class 11 Physics: more topics in English and Hindi (format: lib/board-exams/notes-authored.ts; index: ./index.ts). */
export const TEXT = `
unit: Kinematics and dynamics || शुद्धगतिकी और गतिकी

# Projectile Motion || प्रक्षेप्य गति *5
- Horizontal and vertical motions are independent; only gravity acts || क्षैतिज और ऊर्ध्वाधर गतियाँ स्वतंत्र; केवल गुरुत्व कार्य करता है
- Time of flight, maximum height and horizontal range || उड्डयन काल, अधिकतम ऊँचाई और क्षैतिज परास
- The path is a parabola; range is maximum at 45° || पथ परवलय है; 45° पर परास अधिकतम
? Show that the path of a projectile is a parabola. :: x = (u cos θ)t and y = (u sin θ)t − ½gt². Putting t = x/(u cos θ): y = x tan θ − gx²/(2u² cos²θ), of the form y = ax − bx², a parabola. || दिखाइए कि प्रक्षेप्य का पथ परवलय है। :: x = (u cos θ)t और y = (u sin θ)t − ½gt²। t = x/(u cos θ) रखने पर: y = x tan θ − gx²/(2u² cos²θ), जो y = ax − bx² के रूप का परवलय है।
* Range at complementary angles || पूरक कोणों पर परास :: Equal for θ and 90° − θ, since sin 2θ is the same. || θ और 90° − θ के लिए बराबर, क्योंकि sin 2θ समान है।
* At the highest point || उच्चतम बिंदु पर :: Vertical velocity is zero; speed = u cos θ; acceleration still g downward. || ऊर्ध्वाधर वेग शून्य; चाल = u cos θ; त्वरण फिर भी g नीचे की ओर।
! Resolve the initial velocity first, write u_x and u_y, then treat each direction with its own equation. || पहले प्रारंभिक वेग को वियोजित करें, u_x और u_y लिखें, फिर हर दिशा का अलग समीकरण लगाएँ।
= Projectile || प्रक्षेप्य
| T = 2u sin θ / g
| H = u² sin²θ / 2g
| R = u² sin 2θ / g,  R_max = u²/g at 45°
| Horizontal projection from height h: t = √(2h/g),  R = u√(2h/g)
W4 A ball is thrown at 20 m/s at 30° to the horizontal. Find T, H and R (g = 10 m/s²). || एक गेंद 20 m/s से क्षैतिज से 30° पर फेंकी गई। T, H और R ज्ञात कीजिए (g = 10 m/s²)।
> T = 2 × 20 × sin 30° / 10 = 2 s || T = 2 × 20 × sin 30° / 10 = 2 s
> H = 400 × (1/4) / 20 = 5 m || H = 400 × (1/4) / 20 = 5 m
> R = 400 × sin 60° / 10 = 40 × 0.866 = 34.6 m || R = 400 × sin 60° / 10 = 40 × 0.866 = 34.6 m
=> T = 2 s, H = 5 m, R ≈ 34.6 m || T = 2 s, H = 5 m, R ≈ 34.6 m
Q5! Derive expressions for the time of flight, maximum height and horizontal range of a projectile. :: Vertical: u_y = u sin θ, acceleration −g. At the top v_y = 0 so t = u sin θ/g; total T = 2u sin θ/g. H from v² = u² − 2gH: H = u² sin²θ/2g. Horizontal velocity u cos θ is constant: R = u cos θ × T = u² sin 2θ/g. || प्रक्षेप्य के उड्डयन काल, अधिकतम ऊँचाई और क्षैतिज परास के व्यंजक व्युत्पन्न कीजिए। :: ऊर्ध्वाधर: u_y = u sin θ, त्वरण −g। शीर्ष पर v_y = 0 अतः t = u sin θ/g; कुल T = 2u sin θ/g। v² = u² − 2gH से H = u² sin²θ/2g। क्षैतिज वेग u cos θ स्थिर: R = u cos θ × T = u² sin 2θ/g।
Q3[4] Show that the maximum range is four times the maximum height reached in that case. :: At 45°, R = u²/g and H = u²(½)/2g = u²/4g, so R = 4H. || दिखाइए कि अधिकतम परास उस स्थिति में प्राप्त अधिकतम ऊँचाई का चार गुना है। :: 45° पर R = u²/g और H = u²(½)/2g = u²/4g, अतः R = 4H।
Q3[4] A stone is thrown horizontally at 15 m/s from a 45 m high cliff. Find the time to reach the ground and the distance from the foot of the cliff (g = 10 m/s²). :: t = √(2 × 45/10) = 3 s; x = 15 × 3 = 45 m. || 45 m ऊँची चट्टान से एक पत्थर 15 m/s से क्षैतिज फेंका गया। ज़मीन तक पहुँचने का समय और चट्टान के तल से दूरी ज्ञात कीजिए (g = 10 m/s²)। :: t = √(2 × 45/10) = 3 s; x = 15 × 3 = 45 m।
S3[4] For what angle is the range of a projectile equal to its maximum height? || किस कोण पर प्रक्षेप्य का परास उसकी अधिकतम ऊँचाई के बराबर होगा?
> u² sin 2θ/g = u² sin²θ/2g || u² sin 2θ/g = u² sin²θ/2g
> 2 sin θ cos θ = sin²θ/2, so tan θ = 4 || 2 sin θ cos θ = sin²θ/2, अतः tan θ = 4
=> θ = tan⁻¹(4) ≈ 76° || θ = tan⁻¹(4) ≈ 76°
U3[3] Two balls are projected at 30° and 60° with the same speed. Compare their ranges and maximum heights. :: Ranges equal; H₃₀ : H₆₀ = sin²30° : sin²60° = 1 : 3. :: Complementary angles give the same sin 2θ. || समान चाल से दो गेंदें 30° और 60° पर प्रक्षेपित की गईं। उनके परास और अधिकतम ऊँचाइयों की तुलना कीजिए। :: परास बराबर; H₃₀ : H₆₀ = sin²30° : sin²60° = 1 : 3। :: पूरक कोणों पर sin 2θ समान होता है।
M[5] The horizontal range is maximum when the angle of projection is || क्षैतिज परास अधिकतम होता है जब प्रक्षेपण कोण :: 45° || 45° ;; 30° || 30° ;; 60° || 60° ;; 90° || 90° :: sin 2θ = 1 at 45°. || 45° पर sin 2θ = 1।
M[4] At the highest point of the path, the velocity of a projectile is || पथ के उच्चतम बिंदु पर प्रक्षेप्य का वेग :: u cos θ, horizontal || u cos θ, क्षैतिज ;; zero || शून्य ;; u sin θ || u sin θ ;; u || u :: Only the vertical component becomes zero. || केवल ऊर्ध्वाधर घटक शून्य होता है।
M[3] The path of a projectile is a || प्रक्षेप्य का पथ है :: parabola || परवलय ;; circle || वृत्त ;; straight line || सरल रेखा ;; hyperbola || अतिपरवलय :: y = ax − bx². || y = ax − bx²।

# Friction and Circular Motion || घर्षण और वृत्तीय गति *4
- Static, limiting and kinetic friction; laws of friction || स्थैतिक, सीमांत और गतिज घर्षण; घर्षण के नियम
- Angle of friction and angle of repose || घर्षण कोण और विराम कोण
- Centripetal force; motion on a level and a banked road || अभिकेंद्र बल; समतल और ढलवाँ सड़क पर गति
? Why is it easier to pull a lawn roller than to push it? :: Pulling at an angle reduces the normal reaction (N = mg − F sin θ), so friction is less; pushing increases it (N = mg + F sin θ). || लॉन रोलर को धकेलने की अपेक्षा खींचना आसान क्यों है? :: कोण पर खींचने से अभिलंब प्रतिक्रिया घटती है (N = mg − F sin θ), अतः घर्षण कम; धकेलने से बढ़ती है (N = mg + F sin θ)।
* Limiting friction || सीमांत घर्षण :: f = μₛN, the maximum static friction. || f = μₛN, अधिकतम स्थैतिक घर्षण।
* Angle of repose || विराम कोण :: tan α = μₛ: the slope at which a body just begins to slide. || tan α = μₛ: वह ढलान जिस पर वस्तु फिसलना शुरू करती है।
* Banking of roads || सड़कों का ढलान :: Tilting the road makes a component of the normal reaction supply the centripetal force. || सड़क झुकाने से अभिलंब प्रतिक्रिया का एक घटक अभिकेंद्र बल देता है।
! Draw a free-body diagram with N, mg and f before writing equations; it is usually given a mark. || समीकरण लिखने से पहले N, mg और f सहित मुक्त-पिंड आरेख बनाएँ; इसका प्रायः एक अंक होता है।
= Friction and circular motion || घर्षण और वृत्तीय गति
| f_s ≤ μₛN,  f_k = μₖN
| F_c = mv²/r
| Level road: v_max = √(μrg)
| Banked road: v_max = √[rg(μ + tan θ)/(1 − μ tan θ)],  without friction v₀ = √(rg tan θ)
Q5! Derive the maximum safe speed of a vehicle on a banked road with friction. :: Forces: mg down, N normal to the road, friction f down the slope. Vertical: N cos θ = mg + f sin θ. Horizontal: N sin θ + f cos θ = mv²/r. With f = μN: v² = rg(sin θ + μ cos θ)/(cos θ − μ sin θ), so v_max = √[rg(μ + tan θ)/(1 − μ tan θ)]. With μ = 0, v₀ = √(rg tan θ). || घर्षण सहित ढलवाँ सड़क पर वाहन की अधिकतम सुरक्षित चाल व्युत्पन्न कीजिए। :: बल: mg नीचे, N सड़क के लंबवत, घर्षण f ढलान के नीचे। ऊर्ध्वाधर: N cos θ = mg + f sin θ। क्षैतिज: N sin θ + f cos θ = mv²/r। f = μN रखने पर: v² = rg(sin θ + μ cos θ)/(cos θ − μ sin θ), अतः v_max = √[rg(μ + tan θ)/(1 − μ tan θ)]। μ = 0 पर v₀ = √(rg tan θ)।
Q3[4] A car turns on a level road of radius 50 m with μ = 0.2. Find the maximum safe speed (g = 10 m/s²). :: v = √(μrg) = √(0.2 × 50 × 10) = √100 = 10 m/s. || एक कार 50 m त्रिज्या की समतल सड़क पर मुड़ती है, μ = 0.2। अधिकतम सुरक्षित चाल ज्ञात कीजिए (g = 10 m/s²)। :: v = √(μrg) = √(0.2 × 50 × 10) = √100 = 10 m/s।
Q2[4] State the laws of limiting friction. :: Limiting friction acts opposite to the impending motion; it is proportional to the normal reaction (f = μN); it does not depend on the area of contact; it depends on the nature of the surfaces. || सीमांत घर्षण के नियम लिखिए। :: सीमांत घर्षण संभावित गति के विपरीत कार्य करता है; यह अभिलंब प्रतिक्रिया के समानुपाती है (f = μN); संपर्क क्षेत्रफल पर निर्भर नहीं; पृष्ठों की प्रकृति पर निर्भर।
S3[4] A block of 2 kg rests on a rough horizontal surface (μₖ = 0.3). A 10 N horizontal force acts on it. Find its acceleration (g = 10 m/s²). || 2 kg का गुटका खुरदरी क्षैतिज सतह पर है (μₖ = 0.3)। उस पर 10 N क्षैतिज बल लगता है। त्वरण ज्ञात कीजिए (g = 10 m/s²)।
> Friction = μN = 0.3 × 2 × 10 = 6 N || घर्षण = μN = 0.3 × 2 × 10 = 6 N
> Net force = 10 − 6 = 4 N || परिणामी बल = 10 − 6 = 4 N
=> a = 4/2 = 2 m/s² || a = 4/2 = 2 m/s²
U2[3] Find the angle of banking for a curve of radius 40 m so that a car at 20 m/s needs no friction (g = 10 m/s²). :: tan θ = v²/rg = 400/400 = 1, θ = 45°. :: Use v₀ = √(rg tan θ). || 40 m त्रिज्या के मोड़ का ढलान कोण ज्ञात कीजिए ताकि 20 m/s की कार को घर्षण न चाहिए (g = 10 m/s²)। :: tan θ = v²/rg = 400/400 = 1, θ = 45°। :: v₀ = √(rg tan θ) लगाएँ।
M[4] The coefficient of friction μ equals tan of the || घर्षण गुणांक μ बराबर है tan के :: angle of repose || विराम कोण के ;; angle of banking || ढलान कोण के ;; angle of projection || प्रक्षेपण कोण के ;; critical angle || क्रांतिक कोण के :: tan α = μ. || tan α = μ।
M[4] Which is the largest? || कौन-सा सबसे बड़ा है? :: limiting friction || सीमांत घर्षण ;; kinetic friction || गतिज घर्षण ;; rolling friction || लोटनिक घर्षण ;; they are equal || सब बराबर :: Rolling < kinetic < limiting. || लोटनिक < गतिज < सीमांत।
M[3] The centripetal force on a body moving in a circle is || वृत्त में गतिमान वस्तु पर अभिकेंद्र बल है :: mv²/r || mv²/r ;; mv/r || mv/r ;; mr²/v || mr²/v ;; mvr || mvr :: Directed towards the centre. || केंद्र की ओर।

unit: Properties of matter || द्रव्य के गुण

# Viscosity and Surface Tension || श्यानता और पृष्ठ तनाव *4
- Viscosity, coefficient of viscosity and Stokes' law; terminal velocity || श्यानता, श्यानता गुणांक और स्टोक्स नियम; सीमांत वेग
- Streamline and turbulent flow; Reynolds number || धारारेखीय और विक्षुब्ध प्रवाह; रेनॉल्ड्स संख्या
- Surface tension, surface energy, excess pressure in drops and bubbles, capillary rise || पृष्ठ तनाव, पृष्ठ ऊर्जा, बूँदों और बुलबुलों में आधिक्य दाब, केशिका उन्नयन
? What is terminal velocity? :: The constant speed a body reaches falling through a fluid when the viscous force plus upthrust balances its weight. || सीमांत वेग क्या है? :: तरल में गिरती वस्तु द्वारा प्राप्त स्थिर चाल, जब श्यान बल और उत्प्लावन मिलकर भार को संतुलित कर दें।
* Stokes' law || स्टोक्स नियम :: F = 6πηrv for a small sphere. || छोटे गोले के लिए F = 6πηrv।
* Surface tension || पृष्ठ तनाव :: Force per unit length on a line in the surface: S = F/l (N m⁻¹). || पृष्ठ पर किसी रेखा की प्रति इकाई लंबाई पर बल: S = F/l (N m⁻¹)।
= Fluids || तरल
| v_t = 2r²(ρ − σ)g / 9η
| Excess pressure: drop 2S/r, soap bubble 4S/r
| Capillary rise h = 2S cos θ / (rρg)
| Reynolds number Re = ρvD/η
Q5! Derive the expression for terminal velocity of a sphere falling through a viscous liquid. :: Forces at terminal velocity: weight (4/3)πr³ρg down; upthrust (4/3)πr³σg up; viscous force 6πηrv up. Balance: (4/3)πr³(ρ − σ)g = 6πηrv_t, so v_t = 2r²(ρ − σ)g/9η. || श्यान द्रव में गिरते गोले के सीमांत वेग का व्यंजक व्युत्पन्न कीजिए। :: सीमांत वेग पर बल: भार (4/3)πr³ρg नीचे; उत्प्लावन (4/3)πr³σg ऊपर; श्यान बल 6πηrv ऊपर। संतुलन: (4/3)πr³(ρ − σ)g = 6πηrv_t, अतः v_t = 2r²(ρ − σ)g/9η।
Q3[4] Why are raindrops and small mercury drops spherical? :: Surface tension makes a liquid take the least surface area for its volume, and a sphere has the least area for a given volume. || वर्षा की बूँदें और पारे की छोटी बूँदें गोलाकार क्यों होती हैं? :: पृष्ठ तनाव द्रव को अपने आयतन के लिए न्यूनतम पृष्ठ क्षेत्रफल लेने को बाध्य करता है, और दिए आयतन के लिए गोले का क्षेत्रफल न्यूनतम है।
S3[4] Find the excess pressure inside a soap bubble of radius 2 cm (S = 0.03 N/m). || 2 cm त्रिज्या के साबुन के बुलबुले के भीतर आधिक्य दाब ज्ञात कीजिए (S = 0.03 N/m)।
> A bubble has two surfaces: ΔP = 4S/r || बुलबुले के दो पृष्ठ हैं: ΔP = 4S/r
> = 4 × 0.03 / 0.02 || = 4 × 0.03 / 0.02
=> 6 Pa || 6 Pa
U2[3] How does the viscosity of liquids and gases change with temperature? :: Liquids: decreases with temperature. Gases: increases with temperature. :: Think of cohesion in liquids and molecular collisions in gases. || ताप के साथ द्रवों और गैसों की श्यानता कैसे बदलती है? :: द्रव: ताप बढ़ने पर घटती है। गैस: ताप बढ़ने पर बढ़ती है। :: द्रवों में संसंजन और गैसों में आणविक टक्करों के बारे में सोचें।
M[4] The SI unit of coefficient of viscosity is || श्यानता गुणांक का SI मात्रक है :: Pa s || Pa s ;; N m⁻¹ || N m⁻¹ ;; N m || N m ;; kg m⁻³ || kg m⁻³ :: Also called poiseuille. || इसे पॉइज़ुली भी कहते हैं।
M[3] Excess pressure inside a liquid drop of radius r is || r त्रिज्या की द्रव बूँद के भीतर आधिक्य दाब है :: 2S/r || 2S/r ;; 4S/r || 4S/r ;; S/r || S/r ;; S/2r || S/2r :: A drop has one surface; a bubble has two. || बूँद का एक पृष्ठ; बुलबुले के दो।
`;
