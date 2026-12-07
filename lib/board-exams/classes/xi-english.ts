import { facts } from "../facts";
import { imp, mcq, pack, solved, unsolved } from "../types";

/*
 * Class 11 English (2026-12-07). Grammar and vocabulary practice comes from the generated English bank; this pack
 * adds the Class 11 writing tasks, reading skills and the NCERT readers Hornbill and Snapshots (set by CBSE, c).
 */
const F = facts("xi-english", `
# Literature: Hornbill (Prose) @c
Who wrote 'The Portrait of a Lady'? | Khushwant Singh | R. K. Narayan; Ruskin Bond; Mulk Raj Anand
How did the grandmother in 'The Portrait of a Lady' celebrate the author's return from abroad? | Singing and beating an old drum with the women of the neighbourhood | Praying silently; Feeding sparrows only; Reading the newspaper
How did the sparrows react to the grandmother's death? | They sat silently around her body and ignored the bread crumbs | They flew away; They chirped loudly; They ate all the crumbs
In 'We're Not Afraid to Die… if We Can All Be Together', what was the name of the ship? | Wavewalker | Sea Breeze; Titanic; Ocean Star
Who were the real heroes of the voyage, according to the narrator? | His children, Sue and Jon | The crew members; His wife only; The rescuers
'Discovering Tut: the Saga Continues' is about | The mummy of the Egyptian king Tutankhamun | A Greek emperor; An Indian king; A Roman soldier
Which technology was used to scan Tut's mummy in 2005? | A CT scanner | X-ray only; MRI; Ultrasound
Who discovered Tutankhamun's tomb in 1922? | Howard Carter | Zahi Hawass; Albert Einstein; Napoleon
Who wrote 'The Ailing Planet: the Green Movement's Role'? | Nani Palkhivala | Khushwant Singh; Vikram Seth; Jayant Narlikar
What does Palkhivala call the 'four principal biological systems'? | Fisheries, forests, grasslands and croplands | Rivers, seas, lakes and ponds; Air, water, land and fire; Plants, animals, insects and birds
Who wrote 'The Adventure'? | Jayant Narlikar | Nani Palkhivala; Khushwant Singh; R. K. Narayan
What historical battle is central to 'The Adventure'? | The Third Battle of Panipat | The Battle of Plassey; The Battle of Haldighati; The First War of Independence
'Silk Road' describes a journey to | Mount Kailash | Mount Everest; Kanchenjunga; Nanda Devi
# Literature: Hornbill (Poetry) @c
Who wrote 'A Photograph'? | Shirley Toulson | Robert Frost; Ted Hughes; Markus Natten
What does the poet say about her mother's laughter in 'A Photograph'? | She remembers it, and both the photograph and the laughter are now in the past | It is still heard; It was harsh; It was never there
Who wrote 'The Voice of the Rain'? | Walt Whitman | William Wordsworth; John Keats; Robert Frost
To what does the rain compare itself in 'The Voice of the Rain'? | A song, which returns to where it came from after giving beauty | A river; A storm; A teacher
Who wrote 'Childhood'? | Markus Natten | Walt Whitman; Allan Douglas; Shirley Toulson
Who wrote 'Father to Son'? | Elizabeth Jennings | Shirley Toulson; Walt Whitman; Sylvia Plath
What is the theme of 'Father to Son'? | The communication gap between a father and his grown-up son | A father's travel; A son's wedding; A city's history
# Literature: Snapshots @c
Who wrote 'The Summer of the Beautiful White Horse'? | William Saroyan | O. Henry; Leo Tolstoy; Ruskin Bond
What was the cousins' family known for? | Honesty and trustworthiness | Wealth; Bravery; Music
Who owned the white horse? | John Byro, an Assyrian farmer | Uncle Khosrove; Mourad; Aram
Who wrote 'The Address'? | Marga Minco | Katherine Mansfield; Margaret Mahy; Anees Jung
Who wrote 'Mother's Day'? | J. B. Priestley | Bernard Shaw; Oscar Wilde; Anton Chekhov
What does 'Mother's Day' satirise? | The way some families take a mother for granted | Politics; War; Education
'Birth' is an extract from which novel? | The Citadel by A. J. Cronin | The Guide; Great Expectations; Animal Farm
How did Andrew save the newborn in 'Birth'? | He revived it by dipping it in hot and cold water and rubbing it | With medicines; By calling another doctor; By prayer only
# Writing: Notice and Poster
What is the usual word limit of a notice? | About 50 words | 150 words; 500 words; No limit
Which details must a notice give? | The event, date, time, venue and whom to contact | Only the title; Only the issuing person; A long story
Where is a notice put up? | On a notice board | In a diary; In a letter; In an essay
What makes a good poster? | A catchy title, key details and a short slogan in a clear layout | Long paragraphs; Only pictures; A formal letter format
# Writing: Advertisements
What is a classified advertisement? | A short advertisement under a heading such as 'For Sale' or 'Situation Vacant' | A full-page colour advertisement; A news report; An article
Should a classified advertisement be written in complete sentences? | No: short phrases save words and cost | Yes, always; Only in poetry; Only in letters
Which details does a 'To Let' advertisement need? | Type of property, location, rent and contact details | Only the owner's name; A long description of the city; The history of the house
# Writing: Letters
What is the purpose of a letter to the editor? | To draw public attention to an issue through a newspaper | To apply for a job; To order goods; To invite a friend
Which document goes with a job application letter? | A résumé (curriculum vitae) | A bank statement; A diary entry; A notice
What does a letter of enquiry ask for? | Information about a product, service or course | A refund; An apology; A job
What should a complaint letter include? | The problem, its effect and the action expected | Only praise; Personal news; An invitation
# Writing: Speech, Debate and Article
How does a speech open? | By greeting the audience and introducing the topic | With 'Yours faithfully'; With a subject line; With the date
How does a debate differ from a speech? | A debate argues for or against a motion and rebuts the other side | A debate has no audience; A speech has two sides; They are the same
What should an article have besides a body? | A title and the writer's name (byline) | A salutation; A subject line; An RSVP
# Reading Comprehension
What is note-making? | Recording the main points of a passage in a short, organised form with headings and abbreviations | Copying the passage; Writing an essay; Making a poster
What should a summary contain? | The main ideas of the passage in your own words, without examples | Every detail; Only examples; The title only
Why are abbreviations used in note-making? | To save space and time | To confuse readers; To look formal; Because they are compulsory
`);

