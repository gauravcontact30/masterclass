import { facts } from "../facts";
import { imp, mcq, pack, solved, unsolved } from "../types";

/*
 * Class 11 Chemistry (2026-12-07): NCERT for UP Board and CBSE, and ISC Class 11. Chapters NCERT dropped in 2023
 * (States of Matter, Hydrogen, the s- and p-Block Elements) are still set by UP Board and ISC: tagged u i.
 * The page splits chemistry into Organic (Basic Principles, Hydrocarbons) and Inorganic (the rest) by chapter name.
 */
const F = facts("xi-chemistry", `
# Some Basic Concepts of Chemistry
State the law of multiple proportions. | When two elements form more than one compound, the masses of one that combine with a fixed mass of the other are in a simple whole-number ratio. | Mass is conserved; A compound has fixed composition; Gases combine in simple volumes
State Gay-Lussac's law of gaseous volumes. | Gases combine in simple whole-number ratios by volume at the same temperature and pressure. | Mass ratios are simple; Pressure is constant; Volume is proportional to temperature
State Avogadro's law. | Equal volumes of all gases at the same temperature and pressure contain equal numbers of molecules. | Equal masses contain equal molecules; Volume is inversely proportional to pressure; Gases are compressible
What is the molar volume of an ideal gas at STP (273 K, 1 bar)? | 22.7 L | 22.4 L at 1 bar; 11.2 L; 24.8 L
What is molarity? | Moles of solute per litre of solution | Moles of solute per kg of solvent; Grams per litre; Moles of solvent per litre
What is molality? | Moles of solute per kilogram of solvent | Moles per litre of solution; Grams per kg; Mole fraction
Does molality change with temperature? | No, because it depends on mass, not volume | Yes; Only above 100 °C; Only for gases
What is the empirical formula of glucose (C₆H₁₂O₆)? | CH₂O | C₆H₁₂O₆; C₂H₄O₂; CHO
What is a limiting reagent? | The reactant that is used up first and limits the amount of product | The reactant in excess; A catalyst; The product
What is the mass percent of hydrogen in water? | About 11.1% | 88.9%; 2%; 18%
How many significant figures are in 6.022 × 10²³? | 4 | 3; 23; 26
What is the SI unit of the amount of substance? | Mole | Gram; Litre; Kilogram
# Structure of Atom
Who proposed the planetary model of the hydrogen atom with quantised orbits? | Niels Bohr | Rutherford; Thomson; Schrödinger
Write the energy of an electron in the nth orbit of hydrogen. | Eₙ = −13.6/n² eV | Eₙ = 13.6n² eV; Eₙ = −13.6n eV; Eₙ = −13.6/n eV
What is the radius of the first Bohr orbit of hydrogen? | 0.529 Å (52.9 pm) | 1 Å; 0.0529 Å; 5.29 Å
State de Broglie's relation. | λ = h/mv | λ = mv/h; λ = hmv; λ = h/m
State Heisenberg's uncertainty principle. | Δx × Δp ≥ h/4π | Δx × Δp = 0; Δx + Δp ≥ h; Δx = Δp
What does the principal quantum number tell? | The shell and the main energy level | The shape of the orbital; The orientation; The spin
What does the azimuthal quantum number l tell? | The subshell and the shape of the orbital | The shell; The orientation; The spin
What are the possible values of the spin quantum number? | +½ and −½ | 0 and 1; +1 and −1; 1, 2, 3
How many orbitals are in a d subshell? | 5 | 3; 7; 1
What is the shape of a p orbital? | Dumb-bell | Spherical; Double dumb-bell; Ring
State the Pauli exclusion principle. | No two electrons in an atom can have all four quantum numbers the same. | Electrons fill the lowest energy first; Electrons pair only after each orbital has one; Energy is quantised
State Hund's rule. | Electrons occupy degenerate orbitals singly with parallel spins before pairing. | Two electrons per orbital; Lowest energy first; No two electrons alike
Write the electronic configuration of chromium (Z = 24). | [Ar] 3d⁵ 4s¹ | [Ar] 3d⁴ 4s²; [Ar] 3d⁶; [Ar] 4s² 3d⁴
Write the electronic configuration of copper (Z = 29). | [Ar] 3d¹⁰ 4s¹ | [Ar] 3d⁹ 4s²; [Ar] 3d¹¹; [Ar] 4s² 3d⁹
Which series of the hydrogen spectrum lies in the visible region? | Balmer series | Lyman series; Paschen series; Brackett series
What is the maximum number of electrons in a shell with n = 3? | 18 | 8; 9; 32
# Classification of Elements and Periodicity
How does atomic radius change down a group? | It increases | It decreases; It stays the same; It becomes zero
Which element has the highest electronegativity? | Fluorine | Oxygen; Chlorine; Caesium
Which element has the highest first ionisation enthalpy? | Helium | Hydrogen; Fluorine; Neon
Which has the most negative electron gain enthalpy? | Chlorine | Fluorine; Oxygen; Iodine
Why is the first ionisation enthalpy of nitrogen higher than that of oxygen? | Nitrogen's half-filled 2p subshell is extra stable. | Nitrogen is larger; Oxygen has fewer electrons; Oxygen is a metal
Which block are the transition elements in? | d-block | s-block; p-block; f-block
What are isoelectronic species? | Atoms or ions with the same number of electrons | Same number of protons; Same mass number; Same number of neutrons
Arrange Na⁺, Mg²⁺ and Al³⁺ in increasing size. | Al³⁺ < Mg²⁺ < Na⁺ | Na⁺ < Mg²⁺ < Al³⁺; Mg²⁺ < Al³⁺ < Na⁺; All are equal
How does metallic character change across a period? | It decreases | It increases; It stays the same; It doubles
What is the IUPAC name of element 104? | Rutherfordium (temporary name Unnilquadium) | Dubnium; Seaborgium; Bohrium
# Chemical Bonding and Molecular Structure
What is the shape of methane (CH₄)? | Tetrahedral | Square planar; Trigonal planar; Linear
What is the shape of ammonia (NH₃)? | Trigonal pyramidal | Trigonal planar; Tetrahedral; T-shaped
What is the shape of water (H₂O)? | Bent (V-shaped) | Linear; Tetrahedral; Trigonal planar
What is the bond angle in water? | About 104.5° | 109.5°; 120°; 180°
What is the shape of BF₃? | Trigonal planar | Pyramidal; Tetrahedral; Linear
What is the shape of SF₆? | Octahedral | Square pyramidal; Trigonal bipyramidal; Tetrahedral
What is the hybridisation of carbon in ethyne (C₂H₂)? | sp | sp²; sp³; dsp²
What is the hybridisation of carbon in ethene (C₂H₄)? | sp² | sp; sp³; sp³d
What is the hybridisation of phosphorus in PCl₅? | sp³d | sp³; sp³d²; dsp²
What is the bond order of O₂? | 2 | 1; 3; 2.5
Why is O₂ paramagnetic? | It has two unpaired electrons in π* orbitals | All electrons are paired; It has a triple bond; It is a metal
What is the bond order of N₂? | 3 | 2; 1; 2.5
Which molecule has a zero dipole moment: H₂O, NH₃, CO₂ or HCl? | CO₂ | H₂O; NH₃; HCl
What is a hydrogen bond? | A weak attraction between H bonded to F, O or N and another electronegative atom | A covalent bond; An ionic bond; A metallic bond
Write the formula for bond order. | ½(bonding electrons − antibonding electrons) | Bonding + antibonding; Bonding × antibonding; Antibonding − bonding
# States of Matter: Gases and Liquids @ui
State Boyle's law. | At constant temperature, PV = constant. | V/T = constant; P/T = constant; PV = nRT always
State Charles's law. | At constant pressure, V/T = constant. | PV = constant; P/T = constant; V = constant
State Dalton's law of partial pressures. | The total pressure of a mixture of non-reacting gases is the sum of their partial pressures. | Pressure equals volume; Gases do not mix; Pressure is constant
Write the ideal gas equation. | PV = nRT | PV = RT/n; P = nRTV; PV = n/RT
When do real gases behave most like ideal gases? | At low pressure and high temperature | At high pressure and low temperature; At high pressure only; At low temperature only
What is the compressibility factor Z for an ideal gas? | 1 | 0; Greater than 1; Less than 1
# Thermodynamics
Is enthalpy a state function or a path function? | A state function | A path function; Neither; Both
Is work a state function? | No, it is a path function | Yes; Only at constant pressure; Only for gases
Write the relation between ΔH and ΔU. | ΔH = ΔU + Δn_g RT | ΔH = ΔU − PV; ΔH = ΔU; ΔH = ΔU × RT
What is the sign of ΔH for an exothermic reaction? | Negative | Positive; Zero; Always 1
State Hess's law. | The enthalpy change of a reaction is the same whether it takes place in one step or several. | Entropy always increases; Energy is conserved only in one step; Heat flows from hot to cold
Write the Gibbs energy equation. | ΔG = ΔH − TΔS | ΔG = ΔH + TΔS; ΔG = TΔS − ΔH; ΔG = ΔH/T
When is a reaction spontaneous? | When ΔG is negative | When ΔG is positive; When ΔH is positive; When ΔS is negative always
What is the standard enthalpy of formation of an element in its standard state? | Zero | One; 298 kJ; Negative always
Is entropy higher for a gas or a solid of the same substance? | A gas | A solid; They are equal; It depends on colour
# Equilibrium
What is Kc? | The equilibrium constant in terms of molar concentrations | The rate constant; The ionic product of water; A catalyst
Write the relation between Kp and Kc. | Kp = Kc (RT)^Δn | Kp = Kc; Kp = Kc/RT; Kp = Kc × Δn
State Le Chatelier's principle. | A system at equilibrium shifts to undo the effect of a change in concentration, pressure or temperature. | Equilibrium never changes; A catalyst shifts equilibrium; Pressure has no effect
Does a catalyst change the equilibrium constant? | No: it only helps equilibrium to be reached faster. | Yes, it increases K; Yes, it decreases K; It stops the reaction
In N₂ + 3H₂ ⇌ 2NH₃, what does raising the pressure do? | It shifts equilibrium forward, towards fewer gas moles (more NH₃) | It shifts it backward; It has no effect; It stops the reaction
What is the ionic product of water at 298 K? | Kw = 1 × 10⁻¹⁴ | 1 × 10⁻⁷; 1 × 10⁻¹⁰; 14
Define pH. | pH = −log[H⁺] | pH = log[H⁺]; pH = −log[OH⁻]; pH = [H⁺]
What is pH + pOH at 298 K? | 14 | 7; 0; 10
What is a buffer solution? | A solution that resists change in pH on adding a little acid or base | A strong acid; Pure water; A salt solution only
Give an example of an acidic buffer. | Acetic acid and sodium acetate | HCl and NaCl; NaOH and NaCl; NH₄OH and NH₄Cl
What is a Lewis acid? | An electron-pair acceptor | An electron-pair donor; A proton donor only; A hydroxide donor
What is the common ion effect? | Suppression of the ionisation of a weak electrolyte by adding a strong electrolyte with a common ion | Increase in ionisation; Hydrolysis; Buffer action only
# Redox Reactions
What is oxidation in terms of electrons? | Loss of electrons | Gain of electrons; Loss of protons; Gain of oxygen only
What is reduction in terms of oxidation number? | A decrease in oxidation number | An increase in oxidation number; No change; Loss of electrons
What is the oxidation number of Mn in KMnO₄? | +7 | +6; +5; +2
What is the oxidation number of Cr in K₂Cr₂O₇? | +6 | +7; +3; +12
What is the oxidation number of S in H₂SO₄? | +6 | +4; −2; +2
What is the oxidation number of oxygen in H₂O₂? | −1 | −2; +1; 0
What is the oxidation number of oxygen in OF₂? | +2 | −2; −1; 0
What is a disproportionation reaction? | A reaction in which the same element is both oxidised and reduced | A combination reaction; A neutralisation; A decomposition with no redox
What is an oxidising agent? | A substance that gains electrons and is itself reduced | One that loses electrons; A catalyst; An acid only
# Hydrogen @ui
What are the three isotopes of hydrogen? | Protium, deuterium and tritium | Proton, neutron and electron; H₂, H₂O and H₂O₂; Alpha, beta and gamma
Which isotope of hydrogen is radioactive? | Tritium | Protium; Deuterium; All of them
What is heavy water? | D₂O, used as a moderator in nuclear reactors | H₂O₂; Hard water; Water with salt
What is the structure of H₂O₂ called? | Open book (non-planar) | Linear; Planar; Tetrahedral
How is hydrogen peroxide stored? | In wax-lined plastic or dark bottles, away from light and dust | In glass bottles in the sun; In metal cans; Open to air
# The s-Block Elements @ui
Which alkali metal is the most reactive? | Caesium (francium is radioactive) | Lithium; Sodium; Potassium
Why are alkali metals kept in kerosene? | They react vigorously with air and water | They are light; They are toxic; They dissolve in water
What colour does sodium give in a flame test? | Golden yellow | Lilac; Crimson; Brick red
What colour does potassium give in a flame test? | Lilac (violet) | Golden yellow; Crimson red; Apple green
What is the formula of washing soda? | Na₂CO₃·10H₂O | NaHCO₃; Na₂CO₃; NaOH
What is the formula of baking soda? | NaHCO₃ | Na₂CO₃; NaOH; NaCl
What is plaster of Paris? | CaSO₄·½H₂O | CaSO₄·2H₂O; CaCO₃; Ca(OH)₂
Which process makes sodium carbonate? | The Solvay (ammonia-soda) process | Haber process; Contact process; Ostwald process
Which alkaline earth metal shows a diagonal relationship with aluminium? | Beryllium | Magnesium; Calcium; Barium
# The p-Block Elements @ui
What is the formula of borax? | Na₂B₄O₇·10H₂O | H₃BO₃; B₂H₆; NaBO₂
Is boric acid a protonic acid? | No, it is a Lewis acid that accepts OH⁻ | Yes, a strong acid; Yes, a dibasic acid; It is a base
What is the structure of diborane (B₂H₆)? | Two 3-centre-2-electron (banana) bonds bridging the boron atoms | Ethane-like; Linear; Ionic
Which allotrope of carbon is C₆₀? | Buckminsterfullerene | Diamond; Graphite; Charcoal
What is the basic unit of silicates? | The SiO₄⁴⁻ tetrahedron | SiO₂ chains only; Si atoms; CO₃²⁻
What is the main use of zeolites? | As catalysts and water softeners | As fuels; As fertilisers; As explosives
What is dry ice? | Solid carbon dioxide | Frozen water; Solid nitrogen; Silica gel
# Organic Chemistry: Some Basic Principles
What is the IUPAC name of CH₃CH₂OH? | Ethanol | Methanol; Ethanal; Ethanoic acid
What is the IUPAC name of CH₃COCH₃? | Propanone | Propanal; Acetaldehyde; Ethanone
What is the IUPAC name of CH₃CHO? | Ethanal | Ethanol; Methanal; Propanal
What is the IUPAC name of HCOOH? | Methanoic acid | Ethanoic acid; Methanal; Formaldehyde
What is the hybridisation of each carbon in benzene? | sp² | sp³; sp; dsp²
Which isomerism do butane and 2-methylpropane show? | Chain isomerism | Position isomerism; Functional isomerism; Metamerism
Which isomerism do ethanol and methoxymethane show? | Functional group isomerism | Chain isomerism; Position isomerism; Optical isomerism
What is a carbocation? | A carbon species with a positive charge and six electrons | A negatively charged carbon; A neutral radical; A carbon with eight electrons
Arrange the stability of carbocations. | 3° > 2° > 1° > methyl | Methyl > 1° > 2° > 3°; 1° > 2° > 3°; All are equal
What is the inductive effect? | Permanent displacement of σ electrons along a chain due to an electronegative atom or group | Delocalisation of π electrons; Movement of a proton; A temporary effect only
What is hyperconjugation? | Delocalisation of σ electrons of a C–H bond into an adjacent π bond or empty p orbital | Hydrogen bonding; An inductive effect; Ionic bonding
What is an electrophile? | An electron-deficient species that seeks electrons | An electron-rich species; A neutral molecule always; A base
Give an example of a nucleophile. | OH⁻ (also CN⁻, NH₃, H₂O) | H⁺; NO₂⁺; BF₃
What does Lassaigne's test detect? | Nitrogen, sulphur and halogens in an organic compound | Carbon only; Oxygen; Metals
Which method purifies a liquid that decomposes at its boiling point? | Distillation under reduced pressure | Simple distillation; Sublimation; Crystallisation
Which method separates components that differ in adsorption? | Chromatography | Sublimation; Distillation; Filtration
# Hydrocarbons
What is the general formula of alkenes? | CₙH₂ₙ | CₙH₂ₙ₊₂; CₙH₂ₙ₋₂; CₙHₙ
What is the general formula of alkynes? | CₙH₂ₙ₋₂ | CₙH₂ₙ; CₙH₂ₙ₊₂; CₙHₙ
State Markovnikov's rule. | In addition of HX to an unsymmetrical alkene, the hydrogen goes to the carbon that already has more hydrogens. | Hydrogen goes to the carbon with fewer hydrogens; Halogen goes to the terminal carbon always; No addition occurs
What does the peroxide effect (Kharasch effect) give with HBr? | Anti-Markovnikov addition | Markovnikov addition; No reaction; Substitution
Which conformation of ethane is more stable? | Staggered | Eclipsed; Both equally; Neither
Which reaction makes alkanes from sodium salts of carboxylic acids by electrolysis? | Kolbe's electrolysis | Wurtz reaction; Friedel–Crafts reaction; Ozonolysis
Which reaction joins two alkyl halides with sodium? | Wurtz reaction | Kolbe's electrolysis; Sandmeyer reaction; Aldol condensation
What does Baeyer's reagent test for? | Unsaturation (C=C or C≡C) | Saturated alkanes; Alcohols; Halogens
Which reaction cleaves an alkene with ozone? | Ozonolysis | Hydrogenation; Hydration; Polymerisation
What does benzene undergo more readily: addition or electrophilic substitution? | Electrophilic substitution | Addition; Elimination; Nucleophilic substitution
State Hückel's rule for aromaticity. | A planar, cyclic, fully conjugated ring with (4n + 2) π electrons is aromatic. | 4n π electrons; Any ring is aromatic; Only six-membered rings
What is formed when benzene reacts with CH₃Cl and anhydrous AlCl₃? | Toluene (Friedel–Crafts alkylation) | Chlorobenzene; Phenol; Benzaldehyde
What is formed when ethyne is passed through red-hot iron tube? | Benzene | Ethane; Ethene; Methane
What is the major product of dehydrohalogenation of 2-bromobutane by alcoholic KOH? | But-2-ene (Saytzeff rule) | But-1-ene; Butane; Butan-2-ol
Which hydrocarbon has the most acidic hydrogen: ethane, ethene or ethyne? | Ethyne | Ethane; Ethene; All equally
`);

