import type { BoardId, ClassId, PackSubject } from "./types";

/*
 * The syllabus of Class 9, Class 11 and Commerce (all four classes), added 2026-12-07, chapter by chapter with our
 * three study points per chapter. Class 10 and 12 Maths, Science and English read theirs from the Streams playlists
 * (lib/streams-exams.ts); these have no playlist yet, so the Board Exam Lab's Syllabus tab reads this file instead.
 * The question packs (lib/board-exams/classes) use the same chapter names.
 * Board letters: u = UP Board, c = CBSE, i = ICSE / ISC. No letters: all three boards.
 */
export type SyllabusEntry = readonly [chapter: string, points: readonly [string, string, string], boards?: string];
export type SyllabusUnit = { title: string; level: "Beginner" | "Intermediate" | "Advanced" | "All levels"; summary: string; chapters: readonly SyllabusEntry[] };

const LETTER: Record<BoardId, string> = { up: "u", cbse: "c", icse: "i" };
export const onBoard = (entry: SyllabusEntry, board: BoardId) => !entry[2] || entry[2].includes(LETTER[board]);

export const SYLLABUS: Partial<Record<`${ClassId}-${PackSubject}`, readonly SyllabusUnit[]>> = {
  /* ---------------- Class 9 ---------------- */
  "9-math": [
    { title: "Number and algebra", level: "Beginner", summary: "Real numbers, exponents, polynomials and linear equations.", chapters: [
      ["Number Systems", ["Rational and irrational numbers on the number line", "Decimal expansions that end, repeat or neither", "Laws of exponents and rationalising the denominator"], "uc"],
      ["Rational and Irrational Numbers", ["Proving numbers such as √3 irrational", "Surds and rationalising the denominator", "Inserting rational and irrational numbers between two numbers"], "i"],
      ["Polynomials", ["Degree, zeroes and types of polynomials", "Remainder theorem and factor theorem", "Algebraic identities and factorisation of cubics"]],
      ["Linear Equations in Two Variables", ["The form ax + by + c = 0", "Solutions as ordered pairs", "Graph of a linear equation is a straight line"], "uc"],
      ["Compound Interest", ["Interest compounded yearly and half-yearly", "Amount A = P(1 + r/100)ⁿ", "Growth and depreciation problems"], "i"],
      ["Expansions and Factorisation", ["(a ± b)², (a ± b)³ and (a + b + c)²", "Factorising by grouping and splitting the middle term", "Difference of squares and sum or difference of cubes"], "i"],
      ["Simultaneous Linear Equations", ["Substitution and elimination", "Cross-multiplication", "Word problems in two unknowns"], "i"],
      ["Indices and Logarithms", ["Laws of indices with zero and negative powers", "Logarithm as the inverse of an index", "Laws of logarithms and solving equations"], "i"],
    ] },
    { title: "Geometry", level: "Intermediate", summary: "Euclid's approach, lines and angles, triangles, quadrilaterals and circles.", chapters: [
      ["Coordinate Geometry", ["Cartesian plane, axes and quadrants", "Plotting points (x, y)", "Reading coordinates of points on a graph"]],
      ["Introduction to Euclid's Geometry", ["Definitions, axioms and postulates", "Euclid's fifth postulate", "Theorems proved from axioms"], "uc"],
      ["Lines and Angles", ["Linear pair and vertically opposite angles", "Angles made by a transversal with parallel lines", "Angle sum property of a triangle"]],
      ["Triangles", ["Congruence rules: SAS, ASA, AAS, SSS and RHS", "Properties of an isosceles triangle", "Inequalities in a triangle"]],
      ["Quadrilaterals", ["Properties of a parallelogram", "Mid-point theorem and its converse", "Conditions for a quadrilateral to be a parallelogram"]],
      ["Pythagoras Theorem", ["Statement and proof", "Converse of the theorem", "Applications to right triangles"], "i"],
      ["Circles", ["Equal chords and their distances from the centre", "Angle subtended by an arc at the centre and on the circle", "Cyclic quadrilaterals"]],
    ] },
    { title: "Mensuration and data", level: "Intermediate", summary: "Areas, surface areas and volumes, statistics and trigonometry (ICSE).", chapters: [
      ["Heron's Formula", ["Semi-perimeter s = (a + b + c)/2", "Area = √[s(s − a)(s − b)(s − c)]", "Areas of quadrilaterals split into triangles"]],
      ["Surface Areas and Volumes", ["Cube, cuboid and cylinder", "Cone, sphere and hemisphere", "Word problems with π = 22/7"]],
      ["Statistics", ["Collecting and tabulating data", "Bar graphs, histograms and frequency polygons", "Mean, median and mode of raw data"]],
      ["Trigonometry", ["The six trigonometric ratios", "Values for 0°, 30°, 45°, 60° and 90°", "Simple identities and right-triangle problems"], "i"],
    ] },
  ],
  "9-physics": [
    { title: "Motion and force", level: "Beginner", summary: "Describing motion, Newton's laws and gravitation.", chapters: [
      ["Measurements and Experimentation", ["SI units and their prefixes", "Vernier callipers and screw gauge", "Simple pendulum and its time period"], "i"],
      ["Motion", ["Distance and displacement, speed and velocity", "Acceleration and the three equations of motion", "Distance–time and velocity–time graphs"]],
      ["Force and Laws of Motion", ["Balanced and unbalanced forces, inertia", "Momentum and F = ma", "Action and reaction, conservation of momentum"]],
      ["Gravitation", ["Universal law of gravitation", "Free fall and g = 9.8 m/s²", "Mass and weight; weight on the Moon"]],
      ["Fluids: Pressure and Upthrust", ["Thrust and pressure, P = F/A", "Pressure in liquids and the atmosphere", "Buoyancy, Archimedes' principle and relative density"]],
    ] },
    { title: "Energy and waves", level: "Intermediate", summary: "Work, energy and power, sound, and heat, light and electricity (ICSE).", chapters: [
      ["Work and Energy", ["Work W = Fs and its sign", "Kinetic and potential energy", "Power and the commercial unit kWh"]],
      ["Sound", ["Longitudinal waves: compressions and rarefactions", "v = fλ, frequency, amplitude and pitch", "Echo, reverberation and ultrasound"]],
      ["Heat and Energy", ["Heat and temperature", "Conduction, convection and radiation", "Energy sources and the greenhouse effect"], "i"],
      ["Light: Reflection at Plane Surfaces", ["Laws of reflection", "Images in a plane mirror", "Images in inclined mirrors"], "i"],
      ["Current Electricity and Magnetism", ["Current, potential difference and Ohm's law", "Simple circuits and cells", "Magnets, magnetic fields and electromagnets"], "i"],
    ] },
  ],
  "9-chemistry": [
    { title: "Matter and its nature", level: "Beginner", summary: "States of matter, mixtures and how pure substances are separated.", chapters: [
      ["Matter in Our Surroundings", ["Particles of matter and their motion", "Solid, liquid and gas; change of state", "Evaporation and the factors that affect it"]],
      ["Is Matter Around Us Pure?", ["Elements, compounds and mixtures", "Solutions, suspensions and colloids", "Separating mixtures: filtration, distillation, chromatography"]],
      ["Language of Chemistry", ["Symbols, valency and radicals", "Writing chemical formulae", "Balancing chemical equations"], "i"],
      ["Chemical Changes and Reactions", ["Physical and chemical changes", "Types of chemical reactions", "Energy changes in reactions"], "i"],
      ["Water", ["Water as a universal solvent", "Hard and soft water", "Water of crystallisation, hygroscopic and deliquescent substances"], "i"],
    ] },
    { title: "Atoms and molecules", level: "Intermediate", summary: "Laws of chemical combination, the mole and the structure of the atom.", chapters: [
      ["Atoms and Molecules", ["Laws of chemical combination", "Atomic and molecular mass", "The mole concept and Avogadro's number"]],
      ["Structure of the Atom", ["Thomson, Rutherford and Bohr models", "Protons, neutrons, electrons; atomic and mass number", "Electron distribution, valency, isotopes and isobars"]],
      ["The Periodic Table", ["Dobereiner, Newlands and Mendeleev", "Modern periodic law and the long form table", "Groups, periods and periodic trends"], "i"],
      ["Study of the First Element: Hydrogen", ["Position of hydrogen in the periodic table", "Preparation of hydrogen", "Properties and uses of hydrogen"], "i"],
      ["Study of Gas Laws", ["Boyle's law", "Charles's law", "The gas equation and STP"], "i"],
      ["Atmospheric Pollution", ["Air pollutants and their sources", "Acid rain", "Global warming and ozone depletion"], "i"],
    ] },
    { title: "A head start on organic chemistry", level: "Beginner", summary: "Not in the Class 9 papers: a short bridge to Carbon and its Compounds in Class 10.", chapters: [
      ["Organic Chemistry: A Head Start", ["Why carbon forms millions of compounds", "Tetravalency and catenation", "Allotropes of carbon: diamond, graphite and fullerene"]],
      ["Hydrocarbons: A First Look", ["Saturated and unsaturated hydrocarbons", "Naming the first ten alkanes", "Everyday organic compounds: fuels, ethanol and vinegar"]],
    ] },
  ],
  "9-english": [
    { title: "Grammar", level: "Beginner", summary: "Tenses, voice, reported speech, determiners, modals and error correction.", chapters: [
      ["Grammar: Tenses and Agreement", ["Present, past and future forms", "Subject–verb agreement", "Choosing the tense from time words"]],
      ["Grammar: Modals and Determiners", ["Can, could, may, might, must, should", "Articles and determiners", "Gap-filling practice"]],
      ["Grammar: Active and Passive Voice", ["Changing the voice by tense", "When the passive is preferred", "Board-style transformations"]],
      ["Grammar: Direct and Indirect Speech", ["Reporting statements, questions and commands", "Changes of tense, pronoun and time words", "Editing and omission tasks"]],
    ] },
    { title: "Writing", level: "Intermediate", summary: "Formats and model answers for the writing section.", chapters: [
      ["Writing: Descriptive Paragraph", ["Describing a person, place or event", "Planning with key details", "Word limit and organisation"]],
      ["Writing: Story Writing", ["Opening from a given cue", "Plot, conflict and resolution", "A fitting title and ending"]],
      ["Writing: Diary Entry", ["Date, day and time", "First person and personal tone", "Feelings and reflections"]],
      ["Writing: Letter and E-mail", ["Formal and informal formats", "Complaint, enquiry and leave letters", "Subject line and closing"]],
    ] },
    { title: "Literature", level: "All levels", summary: "Beehive and Moments (CBSE) and reading comprehension for every board.", chapters: [
      ["Literature: Beehive (Prose)", ["The Fun They Had, The Sound of Music, The Little Girl", "A Truly Beautiful Mind, The Snake and the Mirror, My Childhood", "Reach for the Top, Kathmandu, If I Were You"], "c"],
      ["Literature: Beehive (Poetry)", ["The Road Not Taken, Wind, Rain on the Roof", "The Lake Isle of Innisfree, A Legend of the Northland", "No Men Are Foreign, On Killing a Tree"], "c"],
      ["Literature: Moments", ["The Lost Child, The Adventures of Toto", "Iswaran the Storyteller, In the Kingdom of Fools", "The Happy Prince, The Last Leaf, A House Is Not a Home"], "c"],
      ["Reading Comprehension", ["Factual and discursive passages", "Inference and vocabulary questions", "Answering in your own words"]],
    ] },
  ],
  /* ---------------- Class 11 ---------------- */
  "11-math": [
    { title: "Sets, functions and algebra", level: "Beginner", summary: "Sets, relations, functions, complex numbers and inequalities.", chapters: [
      ["Sets", ["Types of sets and Venn diagrams", "Union, intersection, difference and complement", "n(A ∪ B) = n(A) + n(B) − n(A ∩ B)"]],
      ["Relations and Functions", ["Cartesian product and relations", "Domain, co-domain and range", "Graphs of standard real functions"]],
      ["Trigonometric Functions", ["Radian measure", "Signs of the functions in the four quadrants", "Sum, difference and multiple-angle formulas"]],
      ["Complex Numbers and Quadratic Equations", ["i² = −1 and the algebra of complex numbers", "Modulus, conjugate and the Argand plane", "Quadratics with negative discriminant"]],
      ["Linear Inequalities", ["Solving inequalities in one variable", "Graphing on the number line", "Word problems with inequalities"]],
    ] },
    { title: "Counting and series", level: "Intermediate", summary: "Permutations, combinations, the binomial theorem and sequences.", chapters: [
      ["Permutations and Combinations", ["Fundamental principle of counting", "nPr = n!/(n − r)!", "nCr = n!/[r!(n − r)!]"]],
      ["Binomial Theorem", ["Expansion of (a + b)ⁿ", "General term Tᵣ₊₁ = ⁿCᵣ aⁿ⁻ʳ bʳ", "Middle term and Pascal's triangle"]],
      ["Sequences and Series", ["Arithmetic and geometric progressions", "Sum of n terms of a GP", "Arithmetic and geometric means, AM ≥ GM"]],
    ] },
    { title: "Coordinate geometry", level: "Intermediate", summary: "Straight lines, conic sections and three dimensions.", chapters: [
      ["Straight Lines", ["Slope, angle between lines", "Forms of the equation of a line", "Distance of a point from a line"]],
      ["Conic Sections", ["Circle: centre and radius", "Parabola: focus, directrix, latus rectum", "Ellipse and hyperbola: a, b, c and eccentricity"]],
      ["Introduction to Three-dimensional Geometry", ["Coordinate axes and octants", "Distance formula in space", "Section formula in space"]],
    ] },
    { title: "Calculus, statistics and probability", level: "Advanced", summary: "Limits, derivatives, dispersion and probability.", chapters: [
      ["Limits and Derivatives", ["Standard limits such as sin x / x", "Derivative from first principles", "Derivatives of polynomials and sums"]],
      ["Statistics", ["Mean deviation", "Variance and standard deviation", "Comparing two distributions"]],
      ["Probability", ["Random experiments and sample spaces", "Events and their algebra", "Axiomatic probability"]],
    ] },
  ],
  "11-physics": [
    { title: "Mechanics", level: "Beginner", summary: "Measurement, kinematics, laws of motion, energy and rotation.", chapters: [
      ["Units and Measurements", ["SI base units", "Significant figures and errors", "Dimensions and dimensional analysis"]],
      ["Motion in a Straight Line", ["Position, velocity and acceleration", "Equations of uniformly accelerated motion", "Graphs of motion"]],
      ["Motion in a Plane", ["Vectors and their resolution", "Projectile motion: range, height and time", "Uniform circular motion"]],
      ["Laws of Motion", ["Newton's laws and momentum", "Friction and its laws", "Dynamics of circular motion"]],
      ["Work, Energy and Power", ["Work–energy theorem", "Conservation of mechanical energy", "Collisions in one dimension"]],
      ["System of Particles and Rotational Motion", ["Centre of mass", "Torque and angular momentum", "Moment of inertia and rolling"]],
      ["Gravitation", ["Kepler's laws", "Acceleration due to gravity with height", "Escape speed and satellites"]],
    ] },
    { title: "Properties of matter and heat", level: "Intermediate", summary: "Solids, fluids, thermal properties, thermodynamics and kinetic theory.", chapters: [
      ["Mechanical Properties of Solids", ["Stress, strain and Hooke's law", "Young's, bulk and shear moduli", "Stress–strain curve"]],
      ["Mechanical Properties of Fluids", ["Pressure and Pascal's law", "Bernoulli's principle", "Viscosity and surface tension"]],
      ["Thermal Properties of Matter", ["Thermal expansion", "Specific heat and calorimetry", "Conduction, convection and radiation"]],
      ["Thermodynamics", ["First law: ΔU = Q − W", "Isothermal and adiabatic processes", "Heat engines and the second law"]],
      ["Kinetic Theory", ["Ideal gas equation", "Pressure of an ideal gas", "rms speed and degrees of freedom"]],
    ] },
    { title: "Oscillations and waves", level: "Advanced", summary: "Simple harmonic motion and waves.", chapters: [
      ["Oscillations", ["Simple harmonic motion", "Spring and pendulum time periods", "Energy in SHM"]],
      ["Waves", ["Transverse and longitudinal waves", "Speed of a wave, v = fλ", "Standing waves in strings and pipes; beats"]],
    ] },
  ],
  "11-chemistry": [
    { title: "Physical chemistry", level: "Beginner", summary: "The mole, atomic structure, gases, thermodynamics and equilibrium.", chapters: [
      ["Some Basic Concepts of Chemistry", ["Laws of chemical combination", "Mole concept and molar mass", "Empirical formula, molarity and stoichiometry"]],
      ["Structure of Atom", ["Bohr's model of hydrogen", "Quantum numbers and orbitals", "Aufbau, Pauli and Hund's rules"]],
      ["States of Matter: Gases and Liquids", ["Boyle's, Charles's and Avogadro's laws", "Ideal gas equation PV = nRT", "Dalton's law of partial pressures"], "ui"],
      ["Thermodynamics", ["System, surroundings and state functions", "First law and enthalpy", "Hess's law, entropy and Gibbs energy"]],
      ["Equilibrium", ["Law of mass action, Kc and Kp", "Le Chatelier's principle", "Ionic equilibrium and pH"]],
      ["Redox Reactions", ["Oxidation number", "Balancing redox equations", "Redox reactions and electrode processes"]],
    ] },
    { title: "Inorganic chemistry", level: "Intermediate", summary: "Periodicity, bonding and the s- and p-block elements.", chapters: [
      ["Classification of Elements and Periodicity", ["Modern periodic law", "Atomic radius and ionisation enthalpy", "Electron gain enthalpy and electronegativity"]],
      ["Chemical Bonding and Molecular Structure", ["Ionic and covalent bonds", "VSEPR theory and shapes", "Hybridisation and molecular orbital theory"]],
      ["Hydrogen", ["Isotopes of hydrogen", "Hydrides", "Water and hydrogen peroxide"], "ui"],
      ["The s-Block Elements", ["Alkali and alkaline earth metals", "Trends in properties", "Important compounds of sodium and calcium"], "ui"],
      ["The p-Block Elements", ["Group 13: boron and aluminium", "Group 14: carbon and silicon", "Important compounds and allotropes"], "ui"],
    ] },
    { title: "Organic chemistry", level: "Advanced", summary: "Basic principles, isomerism, mechanisms and hydrocarbons.", chapters: [
      ["Organic Chemistry: Some Basic Principles", ["IUPAC nomenclature", "Isomerism", "Inductive, resonance and hyperconjugation effects"]],
      ["Hydrocarbons", ["Alkanes: preparation and conformations", "Alkenes and alkynes: addition reactions", "Aromatic hydrocarbons and electrophilic substitution"]],
    ] },
  ],
  "11-english": [
    { title: "Grammar", level: "Beginner", summary: "Tenses, clauses, voice, narration and editing.", chapters: [
      ["Grammar: Tenses and Agreement", ["Tense sequence", "Agreement of subject and verb", "Editing for tense errors"]],
      ["Grammar: Clauses and Transformation", ["Noun, adjective and adverb clauses", "Simple, compound and complex sentences", "Transformation without change of meaning"]],
      ["Grammar: Active and Passive Voice", ["Voice in every tense", "Passive with modals", "Formal reports in the passive"]],
      ["Grammar: Direct and Indirect Speech", ["Reporting all sentence types", "Reporting verbs", "Mixed sentences"]],
    ] },
    { title: "Writing", level: "Intermediate", summary: "Formal writing tasks set in Class 11.", chapters: [
      ["Writing: Notice and Poster", ["Notice format and word limit", "Poster design in words", "Key details: what, when, where"]],
      ["Writing: Advertisements", ["Classified advertisements", "Display advertisements", "Short, clear wording"]],
      ["Writing: Letters", ["Letter to the editor", "Letter of application with résumé", "Business letters: enquiry, order, complaint"]],
      ["Writing: Speech, Debate and Article", ["Speech for an occasion", "Debate for or against", "Article with a title and byline"]],
    ] },
    { title: "Literature", level: "All levels", summary: "Hornbill and Snapshots (CBSE) and reading for every board.", chapters: [
      ["Literature: Hornbill (Prose)", ["The Portrait of a Lady, We're Not Afraid to Die", "Discovering Tut: the Saga Continues", "The Ailing Planet, The Adventure, Silk Road"], "c"],
      ["Literature: Hornbill (Poetry)", ["A Photograph", "The Voice of the Rain, Childhood", "Father to Son"], "c"],
      ["Literature: Snapshots", ["The Summer of the Beautiful White Horse", "The Address, Mother's Day", "Birth, The Tale of Melon City"], "c"],
      ["Reading Comprehension", ["Factual and literary passages", "Note-making and summarising", "Vocabulary in context"]],
    ] },
  ],
  /* ---------------- Commerce: Class 9 to 12 ---------------- */
  "9-commerce": [
    { title: "Commerce and business", level: "Beginner", summary: "What commerce is, trade and the aids to trade.", chapters: [
      ["Introduction to Commerce and Business", ["Business, profession and employment", "Industry, commerce and trade", "Objectives of business"]],
      ["Trade and Aids to Trade", ["Home and foreign trade", "Wholesale and retail trade", "Banking, insurance, transport, warehousing and advertising"]],
      ["Business Communication", ["Process of communication", "Oral, written and visual communication", "Barriers to communication"], "i"],
    ] },
    { title: "Book-keeping", level: "Intermediate", summary: "Accounting terms, the accounting equation, the journal and the ledger.", chapters: [
      ["Book-keeping: Basic Concepts", ["Book-keeping and accounting", "Capital, assets, liabilities, drawings", "Debtors, creditors, goods and stock"]],
      ["Accounting Equation", ["Assets = Liabilities + Capital", "Effect of transactions on the equation", "Drawings, profit and loss in the equation"]],
      ["Journal and Rules of Debit and Credit", ["Personal, real and nominal accounts", "Golden rules and modern rules", "Journal entries with narration"]],
      ["Ledger and Trial Balance", ["Posting from the journal", "Balancing an account", "Preparing a trial balance"]],
    ] },
  ],
  "10-commerce": [
    { title: "Book-keeping and accounts", level: "Intermediate", summary: "Cash book, trial balance, final accounts, depreciation and bank reconciliation.", chapters: [
      ["Cash Book and Subsidiary Books", ["Simple and two-column cash books", "Purchases, sales and returns books", "Trade and cash discount"]],
      ["Trial Balance and Errors", ["Purpose of the trial balance", "Errors that do and do not affect it", "Suspense account"]],
      ["Final Accounts of a Sole Trader", ["Trading account and gross profit", "Profit and loss account", "Balance sheet: assets and liabilities"]],
      ["Depreciation", ["Causes of depreciation", "Straight line method", "Written down value method"]],
      ["Bank Reconciliation Statement", ["Why the cash book and passbook differ", "Cheques issued but not presented", "Preparing the statement"], "uc"],
      ["Capital and Revenue Items", ["Capital and revenue expenditure", "Capital and revenue receipts", "Deferred revenue expenditure"], "i"],
    ] },
    { title: "Business studies", level: "Beginner", summary: "Marketing, banking, insurance and consumers.", chapters: [
      ["Marketing and Advertising", ["Marketing mix: product, price, place, promotion", "Advertising media", "Sales promotion and personal selling"]],
      ["Banking Services", ["Savings, current, fixed and recurring deposits", "Cheques, drafts and digital payments", "Loans, overdrafts and cash credit"]],
      ["Insurance and Risk", ["Principles of insurance", "Life, fire and marine insurance", "Premium, policy and claim"]],
      ["Consumer Protection", ["Rights and duties of consumers", "Consumer Protection Act, 2019", "District, State and National Commissions"]],
      ["Entrepreneurship and Small Business", ["Qualities of an entrepreneur", "Small business in India", "Sources of finance for a small business"]],
    ] },
  ],
  "11-commerce": [
    { title: "Accountancy", level: "Intermediate", summary: "From the accounting equation to financial statements.", chapters: [
      ["Introduction to Accounting", ["Meaning, objectives and users of accounting", "Basic accounting terms", "Qualitative characteristics"]],
      ["Theory Base of Accounting", ["Accounting principles and concepts", "Accounting standards and Ind AS", "Cash and accrual basis"]],
      ["Recording of Transactions: Journal", ["Source documents and vouchers", "Rules of debit and credit", "Journal and compound entries"]],
      ["Ledger and Trial Balance", ["Posting and balancing", "Trial balance methods", "Errors and rectification"]],
      ["Bank Reconciliation Statement", ["Causes of difference", "Favourable and overdraft balances", "Preparing the BRS"]],
      ["Depreciation, Provisions and Reserves", ["Straight line and written down value methods", "Disposal of an asset", "Provisions and reserves"]],
      ["Bills of Exchange", ["Bill and promissory note", "Due date and days of grace", "Dishonour and renewal"], "ui"],
      ["Financial Statements", ["Trading and profit and loss account", "Balance sheet", "Adjustments: closing stock, outstanding and prepaid items"]],
    ] },
    { title: "Business studies", level: "Beginner", summary: "Business, its forms, services, finance and trade.", chapters: [
      ["Nature and Purpose of Business", ["Business, profession and employment", "Objectives of business", "Business risk"]],
      ["Forms of Business Organisation", ["Sole proprietorship and partnership", "Hindu Undivided Family and cooperative", "Joint stock company"]],
      ["Public, Private and Global Enterprises", ["Departmental undertakings, statutory corporations, government companies", "Global enterprises", "Public–private partnership"]],
      ["Business Services", ["Banking and e-banking", "Insurance", "Communication, transport and warehousing"]],
      ["Emerging Modes of Business", ["E-business", "Outsourcing", "Security in e-business"]],
      ["Social Responsibility and Business Ethics", ["Responsibility towards stakeholders", "Environment protection", "Business ethics"]],
      ["Sources of Business Finance", ["Owners' and borrowed funds", "Shares, debentures and retained earnings", "Commercial paper, trade credit and loans"]],
      ["Internal and International Trade", ["Wholesale and retail trade", "Goods and Services Tax", "Exports, imports and their documents"]],
    ] },
  ],
  "12-commerce": [
    { title: "Partnership accounts", level: "Intermediate", summary: "Partnership fundamentals, goodwill and reconstitution of a firm.", chapters: [
      ["Partnership: Fundamentals", ["Partnership deed and the Partnership Act, 1932", "Interest on capital and drawings", "Profit and loss appropriation account"]],
      ["Goodwill: Nature and Valuation", ["Factors affecting goodwill", "Average profit and super profit methods", "Capitalisation method"]],
      ["Admission of a Partner", ["New and sacrificing ratios", "Treatment of goodwill", "Revaluation of assets and liabilities"]],
      ["Retirement and Death of a Partner", ["Gaining ratio", "Amount due to a retiring partner", "Deceased partner's executors"]],
      ["Dissolution of a Partnership Firm", ["Modes of dissolution", "Realisation account", "Settlement of accounts"]],
    ] },
    { title: "Company accounts and analysis", level: "Advanced", summary: "Shares, debentures, ratios and cash flow.", chapters: [
      ["Accounting for Share Capital", ["Kinds of shares and share capital", "Issue at par and at premium", "Forfeiture and reissue"]],
      ["Issue of Debentures", ["Debentures and shares compared", "Issue at par, premium and discount", "Interest on debentures"]],
      ["Analysis of Financial Statements", ["Objectives and tools of analysis", "Comparative and common-size statements", "Limitations"]],
      ["Accounting Ratios", ["Liquidity ratios", "Solvency and activity ratios", "Profitability ratios"]],
      ["Cash Flow Statement", ["Operating, investing and financing activities", "Indirect method", "Cash and cash equivalents"]],
    ] },
    { title: "Business studies", level: "Beginner", summary: "Management, its functions, finance and marketing.", chapters: [
      ["Nature and Significance of Management", ["Management as science, art and profession", "Levels of management", "Coordination"]],
      ["Principles of Management", ["Fayol's fourteen principles", "Taylor's scientific management", "Techniques: functional foremanship, time and motion study"]],
      ["Business Environment", ["Dimensions of the environment", "Liberalisation, privatisation, globalisation", "Demonetisation and its features"]],
      ["Planning and Organising", ["Planning process and types of plans", "Organising process and structures", "Delegation and decentralisation"]],
      ["Staffing, Directing and Controlling", ["Recruitment, selection and training", "Motivation, leadership and communication", "Controlling process"]],
      ["Financial Management and Markets", ["Investment, financing and dividend decisions", "Capital structure and working capital", "Money market, capital market and SEBI"]],
      ["Marketing and Consumer Protection", ["Marketing mix", "Branding, labelling and packaging", "Consumer rights and remedies"]],
    ] },
  ],
};

/** The syllabus of a class and pack for one board, or an empty list where it lives in a Streams playlist instead. */
export const syllabusFor = (cls: ClassId, pack: PackSubject, board: BoardId): SyllabusUnit[] =>
  (SYLLABUS[`${cls}-${pack}`] ?? []).map(unit => ({ ...unit, chapters: unit.chapters.filter(entry => onBoard(entry, board)) })).filter(unit => unit.chapters.length > 0);
