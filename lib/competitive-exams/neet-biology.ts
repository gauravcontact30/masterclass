import { obj } from "./types";

/*
 * NEET Biology (user request 2026-11-28: a CPMT / NEET test series): NCERT Class 11 and 12 Biology, unit by unit.
 * Biology is half the NEET paper (90 of 180 questions), so it needs a bank of its own for subject-wise tests.
 * "asked" names the recurring NCERT topic, never one particular paper.
 */
const R = "NEET (recurring NCERT topic)";
const B = "Biology";
export const NEET_BIOLOGY = [
  // Diversity of living organisms
  obj(B, 5, R, "The five-kingdom classification was proposed by", ["Linnaeus", "R. H. Whittaker", "Carl Woese", "Haeckel"], 1, "Whittaker proposed Monera, Protista, Fungi, Plantae and Animalia in 1969."),
  obj(B, 4, R, "Binomial nomenclature was introduced by", ["Darwin", "Carolus Linnaeus", "Mendel", "Lamarck"], 1, "Each organism has a generic and a specific name."),
  obj(B, 4, R, "Which kingdom contains organisms with a cell wall made of chitin?", ["Plantae", "Fungi", "Monera", "Protista"], 1, "Fungal cell walls contain chitin."),
  obj(B, 4, R, "Viruses that infect bacteria are called", ["viroids", "bacteriophages", "prions", "lichens"], 1, "Bacteriophages usually have double-stranded DNA."),
  obj(B, 4, R, "In gymnosperms the seeds are", ["enclosed in fruit", "naked", "absent", "inside the ovary"], 1, "Gymnosperm ovules are not enclosed by an ovary wall."),
  obj(B, 4, R, "The water vascular system is characteristic of", ["Mollusca", "Echinodermata", "Arthropoda", "Annelida"], 1, "Echinoderms move and feed with tube feet worked by water pressure."),
  obj(B, 4, R, "Notochord is present at some stage in all", ["annelids", "chordates", "molluscs", "arthropods"], 1, "A notochord is a defining chordate feature."),
  // Structural organisation
  obj(B, 4, R, "Casparian strips are found in the", ["epidermis", "endodermis", "pericycle", "xylem"], 1, "Suberin strips in the endodermis control water movement."),
  obj(B, 4, R, "Annual rings in a tree are formed by the activity of", ["apical meristem", "vascular cambium", "cork cambium", "pericycle"], 1, "Spring and autumn wood alternate each year."),
  obj(B, 4, R, "In the cockroach, excretion is mainly by", ["nephridia", "Malpighian tubules", "green glands", "kidneys"], 1, "Malpighian tubules remove nitrogenous wastes."),
  // Cell biology
  obj(B, 5, R, "The cell theory was proposed by", ["Watson and Crick", "Schleiden and Schwann", "Robert Hooke", "Virchow alone"], 1, "Virchow later added that cells arise from pre-existing cells."),
  obj(B, 5, R, "Ribosomes in prokaryotes are of the type", ["80S", "70S", "60S", "90S"], 1, "Prokaryotic ribosomes are 70S (50S + 30S)."),
  obj(B, 4, R, "The fluid mosaic model of the membrane was given by", ["Singer and Nicolson", "Robertson", "Danielli and Davson", "Watson and Crick"], 0, "Proposed in 1972."),
  obj(B, 4, R, "Crossing over takes place during", ["leptotene", "pachytene", "diplotene", "diakinesis"], 1, "Recombination between non-sister chromatids happens in pachytene."),
  obj(B, 4, R, "Which biomolecule is an enzyme that is not a protein?", ["Pepsin", "Ribozyme", "Amylase", "Trypsin"], 1, "Ribozymes are catalytic RNA."),
  obj(B, 4, R, "The number of chromosomes is halved during", ["mitosis", "meiosis I", "meiosis II", "interphase"], 1, "Homologous chromosomes separate in meiosis I."),
  // Plant physiology
  obj(B, 5, R, "The light reaction of photosynthesis takes place in the", ["stroma", "thylakoid membranes", "cytoplasm", "mitochondria"], 1, "Photosystems and the electron transport chain are in the thylakoids."),
  obj(B, 4, R, "The enzyme that fixes CO₂ in the Calvin cycle is", ["PEP carboxylase", "RuBisCO", "hexokinase", "ATP synthase"], 1, "RuBisCO is the most abundant protein on Earth."),
  obj(B, 4, R, "Net ATP gained from one glucose in glycolysis is", ["2", "4", "36", "38"], 0, "Four ATP are made and two used."),
  obj(B, 4, R, "The hormone that promotes cell division in plants is", ["auxin", "cytokinin", "abscisic acid", "ethylene"], 1, "Cytokinins promote cytokinesis."),
  obj(B, 4, R, "The stress hormone of plants is", ["gibberellin", "abscisic acid", "auxin", "cytokinin"], 1, "ABA closes stomata and induces dormancy."),
  obj(B, 4, R, "Opening and closing of stomata is mainly due to changes in", ["light only", "turgor of guard cells", "root pressure", "temperature only"], 1, "K⁺ ions move in and water follows."),
  // Human physiology
  obj(B, 5, R, "The pacemaker of the human heart is the", ["AV node", "SA node", "bundle of His", "Purkinje fibres"], 1, "The sinoatrial node starts each heartbeat."),
  obj(B, 4, R, "Most carbon dioxide is transported in blood as", ["dissolved CO₂", "bicarbonate", "carbaminohaemoglobin", "carbonic acid"], 1, "About 70% travels as bicarbonate."),
  obj(B, 4, R, "Pepsin acts on", ["fats", "proteins", "starch", "nucleic acids"], 1, "It digests proteins into peptides in the stomach."),
  obj(B, 4, R, "The hormone that regulates calcium level by raising blood calcium is", ["calcitonin", "parathyroid hormone", "insulin", "thyroxine"], 1, "PTH raises blood calcium."),
  obj(B, 4, R, "The gap between two neurons is the", ["axon", "synapse", "dendrite", "node of Ranvier"], 1, "Neurotransmitters cross the synaptic cleft."),
  obj(B, 4, R, "ADH acts mainly on the", ["glomerulus", "collecting duct", "Bowman's capsule", "loop of Henle only"], 1, "It increases water reabsorption."),
  obj(B, 4, R, "Universal donor blood group is", ["A", "B", "AB", "O"], 3, "O has no A or B antigens on red cells."),
  obj(B, 4, R, "The contractile unit of a muscle fibre is the", ["myofibril", "sarcomere", "tendon", "fascicle"], 1, "The sarcomere lies between two Z lines."),
  // Reproduction
  obj(B, 5, R, "Double fertilisation is a feature of", ["gymnosperms", "angiosperms", "pteridophytes", "bryophytes"], 1, "One male gamete fuses with the egg, the other with the polar nuclei."),
  obj(B, 4, R, "The endosperm of angiosperms is", ["haploid", "diploid", "triploid", "tetraploid"], 2, "It forms from triple fusion."),
  obj(B, 4, R, "The hormone that maintains the corpus luteum in early pregnancy is", ["FSH", "hCG", "oxytocin", "prolactin"], 1, "Human chorionic gonadotropin from the placenta."),
  obj(B, 4, R, "Implantation of the blastocyst occurs in the", ["fallopian tube", "endometrium of the uterus", "ovary", "cervix"], 1, "The blastocyst embeds in the endometrium."),
  obj(B, 4, R, "Copper-T is a", ["barrier method", "intrauterine device", "hormonal pill", "surgical method"], 1, "Copper IUDs reduce sperm motility."),
  obj(B, 4, R, "Fertilisation in humans usually occurs in the", ["uterus", "ampullary region of the fallopian tube", "vagina", "ovary"], 1, "The ampulla-isthmus junction."),
  // Genetics and evolution
  obj(B, 5, R, "The phenotypic ratio of a monohybrid F₂ is", ["1 : 1", "3 : 1", "9 : 3 : 3 : 1", "1 : 2 : 1"], 1, "Dominant to recessive, 3 : 1."),
  obj(B, 5, R, "Incomplete dominance gives an F₂ phenotypic ratio of", ["3 : 1", "1 : 2 : 1", "9 : 7", "2 : 1"], 1, "As in snapdragon flower colour."),
  obj(B, 4, R, "Haemophilia is", ["autosomal dominant", "X-linked recessive", "Y-linked", "autosomal recessive"], 1, "It shows criss-cross inheritance."),
  obj(B, 4, R, "Down's syndrome is caused by trisomy of chromosome", ["13", "18", "21", "X"], 2, "Trisomy 21."),
  obj(B, 5, R, "The enzyme that joins DNA fragments is", ["DNA polymerase", "DNA ligase", "helicase", "primase"], 1, "Ligase seals nicks, joining Okazaki fragments."),
  obj(B, 4, R, "The genetic code is read in units of", ["two bases", "three bases", "four bases", "one base"], 1, "Each codon is a triplet."),
  obj(B, 4, R, "The lac operon is an example of", ["positive control only", "an inducible operon", "a repressible operon", "a constitutive gene"], 1, "Lactose (allolactose) induces it."),
  obj(B, 4, R, "Semi-conservative replication of DNA was proved by", ["Griffith", "Meselson and Stahl", "Avery", "Hershey and Chase"], 1, "Using ¹⁵N labelling in 1958."),
  obj(B, 4, R, "Darwin's finches are an example of", ["convergent evolution", "adaptive radiation", "artificial selection", "mutation"], 1, "Many species from one ancestor in the Galápagos."),
  obj(B, 4, R, "The Hardy-Weinberg principle describes a population in which allele frequencies", ["keep changing", "stay constant", "always fall", "double"], 1, "With no evolutionary forces acting."),
  // Biology and human welfare, biotechnology
  obj(B, 5, R, "Restriction enzymes are also called", ["molecular glue", "molecular scissors", "polymerases", "ligases"], 1, "They cut DNA at specific sequences."),
  obj(B, 4, R, "The first restriction endonuclease isolated was", ["EcoRI", "Hind II", "BamHI", "Taq"], 1, "Hind II, which cuts at a specific six-base sequence."),
  obj(B, 4, R, "PCR uses a heat-stable DNA polymerase from", ["E. coli", "Thermus aquaticus", "Agrobacterium", "Bacillus thuringiensis"], 1, "Taq polymerase."),
  obj(B, 4, R, "Bt cotton resists insects because of a toxin gene from", ["Agrobacterium tumefaciens", "Bacillus thuringiensis", "E. coli", "Rhizobium"], 1, "cry genes code the Bt toxin."),
  obj(B, 4, R, "Malaria is caused by", ["a bacterium", "Plasmodium", "a virus", "a fungus"], 1, "Transmitted by female Anopheles mosquitoes."),
  obj(B, 4, R, "Antibodies are produced by", ["T cells", "B cells (plasma cells)", "red blood cells", "platelets"], 1, "Plasma cells secrete antibodies."),
  obj(B, 4, R, "Penicillin was discovered by", ["Louis Pasteur", "Alexander Fleming", "Robert Koch", "Edward Jenner"], 1, "In 1928, from Penicillium notatum."),
  // Ecology
  obj(B, 5, R, "The 10% law of energy transfer was given by", ["Odum", "Lindeman", "Tansley", "Haeckel"], 1, "Only about 10% of energy passes to the next trophic level."),
  obj(B, 4, R, "The pyramid of energy is always", ["inverted", "upright", "spindle shaped", "irregular"], 1, "Energy falls at each level."),
  obj(B, 4, R, "An association in which one species benefits and the other is unaffected is", ["mutualism", "commensalism", "parasitism", "competition"], 1, "For example, an orchid on a mango branch."),
  obj(B, 4, R, "The Earth Summit on biodiversity was held in 1992 at", ["Kyoto", "Rio de Janeiro", "Johannesburg", "Montreal"], 1, "It produced the Convention on Biological Diversity."),
  obj(B, 4, R, "Biomagnification is the increase of a toxin's concentration", ["down the food chain", "at successive trophic levels", "in water only", "in soil only"], 1, "DDT is the classic example."),
  obj(B, 4, R, "The ozone layer is depleted mainly by", ["CO₂", "chlorofluorocarbons", "methane", "nitrogen"], 1, "CFCs release chlorine that breaks ozone."),
];