const items = [
  imp("Literature: Hornbill (Prose)", 5, "Describe the changing relationship between the author and his grandmother in 'The Portrait of a Lady'.", "From close companionship in the village to a growing distance in the city, ending in mutual respect.", ["In the village, the grandmother woke him, got him ready and walked him to the temple school.", "In the city he went to an English school by bus; she could no longer help with his lessons.", "She disliked his learning of science and music, and their friendship came to a turning point.", "At university he got a room of his own; their common link was snapped.", "She accepted her loneliness with dignity, feeding the sparrows."], 5, "c"),
  imp("Literature: Hornbill (Prose)", 5, "What does Nani Palkhivala mean by 'the earth is not a decaying planet' and 'we are not its owners'?", "We are only tenants and trustees of the earth, and must hand it on in good order.", ["Palkhivala quotes: we have not inherited the earth from our fathers, we have borrowed it from our children.", "The green movement asks for sustainable development that meets present needs without harming the future.", "Overuse of fisheries, forests, grasslands and croplands harms the planet's biological systems.", "Population growth worsens the strain.", "We must act as trustees, not owners."], 5, "c"),
  imp("Literature: Snapshots", 5, "How do the cousins in 'The Summer of the Beautiful White Horse' show that they come from an honest family?", "They return the horse they took, unable to steal from a man who trusted them.", ["Mourad took the horse only to ride it, not to sell it.", "Their family was famous for honesty; the narrator could not believe Mourad would steal.", "When John Byro saw the horse, he said he would swear it was his, but he trusted their family.", "His trust made them return the horse.", "The story shows that honesty is in their nature."], 5, "c"),
  imp("Writing: Letters", 5, "Write a letter to the editor about the problem of stray cattle on roads (model answer).", "A formal letter with the issue, its effects and suggestions.", ["14 Civil Lines, Kanpur, 7 December 2026", "The Editor, The City Times, Kanpur", "Subject: Stray cattle on city roads", "Sir,", "Through your newspaper I wish to draw attention to the stray cattle on our main roads, which cause traffic jams and accidents.", "Owners who leave cattle free should be fined, and the municipal corporation should set up more cattle shelters.", "Yours faithfully, Ankit Verma"], 5),
  imp("Writing: Speech, Debate and Article", 5, "Write a short speech on 'Save Water' for the morning assembly (model answer).", "A greeting, the topic, reasons, actions and a closing line.", ["Good morning respected Principal, teachers and dear friends.", "Today I want to speak on a simple duty: saving water.", "Only a small share of the earth's water is fresh water we can use.", "We can turn off taps, fix leaks, reuse water for plants and harvest rainwater.", "Every drop saved today is water for tomorrow. Thank you."], 5),
  solved("Reading Comprehension", "Make notes on: 'Regular exercise strengthens the heart, controls weight and improves mood. It also lowers the risk of diabetes.'", "1. Benefits of exercise: 1.1 strengthens heart 1.2 controls wt 1.3 improves mood 1.4 lowers risk of diabetes", ["// Give a title and number the points", "Title: Benefits of Exercise", "1.1 Strengthens heart", "1.2 Controls wt (weight)", "1.3 Improves mood", "1.4 Lowers risk of diabetes"], 3),
  unsolved("Writing: Notice and Poster", "Write a notice for your school notice board about a blood donation camp.", "A boxed notice with the school's name, NOTICE, date, heading, details (date, time, venue, eligibility) and the issuing authority.", "Keep it within 50 words; give the date, time and venue clearly.", 3),
];
const mcqs = [
  mcq("Writing: Advertisements", "Which heading suits an advertisement offering a used car?", ["Situation Vacant", "For Sale", "Missing", "To Let"], 1, "Items offered for sale go under 'For Sale'."),
  mcq("Reading Comprehension", "Which is the best title for a passage about saving electricity at home?", ["My Village", "Small Steps to Save Power", "The History of Wires", "A Trip to the Market"], 1, "It states the main idea of the passage."),
];
const sheets = [
  { title: "Writing formats", lines: ["Notice: school name · NOTICE · date · heading · body (what, when, where, who) · name and designation · about 50 words", "Poster: title · picture idea · details · slogan · issued by", "Classified advertisement: heading (For Sale, To Let, Situation Vacant) · key facts · contact · in a box", "Letter to the editor: sender's address · date · the Editor · subject · Sir · issue, effects, suggestions · Yours faithfully", "Job application: letter + résumé (personal details, qualifications, experience, references)", "Speech: greeting · topic · points · conclusion · thank you", "Debate: greeting · for or against the motion · arguments · rebuttal · conclusion", "Article: title · by-line · introduction · body · conclusion"] },
  { title: "Grammar rules", lines: ["Clauses: noun (what he said), adjective (who came), adverb (when it rained)", "Simple → complex: use 'that', 'who', 'when', 'because'", "Passive with modals: modal + be + past participle (can be done)", "Reported questions: ask + if/whether or wh-word, statement word order", "Tense sequence: a past reporting verb puts the reported verb in the past"] },
];

export const quick = F.quick;
export default pack("xi-english", [...items, ...F.items], [...mcqs, ...F.mcqs], sheets);
