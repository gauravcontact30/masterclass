import { facts } from "../facts";
import { imp, mcq, pack, solved, unsolved } from "../types";

/*
 * Class 9 Chemistry (2026-12-07): the chemistry chapters of Class 9 Science (NCERT, u c) and ICSE Chemistry (i).
 * The page splits chemistry into Organic and Inorganic by chapter name. Class 9 has no organic chapter in its
 * papers, so Organic Chemistry holds a short head start on carbon compounds for Class 10, and says so.
 */
const F = facts("ix-chemistry", `
# Matter in Our Surroundings
What is matter? | Anything that has mass and occupies space | Anything we can see; Only solids; Only living things
What are the three common states of matter? | Solid, liquid and gas | Hot, cold and warm; Metal, non-metal and gas; Atom, molecule and ion
Which state of matter has a definite shape and volume? | Solid | Liquid; Gas; Plasma
Which state of matter has a definite volume but no definite shape? | Liquid | Solid; Gas; All states
Why do gases diffuse faster than liquids? | Their particles move faster and have large spaces between them. | Gases are heavier; Gases have fixed shape; Gas particles do not move
What is the melting point of ice? | 0 °C (273 K) | 100 °C; −10 °C; 4 °C
What is the boiling point of water at sea level? | 100 °C (373 K) | 0 °C; 80 °C; 120 °C
Convert 25 °C to kelvin. | 298 K | 248 K; 273 K; 325 K | K = °C + 273.
Convert 373 K to degrees Celsius. | 100 °C | 0 °C; 273 °C; 646 °C
What is sublimation? | Change of a solid directly into a gas without becoming a liquid | Change of a liquid into a gas; Change of a gas into a liquid; Melting
Give an example of a substance that sublimes. | Camphor (also naphthalene, ammonium chloride, dry ice) | Common salt; Sugar; Water
What is latent heat of fusion? | Heat needed to change 1 kg of a solid into liquid at its melting point without change of temperature | Heat needed to boil 1 kg; Heat that raises temperature by 1 °C; Heat lost on freezing only
What is evaporation? | Change of a liquid into vapour at any temperature below its boiling point | Boiling; Melting; Condensation
Name two factors that increase the rate of evaporation. | Higher temperature, larger surface area, lower humidity and more wind | Lower temperature; Smaller surface area; Higher humidity
Why does evaporation cause cooling? | The particles that escape take latent heat from the remaining liquid and surroundings. | It adds heat; Air becomes heavier; It is a chemical change
Why do we wear cotton clothes in summer? | Cotton absorbs sweat, which evaporates and cools the body. | Cotton is warm; Cotton is waterproof; Cotton reflects light only
What is dry ice? | Solid carbon dioxide | Frozen water; Solid oxygen; Solid nitrogen
What happens to the boiling point when pressure is increased? | It rises | It falls; It stays the same; It becomes zero
# Is Matter Around Us Pure?
What is a pure substance? | A substance made of a single kind of particle, with fixed composition | A mixture of two substances; Any liquid; Any solid
What is a mixture? | Two or more substances mixed in any proportion, keeping their own properties | A single compound; An element; A chemical reaction
Is air a mixture or a compound? | A mixture | A compound; An element; A pure substance
Is water a mixture or a compound? | A compound | A mixture; An element; A colloid
What is a homogeneous mixture? | A mixture with uniform composition throughout | One with visible boundaries; A compound; An element
Give an example of a heterogeneous mixture. | Sand and water (also oil and water) | Salt solution; Air; Sugar solution
What is a solution? | A homogeneous mixture of two or more substances | A suspension; A colloid; A compound
What is the solute in salt water? | Salt | Water; Both; Neither
What is a saturated solution? | One that cannot dissolve any more solute at that temperature | One with no solute; One with only solvent; A boiling solution
Write the formula for the concentration of a solution by mass. | (Mass of solute ÷ mass of solution) × 100 | Mass of solvent ÷ mass of solute; Mass of solute × mass of solvent; Volume ÷ mass
What is a suspension? | A heterogeneous mixture in which solid particles are visible and settle down | A true solution; A colloid; A compound
What is a colloid? | A mixture with particles too small to see that do not settle, but scatter light | A true solution; A suspension; An element
What is the Tyndall effect? | Scattering of a beam of light by colloidal particles | Settling of particles; Boiling of a liquid; Melting of a solid
Give an example of a colloid. | Milk (also fog, smoke, butter, jelly) | Salt water; Sand in water; Air
How can camphor be separated from salt? | Sublimation | Filtration; Evaporation; Distillation
How are the coloured components of ink separated? | Chromatography | Filtration; Sublimation; Decantation
How can two miscible liquids with different boiling points be separated? | Fractional distillation | Filtration; Sublimation; Separating funnel
How can oil and water be separated? | Using a separating funnel | Filtration; Sublimation; Chromatography
How is cream separated from milk? | Centrifugation | Filtration; Distillation; Sublimation
Is rusting of iron a physical or chemical change? | Chemical change | Physical change; Neither; Both
Is melting of ice a physical or chemical change? | Physical change | Chemical change; Neither; Nuclear change
What is an alloy? | A homogeneous mixture of metals, or of a metal and a non-metal | A compound of metals; A pure metal; A non-metal
# Atoms and Molecules
State the law of conservation of mass. | Mass can neither be created nor destroyed in a chemical reaction. | Mass always increases; Mass is lost as heat; Mass depends on volume
State the law of constant proportions. | A compound always contains the same elements in the same proportion by mass. | Elements combine in any ratio; Mass is always conserved; Gases combine in simple volumes
Who proposed the atomic theory of matter? | John Dalton | J. J. Thomson; Rutherford; Niels Bohr
What is an atom? | The smallest particle of an element that takes part in a chemical reaction | The smallest particle of a compound; A group of molecules; An ion
What is a molecule? | The smallest particle of a substance that can exist independently | A charged atom; A part of an atom; A mixture
What is the atomicity of ozone (O₃)? | 3 | 2; 1; 4
What is one atomic mass unit (u)? | One-twelfth of the mass of a carbon-12 atom | The mass of one hydrogen atom exactly; One gram; The mass of a proton exactly
What is the value of Avogadro's number? | 6.022 × 10²³ | 6.022 × 10²²; 3 × 10⁸; 1.6 × 10⁻¹⁹
What is a mole? | The amount of substance containing 6.022 × 10²³ particles | One gram of any substance; One litre of gas; One atom
What is the molecular mass of water (H₂O)? | 18 u | 16 u; 10 u; 20 u
What is the molecular mass of carbon dioxide (CO₂)? | 44 u | 28 u; 32 u; 22 u
What is the molar mass of NaCl? | 58.5 g/mol | 23 g/mol; 35.5 g/mol; 60 g/mol
How many moles are there in 36 g of water? | 2 mol | 1 mol; 18 mol; 0.5 mol | n = 36/18 = 2.
What is the valency of oxygen? | 2 | 1; 3; 4
What is the formula of aluminium oxide? | Al₂O₃ | AlO; Al₃O₂; AlO₃ | Al³⁺ and O²⁻ criss-cross to Al₂O₃.
What is the formula of calcium chloride? | CaCl₂ | CaCl; Ca₂Cl; CaCl₃
What is a polyatomic ion? | A group of atoms carrying a charge, such as SO₄²⁻ | A single charged atom; A neutral molecule; A metal atom
What is the charge on a sulphate ion? | 2− | 1−; 3−; 2+
# Structure of the Atom
Who discovered the electron? | J. J. Thomson | Rutherford; Chadwick; Goldstein
Who discovered the neutron? | James Chadwick | Thomson; Rutherford; Bohr
Who discovered the nucleus? | Ernest Rutherford | Thomson; Dalton; Chadwick
What did Rutherford's alpha-scattering experiment show? | Most of the atom is empty space with a small, dense, positive nucleus. | Electrons are inside the nucleus; The atom is solid; Atoms have no charge
What is the charge on a proton? | +1 (positive) | −1; 0; +2
What is the atomic number? | The number of protons in an atom | The number of neutrons; Protons plus neutrons; The number of shells
What is the mass number? | The number of protons plus neutrons | The number of protons only; The number of electrons; The number of shells
How many neutrons does ²³Na (Z = 11) have? | 12 | 11; 23; 34 | n = 23 − 11 = 12.
What is the maximum number of electrons in the M shell? | 18 | 8; 2; 32 | 2n² with n = 3.
What is the electronic configuration of sodium (Z = 11)? | 2, 8, 1 | 2, 9; 2, 8, 2; 8, 2, 1
What is the electronic configuration of chlorine (Z = 17)? | 2, 8, 7 | 2, 7, 8; 2, 8, 8; 2, 8, 6
What are valence electrons? | Electrons in the outermost shell | Electrons in the first shell; Protons in the nucleus; Neutrons
What are isotopes? | Atoms of the same element with the same atomic number but different mass numbers | Atoms with the same mass number and different atomic numbers; Different elements; Ions of an element
What are isobars? | Atoms of different elements with the same mass number | Atoms with the same atomic number; Isotopes; Ions
Give a use of an isotope of cobalt. | Treatment of cancer | Fuel in cars; Making glass; Purifying water
Give a use of an isotope of iodine. | Treatment of goitre | Making steel; Cancer of bones only; Nuclear fuel
Which isotope of uranium is used as nuclear fuel? | Uranium-235 | Uranium-238; Uranium-234; Uranium-230
# Language of Chemistry @i
What is valency? | The combining capacity of an element | The number of neutrons; The mass of an atom; The number of shells
What is a radical? | An atom or group of atoms carrying a charge that behaves as a unit | A neutral molecule; A gas; A noble gas
What is the formula of the ammonium radical? | NH₄⁺ | NH₃; NO₃⁻; NH₂⁻
What is the formula of the nitrate radical? | NO₃⁻ | NO₂⁻; NH₄⁺; N₂O
What does a balanced equation obey? | The law of conservation of mass | The law of constant proportions only; Boyle's law; Ohm's law
Balance: H₂ + O₂ → H₂O. | 2H₂ + O₂ → 2H₂O | H₂ + O₂ → H₂O₂; H₂ + 2O₂ → H₂O; 2H₂ + 2O₂ → 2H₂O
# Chemical Changes and Reactions @i
What is a combination reaction? | Two or more substances combine to form one product | One substance breaks into two; One element replaces another; Ions exchange partners
What is an endothermic reaction? | A reaction that absorbs heat | A reaction that gives out heat; A reaction with no energy change; A fast reaction
What is an exothermic reaction? | A reaction that releases heat | A reaction that absorbs heat; A slow reaction; A physical change
Is the burning of coal endothermic or exothermic? | Exothermic | Endothermic; Neither; A physical change
# Water @i
Why is water called the universal solvent? | It dissolves more substances than any other liquid. | It dissolves everything; It is found everywhere; It has no colour
What causes temporary hardness of water? | Bicarbonates of calcium and magnesium | Chlorides of sodium; Sulphates of calcium only; Dissolved oxygen
How is temporary hardness removed? | By boiling (or Clark's method, adding slaked lime) | By filtration; By adding salt; By freezing
What is water of crystallisation? | A fixed number of water molecules in the crystal of a salt | Water used to wash crystals; Water absorbed from air; Water in a solution
What is a deliquescent substance? | One that absorbs moisture from the air and dissolves in it | One that loses water to air; One that does not absorb water; A drying agent that stays solid
# The Periodic Table @i
State the modern periodic law. | The properties of elements are a periodic function of their atomic numbers. | Of their atomic masses; Of their densities; Of their valencies only
How many groups and periods does the modern periodic table have? | 18 groups and 7 periods | 7 groups and 18 periods; 8 groups and 7 periods; 16 groups and 8 periods
What was Mendeleev's periodic law based on? | Atomic mass | Atomic number; Valency; Density
What are Dobereiner's triads? | Groups of three elements where the middle one's atomic mass is about the average of the other two | Groups of eight elements; Noble gases; Metals only
How does atomic size change across a period from left to right? | It decreases | It increases; It stays the same; It doubles
# Study of the First Element: Hydrogen @i
Why is hydrogen's position in the periodic table called anomalous? | It resembles both alkali metals and halogens. | It is a metal; It has no electrons; It is a noble gas
How is hydrogen prepared in the laboratory? | Granulated zinc with dilute hydrochloric or sulphuric acid | Heating water; Electrolysis of salt; Burning carbon
Why is hydrogen collected by downward displacement of water? | It is insoluble in water and lighter than air. | It is heavier than air; It dissolves in water; It is coloured
# Study of Gas Laws @i
State Boyle's law. | At constant temperature, the volume of a gas is inversely proportional to its pressure. | Volume is proportional to temperature; Pressure is proportional to temperature; Volume is constant
State Charles's law. | At constant pressure, the volume of a gas is directly proportional to its absolute temperature. | Volume is inversely proportional to pressure; Pressure is constant; Volume is constant
What is STP? | 0 °C (273 K) and 1 atm (760 mm of Hg) | 25 °C and 1 atm; 100 °C and 1 atm; 0 °C and 2 atm
What is absolute zero? | 0 K, or −273 °C | 0 °C; −100 °C; 273 °C
# Atmospheric Pollution @i
Which gases cause acid rain? | Sulphur dioxide and nitrogen oxides | Oxygen and nitrogen; Carbon monoxide only; Helium and neon
Which compounds deplete the ozone layer? | Chlorofluorocarbons (CFCs) | Oxygen; Water vapour; Nitrogen
# Organic Chemistry: A Head Start
Why are carbon compounds called organic compounds? | They were first obtained from living things. | They contain only oxygen; They are always gases; They come from rocks
What is the valency of carbon? | 4 | 2; 3; 1
What is catenation? | The ability of carbon atoms to link with each other in long chains and rings | Burning of carbon; Rusting; Melting of carbon
Name the three crystalline allotropes of carbon. | Diamond, graphite and fullerene | Coal, coke and charcoal; Diamond, coal and soot; Graphite, oil and gas
Why is graphite a good conductor of electricity? | Each carbon is bonded to three others, leaving a free electron to move. | It is a metal; It has ions; It is hard
Why is diamond very hard? | Each carbon is bonded to four others in a rigid three-dimensional network. | It is a metal; It has free electrons; It is made of layers
What type of bond does carbon usually form? | Covalent bonds | Ionic bonds; Metallic bonds; Hydrogen bonds
# Hydrocarbons: A First Look
What is a hydrocarbon? | A compound of carbon and hydrogen only | A compound of carbon and oxygen; Any fuel; A compound of hydrogen and oxygen
What are saturated hydrocarbons called? | Alkanes | Alkenes; Alkynes; Arenes
What is the general formula of alkanes? | CₙH₂ₙ₊₂ | CₙH₂ₙ; CₙH₂ₙ₋₂; CₙHₙ
What is the simplest hydrocarbon? | Methane, CH₄ | Ethane; Ethene; Benzene
What is the main gas in CNG and biogas? | Methane | Ethane; Butane; Hydrogen
What is the main component of LPG? | Butane | Methane; Ethanol; Hydrogen
What is the molecular formula of propane? | C₃H₈ | C₃H₆; C₂H₆; C₄H₁₀
What is the chemical name of the alcohol in medicines and sanitisers? | Ethanol | Methanol; Methane; Ethanoic acid
What is vinegar? | A 5–8% solution of ethanoic (acetic) acid in water | Pure ethanol; A salt solution; A sugar solution
`);

