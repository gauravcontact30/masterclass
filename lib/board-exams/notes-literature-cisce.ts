/*
 * ICSE Class 10 and ISC Class 12 English literature for Subject Notes (user request 2026-12-07), from CISCE's own
 * prescribed-textbook lists for the 2027 examinations (ICSE Examination Year 2027, Appendix I; ISC Examination Year
 * 2027, English Paper 2), the texts a Class 10 or Class 12 student reads in 2026–27:
 *   ICSE Class X: Julius Caesar, Acts III–V; Treasure Chest, the five Class X stories and five Class X poems.
 *   ISC Class XII: Macbeth, Acts III–V; Prism, the five Class XII stories; Rhapsody, the five Class XII poems.
 * Same shape as lib/board-exams/notes-literature.ts. Class 9 and 11 selections for 2026–27 belong to the 2028 lists,
 * which CISCE had not published when this was written, so they are not added.
 */
import type { LitChapter } from "./notes-literature";

export const ICSE_LIT_UNITS = ["Julius Caesar (Acts III–V)", "Treasure Chest: stories", "Treasure Chest: poems"] as const;
export const ISC_LIT_UNITS = ["Macbeth (Acts III–V)", "Prism: stories", "Rhapsody: poems"] as const;

const JC = "Julius Caesar (Acts III–V)", TS = "Treasure Chest: stories", TP = "Treasure Chest: poems";
const MB = "Macbeth (Acts III–V)", PS = "Prism: stories", RP = "Rhapsody: poems";