const items = [
  imp("Some Basic Concepts of Chemistry", 5, "A compound contains 4.07% hydrogen, 24.27% carbon and 71.65% chlorine. Its molar mass is 98.96 g. Find its empirical and molecular formulae.", "Empirical CH₂Cl, molecular C₂H₄Cl₂", ["// Moles of each element in 100 g", "H: 4.07/1.008 = 4.04, C: 24.27/12.01 = 2.02, Cl: 71.65/35.45 = 2.02", "// Divide by the smallest (2.02)", "H : C : Cl = 2 : 1 : 1, empirical formula CH₂Cl", "Empirical formula mass = 12 + 2 + 35.5 = 49.5", "n = 98.96 / 49.5 ≈ 2", "∴ Molecular formula C₂H₄Cl₂"], 5),
  imp("Structure of Atom", 5, "Calculate the energy and wavelength of the photon emitted when the electron in a hydrogen atom falls from n = 3 to n = 2.", "ΔE ≈ 1.89 eV, λ ≈ 656 nm (red, Balmer series)", ["// Eₙ = −13.6/n² eV", "E₃ = −13.6/9 = −1.51 eV, E₂ = −13.6/4 = −3.40 eV", "ΔE = E₃ − E₂ = 1.89 eV", "// λ = hc/E, with hc = 1240 eV nm", "λ = 1240 / 1.89", "∴ λ ≈ 656 nm"], 4),
  imp("Chemical Bonding and Molecular Structure", 5, "Draw the molecular orbital diagram of O₂ and use it to find its bond order and magnetic nature.", "Bond order 2; paramagnetic (two unpaired electrons).", ["// O₂ has 16 electrons", "σ1s² σ*1s² σ2s² σ*2s² σ2p_z² π2p_x² π2p_y² π*2p_x¹ π*2p_y¹", "Bonding electrons = 10, antibonding electrons = 6", "Bond order = ½(10 − 6) = 2", "// The two π* electrons are unpaired", "∴ O₂ is paramagnetic"], 5),
  imp("Thermodynamics", 5, "For a reaction ΔH = −10 kJ mol⁻¹ and ΔS = −20 J K⁻¹ mol⁻¹. Up to what temperature is it spontaneous?", "Below 500 K", ["// ΔG = ΔH − TΔS must be negative", "At equilibrium ΔG = 0: T = ΔH/ΔS", "T = (−10000)/(−20) = 500 K", "// ΔH < 0 and ΔS < 0: spontaneous at low temperature", "∴ Spontaneous below 500 K"], 3),
  imp("Equilibrium", 5, "Calculate the pH of 0.001 M HCl and of 0.001 M NaOH.", "HCl: pH 3; NaOH: pH 11", ["// HCl is a strong acid, fully ionised", "[H⁺] = 10⁻³ M, so pH = 3", "// NaOH is a strong base", "[OH⁻] = 10⁻³ M, pOH = 3", "∴ pH = 14 − 3 = 11"], 3),
  imp("Redox Reactions", 5, "Balance by the ion-electron method: MnO₄⁻ + Fe²⁺ → Mn²⁺ + Fe³⁺ (acidic medium).", "MnO₄⁻ + 5Fe²⁺ + 8H⁺ → Mn²⁺ + 5Fe³⁺ + 4H₂O", ["// Oxidation half: Fe²⁺ → Fe³⁺ + e⁻", "// Reduction half: MnO₄⁻ + 8H⁺ + 5e⁻ → Mn²⁺ + 4H₂O", "Multiply the oxidation half by 5", "5Fe²⁺ → 5Fe³⁺ + 5e⁻", "// Add the halves", "∴ MnO₄⁻ + 5Fe²⁺ + 8H⁺ → Mn²⁺ + 5Fe³⁺ + 4H₂O"], 3),
  imp("Organic Chemistry: Some Basic Principles", 5, "Explain the inductive effect, resonance and hyperconjugation with one example each.", "Three electronic effects that explain stability and reactivity.", ["// Inductive effect", "Shift of σ electrons towards an electronegative atom; −I of Cl makes ClCH₂COOH stronger than CH₃COOH", "// Resonance (mesomeric) effect", "Delocalisation of π electrons; the phenoxide ion is stabilised, so phenol is acidic", "// Hyperconjugation", "σ(C–H) electrons delocalise into an empty p orbital or π bond", "∴ (CH₃)₃C⁺ is more stable than CH₃⁺"], 5),
  imp("Hydrocarbons", 5, "Explain Markovnikov's rule and the peroxide effect with propene and HBr.", "Without peroxide: 2-bromopropane; with peroxide: 1-bromopropane.", ["// Markovnikov addition (ionic mechanism)", "H⁺ adds to CH₂ to give the more stable 2° carbocation CH₃C⁺HCH₃", "Br⁻ then adds: CH₃CHBrCH₃ (2-bromopropane)", "// Peroxide effect (free-radical mechanism)", "Br• adds to CH₂ to give the more stable 2° radical", "∴ Product: CH₃CH₂CH₂Br (1-bromopropane)"], 4),
  solved("Some Basic Concepts of Chemistry", "Find the molarity of a solution of 4 g NaOH in 250 mL of solution.", "0.4 M", ["// Moles of NaOH", "n = 4/40 = 0.1 mol", "// Volume in litres", "V = 0.25 L", "M = n/V = 0.1/0.25", "∴ M = 0.4 mol/L"], 2),
  solved("Equilibrium", "For N₂ + 3H₂ ⇌ 2NH₃, the equilibrium concentrations are [N₂] = 0.5 M, [H₂] = 1 M and [NH₃] = 1 M. Find Kc.", "Kc = 2", ["// Kc = [NH₃]² / ([N₂][H₂]³)", "Kc = 1² / (0.5 × 1³)", "∴ Kc = 2"], 2),
  unsolved("Thermodynamics", "Calculate ΔH for C(s) + 2H₂(g) → CH₄(g), given the enthalpies of combustion of C, H₂ and CH₄ as −393.5, −285.8 and −890.3 kJ mol⁻¹.", "−74.8 kJ mol⁻¹", "ΔH = ΔcH(C) + 2ΔcH(H₂) − ΔcH(CH₄).", 3),
  unsolved("Hydrocarbons", "Write the products of ozonolysis of but-2-ene.", "Two molecules of ethanal (CH₃CHO).", "Ozonolysis splits the C=C; each carbon becomes C=O.", 2),
];
const mcqs = [
  mcq("Structure of Atom", "The number of radial nodes in a 3s orbital is", ["0", "1", "2", "3"], 2, "Radial nodes = n − l − 1 = 3 − 0 − 1 = 2."),
  mcq("Equilibrium", "The pH of a 10⁻⁸ M HCl solution is closest to", ["8", "6.98", "7.5", "1"], 1, "The H⁺ from water (10⁻⁷ M) cannot be ignored, so the solution is slightly acidic, pH ≈ 6.98."),
  mcq("Organic Chemistry: Some Basic Principles", "The IUPAC name of CH₃CH(CH₃)CH₂CH₃ is", ["2-methylbutane", "3-methylbutane", "pentane", "2-ethylpropane"], 0, "The longest chain has four carbons with a methyl on C-2."),
];
const sheets = [
  { title: "physical.chemistry", lines: ["// Mole concept", "n = m/M = N/N_A = V/22.7 L (STP, 1 bar)", "Molarity = n/V(L), molality = n/kg of solvent", "// Atom", "Eₙ = −13.6/n² eV, rₙ = 0.529n² Å, λ = h/mv, ΔxΔp ≥ h/4π", "1/λ = R(1/n₁² − 1/n₂²), R = 1.097 × 10⁷ m⁻¹", "// Thermodynamics", "ΔU = q + w, ΔH = ΔU + Δn_gRT, ΔG = ΔH − TΔS", "// Equilibrium", "Kp = Kc(RT)^Δn, pH = −log[H⁺], pH + pOH = 14, Kw = 10⁻¹⁴", "// Gases (UP, ISC)", "PV = nRT, R = 8.314 J mol⁻¹ K⁻¹ = 0.0821 L atm mol⁻¹ K⁻¹"] },
  { title: "bonding.shapes", lines: ["// VSEPR (bond pairs + lone pairs)", "2 + 0 linear (BeCl₂, CO₂), 3 + 0 trigonal planar (BF₃)", "4 + 0 tetrahedral (CH₄), 3 + 1 pyramidal (NH₃), 2 + 2 bent (H₂O)", "5 + 0 trigonal bipyramidal (PCl₅), 6 + 0 octahedral (SF₆)", "// Hybridisation", "sp linear 180°, sp² trigonal 120°, sp³ tetrahedral 109.5°", "// MOT", "Bond order = ½(Nb − Na); O₂: 2, paramagnetic; N₂: 3"] },
  { title: "organic.reactions", lines: ["// Electronic effects", "Carbocation stability 3° > 2° > 1° > CH₃⁺", "// Alkanes", "Wurtz: 2RX + 2Na → R–R; Kolbe electrolysis: 2RCOONa → R–R", "// Alkenes", "HX: Markovnikov; HBr + peroxide: anti-Markovnikov", "Ozonolysis: C=C → two C=O; Baeyer's test: pink KMnO₄ decolourised", "// Alkynes", "3C₂H₂ → C₆H₆ (red-hot iron tube)", "// Benzene", "Electrophilic substitution: nitration, halogenation, sulphonation, Friedel–Crafts", "Aromatic: planar, cyclic, conjugated, (4n + 2) π electrons"] },
];

export const quick = F.quick;
export default pack("xi-chemistry", [...items, ...F.items], [...mcqs, ...F.mcqs], sheets);