const items = [
  imp("Matter in Our Surroundings", 5, "Why does a desert cooler cool better on a hot, dry day?", "Evaporation is faster when it is hot and the air is dry, and evaporation causes cooling.", ["// A cooler cools by evaporating water", "Evaporation takes latent heat from the air passing through the pads", "// On a hot, dry day", "Higher temperature and lower humidity increase the rate of evaporation", "∴ More heat is taken away and the air is cooled more"], 3),
  imp("Is Matter Around Us Pure?", 5, "Distinguish between a true solution, a colloid and a suspension.", "Particle size and behaviour: solution < 1 nm, colloid 1–1000 nm, suspension > 1000 nm.", ["// True solution", "Particles < 1 nm, homogeneous, do not settle, no Tyndall effect, pass through filter paper", "// Colloid", "Particles 1–1000 nm, appear homogeneous, do not settle, show the Tyndall effect", "// Suspension", "Particles > 1000 nm, heterogeneous, settle down, can be filtered", "∴ Example: salt water, milk and muddy water"], 5),
  imp("Atoms and Molecules", 5, "State the law of conservation of mass and the law of constant proportions with an example.", "Mass is conserved in reactions; a compound has a fixed ratio of elements by mass.", ["// Law of conservation of mass (Lavoisier)", "Mass can neither be created nor destroyed in a chemical reaction", "Example: 2H₂ (4 g) + O₂ (32 g) → 2H₂O (36 g)", "// Law of constant proportions (Proust)", "A compound always contains the same elements in the same ratio by mass", "∴ Water always has hydrogen : oxygen = 1 : 8 by mass"], 3),
  imp("Structure of the Atom", 5, "Describe Rutherford's alpha-scattering experiment and its conclusions.", "The atom has a tiny, dense, positive nucleus; most of it is empty space.", ["// Experiment: fast alpha particles were fired at a very thin gold foil", "Most passed straight through", "A few were deflected by small angles", "Very few (about 1 in 12 000) bounced back", "// Conclusions", "Most of the atom is empty space", "The positive charge and nearly all the mass are in a very small nucleus", "∴ Electrons revolve around the nucleus"], 5),
  imp("Structure of the Atom", 4, "What are the limitations of Rutherford's model of the atom?", "A revolving electron should radiate energy and fall into the nucleus, so the atom would be unstable.", ["// Charged particles in circular motion radiate energy", "The electron would lose energy and spiral into the nucleus", "The atom would collapse", "∴ But atoms are stable, so the model is incomplete; Bohr's model fixed this"], 3),
  imp("Structure of the Atom", 4, "State the postulates of Bohr's model of the atom.", "Electrons move in fixed orbits (shells) without radiating energy.", ["// Postulates", "Electrons revolve only in certain discrete orbits called shells or energy levels", "While in these orbits, electrons do not radiate energy", "The shells are K, L, M, N… (n = 1, 2, 3, 4…)", "∴ Energy is absorbed or emitted only when an electron jumps between shells"], 3),
  solved("Atoms and Molecules", "Find the number of molecules in 4.4 g of CO₂.", "6.022 × 10²² molecules", ["// Molar mass of CO₂ = 12 + 2 × 16 = 44 g/mol", "n = 4.4 / 44 = 0.1 mol", "// Multiply by Avogadro's number", "N = 0.1 × 6.022 × 10²³", "∴ N = 6.022 × 10²² molecules"], 3),
  solved("Is Matter Around Us Pure?", "A solution contains 40 g of common salt in 320 g of water. Find its concentration by mass.", "11.1%", ["// Mass of solution = solute + solvent", "40 + 320 = 360 g", "Concentration = (40 / 360) × 100", "∴ ≈ 11.1% by mass"], 2),
  solved("Structure of the Atom", "The average atomic mass of chlorine is 35.5 u. Chlorine has isotopes ³⁵Cl and ³⁷Cl. Find their percentage abundance.", "³⁵Cl 75%, ³⁷Cl 25%", ["// Let ³⁵Cl be x% and ³⁷Cl be (100 − x)%", "35x/100 + 37(100 − x)/100 = 35.5", "35x + 3700 − 37x = 3550", "2x = 150, x = 75", "∴ ³⁵Cl = 75%, ³⁷Cl = 25%"], 3),
  solved("Study of Gas Laws", "A gas occupies 500 cm³ at 760 mm of Hg. Find its volume at 380 mm of Hg at the same temperature.", "1000 cm³", ["// Boyle's law: P₁V₁ = P₂V₂", "760 × 500 = 380 × V₂", "V₂ = 380000 / 380", "∴ V₂ = 1000 cm³"], 3, "i"),
  unsolved("Organic Chemistry: A Head Start", "Draw the electron-dot structure of methane and say why carbon forms covalent bonds.", "Carbon shares its four valence electrons with four hydrogen atoms, forming four single covalent bonds.", "Gaining or losing four electrons needs too much energy, so carbon shares.", 3),
  unsolved("Hydrocarbons: A First Look", "Write the names and molecular formulae of the first four alkanes.", "Methane CH₄, ethane C₂H₆, propane C₃H₈, butane C₄H₁₀.", "Use CₙH₂ₙ₊₂ with n = 1 to 4.", 2),
];
const mcqs = [
  mcq("Atoms and Molecules", "The mass of 0.5 mole of nitrogen gas (N₂) is", ["7 g", "14 g", "28 g", "56 g"], 1, "Molar mass of N₂ = 28 g/mol; 0.5 × 28 = 14 g."),
  mcq("Structure of the Atom", "An atom has 2, 8, 6 electrons. Its valency is", ["6", "2", "8", "4"], 1, "It needs two electrons to complete its octet."),
  mcq("Matter in Our Surroundings", "Which of these has the highest rate of diffusion?", ["Iron", "Water", "Ammonia gas", "Ice"], 2, "Gas particles move fastest and have the most space between them."),
];
const sheets = [
  { title: "atoms.and.moles", lines: ["// Temperature", "K = °C + 273", "// Concentration", "% by mass = mass of solute / mass of solution × 100", "// The mole", "n = mass / molar mass", "N = n × 6.022 × 10²³", "// Atom", "Mass number A = protons + neutrons", "neutrons = A − Z", "Maximum electrons in shell n = 2n²", "K 2, L 8, M 18 (8 is enough up to Z = 20)", "// Gas laws (ICSE)", "Boyle: P₁V₁ = P₂V₂; Charles: V₁/T₁ = V₂/T₂", "Gas equation: P₁V₁/T₁ = P₂V₂/T₂"] },
  { title: "valency.table", lines: ["// Valency 1", "H⁺, Na⁺, K⁺, Ag⁺, NH₄⁺ | Cl⁻, Br⁻, OH⁻, NO₃⁻, HCO₃⁻", "// Valency 2", "Mg²⁺, Ca²⁺, Zn²⁺, Cu²⁺, Fe²⁺ | O²⁻, S²⁻, SO₄²⁻, CO₃²⁻", "// Valency 3", "Al³⁺, Fe³⁺ | N³⁻, PO₄³⁻", "// Criss-cross", "Al³⁺ + O²⁻ → Al₂O₃; Ca²⁺ + Cl⁻ → CaCl₂"] },
  { title: "organic.head.start", lines: ["// Carbon", "valency 4, forms covalent bonds, shows catenation", "Allotropes: diamond, graphite, fullerene (C₆₀)", "// Alkanes CₙH₂ₙ₊₂", "CH₄ methane, C₂H₆ ethane, C₃H₈ propane, C₄H₁₀ butane", "C₅H₁₂ pentane, C₆H₁₄ hexane, C₇H₁₆ heptane, C₈H₁₈ octane", "// Everyday compounds", "CNG and biogas: methane; LPG: butane", "Ethanol C₂H₅OH; vinegar: 5–8% ethanoic acid CH₃COOH"] },
];

export const quick = F.quick;
export default pack("ix-chemistry", [...items, ...F.items], [...mcqs, ...F.mcqs], sheets);