export const LIT_ICSE_10: LitChapter[] = [
  // ---------- Julius Caesar ----------
  { unit: JC, title: "Julius Caesar: Act III", by: "William Shakespeare",
    points: ["The assassination at the Capitol on the Ides of March, after Caesar refuses Metellus Cimber's plea for his banished brother", "Brutus's funeral speech appeals to reason and honour; Antony's appeals to emotion, with Caesar's wounds and will", "The mob turns: the conspirators flee Rome and the innocent poet Cinna is killed for his name"],
    quick: [["What are Caesar's last words?", "\"Et tu, Brute? Then fall, Caesar!\" He gives up when he sees Brutus among the attackers."], ["What does Caesar's will leave every Roman citizen?", "Seventy-five drachmas each, and his private gardens and orchards on this side of the Tiber as public parks."]],
    questions: [
      [3, "Why does Brutus allow Antony to speak at Caesar's funeral, and why does Cassius object?", "Brutus believes that letting Caesar's friend speak, after Brutus himself has explained the killing, will show the conspirators acted honourably. Cassius fears Antony's power to move the people. Brutus also sets terms: Antony must not blame the conspirators and must speak after him."],
      [3, "How does Antony use the word 'honourable' in his speech?", "Antony repeats that 'Brutus is an honourable man' while giving examples of Caesar's generosity and his refusal of the crown. Each repetition sounds more ironic, until the crowd turns the word into an insult and calls the conspirators traitors."],
      [6, "Compare the funeral speeches of Brutus and Antony. Why does Antony's succeed?", "Brutus speaks in prose, briefly and logically: he killed Caesar 'not that I loved Caesar less, but that I loved Rome more', because Caesar was ambitious. The crowd cheers but misunderstands, wanting to crown Brutus. Antony speaks in verse and works on feeling. He claims he is no orator, repeatedly calls Brutus honourable with growing irony, recalls Caesar's refusal of the crown, weeps, shows the torn mantle and the wounds, and holds back the will until the crowd begs for it. By the end the people rush to burn the conspirators' houses. Antony succeeds because he understands that a crowd is moved by emotion and self-interest, not argument."],
    ],
    mcqs: [
      ["Who strikes Caesar first?", ["Brutus", "Cassius", "Casca", "Cinna"], 2, "Casca strikes first with \"Speak, hands, for me!\""],
      ["Brutus says he killed Caesar because Caesar was:", ["Cruel", "Ambitious", "Cowardly", "Foreign"], 1, "\"As he was ambitious, I slew him.\""],
      ["Why is Cinna the poet killed?", ["He was a conspirator", "He shares a conspirator's name", "He insulted Antony", "He defended Brutus"], 1, "The mob kills him for his name, though he protests he is Cinna the poet."],
      ["Antony begins his speech with:", ["\"Romans, countrymen, and lovers\"", "\"Friends, Romans, countrymen, lend me your ears\"", "\"Cry havoc\"", "\"O mighty Caesar\""], 1, "Brutus begins with \"Romans, countrymen, and lovers\"; Antony with \"Friends, Romans, countrymen\"."],
    ] },
  { unit: JC, title: "Julius Caesar: Act IV", by: "William Shakespeare",
    points: ["The triumvirs Antony, Octavius and Lepidus draw up a list of enemies to be put to death; Antony scorns Lepidus", "The quarrel in Brutus's tent: bribery, Cassius's 'itching palm', unpaid soldiers, and a reconciliation", "News of Portia's death, the decision to march to Philippi, and the appearance of Caesar's ghost"],
    quick: [["How did Portia die?", "Distressed by Brutus's absence and the rising power of Antony and Octavius, she swallowed fire (burning coals)."], ["What does the ghost tell Brutus?", "That it is his evil spirit and that Brutus will see it again at Philippi."]],
    questions: [
      [3, "What is the cause of the quarrel between Brutus and Cassius?", "Brutus condemned Lucius Pella for taking bribes, ignoring Cassius's letters on his behalf. He accuses Cassius of having an 'itching palm' and of refusing him gold to pay his legions. Cassius feels insulted and unloved by a friend."],
      [3, "Why does Brutus want to march to Philippi, and what does it show about him?", "Brutus argues the people between them and Philippi are unwilling allies and the enemy grows stronger daily: 'There is a tide in the affairs of men'. Cassius wants to wait. Brutus overrules him again, showing his idealism and his poor military judgement."],
      [6, "How does Act IV show the change in Brutus after the assassination?", "Brutus is still guided by principle: he will not raise money by 'vile means' and is angry that Cassius tolerates bribery. Yet the act shows his strain and isolation. He loses his temper, then reveals he is grieving Portia's death, which he has borne in silence. He hears of the triumvirs' executions, including Cicero. He overrules Cassius on strategy, as he did over sparing Antony, and that decision leads to defeat. Finally, alone at night, he sees Caesar's ghost, a sign that Caesar's spirit still controls events. The idealist who killed for Rome is now troubled, tired and fatally sure of himself."],
    ],
    mcqs: [
      ["Antony calls Lepidus:", ["A noble Roman", "A slight, unmeritable man", "A wise counsellor", "A dangerous rival"], 1, "He tells Octavius Lepidus is 'a slight unmeritable man, meet to be sent on errands'."],
      ["Whose bribery starts the quarrel?", ["Lucius Pella", "Titinius", "Messala", "Lucilius"], 0, "Brutus condemned Lucius Pella for taking bribes from the Sardians."],
      ["Where do Brutus and Cassius decide to fight?", ["Rome", "Sardis", "Philippi", "Athens"], 2, "Brutus persuades Cassius to march to Philippi."],
      ["Who appears to Brutus at night?", ["Portia", "Cassius", "Caesar's ghost", "Pompey's ghost"], 2, "The ghost of Caesar appears and says Brutus will see it at Philippi."],
    ] },
  { unit: JC, title: "Julius Caesar: Act V", by: "William Shakespeare",
    points: ["The parley before the battle of Philippi, where the generals exchange insults", "Cassius, misreading Titinius's capture, dies by Pindarus's hand; Titinius kills himself beside him", "Brutus, defeated, runs on his sword held by Strato; Antony calls him 'the noblest Roman of them all'"],
    quick: [["On which day does Cassius die?", "On his birthday: 'This day I breathed first'."], ["What are Brutus's words on seeing Cassius dead?", "\"O Julius Caesar, thou art mighty yet! Thy spirit walks abroad.\""]],
    questions: [
      [3, "How does Cassius's death come about through a mistake?", "Cassius sends Titinius to see whether troops are friends or enemies. Pindarus, who cannot see well, reports that Titinius has been captured, when he was in fact greeted by friends. Believing all is lost, Cassius has Pindarus stab him with the sword that killed Caesar."],
      [3, "Why does Antony call Brutus 'the noblest Roman of them all'?", "Antony says all the other conspirators acted out of envy of Caesar, but Brutus alone joined them honestly, believing it was for the common good of Rome. His gentle life and balanced nature made him a true man."],
      [6, "\"O Julius Caesar, thou art mighty yet!\" Show how Caesar's spirit dominates the last part of the play.", "Although Caesar dies in Act III, his presence drives everything after it. Antony's speech turns Rome against the conspirators in Caesar's name. The ghost appears to Brutus at Sardis and promises to meet him at Philippi. In Act V, Cassius dies with the very sword that stabbed Caesar, crying 'Caesar, thou art revenged'. Brutus sees the dead Cassius and Titinius and says Caesar's spirit 'turns our swords in our own proper entrails'. Brutus himself dies saying 'Caesar, now be still; I killed not thee with half so good a will'. The play is named after Caesar because his spirit, not his living person, determines the fate of all who opposed him."],
    ],
    mcqs: [
      ["Who holds the sword on which Brutus dies?", ["Clitus", "Dardanius", "Volumnius", "Strato"], 3, "The others refuse; Strato holds the sword while Brutus runs on it."],
      ["Who kills Cassius at his command?", ["Titinius", "Pindarus", "Lucilius", "Messala"], 1, "His bondman Pindarus stabs him."],
      ["What does Titinius do on finding Cassius dead?", ["Flees", "Kills himself", "Surrenders", "Blames Pindarus"], 1, "He places a garland on Cassius and kills himself with Cassius's sword."],
      ["Who speaks the closing lines of the play?", ["Antony", "Brutus", "Octavius", "Lepidus"], 2, "Octavius orders an honourable burial and ends the play."],
    ] },
  // ---------- Treasure Chest: stories ----------
  { unit: TS, title: "With the Photographer", by: "Stephen Leacock",
    points: ["A humorous sketch: the narrator only wants a likeness of his own face", "The photographer treats the face as raw material, twisting and criticising it, and then retouches the proof beyond recognition", "Satire on artificial beauty and on professionals who ignore what the customer wants"],
    quick: [["What does the photographer say about the narrator's face?", "That it is quite wrong; he keeps adjusting it and asks him to open his mouth a little and look different."], ["What has happened to the finished proof?", "The photographer has retouched it so much that the features are changed and the narrator does not recognise himself."]],
    questions: [
      [3, "How does the photographer treat the narrator in the studio?", "He looks at him with something like disgust, says his face is wrong, turns his head, tells him to open his mouth and change expression, and finally takes the picture abruptly. He shows no interest in what the narrator wants."],
      [3, "Why is the narrator upset when he sees the proof?", "The photographer has removed and altered his features, such as the eyebrows and ears, to make him look better. The narrator wanted his own face as it is, the face God gave him, so the 'improved' picture means nothing to him."],
      [6, "How does Leacock use humour to make a serious point in 'With the Photographer'?", "The story is full of exaggeration: a man treated like an object, his face pushed about, his features 'fixed' in the darkroom. We laugh at the photographer's arrogance and the narrator's helplessness. Underneath is a serious idea. People often value artificial perfection over truth, and experts can be so proud of their craft that they forget the customer. The narrator's final outburst, that he wanted his own face, plain as it is, shows the dignity of being accepted as you are. Humour lets Leacock criticise vanity and false standards of beauty without preaching."],
    ],
    mcqs: [
      ["What did the narrator want from the photographer?", ["A flattering portrait", "A likeness of his own face", "A family picture", "A passport photo"], 1, "He wanted a picture that looked like him."],
      ["The story is mainly:", ["A tragedy", "A humorous satire", "A detective story", "A fable"], 1, "Leacock uses humour to satirise vanity and professional arrogance."],
      ["The photographer's attitude towards the narrator is:", ["Respectful", "Indifferent and condescending", "Fearful", "Affectionate"], 1, "He treats the narrator's face as something to be corrected."],
      ["What does the narrator find on the proof?", ["A perfect likeness", "His features altered beyond recognition", "Someone else's face", "A blank print"], 1, "The retouching has changed his face."],
    ] },
  { unit: TS, title: "The Elevator", by: "William Sleator",
    points: ["Martin, a timid twelve-year-old, fears the old, dark elevator of his new apartment building", "A strange, heavy woman in a green coat keeps appearing in the lift and seems to know his fear", "His father dismisses the fear as weakness; the story ends in suspense and horror"],
    quick: [["Why does Martin feel he must use the elevator?", "His father mocks his fear and expects him to act like a man, so Martin is ashamed to take the stairs."], ["How does the woman in the green coat behave?", "She stares at Martin, chews gum, rarely speaks, and seems to enjoy his discomfort; the lift jolts when she enters."]],
    questions: [
      [3, "How does Sleator build suspense in 'The Elevator'?", "He describes the cramped, shaky, poorly lit elevator in detail and repeats the woman's sudden appearances. Small signs, like the lift lurching and her knowing smile, increase the tension while nothing is explained."],
      [3, "What is the relationship between Martin and his father?", "Martin's father is strong and impatient and thinks fear is shameful. Martin cannot tell him about the woman, as he expects to be called a sissy. This lack of understanding leaves Martin alone with his fear."],
      [6, "Is the woman in 'The Elevator' real or a product of Martin's fear? Discuss.", "The story allows both readings. On one hand, Martin is shy, anxious and new to the building, and his fear of lifts may be growing into imagined terror; no one else ever mentions the woman. On the other, she behaves in a specific, physical way: the lift sinks under her weight and she speaks to Martin. The ending, with the elevator going down as she smiles, suggests something truly sinister. Sleator never settles the question, and that is the point: fear that cannot be explained or shared becomes the real horror, made worse by a father who will not listen."],
    ],
    mcqs: [
      ["Martin is afraid of:", ["The dark", "The elevator", "His school", "Dogs"], 1, "He fears the building's old elevator."],
      ["What colour is the woman's coat?", ["Red", "Black", "Green", "Blue"], 2, "She wears a green coat."],
      ["Martin's father thinks Martin should:", ["Take the stairs", "Overcome his fear", "Move out", "Complain to the manager"], 1, "He sees the fear as weakness."],
      ["The story belongs to the genre of:", ["Comedy", "Horror and suspense", "Romance", "Science fiction"], 1, "Sleator builds dread with an unexplained figure."],
    ] },
  { unit: TS, title: "The Girl Who Can", by: "Ama Ata Aidoo",
    points: ["Told by seven-year-old Adjoa in a Ghanaian village, about three generations of women", "Her grandmother Nana believes a girl's legs must be thick to bear children; her mother Maami defends her", "Adjoa's thin legs win races at school, and Nana's tears of joy show a change in her view"],
    quick: [["What does Nana think legs are for?", "To support a woman's body for bearing children, so she worries Adjoa's thin legs are useless."], ["How does Adjoa prove her worth?", "She is chosen for the school athletics team and wins races and a cup."]],
    questions: [
      [3, "Why does Nana worry about Adjoa's legs?", "In Nana's traditional view, a woman's main role is to bear children, and she believes strong, thick legs are needed to carry that weight. She fears Adjoa's thin legs mean she will not be a proper woman."],
      [3, "How does Maami Fosuwa react to Nana's comments?", "Maami defends Adjoa quietly but firmly. She insists Adjoa will go to school and says her legs are fine, showing the difference between Nana's thinking and her own."],
      [6, "How does 'The Girl Who Can' question traditional ideas about women?", "Nana sees a woman's value only in her body's ability to bear children, so she judges Adjoa by her legs. Maami, the middle generation, has accepted much of this but wants her daughter educated. Adjoa, the youngest, simply wonders why legs must have one purpose. When Adjoa's thin legs win races and a cup, Nana carries the cup home and weeps, stroking her legs. Even the oldest believer in tradition sees that a girl's worth lies in what she can do. Told through a child's innocent voice, the story shows that change between generations is possible and that girls should not be defined by fixed roles."],
    ],
    mcqs: [
      ["Who narrates the story?", ["Nana", "Maami", "Adjoa", "A teacher"], 2, "Adjoa, aged seven, tells the story."],
      ["Nana's concern is about Adjoa's:", ["Studies", "Legs", "Voice", "Height"], 1, "She thinks Adjoa's legs are too thin."],
      ["What does Adjoa win?", ["A scholarship", "Races and a cup", "A singing prize", "A spelling bee"], 1, "She wins at the school sports."],
      ["The story is set in:", ["Ghana", "India", "England", "Kenya"], 0, "Ama Ata Aidoo sets it in a Ghanaian village."],
    ] },
  { unit: TS, title: "The Pedestrian", by: "Ray Bradbury",
    points: ["In A.D. 2053 everyone stays indoors watching screens; Leonard Mead alone walks the empty streets at night", "A driverless police car questions him; his profession, writer, counts as 'no profession'", "He is taken to the Psychiatric Center for Research on Regressive Tendencies: conformity punishes the individual"],
    quick: [["What year is the story set in?", "A.D. 2053."], ["Where is Mead taken?", "To the Psychiatric Center for Research on Regressive Tendencies."]],
    questions: [
      [3, "Why does the police car find Leonard Mead suspicious?", "He is walking for no purpose at night, has no viewing screen, is not married and is a writer when no one reads. In a society where everyone stays in, doing something different is treated as abnormal."],
      [3, "What is significant about the police car having no one in it?", "The car is fully automatic and speaks with a mechanical voice. It shows that machines now control people, that human judgement and sympathy are gone, and that the city's crime rate is so low one car is enough."],
      [6, "\"The Pedestrian\" is a warning about technology and conformity. Discuss.", "Bradbury imagines a city where people sit at night 'like the dead' in front of screens, the streets empty like graveyards. Leonard Mead enjoys walking, fresh air and thinking; these simple human pleasures have become crimes. The police car without a driver judges him by a checklist: no wife, no screen, a writer, which is 'no profession'. His brightly lit house, the only one awake, contrasts with the dark, silent homes. His arrest for 'regressive tendencies' shows a society that treats independent thought as illness. Written in 1951, the story warns that passive entertainment and machine control can destroy individuality and community."],
    ],
    mcqs: [
      ["What is Leonard Mead's profession?", ["Teacher", "Writer", "Engineer", "Doctor"], 1, "He says he is a writer; the car records 'no profession'."],
      ["What do the other residents do at night?", ["Sleep", "Watch viewing screens", "Read books", "Walk in parks"], 1, "They sit before their screens."],
      ["The police car is:", ["Driven by an officer", "Driverless and automatic", "A taxi", "A bus"], 1, "It has no one inside."],
      ["Mead's house is different because:", ["It is empty", "All its lights are on", "It is painted red", "It has no door"], 1, "His is the only brightly lit house."],
    ] },
  { unit: TS, title: "The Last Lesson", by: "Alphonse Daudet",
    points: ["After the Franco-Prussian War, an order from Berlin bans French teaching in the schools of Alsace and Lorraine", "Franz, who dreaded the lesson on participles, finds M. Hamel in his best clothes and the village elders in class", "Language as identity: 'as long as they hold fast to their language it is as if they had the key to their prison'"],
    quick: [["Why are the village elders in the classroom?", "To thank M. Hamel for forty years of service and to show respect for the country that is no longer theirs."], ["What does M. Hamel write on the blackboard at the end?", "\"Vive La France!\""]],
    questions: [
      [3, "What changes does Franz notice when he enters school that day?", "The usual noise is missing and the class is quiet like a Sunday. M. Hamel wears his green coat, frilled shirt and embroidered silk cap, does not scold Franz for being late, and old villagers sit on the back benches."],
      [3, "What does M. Hamel say about the French language?", "He calls it the most beautiful, clearest and most logical language in the world and asks them to guard it, because an enslaved people who keep their language hold the key to their prison."],
      [6, "How does 'The Last Lesson' show the importance of one's language?", "When French is banned, everyone suddenly realises what they are losing. Franz, who used to skip school, now regrets not learning and wishes he could recite the participles perfectly. M. Hamel blames everyone: parents who sent children to work, himself for giving holidays, the students for putting off learning. The elders attend as a mark of respect for their language and country. M. Hamel's words that a people who keep their language hold the key to their prison show language as the core of identity. His final 'Vive La France!' turns a classroom into an act of patriotism. The story warns against taking our language for granted."],
    ],
    mcqs: [
      ["Franz had not learnt his lesson on:", ["Nouns", "Participles", "Verbs", "Poetry"], 1, "He feared being questioned on participles."],
      ["The order to teach only German came from:", ["Paris", "Berlin", "Vienna", "Strasbourg"], 1, "The order came from Berlin."],
      ["How long had M. Hamel taught there?", ["Ten years", "Twenty years", "Forty years", "Fifty years"], 2, "He had served for forty years."],
      ["What did M. Hamel write on the board?", ["Goodbye", "Vive La France!", "Long live Alsace", "Learn German"], 1, "He wrote 'Vive La France!' and could not speak."],
    ] },
  // ---------- Treasure Chest: poems ----------
  { unit: TP, title: "Haunted Houses", by: "H. W. Longfellow",
    points: ["\"All houses wherein men have lived and died / Are haunted houses\": the dead remain as harmless presences", "The living share their homes with the past; there are more guests at table than the hosts invited", "The spirit world and this world are linked, and our lives are balanced between them"],
    quick: [["How does the poet describe the ghosts?", "Harmless phantoms that move silently through doors and along passages, causing no fear."], ["Who cannot see the forms the poet sees?", "The stranger at his fireside, who sees only the living."]],
    questions: [
      [3, "What does the poet mean by 'There are more guests at table than the hosts invited'?", "The spirits of those who once lived in the house are still present at every gathering. The hosts invite only the living, but the memories and influence of the dead share the meal unseen."],
      [3, "Why does the poet say the ghosts are harmless?", "They glide silently, do not disturb or frighten anyone, and are part of the house's history. They stand for memory and the past, not for evil."],
      [6, "What is the central idea of 'Haunted Houses'?", "Longfellow suggests that the past never leaves the places where people lived. Every house where people have been born, lived and died is filled with their quiet presence. The poet feels them at the door, on the stairs and at the table, while a visitor sees only the living. The ghosts are not frightening; they are the influence of those who went before us. In the final stanzas, the poet says the world of spirits connects with ours, and our lives are kept in balance between the pull of earth and of the unseen. The poem is a reflection on memory, mortality and the continuity of life."],
    ],
    mcqs: [
      ["According to the poet, haunted houses are:", ["Only old castles", "All houses where men have lived and died", "Empty houses", "Houses of murderers"], 1, "The opening lines say so."],
      ["The ghosts in the poem are:", ["Terrifying", "Harmless", "Violent", "Noisy"], 1, "They are harmless phantoms."],
      ["The stranger at the fireside sees:", ["The ghosts", "Only the living", "Nothing at all", "His own past"], 1, "He cannot see the forms the poet sees."],
      ["The poem is mainly about:", ["Fear of ghosts", "The presence of the past", "Building houses", "Hospitality"], 1, "It reflects on memory and the past."],
    ] },
  { unit: TP, title: "The Glove and the Lions", by: "Leigh Hunt",
    points: ["King Francis and his court watch lions fight in an arena", "A lady drops her glove among the lions to test whether Count de Lorge loves her enough to risk his life", "The count retrieves it and throws it in her face; the king approves: 'No love… but vanity, sets love a task like that'"],
    quick: [["Why does the lady drop her glove?", "To prove the count's love for her and to show off before the court."], ["What does the count do after picking up the glove?", "He returns to his place and throws the glove in the lady's face."]],
    questions: [
      [3, "Describe the scene of the lion fight.", "The lions roar, their eyes glare, they leap and tear at one another with bloody manes, and the crowd watches with thrill. Hunt makes the fight savage so that the lady's test seems even more cruel."],
      [3, "What does King Francis mean by 'No love, but vanity, sets love a task like that'?", "He means true love would never put a beloved in mortal danger to prove itself. Only vanity, the wish to be admired, would ask such a thing. He approves of the count's response."],
      [6, "Bring out the contrast between true love and vanity in 'The Glove and the Lions'.", "The lady wants the court to see how much the count loves her. She reasons that he is brave and devoted, so he will do anything she asks, and drops her glove among fighting lions. Her love is really vanity: she values her own glory more than his life. The count shows real courage, leaping in and returning safely, but he also has self-respect. By throwing the glove in her face, he rejects a love that would gamble with his life. The king's verdict states the moral: love does not set such tasks; vanity does. The poem shows that true love is selfless, and courage need not mean obeying foolish demands."],
    ],
    mcqs: [
      ["Who watched the lion fight?", ["King Arthur", "King Francis and his court", "Queen Elizabeth", "The Roman senate"], 1, "King Francis loved a royal sport."],
      ["The lady wanted to test:", ["The lions", "Count de Lorge's love", "The king's patience", "Her own courage"], 1, "She dropped her glove to prove his love."],
      ["What did the count do with the glove?", ["Kept it", "Threw it in the lady's face", "Gave it to the king", "Tore it"], 1, "He threw it in her face."],
      ["The king says the lady acted out of:", ["Love", "Vanity", "Fear", "Duty"], 1, "\"No love, but vanity, sets love a task like that.\""],
    ] },
  { unit: TP, title: "When Great Trees Fall", by: "Maya Angelou",
    points: ["When great trees fall, nature reacts: rocks shudder, lions hunker down, elephants lumber after safety", "When great souls die, the world seems thin and our senses sharpen with painful clarity and regret", "Slowly we recover, changed: 'They existed. We can be. Be and be better. For they existed.'"],
    quick: [["What do great trees stand for in the poem?", "Great people whose death shakes everyone around them."], ["How does the poem end?", "With hope: because great souls existed, we can be, and be better."]],
    questions: [
      [3, "How does nature react when great trees fall?", "Rocks on distant hills shudder, lions hunker down in tall grass, and even elephants move away in search of safety. Even the strongest creatures sense the loss."],
      [3, "How are people affected when great souls die?", "The air around us becomes light, rare and sterile; we breathe briefly; our eyes see with hurtful clarity; our memory is sharpened and we regret words unsaid and walks not taken."],
      [6, "How does Maya Angelou move from grief to hope in 'When Great Trees Fall'?", "The poem opens with a natural image: a great tree falls and the whole landscape trembles. This becomes a picture of what happens when a great person dies. The poet describes grief as a physical shock: we can hardly breathe, our senses are both dulled and painfully sharp, and we regret what we did not say. Our minds, formed by their presence, seem to shrink. Then, slowly and irregularly, peace returns. Our senses, restored but never the same, whisper that they existed, so we too can exist, and be better. The poem consoles: the great live on through their influence on us."],
    ],
    mcqs: [
      ["Great trees in the poem symbolise:", ["Forests", "Great people", "Old age", "Storms"], 1, "Their fall stands for the death of great souls."],
      ["Which animal hunkers down in tall grasses?", ["Elephants", "Lions", "Deer", "Wolves"], 1, "\"Lions hunker down in tall grasses.\""],
      ["The poem ends with a message of:", ["Despair", "Hope and renewal", "Anger", "Fear"], 1, "\"Be and be better. For they existed.\""],
      ["Maya Angelou was:", ["A British novelist", "An American poet", "An Indian dramatist", "A French philosopher"], 1, "She was an American poet and memoirist."],
    ] },
  { unit: TP, title: "A Considerable Speck", by: "Robert Frost",
    points: ["As the poet writes, a tiny mite crosses his sheet; he raises his pen to blot it out", "It runs, hesitates, cowers and plays dead: its fear shows it has a will of its own", "He spares it: 'I have a mind myself and recognize / Mind when I meet with any in any manuscript'"],
    quick: [["What is the 'considerable speck'?", "A microscopic mite moving across the paper the poet is writing on."], ["Why does the poet spare it?", "Its terror and cunning show it has a mind, and he respects intelligence wherever he finds it."]],
    questions: [
      [3, "How does the mite show it has a mind?", "It runs with terror and cunning, pauses as if suspicious of the pen, tries to escape, and finally cowers as though accepting its fate. Such behaviour shows it wants to live."],
      [3, "What is Frost's attitude to 'collectivistic regimenting love'?", "He rejects the modern, organised kind of love for mankind as a mass. His own respect is for the individual mind, even a microscopic one."],
      [6, "How does Frost turn a small incident into a reflection on life and intelligence?", "The poem begins with a tiny event: a speck moving on wet ink. The poet nearly kills it, then notices it acts with purpose. It hesitates, runs, and seems to beg for its life. Frost describes it with human words like terror, cunning and despair. He decides no one could call it anything but intelligent and lets it live. He contrasts this with modern collectivist love for humanity in the mass, which he distrusts. His final lines are both humorous and serious: he is glad to find any mind on paper, a wry hint at how little thought he finds in most writing. The poem values every living, thinking creature."],
    ],
    mcqs: [
      ["What did the poet first intend to do to the speck?", ["Study it", "Kill it with his pen", "Blow it away", "Draw it"], 1, "He raised his pen to stop it."],
      ["The speck is a:", ["Dust particle", "Microscopic mite", "Ink blot", "Grain of sand"], 1, "It is a tiny living creature."],
      ["The poet rejects:", ["Individual freedom", "Collectivistic regimenting love", "Writing poetry", "Nature"], 1, "He dislikes mass, regimented love."],
      ["The poet recognises in the speck:", ["Beauty", "Mind", "Danger", "Wealth"], 1, "\"I… recognize Mind when I meet with any.\""],
    ] },
  { unit: TP, title: "The Power of Music", by: "Sukumar Ray",
    points: ["A humorous nonsense poem, translated from Bengali, about the singer Bhishmalochan Sharma", "His deafening voice travels for miles and sends people, animals and even nature running", "Satire on loud, self-important performers who do not notice how others suffer"],
    quick: [["What is special about Bhishmalochan's singing?", "It is so loud that people for miles around cannot bear it."], ["What kind of poem is it?", "A comic nonsense poem by Sukumar Ray, known for playful humour and exaggeration."]],
    questions: [
      [3, "How does the poet use exaggeration in the poem?", "The singer's voice is so loud that it travels great distances, people block their ears and run, and animals and the natural world are thrown into confusion. This exaggeration creates the comedy."],
      [3, "How do people react to Bhishmalochan's singing?", "They plead with him to stop, cover their ears, flee in panic and suffer, but he carries on, believing himself a great singer."],
      [6, "What does Sukumar Ray satirise in 'The Power of Music'?", "On the surface, the poem is a funny tale of a singer whose voice terrorises everyone. Beneath the nonsense lies satire. Bhishmalochan represents people who are proud of their talent but blind to its effect on others. He thinks he is giving pleasure while everyone around him suffers. The wild exaggeration and comic images make his self-importance ridiculous. The title is ironic: music is supposed to soothe, but here its 'power' is the power to torment. Ray, a master of Bengali nonsense verse, reminds us with humour to be sensitive to others and humble about our gifts."],
    ],
    mcqs: [
      ["The singer in the poem is:", ["Bhishmalochan Sharma", "Tansen", "Haridas", "Gobindo"], 0, "The poem describes Bhishmalochan Sharma's singing."],
      ["Sukumar Ray is known for:", ["Tragic plays", "Nonsense verse and humour", "Historical novels", "Religious hymns"], 1, "He is a master of Bengali nonsense verse."],
      ["The title of the poem is:", ["Literal praise", "Ironic", "A question", "A proverb"], 1, "The 'power' of this music is to torment."],
      ["The poem was originally written in:", ["Hindi", "Bengali", "English", "Sanskrit"], 1, "It is translated from Bengali."],
    ] },
];

export const LIT_ISC_12: LitChapter[] = [
  // ---------- Macbeth ----------
  { unit: MB, title: "Macbeth: Act III", by: "William Shakespeare",
    points: ["King Macbeth fears Banquo and the witches' prophecy for his sons; he hires murderers, keeping Lady Macbeth out of the plan", "Banquo is killed but Fleance escapes; at the banquet Banquo's ghost sits in Macbeth's place", "Hecate rebukes the witches; Lennox's ironic speech shows the nobles' growing suspicion"],
    quick: [["Who escapes the murderers?", "Fleance, Banquo's son."], ["What does Macbeth say after the ghost scene?", "\"It will have blood, they say: blood will have blood.\""]],
    questions: [
      [3, "Why does Macbeth fear Banquo?", "Banquo knows the prophecies and may suspect Macbeth. The witches promised Banquo's descendants would be kings, so Macbeth feels he has murdered Duncan only to give the crown to Banquo's line: 'To be thus is nothing, but to be safely thus'."],
      [3, "How does Lady Macbeth handle the banquet scene?", "She tells the guests Macbeth has had such fits since youth, urges them to ignore him, then mocks his manhood privately. When he cannot recover, she dismisses the guests abruptly, which only increases suspicion."],
      [6, "Show how Act III marks a change in the relationship between Macbeth and Lady Macbeth.", "In Act I Lady Macbeth drives the murder of Duncan and Macbeth hesitates. In Act III the roles shift. Macbeth plans Banquo's murder alone and tells her to 'be innocent of the knowledge, dearest chuck'. His mind is 'full of scorpions', and he now acts without her. At the banquet she still tries to control him, but her taunts no longer work; he sees what she cannot. By the end he decides to visit the witches and admits he is 'in blood stepped in so far' that turning back is as hard as going on. She is left outside his plans, a decline that ends in her sleepwalking and death."],
    ],
    mcqs: [
      ["Whom does Macbeth have murdered in Act III?", ["Duncan", "Banquo", "Macduff", "Malcolm"], 1, "He hires murderers to kill Banquo and Fleance."],
      ["Who appears at the banquet?", ["Duncan's ghost", "Banquo's ghost", "The witches", "Hecate"], 1, "Banquo's ghost sits in Macbeth's seat."],
      ["Who is the queen of the witches who scolds them?", ["Hecate", "Fleance", "Lennox", "Seyton"], 0, "Hecate rebukes them for dealing with Macbeth without her."],
      ["\"O, full of scorpions is my mind, dear wife!\" shows Macbeth's:", ["Joy", "Torment", "Courage", "Love"], 1, "It shows his tormented, guilty mind."],
    ] },
  { unit: MB, title: "Macbeth: Act IV", by: "William Shakespeare",
    points: ["The apparitions: an armed head (beware Macduff), a bloody child (none of woman born), a crowned child with a tree (Birnam Wood to Dunsinane)", "Macbeth orders the slaughter of Macduff's wife and children at Fife", "In England, Malcolm tests Macduff's loyalty; Ross brings the news of the murders"],
    quick: [["What does the second apparition promise?", "\"None of woman born shall harm Macbeth.\""], ["How does Macduff respond to his loss?", "He says he must feel it as a man, and vows to meet Macbeth sword to sword."]],
    questions: [
      [3, "Why does Malcolm pretend to be full of vices?", "He fears Macduff may be Macbeth's agent sent to lure him back. By claiming lust, greed and every vice, he tests whether Macduff loves Scotland or only power. Macduff's despair proves his honesty."],
      [3, "Why is the murder of Macduff's family a turning point?", "It is Macbeth's most senseless crime: innocent women and children killed for revenge, not safety. It turns Macduff's grief into the purpose to destroy Macbeth and shows the king as a tyrant."],
      [6, "How do the apparitions in Act IV both comfort and destroy Macbeth?", "The first apparition warns him to beware Macduff, which he already fears. The second says none of woman born shall harm him, and the third that he will not be vanquished until Birnam Wood comes to Dunsinane. Both seem impossible, so Macbeth feels safe. Yet they are equivocations. Macduff was born by caesarean ('untimely ripped'), and Malcolm's soldiers carry boughs from Birnam Wood. The show of eight kings descended from Banquo crushes his hope of a dynasty. The prophecies give Macbeth false confidence that makes him reckless and cruel, leading straight to his fall."],
    ],
    mcqs: [
      ["The first apparition warns Macbeth against:", ["Banquo", "Macduff", "Malcolm", "Ross"], 1, "\"Beware Macduff; beware the Thane of Fife.\""],
      ["Where is Macduff when his family is killed?", ["Scotland", "England", "Ireland", "Norway"], 1, "He has fled to England to join Malcolm."],
      ["Who tells Macduff of his family's murder?", ["Malcolm", "Ross", "Lennox", "Seyton"], 1, "Ross brings the news."],
      ["The third apparition is:", ["An armed head", "A bloody child", "A crowned child with a tree", "Eight kings"], 2, "It promises safety until Birnam Wood comes to Dunsinane."],
    ] },
  { unit: MB, title: "Macbeth: Act V", by: "William Shakespeare",
    points: ["Lady Macbeth sleepwalks, trying to wash away imagined blood, and later dies", "Macbeth, isolated, reflects that life is a tale 'signifying nothing'; Birnam Wood seems to move", "Macduff reveals he was 'untimely ripped' from his mother's womb, kills Macbeth, and Malcolm becomes king"],
    quick: [["What does Lady Macbeth say while sleepwalking?", "\"Out, damned spot! out, I say!\" and \"All the perfumes of Arabia will not sweeten this little hand.\""], ["How does Birnam Wood come to Dunsinane?", "Malcolm orders each soldier to cut a bough to hide their numbers as they advance."]],
    questions: [
      [3, "What is the significance of the sleepwalking scene?", "Lady Macbeth, once in control, is broken by guilt. She relives the murders and tries to wash blood from her hands, the opposite of her earlier claim that 'a little water clears us of this deed'."],
      [3, "Explain Macbeth's 'Tomorrow, and tomorrow, and tomorrow' speech.", "On hearing of his wife's death, Macbeth says each day creeps on until death, and life is a 'walking shadow', a poor player, 'a tale told by an idiot, full of sound and fury, signifying nothing'. It shows his despair and emptiness."],
      [6, "How does Act V complete Macbeth's tragedy?", "Act V shows the cost of ambition. Lady Macbeth, once fearless, is destroyed by guilt. Macbeth has lost 'honour, love, obedience, troops of friends' and feels he has lived long enough. Her death leaves him numb, and his 'Tomorrow' speech sees life as meaningless. Still he clings to the prophecies, until Birnam Wood moves and Macduff reveals his birth. He knows he has been deceived but fights on rather than yield, showing a last trace of courage. Malcolm calls him 'this dead butcher' and restores order. Macbeth falls not from outside force alone but from his own choices."],
    ],
    mcqs: [
      ["Who watches Lady Macbeth sleepwalk?", ["Macbeth and Seyton", "A doctor and a gentlewoman", "Malcolm and Macduff", "The witches"], 1, "A doctor and a waiting gentlewoman observe her."],
      ["Who kills Macbeth?", ["Malcolm", "Macduff", "Siward", "Ross"], 1, "Macduff kills him and brings his head."],
      ["Macbeth calls life 'a tale told by':", ["A witch", "An idiot", "A king", "A fool"], 1, "\"A tale told by an idiot, full of sound and fury.\""],
      ["Who becomes king at the end?", ["Macduff", "Donalbain", "Malcolm", "Fleance"], 2, "Malcolm is to be crowned at Scone."],
    ] },
  // ---------- Prism ----------
  { unit: PS, title: "Atithi (The Guest)", by: "Rabindranath Tagore",
    points: ["Tarapada, a handsome Brahmin boy, keeps running away from home, loving freedom and the open road", "He joins the zamindar Motilal Babu's boat and becomes part of the family; their daughter Charu is jealous of him", "When a marriage to Charu is arranged, Tarapada slips away: he is a guest who cannot be bound"],
    quick: [["Who is Charu?", "Motilal Babu's daughter, a wilful girl who resents and then grows fond of Tarapada."], ["Why does Tarapada leave?", "He cannot bear ties of any kind, even affection and marriage; freedom matters most to him."]],
    questions: [
      [3, "How does Tarapada win the affection of Motilal Babu's family?", "He is cheerful, helpful and talented: he sings, plays the flute, learns English and helps with chores on the boat. Annapurna treats him like a son and Motilal Babu wants him as a son-in-law."],
      [3, "Describe Charu's behaviour towards Tarapada.", "Charu is jealous of the attention Tarapada gets. She tears his books and is rude to him, yet she also grows attached and cannot bear him being friendly with her friend Sonamoni."],
      [6, "Why is the story called 'Atithi' (The Guest)?", "Tarapada is a guest everywhere. He leaves his own home, joins wandering troupes and travellers, and never stays long. At Motilal Babu's house he is loved, taught and fed, and for a time seems settled. But his nature is like a bird's: affection feels like a cage. When the family arranges his marriage to Charu and sends for his mother, Tarapada vanishes on the eve, drawn by the monsoon and the festive river life. Tagore presents him not as ungrateful but as a free spirit belonging to the whole world. The title captures the theme: some people pass through our lives as guests and cannot be made to stay."],
    ],
    mcqs: [
      ["Tarapada's chief trait is his love of:", ["Money", "Freedom", "Fame", "Learning"], 1, "He cannot bear to be bound."],
      ["Who wants Tarapada to marry his daughter?", ["Motilal Babu", "The schoolmaster", "The boatman", "Charu's uncle"], 0, "Motilal Babu plans the marriage to Charu."],
      ["Charu's first feeling towards Tarapada is:", ["Admiration", "Jealousy", "Fear", "Pity"], 1, "She resents the attention he gets."],
      ["What does Tarapada do before the wedding?", ["Marries Charu", "Disappears", "Returns home with his mother", "Falls ill"], 1, "He slips away before he can be bound."],
    ] },
  { unit: PS, title: "The Cookie Lady", by: "Philip K. Dick",
    points: ["Bubber Surle visits old Mrs. Drew, who feeds him cookies while he reads to her", "Each visit leaves him weaker and her younger: she is drawing life from him", "On the last visit he withers to a dry husk that the wind blows away"],
    quick: [["What does Mrs. Drew ask Bubber to do?", "To read to her, while she gives him cookies."], ["What happens to Mrs. Drew as Bubber weakens?", "She grows younger and stronger."]],
    questions: [
      [3, "Why does Bubber keep visiting Mrs. Drew?", "He loves the cookies and the attention. At home he is scolded and told to play with other children, but Mrs. Drew welcomes him and praises his reading."],
      [3, "How does the story create a sense of horror?", "Ordinary details, like cookies, a cosy house and a lonely old woman, become sinister as Bubber feels tired and cold after each visit and Mrs. Drew looks younger. The ending is sudden and grim."],
      [6, "Discuss 'The Cookie Lady' as a story about exploitation.", "On the surface, Mrs. Drew is a kind old lady offering cookies to a boy. In fact she uses Bubber's need for affection and treats to feed on his life. Each visit drains him: he feels drowsy and weak, while she becomes young. Bubber's parents ignore warning signs, and his mother's only concern is that he spends too much time there. The final image of the boy as a dry husk blown down the street shows total consumption. Dick turns a fairy-tale situation into science-fiction horror: kindness can be a mask, and the vulnerable are easiest to exploit."],
    ],
    mcqs: [
      ["What does Mrs. Drew give Bubber?", ["Money", "Cookies", "Books", "Toys"], 1, "She bakes cookies for him."],
      ["What happens to Bubber after each visit?", ["He becomes stronger", "He becomes weaker", "He grows taller", "He becomes cheerful"], 1, "He feels tired and weak."],
      ["Philip K. Dick is best known for:", ["Romance", "Science fiction", "Historical fiction", "Poetry"], 1, "He was an American science-fiction writer."],
      ["How does the story end?", ["Bubber escapes", "Bubber withers and is blown away", "Mrs. Drew dies", "Bubber's parents rescue him"], 1, "He becomes a dry husk carried off by the wind."],
    ] },
  { unit: PS, title: "There Will Come Soft Rains", by: "Ray Bradbury",
    points: ["An automated house in Allendale, California, carries on its routine on 4 August 2026, though its family is gone", "Burnt silhouettes of the family on the west wall reveal a nuclear blast", "The house reads Sara Teasdale's poem, then burns down; a last voice announces the next date"],
    quick: [["What shows the family was killed?", "Their silhouettes burnt onto the west wall of the house by the nuclear flash."], ["What does the poem say about nature?", "Nature would not notice or care if mankind perished utterly."]],
    questions: [
      [3, "What routine does the house follow?", "A voice clock announces the time and date, the kitchen cooks breakfast, robot mice clean, sprinklers water the lawn, bridge tables are set, and baths are run, all with no one there."],
      [3, "Why does the house read 'There Will Come Soft Rains'?", "It is the mistress's favourite poem, chosen at random. Its message that nature would carry on without humans is exactly what has happened."],
      [6, "How does Bradbury warn against technology and war in this story?", "The story has no human characters. Technology works perfectly: it cooks, cleans and entertains, but it serves no one, since the family has been wiped out by a nuclear bomb. Their silhouettes on the wall are the only trace of them. The dying dog is incinerated by the cleaning mice. The house cannot think or grieve; it can only follow its program. When a fire starts, the house fights back and fails, and only one voice remains, repeating the date. Teasdale's poem says nature would not miss mankind. Bradbury warns that technology without wisdom, and the nuclear arms race, could destroy us, while our machines carry on meaninglessly."],
    ],
    mcqs: [
      ["Where is the house located?", ["Allendale, California", "New York", "London", "Chicago"], 0, "The voice says it is in Allendale, California."],
      ["What destroyed the family?", ["A flood", "A nuclear blast", "A fire", "A disease"], 1, "Their shadows were burnt on the wall by the blast."],
      ["Whose poem does the house read?", ["Robert Frost", "Sara Teasdale", "Emily Dickinson", "Walt Whitman"], 1, "Sara Teasdale's 'There Will Come Soft Rains'."],
      ["How is the house destroyed?", ["Earthquake", "Fire", "Bomb", "Storm"], 1, "A falling bough breaks a window and starts a fire."],
    ] },
  { unit: PS, title: "Indigo", by: "Satyajit Ray",
    points: ["The narrator, Aniruddha Bose, breaks a road journey with a night's stay in an old dak bungalow", "In the night he lives through the experience of a British indigo planter from the nineteenth century", "Supernatural suspense set against the history of indigo planters' oppression of Bengal's peasants"],
    quick: [["What is a dak bungalow?", "A government rest house, built in colonial times for travelling officials."], ["What was the indigo revolt?", "The 1859–60 uprising of Bengal's peasants against European planters who forced them to grow indigo."]],
    questions: [
      [3, "How does Satyajit Ray build an atmosphere of mystery in 'Indigo'?", "An isolated old bungalow, a lonely night, colonial furniture and fading light create unease. The narrator's calm, rational voice makes the strange experience that follows more convincing."],
      [3, "What historical background does the story draw on?", "In colonial Bengal, European indigo planters forced peasants to grow indigo on unfair terms, which led to the indigo revolt of 1859–60. The story's planter belongs to that period."],
      [6, "How does 'Indigo' combine the supernatural with history?", "The narrator is an ordinary, rational man on a journey. His stay in the dak bungalow becomes a passage into the past, where he lives a planter's experience as if it were his own. Ray uses the supernatural not just to frighten but to bring history close: the old buildings and the planter's life point to the colonial exploitation of indigo farmers. The past is not dead; it lingers in places. Ray, also a great film-maker, keeps the telling precise and understated, so the ghostly element feels real. The story is both a suspense tale and a reminder of a painful chapter in Bengal's history."],
    ],
    mcqs: [
      ["Where does the narrator spend the night?", ["A hotel", "An old dak bungalow", "A friend's house", "A railway station"], 1, "He stays in a dak bungalow."],
      ["The story's historical background is:", ["The Mughal court", "Indigo planting in colonial Bengal", "The 1947 Partition", "The Mauryan empire"], 1, "It recalls the indigo planters of the nineteenth century."],
      ["Satyajit Ray was also famous as a:", ["Painter only", "Film-maker", "Singer", "Politician"], 1, "He was one of India's greatest film directors."],
      ["The story belongs to the genre of:", ["Comedy", "Supernatural suspense", "Romance", "Science fiction"], 1, "It is a ghost story with a historical setting."],
    ] },
  { unit: PS, title: "The Medicine Bag", by: "Virginia Driving Hawk Sneve",
    points: ["Martin, a Sioux teenager in Iowa, boasts to friends about his grandfather but is embarrassed when Grandpa Joe Iron Shell actually arrives", "Grandpa has come to pass on the family medicine bag and its story to Martin", "Martin learns pride in his heritage and completes the bag with a sprig of sage"],
    quick: [["Who is Joe Iron Shell?", "Martin's great-grandfather, a Sioux elder from the reservation in South Dakota."], ["What must Martin add to the medicine bag?", "A sprig of sage from the place where he lives, after his grandfather's death."]],
    questions: [
      [3, "Why is Martin embarrassed by his grandfather at first?", "His friends imagine Indians from films, and Grandpa arrives as an old man in a worn suit and cowboy boots. Martin fears his friends will laugh at him and at the medicine bag."],
      [3, "How do Martin's friends react to Grandpa?", "Contrary to Martin's fears, they are fascinated and respectful. Grandpa greets them kindly, and they admire his stories and dignity."],
      [6, "Discuss 'The Medicine Bag' as a story about identity and heritage.", "Martin lives between two worlds. He enjoys telling friends about his Sioux heritage but feels shame when his real grandfather arrives, not fitting the romantic image. Grandpa has travelled alone to give Martin the medicine bag passed down from his own grandfather, Iron Shell, whose vision quest gave the family its tradition. As Martin listens, he understands that his heritage is not a costume but a living bond with his ancestors. His friends' respect for Grandpa removes his shame. When Grandpa dies, Martin completes the ritual with a sprig of sage, accepting his place in the family line. Sneve shows the value of honouring one's roots."],
    ],
    mcqs: [
      ["Martin's grandfather belongs to which people?", ["Navajo", "Sioux", "Cherokee", "Apache"], 1, "He is a Sioux elder."],
      ["Why has Grandpa come?", ["To live with them", "To give Martin the medicine bag", "To see a doctor", "To buy land"], 1, "He came to pass on the medicine bag."],
      ["Martin is first:", ["Proud", "Embarrassed", "Angry", "Indifferent"], 1, "He is embarrassed by Grandpa's appearance."],
      ["What does Martin put in the bag at the end?", ["A feather", "A sprig of sage", "A photograph", "A coin"], 1, "A sprig of sage completes it."],
    ] },
  // ---------- Rhapsody ----------
  { unit: RP, title: "Telephone Conversation", by: "Wole Soyinka",
    points: ["An African man phones a landlady about a flat; when he says he is African, she asks 'HOW DARK?'", "He answers with biting irony: 'West African sepia', palms and soles 'peroxide blonde'", "Satire on racial prejudice: 'Madam, wouldn't you rather see for yourself?'"],
    quick: [["What colours does the speaker notice in the phone booth?", "Red: the booth, the pillar box, the double-decker bus, a sign of his anger and embarrassment."], ["How does the landlady describe the choices?", "\"Are you light or very dark?\" and later, \"like plain or milk chocolate?\""]],
    questions: [
      [3, "Why does the speaker 'confess' that he is African?", "He has learnt from experience that landladies often reject Africans, so he states it before travelling. 'Confession' ironically treats his race as if it were a crime."],
      [3, "What is the effect of the speaker's final question?", "\"Madam, wouldn't you rather see for yourself?\" turns the joke on her: he offers to show his bottom, which is 'raven black', mocking her obsession with skin colour."],
      [6, "How does Soyinka use irony and humour to expose racism in 'Telephone Conversation'?", "The landlady is polite and 'well-bred', yet her question 'HOW DARK?' reveals naked prejudice. The speaker, a well-spoken, educated man, answers with irony. He compares shades to chocolate, calls himself 'West African sepia', and notes his palms and soles are 'peroxide blonde'. The red booth and red bus mirror his rising anger, which he controls through wit. The landlady's voice is described with distaste: 'lipstick coated, long gold-rolled cigarette-holder'. By ending with an offer to let her 'see for yourself', he exposes the absurdity of judging people by colour. Humour makes the attack sharper."],
    ],
    mcqs: [
      ["The landlady asks:", ["\"Where are you from?\"", "\"HOW DARK?\"", "\"How old are you?\"", "\"Are you married?\""], 1, "The capitalised question exposes her prejudice."],
      ["The speaker describes himself as:", ["Milk chocolate", "West African sepia", "Raven black", "Brunette"], 1, "He chooses 'West African sepia'."],
      ["The main theme of the poem is:", ["Housing shortages", "Racial prejudice", "Telephone etiquette", "Friendship"], 1, "It satirises racism."],
      ["Wole Soyinka is from:", ["Ghana", "Nigeria", "Kenya", "South Africa"], 1, "He is a Nigerian writer and Nobel laureate."],
    ] },
  { unit: RP, title: "Tithonus", by: "Alfred, Lord Tennyson",
    points: ["A dramatic monologue: Tithonus, loved by Eos (Aurora), asked for immortality but not eternal youth", "He grows ever older while everything else dies: 'Me only cruel immortality consumes'", "He begs her to take back the gift and let him die and become part of the earth"],
    quick: [["Who is Tithonus speaking to?", "Eos (Aurora), goddess of the dawn."], ["What mistake did Tithonus make?", "He asked for immortality without asking for eternal youth."]],
    questions: [
      [3, "What is the contrast in the opening lines?", "\"The woods decay, the woods decay and fall… And after many a summer dies the swan.\" All living things follow the natural cycle and die, while Tithonus alone cannot."],
      [3, "Why does Tithonus envy 'happy men that have the power to die'?", "Death releases mortals from age and pain. Tithonus, withered and immortal, lives on in endless decline, so death seems a blessing."],
      [6, "What does 'Tithonus' suggest about the limits of human desire?", "Tithonus once felt like a god in Eos's love and asked for immortality, which she granted. But the Hours, resentful, took their revenge: he aged endlessly. Now he is 'a white-haired shadow' beside the ever-young dawn. He questions why any man should wish to 'vary from the kindly race of men', and pleads to be released and buried, where he will forget the empty glory of the court of dawn. Tennyson shows that wanting to escape our human limits brings suffering; mortality is not a curse but part of a natural, kindly order. Death gives life its meaning."],
    ],
    mcqs: [
      ["Tithonus asked Eos for:", ["Wealth", "Immortality", "Eternal youth", "Wisdom"], 1, "He asked for immortality only."],
      ["Eos is the goddess of:", ["War", "The dawn", "The sea", "Love"], 1, "She is the dawn goddess."],
      ["The poem is a:", ["Sonnet", "Dramatic monologue", "Ballad", "Limerick"], 1, "Tithonus speaks to a silent listener."],
      ["Tithonus wants:", ["Eternal youth", "To die", "More power", "To leave Eos"], 1, "He begs to be released into death."],
    ] },
  { unit: RP, title: "Beethoven", by: "Shane Koyczan",
    points: ["A spoken-word poem about Ludwig van Beethoven, who kept composing as he went deaf", "It speaks of struggle, mockery and isolation, and of creating in spite of them", "Koyczan connects Beethoven's story to anyone told what they cannot do"],
    quick: [["What disability did Beethoven live with?", "Progressive deafness, which by his later years left him almost completely deaf."], ["What is spoken-word poetry?", "Poetry written to be performed aloud, relying on rhythm, repetition and voice."]],
    questions: [
      [3, "Why does Beethoven make a powerful subject for the poem?", "A composer who lost the sense most important to his art and still wrote some of his greatest music, including the Ninth Symphony, is a strong symbol of perseverance."],
      [3, "What features of spoken-word poetry appear in the poem?", "Direct address, repetition, conversational language and strong rhythm, meant to be heard. It speaks to the listener rather than describing from a distance."],
      [6, "How does Koyczan turn Beethoven's life into a message for the listener?", "Koyczan presents Beethoven not as a distant genius but as a person who struggled: losing his hearing, isolated and misunderstood. Yet he kept creating, hearing the music inside himself. Koyczan, who has spoken openly about being bullied, draws the link to anyone who is mocked or told their limits. The poem's performance style, with repetition and rising intensity, carries the listener towards its message: your worth is not defined by what others think you cannot do. Beethoven's achievement becomes an invitation to persist and to create in spite of hardship."],
    ],
    mcqs: [
      ["Beethoven gradually lost his:", ["Sight", "Hearing", "Speech", "Memory"], 1, "He became deaf."],
      ["Shane Koyczan is known for:", ["Novels", "Spoken-word poetry", "Painting", "Opera"], 1, "He is a Canadian spoken-word poet."],
      ["The poem's main theme is:", ["Wealth", "Perseverance in spite of hardship", "War", "Romance"], 1, "It celebrates creating despite disability."],
      ["Beethoven composed his Ninth Symphony when he was:", ["A child", "Almost completely deaf", "In perfect health", "Not yet a musician"], 1, "He wrote it in his late, deaf years."],
    ] },
  { unit: RP, title: "Small Towns and the River", by: "Mamang Dai",
    points: ["\"Small towns always remind me of death\": the poet reflects on loss in a small town of Arunachal Pradesh", "The river is timeless and seems to have a soul, while human lives are brief", "Tribal rituals for the dead and a faith that the dead return to nature"],
    quick: [["Which region does Mamang Dai write about?", "Arunachal Pradesh, in north-east India, and the Adi community's beliefs."], ["What does the river stand for?", "Time, continuity and eternity, flowing on while lives end."]],
    questions: [
      [3, "Why do small towns remind the poet of death?", "In a small town everyone knows everyone, so each death is felt by all. Life seems unchanging and quiet, and the rituals of mourning are a shared, visible part of life."],
      [3, "How is the river described in the poem?", "As a living presence with a soul, flowing endlessly, rising in summer, carrying the past and the future. It contrasts with the short lives of the townspeople."],
      [6, "Discuss the themes of life, death and nature in 'Small Towns and the River'.", "Mamang Dai opens by linking small towns with death: their stillness and close community make loss deeply felt. Against this, the river flows on forever, seeming to know the way to the source of life. The poem describes rituals for the dead, offerings and prayers, showing the community's faith that the dead pass into the natural world. Nature is not indifferent here; it is sacred and continuous. The poem balances grief with acceptance: individuals pass, but life, like the river, goes on. Dai's quiet, meditative tone draws on the beliefs of her community in Arunachal Pradesh."],
    ],
    mcqs: [
      ["\"Small towns always remind me of\":", ["Childhood", "Death", "Festivals", "Markets"], 1, "The poem opens with this line."],
      ["The river in the poem symbolises:", ["Danger", "Time and continuity", "Wealth", "Trade"], 1, "It flows on beyond human lives."],
      ["Mamang Dai is from:", ["Assam", "Arunachal Pradesh", "Kerala", "Punjab"], 1, "She writes about Arunachal Pradesh."],
      ["The tone of the poem is:", ["Comic", "Reflective", "Angry", "Excited"], 1, "It is quiet and meditative."],
    ] },
  { unit: RP, title: "Death be not Proud", by: "John Donne",
    points: ["A Holy Sonnet addressed to Death, which the poet refuses to fear", "Death is only like sleep, a slave to 'fate, chance, kings, and desperate men', and no stronger than poppy or charms", "Faith in eternal life: 'One short sleep past, we wake eternally, / And death shall be no more; Death, thou shalt die.'"],
    quick: [["What figure of speech is used in addressing Death?", "Apostrophe and personification: Death is spoken to as a person."], ["Why does the poet call Death a slave?", "Because it depends on fate, chance, kings and desperate men to do its work."]],
    questions: [
      [3, "How does the poet compare death to sleep?", "Rest and sleep, which are only pictures of death, give pleasure; so death itself must give even more. The best men go with death soonest, to rest their bones and free their souls."],
      [3, "Explain 'Death, thou shalt die.'", "After the 'short sleep' of death, the soul wakes to eternal life, and death will have no more power. The paradox shows the poet's Christian faith that death itself will end."],
      [6, "How does Donne strip Death of its power in 'Death be not Proud'?", "Donne speaks directly to Death and argues that it should not be proud, for it is neither mighty nor dreadful. Those it thinks it kills do not die. Death is like sleep, which brings pleasure. It is a slave to fate, chance, kings and desperate men, and lives with poison, war and sickness. Poppy and charms bring sleep as well as Death's stroke can. Finally, faith in resurrection defeats it: after one short sleep we wake eternally, and Death shall die. Through argument, paradox and a confident tone, Donne turns the conqueror into the conquered."],
    ],
    mcqs: [
      ["The poem is a:", ["Ballad", "Sonnet", "Ode", "Elegy"], 1, "It is one of Donne's Holy Sonnets."],
      ["Death is called a slave to:", ["Love and beauty", "Fate, chance, kings and desperate men", "Time and space", "God alone"], 1, "As listed in the poem."],
      ["The last line is:", ["\"Death, thou art mighty\"", "\"Death, thou shalt die\"", "\"Death is sleep\"", "\"Death, be kind\""], 1, "\"And death shall be no more; Death, thou shalt die.\""],
      ["John Donne is associated with:", ["Romantic poetry", "Metaphysical poetry", "Victorian poetry", "Modernism"], 1, "He is the leading Metaphysical poet."],
    ] },
];
