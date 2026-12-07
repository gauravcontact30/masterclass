/*
 * Class 10 English literature for Subject Notes (user request 2026-12-07): every chapter of the two NCERT readers that
 * CBSE and UP Board both prescribe, First Flight (prose and poems) and Footprints without Feet. Each chapter has three
 * study points, short answers, board questions on the current pattern (3-mark short answers in about 40–50 words,
 * a 6-mark long answer in about 100–120 words) with model answers, and four MCQs; the notes page tops a chapter's quiz
 * up to ten from the rest of its book. ICSE uses its own selections, so these chapters are not shown there.
 */
export type LitChapter = {
  /** The book or part: First Flight and Footprints here; ICSE and ISC units in lib/board-exams/notes-literature-cisce.ts. */
  unit: string;
  title: string; by: string;
  points: [string, string, string];
  quick: [string, string][];
  /** [marks, question, model answer] */
  questions: [number, string, string][];
  /** [question, options, correct index, why] */
  mcqs: [string, [string, string, string, string], number, string][];
};

export const LIT_UNITS = ["First Flight: prose", "First Flight: poems", "Footprints without Feet"] as const;

export const LIT_10: LitChapter[] = [
  // ---------- First Flight: prose ----------
  { unit: "First Flight: prose", title: "A Letter to God", by: "G. L. Fuentes",
    points: ["Lencho's faith in God after a hailstorm destroys his corn crop", "The postmaster's kindness: the employees collect money to keep the faith alive", "The irony of Lencho calling the people who helped him a bunch of crooks"],
    quick: [["What did Lencho compare the raindrops to?", "New coins: the big drops were ten-cent pieces and the little ones five-cent pieces."], ["How much did Lencho ask God for?", "A hundred pesos, to sow his field again and live until the new crop."]],
    questions: [
      [3, "Why did the postmaster decide to answer Lencho's letter?", "The postmaster first laughed at the letter, then was moved by Lencho's faith. He did not want to shake the faith of a man who believed so firmly in God, so he collected money from his employees and friends and sent it, signed 'God'."],
      [3, "Who does Lencho think took the rest of the money, and what is ironic about it?", "Lencho received seventy pesos instead of a hundred and believed the post office employees had kept the rest, calling them 'a bunch of crooks'. The irony is that those very employees had given the money out of their own pockets."],
      [6, "Faith can be a source of strength and of blindness. Discuss with reference to Lencho.", "Lencho's faith gives him strength: after the hailstorm leaves his family hungry, he does not despair but writes to God with complete certainty of help. The same faith makes him blind. He cannot imagine that people helped him, so when seventy pesos arrive he does not doubt God, only the men who gave the money, and calls them crooks. His trust in God is unshaken while his trust in people is lost. The story shows that simple faith gives hope in a crisis, but faith without reason can make us ungrateful to the human kindness that answers our prayers."],
    ],
    mcqs: [
      ["What destroyed Lencho's crop?", ["A flood", "A hailstorm", "Locusts", "A drought"], 1, "Huge hailstones fell for an hour and left the field white, as if covered with salt."],
      ["How much money did Lencho receive?", ["100 pesos", "50 pesos", "70 pesos", "Nothing"], 2, "The postmaster could collect only a little more than half: seventy pesos."],
      ["What did Lencho call the post office employees?", ["Kind people", "A bunch of crooks", "Messengers of God", "Thieves of hope"], 1, "In his second letter he asked God not to send money by mail because the employees were 'a bunch of crooks'."],
      ["The 'only hope' of Lencho's family was:", ["The bank", "The help of God", "Their neighbours", "The government"], 1, "In his heart Lencho had a single hope: help from God."],
    ] },
  { unit: "First Flight: prose", title: "Nelson Mandela: Long Walk to Freedom", by: "Nelson Mandela",
    points: ["The inauguration of 10 May 1994: South Africa's first democratic, non-racial government", "Every man's twin obligations: to his family and to his people and country", "Courage is not the absence of fear but the triumph over it; the oppressor too must be freed"],
    quick: [["Where did the inauguration take place?", "In the amphitheatre of the Union Buildings in Pretoria."], ["What does Mandela call 'the greatest wealth' of his country?", "Its people, finer and truer than the purest diamonds."]],
    questions: [
      [3, "What are the 'twin obligations' Mandela mentions, and why could he not fulfil both?", "Every man has obligations to his family, parents, wife and children, and to his people, community and country. In apartheid South Africa a black man who tried to fulfil his duty to his people was punished and isolated, so Mandela was forced to leave his family to serve his country."],
      [3, "Why does Mandela say the oppressor must be liberated as surely as the oppressed?", "He says a person who takes away another's freedom is a prisoner of hatred, locked behind the bars of prejudice and narrow-mindedness. Both the oppressor and the oppressed are robbed of their humanity, so both need freedom."],
      [6, "How did Mandela's idea of freedom change from boyhood to adulthood?", "As a boy Mandela thought he was born free: free to run in the fields, swim and roast mealies, as long as he obeyed his father and the tribe's customs. As a student he wanted transitory freedoms, to stay out at night and read what he liked. As a young man in Johannesburg he saw that these freedoms were an illusion, because his brothers and sisters were not free. His hunger for his own freedom became a hunger for the freedom of his people to live with dignity. That changed a frightened young man into a bold one and made him give up family life for the struggle."],
    ],
    mcqs: [
      ["On which date was Mandela sworn in as President?", ["26 January 1994", "10 May 1994", "15 August 1994", "2 February 1990"], 1, "The inauguration took place on 10 May 1994."],
      ["Who were the two Deputy Presidents sworn in with Mandela?", ["De Klerk and Mbeki", "Tambo and Sisulu", "Tutu and Mbeki", "De Klerk and Tutu"], 0, "Mr de Klerk was the first Deputy President and Thabo Mbeki the second."],
      ["According to Mandela, courage is:", ["Having no fear", "The triumph over fear", "Fighting with weapons", "Obeying the law"], 1, "'The brave man is not he who does not feel afraid, but he who conquers that fear.'"],
      ["The 'apartheid' system was based on:", ["Religion", "Language", "Racial discrimination", "Wealth"], 2, "Apartheid divided people by race and denied black people their rights."],
    ] },
  { unit: "First Flight: prose", title: "Two Stories about Flying", by: "Liam O'Flaherty; Frederick Forsyth",
    points: ["His First Flight: a young seagull's fear, and the hunger that makes him fly", "The Black Aeroplane: a pilot lost in a storm is guided home by a mysterious plane", "Both stories: fear overcome, and help that comes from an unexpected place"],
    quick: [["How did the mother seagull make her son fly?", "She held a piece of fish just out of his reach; he dived for it in hunger and spread his wings."], ["What was strange about the black aeroplane?", "It had no lights, and the control tower said no other aeroplane was flying that night."]],
    questions: [
      [3, "Why was the young seagull afraid to fly?", "Every time he ran to the edge of the ledge and saw the great expanse of sea below, he felt his wings would not support him. His brothers and sister had flown easily, but he was too afraid to take the plunge."],
      [3, "Why did the narrator of 'The Black Aeroplane' decide to fly into the storm?", "He was flying an old Dakota from Paris to England, dreaming of breakfast with his family. He thought of going back to Paris but wanted to get home, so he took the risk and flew straight into the storm."],
      [6, "Compare the young seagull and the pilot. What does each learn?", "Both face a frightening first: the seagull his first flight, the pilot a storm with his instruments dead and little fuel. The seagull is paralysed by fear until hunger forces him off the ledge, and then he discovers he can fly. The pilot takes a risk and then cannot get out of it, until a black aeroplane appears and leads him to a runway. The seagull learns that confidence comes only by trying; the pilot learns humility, because he never finds out who saved him. Both stories say that fear can be overcome, and that help often comes when we have nearly given up."],
    ],
    mcqs: [
      ["What finally made the young seagull fly?", ["His father pushed him", "Hunger and the fish his mother held", "A strong wind", "His brother's taunts"], 1, "Maddened by hunger, he dived at the fish his mother held and found himself flying."],
      ["Which aircraft was the narrator flying in 'The Black Aeroplane'?", ["A Boeing", "A Dakota", "A Concorde", "A glider"], 1, "He was flying an old Dakota from Paris to England."],
      ["When the pilot reached the storm, his instruments:", ["Worked perfectly", "Went dead", "Showed rising fuel", "Showed a new route"], 1, "The compass and the radio failed inside the clouds."],
      ["What did the woman in the control room say about the black aeroplane?", ["It had landed first", "It belonged to the air force", "No other aeroplane was flying that night", "It was a ghost of the war"], 2, "She said his was the only aeroplane she could see on the radar."],
    ] },
  { unit: "First Flight: prose", title: "From the Diary of Anne Frank", by: "Anne Frank",
    points: ["Why Anne keeps a diary, and why she names it Kitty", "Her family, school and the move to Holland", "Mr Keesing's punishments and the essays that win him over"],
    quick: [["Why did Anne call her diary Kitty?", "She wanted the diary to be the true friend she never had, so she gave it a name."], ["What was the title of Anne's third essay?", "'Quack, Quack, Quack,' said Mistress Chatterback, written as a poem."]],
    questions: [
      [3, "Why does Anne say that 'paper has more patience than people'?", "She felt lonely and had no one to confide in, though she had family and friends. On a gloomy day she felt that paper would listen to her thoughts without judging or tiring of her, so she chose a diary as her friend."],
      [3, "How did Anne turn Mr Keesing's punishment into a success?", "Mr Keesing made her write essays because she talked in class. She argued in 'A Chatterbox' that talking is a student's trait inherited from her mother. When he set a third essay as a joke, she wrote a witty poem; he read it out, laughed and stopped punishing her."],
      [6, "What kind of person was Anne Frank, as she appears in her diary?", "Anne was thirteen, intelligent and unusually thoughtful for her age. She felt lonely despite a loving family and about thirty people she could call friends, so she made her diary her confidante. She was honest about her feelings and her fears for her exams. She was witty: she answered her teacher's punishments with clever arguments and a humorous poem. She was confident and mature, able to judge people around her fairly. Her diary shows a sensitive girl who used writing to understand herself, which is why it moves readers even today."],
    ],
    mcqs: [
      ["On which occasion did Anne receive the diary?", ["New Year", "Her thirteenth birthday", "School prize day", "Passover"], 1, "The diary was a birthday present when she turned thirteen."],
      ["Why did Mr Keesing punish Anne?", ["Coming late", "Talking too much in class", "Poor maths marks", "Not doing homework"], 1, "He was annoyed with her for talking in class all the time."],
      ["What was the topic of Anne's first essay?", ["A Chatterbox", "My Family", "Holland", "Kitty"], 0, "Her first punishment essay was titled 'A Chatterbox'."],
      ["'Paper has more patience than people' means:", ["Paper lasts longer", "Paper listens without judging", "People do not read", "Writing is easier than speaking"], 1, "Anne felt she could tell paper what she could not tell people."],
    ] },
  { unit: "First Flight: prose", title: "Glimpses of India", by: "Lucio Rodrigues; Lokesh Abrol; Arup Kumar Datta",
    points: ["A Baker from Goa: the pader, his bread and his place in Goan village life", "Coorg: the land of the Kodavus, coffee, the Kaveri and the Brahmagiri hills", "Tea from Assam: Pranjol and Rajvir, the tea gardens and the legends of tea"],
    quick: [["What was the baker called in Goa?", "A pader; his traditional dress was a single-piece long frock called a kabai."], ["Which legend about tea involves Bodhidharma?", "He cut off his eyelids to stay awake in meditation, and ten tea plants grew where they fell."]],
    questions: [
      [3, "Why is the baker an important part of Goan village life?", "Bread was needed for every occasion: marriage gifts of sweet bread called bol, cakes and bolinhas at Christmas, and sandwiches for a daughter's engagement. The baker's jingling bamboo announced his arrival every morning, and his trade was still alive even after the Portuguese left."],
      [3, "Who are the Kodavus and what are they known for?", "The people of Coorg are possibly of Greek or Arab descent. They wear the kuppia, a long black coat with an embroidered waist-belt, are known for martial traditions and hospitality, and are the only people in India allowed to carry firearms without a licence."],
      [6, "Describe the three places and ways of life in 'Glimpses of India'.", "The three pieces show the variety of India. In Goa, the old Portuguese tradition of bread-making survives: the pader still comes each morning with the thud of his bamboo staff, and bread marks every festival and ceremony. Coorg, the smallest district of Karnataka, is a land of rolling hills, coffee estates and rain forests, with brave and hospitable people, adventure sports on the Kaveri and elephants at Dubare. In Assam, Rajvir sees the endless green tea gardens of Dhekiabari and tells the legends of Shen Nung and Bodhidharma. Together they show India's food, landscape and history."],
    ],
    mcqs: [
      ["What is a 'kabai'?", ["A sweet bread", "The baker's long frock", "A bamboo staff", "A bread basket"], 1, "The baker's traditional dress was a single-piece long frock reaching down to the knees."],
      ["Coorg lies between:", ["Mysore and Mangalore", "Goa and Mumbai", "Chennai and Madurai", "Kochi and Kozhikode"], 0, "Coorg is midway between Mysore and the coastal town of Mangalore."],
      ["Which tea estate was Pranjol's father the manager of?", ["Darjeeling", "Dhekiabari", "Nilgiri", "Munnar"], 1, "Pranjol's father managed the tea garden at Dhekiabari."],
      ["According to the Chinese legend, tea was discovered by:", ["Bodhidharma", "Emperor Shen Nung", "Marco Polo", "A Buddhist monk in Assam"], 1, "Leaves fell into the water Emperor Shen Nung was boiling, giving it a delicious flavour."],
    ] },
  { unit: "First Flight: prose", title: "Mijbil the Otter", by: "Gavin Maxwell",
    points: ["How Maxwell got an otter in Iraq and named it Mijbil", "Mij's playfulness, love of water and the journey to London", "A new subspecies: Maxwell's otter"],
    quick: [["Where did Maxwell get Mijbil?", "In Basra, Iraq; two Arabs brought it from the marshes of the Tigris."], ["How was the otter named by zoologists?", "Lutrogale perspicillata maxwelli, or Maxwell's otter."]],
    questions: [
      [3, "Why did Maxwell want to keep an otter, and how did he get one?", "He was travelling in southern Iraq and wanted an otter instead of a dog. His friend suggested he get one from the Tigris marshes, where otters were common. In Basra, two Arabs brought him a small otter in a sack."],
      [3, "How did Mij behave in the box on the aeroplane?", "Mij tore the lining of the box and got out. He escaped and ran around the plane, causing panic among the passengers. The air hostess helped Maxwell, and Mij finally sat on his knees."],
      [6, "What do we learn about otters from the story?", "Otters are playful, intelligent animals with a strong love of water. Mij made a fountain of water by playing in the bathtub and learnt to turn on the tap himself. He played with a rubber ball and marbles, juggling them for hours. He was affectionate and trusted Maxwell after a short time, following him like a dog. He hated being shut in, as the journey showed. The questions of Londoners, who called him a seal, a beaver or a squirrel, show how rare such otters were. The story shows a deep bond between people and animals."],
    ],
    mcqs: [
      ["Where did Maxwell receive his otter?", ["Cairo", "Basra", "Baghdad", "London"], 1, "The otter was brought to him in Basra, Iraq."],
      ["How did Mij get out of the box on the plane?", ["Maxwell opened it", "He tore the lining and escaped", "The air hostess let him out", "The lid broke"], 1, "Mij tore the box's lining in his struggle and got free."],
      ["What did Mij enjoy most?", ["Sleeping", "Water and play", "Eating rice", "Climbing trees"], 1, "He would go mad with joy in the water, rolling and splashing."],
      ["People in London thought Mij was:", ["A seal, a beaver or a squirrel", "A cat", "A rat", "A puppy"], 0, "Londoners asked if it was a seal, a beaver, a hippo or a squirrel."],
    ] },
  { unit: "First Flight: prose", title: "Madam Rides the Bus", by: "Vallikkannu",
    points: ["Valli's dream of a bus ride and how she saves for it", "Her first journey: the town, the conductor and the passengers", "The dead cow on the way back: her first understanding of death"],
    quick: [["How much was the fare each way?", "Thirty paise; Valli saved sixty paise for the round trip."], ["What did Valli refuse on the bus?", "An orange sweet from the conductor; she did not want to be in his debt."]],
    questions: [
      [3, "How did Valli plan and save for her bus ride?", "She listened carefully to conversations about the bus and learnt the fare and the time of the journey. She saved every coin she got, resisting toys and sweets, until she had sixty paise. She chose the afternoon, when her mother napped, so she would not be missed."],
      [3, "Why was Valli unhappy on her way back home?", "She saw a young cow that had amused her on the way to town lying dead by the road, hit by a vehicle. The sight frightened and saddened her; she no longer wanted to look out of the window."],
      [6, "Valli is eight, but she behaves like an adult. Do you agree?", "Valli shows maturity beyond her years. She planned the trip like a grown-up, finding out the fare, the route and the time, and saving sixty paise patiently. On the bus she was dignified and independent: she refused help to climb in, insisted on paying her own fare and would not accept a sweet she could not repay. She answered the passengers' teasing with confidence, earning the name 'madam'. Yet she was still a child, delighting in the view and saddened by the dead cow, her first meeting with death. She is a confident, curious and self-respecting girl."],
    ],
    mcqs: [
      ["How old was Valli?", ["Six", "Eight", "Ten", "Twelve"], 1, "Valli was an eight-year-old girl."],
      ["How much money did Valli save for the trip?", ["Thirty paise", "Fifty paise", "Sixty paise", "One rupee"], 2, "The fare was thirty paise each way."],
      ["Why did the conductor call Valli 'madam'?", ["She was rich", "She behaved in a grown-up way", "She was his teacher's daughter", "She sat in front"], 1, "Her serious, independent manner amused him."],
      ["What made Valli sad on the return journey?", ["She lost her money", "She saw a dead cow", "The bus broke down", "Her mother found out"], 1, "The cow she had seen running ahead of the bus lay dead by the road."],
    ] },
  { unit: "First Flight: prose", title: "The Sermon at Benares", by: "Betty Renshaw",
    points: ["Siddhartha's path from prince to the Buddha", "Kisa Gotami's search for a mustard seed from a house without death", "The sermon: life is short and death certain; the wise do not grieve"],
    quick: [["What did the Buddha ask Kisa Gotami to bring?", "A handful of mustard seed from a house where no one had lost a child, husband, parent or friend."], ["Where did the Buddha preach his first sermon?", "At Benares, beside the Ganga."]],
    questions: [
      [3, "Why did the Buddha send Kisa Gotami for mustard seed?", "He knew no house was free of death. By sending her from house to house he let her discover for herself that death comes to all, so she would understand that her grief was shared and accept her son's death."],
      [3, "What did Kisa Gotami realise in the end?", "Sitting at the wayside and watching the lights of the city flicker and go out, she realised that human life is like those lights. She saw that she had been selfish in her grief and that death is common to all."],
      [6, "What is the central message of the Buddha's sermon, and how does Kisa Gotami's story teach it?", "The Buddha teaches that life in this world is brief and full of pain, and that all who are born must die, as ripe fruit must fall and earthen pots must break. Weeping does not bring peace; it only brings more pain and harms the body. The wise, who understand this, do not grieve. Kisa Gotami learnt it through experience rather than argument. Mad with grief, she went from house to house for a mustard seed, but every family had lost someone. Her own loss became part of a universal truth, and she accepted it with calm."],
    ],
    mcqs: [
      ["What was the Buddha's name as a prince?", ["Ashoka", "Siddhartha Gautama", "Mahavira", "Bodhidharma"], 1, "Gautama Buddha was born Prince Siddhartha Gautama."],
      ["Kisa Gotami went to the Buddha because:", ["She was poor", "Her only son had died", "She wanted to become a nun", "Her husband was ill"], 1, "She carried her dead son from house to house asking for medicine."],
      ["Could Kisa Gotami find the mustard seed she was asked for?", ["Yes, at the first house", "Yes, from a rich family", "No, every house had known death", "No, mustard was not grown there"], 2, "Mustard was everywhere, but not in a house untouched by death."],
      ["'Bodhi' means:", ["Wisdom or enlightenment", "Tree", "Peace", "Prince"], 0, "He sat under a tree, later called the Bodhi Tree (Tree of Wisdom), and was enlightened."],
    ] },
  { unit: "First Flight: prose", title: "The Proposal", by: "Anton Chekhov",
    points: ["A one-act farce about a marriage proposal among landowners", "Lomov, Chubukov and Natalya quarrel over Oxen Meadows and the dogs Guess and Squeezer", "Satire on the greed and pride of the rich, and marriage as a bargain"],
    quick: [["What is the first quarrel about?", "Who owns the Oxen Meadows, which lie between the two estates."], ["What is the second quarrel about?", "Whose dog is better: Lomov's Guess or Natalya's Squeezer."]],
    questions: [
      [3, "Why does Lomov want to marry Natalya?", "He is thirty-five, nervous and a hypochondriac, and thinks it is time to settle down. Natalya is an excellent housekeeper, not bad-looking and well educated. The marriage would also join their neighbouring estates."],
      [3, "How does Chubukov react to Lomov's proposal, and why?", "He is delighted and embraces Lomov, saying he has long wished for it. Though he calls himself a loving father, his joy shows he wants to marry off his daughter to a rich neighbour; later he quarrels with Lomov as easily as he welcomed him."],
      [6, "How does Chekhov use humour and quarrels in 'The Proposal' to criticise society?", "The play is a farce built on quarrels. Lomov comes to propose but begins talking about the Oxen Meadows, and the proposal is forgotten in a fight over land. Natalya, on learning he came to propose, makes her father bring him back, only to start another fight about dogs. Lomov keeps fainting and complaining of palpitations. In the end Chubukov joins their hands in haste and they marry while still quarrelling. Through this humour Chekhov mocks the rich landowning class, whose pride, greed and love of property matter more than love, and shows marriage as a business deal."],
    ],
    mcqs: [
      ["What type of play is 'The Proposal'?", ["Tragedy", "One-act farce", "History play", "Musical"], 1, "It is a one-act comedy built on exaggerated quarrels."],
      ["Lomov's dog is called:", ["Squeezer", "Guess", "Tom", "Leap"], 1, "Lomov's dog is Guess; Natalya's family dog is Squeezer."],
      ["The land the families quarrel over is:", ["Oxen Meadows", "Green Fields", "Birch Grove", "Volchanetsky Hills"], 0, "Both claim the Oxen Meadows between their estates."],
      ["Lomov suffers from:", ["Blindness", "Palpitations and nervousness", "Deafness", "A broken leg"], 1, "He keeps complaining of palpitations, a numb foot and a twitching eye."],
    ] },

  // ---------- First Flight: poems ----------
  { unit: "First Flight: poems", title: "Dust of Snow", by: "Robert Frost",
    points: ["A crow shakes down dust of snow from a hemlock tree onto the poet", "A small moment of nature changes the poet's sad mood", "Crow and hemlock, usually symbols of gloom, bring joy"],
    quick: [["What is 'rued' in the poem?", "Regretted; the poet had regretted or wasted the day so far."], ["Why are the crow and the hemlock unusual choices?", "Both usually suggest sorrow or death, yet here they lift the poet's mood."]],
    questions: [
      [3, "How does the dust of snow change the poet's mood?", "The poet was sad and had been regretting the day. When a crow shook down a dust of snow on him from a hemlock tree, the simple act refreshed him, changed his mood and saved the rest of his day from being wasted."],
      [6, "Small things can make a big difference. Explain with reference to 'Dust of Snow'.", "Frost's poem shows how a tiny, ordinary event can transform a person's state of mind. The poet is in a dejected mood and feels the day is wasted. A crow sitting on a hemlock tree shakes down a little snow on him. This small touch of nature lifts his spirits, and he feels that some part of the day can still be saved. Frost chooses the crow and the hemlock, normally signs of gloom, to show that joy can come from unexpected sources. The poem teaches us to notice small moments of nature, which can heal and refresh us."],
    ],
    mcqs: [
      ["Which tree is mentioned in 'Dust of Snow'?", ["Oak", "Hemlock", "Pine", "Maple"], 1, "The crow shook down snow from a hemlock tree."],
      ["The poet's mood at the start of the poem was:", ["Joyful", "Sad and regretful", "Angry", "Excited"], 1, "He had 'rued' (regretted) the day."],
      ["The rhyme scheme of each stanza is:", ["aabb", "abab", "abcb", "abba"], 1, "Crow/snow and tree/me: abab."],
      ["The crow is usually a symbol of:", ["Joy", "Ill omen or sorrow", "Peace", "Wisdom"], 1, "Frost uses an ill omen to bring a happy change."],
    ] },
  { unit: "First Flight: poems", title: "Fire and Ice", by: "Robert Frost",
    points: ["Two views of how the world will end: in fire or in ice", "Fire stands for desire, ice for hatred", "Either human passion is strong enough to destroy the world"],
    quick: [["What does fire stand for in the poem?", "Desire: greed, lust and endless wanting."], ["What does ice stand for?", "Hatred: coldness, indifference and rigidity."]],
    questions: [
      [3, "What do 'fire' and 'ice' symbolise, and what is the poet's message?", "Fire symbolises desire and ice symbolises hatred. The poet says that from his experience of desire he favours fire, but hatred is equally powerful; both can destroy the world. He warns us to control these emotions."],
      [6, "How does Frost use 'Fire and Ice' to comment on human nature?", "The poem begins with a scientific debate about whether the world will end in fire or in ice, but turns it into a comment on human nature. Fire stands for desire, which spreads quickly and consumes everything, like greed. Ice stands for hatred, which is cold, rigid and slowly destroys relationships. The poet says he has 'tasted of desire' and sides with fire, but adds that hate is 'also great' and 'would suffice'. Through simple words and a light tone he gives a serious warning: unchecked human emotions, not natural disasters alone, are capable of destroying the world."],
    ],
    mcqs: [
      ["In 'Fire and Ice', fire symbolises:", ["Hatred", "Desire", "Knowledge", "Anger at nature"], 1, "The poet links fire with 'what I've tasted of desire'."],
      ["Ice in the poem stands for:", ["Peace", "Hatred", "Cold weather", "Death"], 1, "'I know enough of hate to say that for destruction ice is also great.'"],
      ["The poet holds with those who favour:", ["Ice", "Fire", "Neither", "Both equally"], 1, "From his experience of desire, he holds with those who favour fire."],
      ["The word 'suffice' means:", ["Fail", "Be enough", "Destroy", "Melt"], 1, "Ice too would be enough to destroy the world."],
    ] },
  { unit: "First Flight: poems", title: "A Tiger in the Zoo", by: "Leslie Norris",
    points: ["The tiger in its cage, pacing quietly with hidden rage", "What it would do in the wild: hunt by the water hole, terrorise the village", "A plea against caging wild animals"],
    quick: [["What does the tiger do in the cage?", "He stalks the few steps of his cage, ignores the visitors and stares at the stars at night."], ["Where should the tiger be, according to the poet?", "Lurking in the long grass near the water hole, or snarling at the edge of the forest."]],
    questions: [
      [3, "Contrast the tiger in the zoo with the tiger in the wild.", "In the zoo the tiger is locked in a concrete cell, pacing silently with quiet rage, ignoring visitors. In the wild he would hide in the long grass near a water hole to hunt deer, and terrorise villagers by snarling and showing his white fangs."],
      [6, "What is the poet's attitude to keeping animals in zoos?", "Norris sympathises with the caged tiger and criticises zoos. The tiger's 'quiet rage' and his pacing in a 'concrete cell' show his helplessness and frustration. The poet sets this beside the tiger's natural life: sliding through long grass, hunting deer and frightening villages, where his strength and beauty have meaning. In the last stanza the tiger stares at the brilliant stars, longing for freedom. The contrast shows that a cage robs a wild creature of its nature and dignity, and the poem appeals to readers to let wild animals live free in their own habitat."],
    ],
    mcqs: [
      ["The tiger's stripes are described as:", ["Velvet", "Vivid", "Faded", "Dull"], 1, "'He stalks in his vivid stripes.'"],
      ["Who does the tiger ignore in the zoo?", ["The keeper", "The visitors", "Other animals", "The stars"], 1, "He ignores the visitors."],
      ["At night the tiger:", ["Sleeps peacefully", "Hears the patrolling cars and stares at the stars", "Roars loudly", "Eats meat"], 1, "He hears the last voice and the patrolling cars, and stares at the brilliant stars."],
      ["'Quiet rage' is an example of:", ["Simile", "Oxymoron", "Metaphor", "Alliteration"], 1, "Two opposite ideas are put together."],
    ] },
  { unit: "First Flight: poems", title: "How to Tell Wild Animals", by: "Carolyn Wells",
    points: ["A humorous guide to identifying wild animals by what they do to you", "Lion, tiger, leopard, bear, hyena, crocodile and chameleon", "Wordplay and deliberate misspellings for rhyme and comedy"],
    quick: [["How can you identify a bear, according to the poet?", "If it gives you a great big hug."], ["How do you identify the chameleon?", "It has no ears and no wings, and you cannot see it on the tree."]],
    questions: [
      [3, "How does the poet create humour in 'How to Tell Wild Animals'?", "She gives absurd, dangerous ways to identify animals: you know it is a lion if it roars at you as you are dying, a tiger if it eats you, a bear if it hugs you. She uses deliberate misspellings like 'ingenious' and 'dying' for rhyme, and a playful tone throughout."],
      [6, "Describe how each animal is identified in the poem, and the poet's purpose.", "The Asian lion is a large, tawny beast that roars as you die; the Bengal tiger is noble, striped with black, and eats you. The leopard is spotted and, if it springs on you, you will know it. The bear hugs you; the hyena laughs or smiles; the crocodile weeps; the chameleon is like a lizard with no ears or wings, invisible against the tree. The poet's purpose is to entertain. By describing deadly encounters with a straight face, she makes children laugh while teaching them a little about each animal's appearance and habits."],
    ],
    mcqs: [
      ["You can recognise the Bengal tiger because:", ["It roars", "It is noble, striped and may eat you", "It hugs you", "It weeps"], 1, "'If he eats you up, you'll know it's the Bengal tiger.'"],
      ["Which animal 'weeps' as it eats its prey?", ["Hyena", "Crocodile", "Bear", "Leopard"], 1, "Crocodile tears are false tears."],
      ["The hyena is identified by its:", ["Spots", "Smile or laughter", "Hug", "Stripes"], 1, "The poet says the hyena 'smiles'."],
      ["The tone of the poem is:", ["Serious", "Humorous", "Tragic", "Angry"], 1, "It is a light, comic poem for children."],
    ] },
  { unit: "First Flight: poems", title: "The Ball Poem", by: "John Berryman",
    points: ["A boy loses his ball in the harbour water", "The poet lets him grieve: loss is part of growing up", "The epistemology of loss: learning how to live with what cannot be replaced"],
    quick: [["Why does the poet not offer the boy another ball?", "Another ball would be worthless; the boy must learn to bear loss himself."], ["What is meant by 'money is external'?", "Money can buy things but cannot bring back the memories and feelings attached to them."]],
    questions: [
      [3, "What lesson does the boy learn from losing his ball?", "He learns that loss is a part of life and that some things, once lost, cannot be recovered. He must learn the epistemology of loss, how to stand up and accept it, which is a step towards becoming a mature person."],
      [6, "Explain the idea of 'the epistemology of loss' in 'The Ball Poem'.", "The boy's ball bounces into the water and is lost. The poet sees him staring at the harbour and understands his grief; the ball stood for his childhood days and memories. He decides not to console the boy with another ball or with money, because 'money is external'. Instead the boy must learn the epistemology of loss: the knowledge of what it means to lose something and to stand up after it. Everyone loses things, friends and loved ones in life. Learning to bear such loss with courage is a necessary part of growing up, and the poem shows a child's first meeting with this truth."],
    ],
    mcqs: [
      ["Where did the boy's ball go?", ["Into a garden", "Into the water", "Into a drain", "Into the street"], 1, "It bounced down the street and into the water."],
      ["Why does the poet not intrude on the boy?", ["He is in a hurry", "The boy must learn to bear loss himself", "He has no money", "The boy is a stranger"], 1, "He wants the boy to learn responsibility for his loss."],
      ["'Epistemology' means:", ["The study of knowledge", "Sorrow", "Money", "A ball game"], 0, "The epistemology of loss is the knowledge of what loss means."],
      ["The ball symbolises:", ["Wealth", "Childhood and its happy memories", "Sport", "Friendship"], 1, "Losing it marks the end of a carefree time."],
    ] },
  { unit: "First Flight: poems", title: "Amanda!", by: "Robin Klein",
    points: ["A girl is constantly nagged by an adult about manners and habits", "She escapes into fantasies: a mermaid, an orphan, Rapunzel", "Children need freedom and understanding, not endless instruction"],
    quick: [["Why does Amanda want to be a mermaid?", "To drift blissfully in a languid emerald sea, alone and free."], ["Why does she want to be Rapunzel?", "To live in a tower where no one could disturb her, and never let down her hair."]],
    questions: [
      [3, "What do Amanda's daydreams tell us about her?", "They show she feels trapped and unhappy with the constant scolding. As a mermaid, an orphan or Rapunzel she imagines being alone, free and at peace. She is a sensitive child who wants freedom and silence."],
      [6, "What is the poet's message to parents in 'Amanda!'?", "The poem is a series of instructions from an adult, probably a parent: don't bite your nails, don't hunch your shoulders, finish your homework, don't eat chocolate, don't be moody. Between them, in brackets, Amanda escapes into fantasies of freedom: a mermaid in a calm sea, an orphan roaming the streets, Rapunzel alone in a tower. The ending, 'Anyone would think that I nagged at you, Amanda!', is ironic because that is exactly what the speaker does. The poet suggests that constant nagging makes children withdraw. Parents should guide gently and respect a child's need for space."],
    ],
    mcqs: [
      ["Amanda imagines herself as all of these EXCEPT:", ["A mermaid", "An orphan", "Rapunzel", "A queen"], 3, "She never imagines being a queen."],
      ["Amanda is not allowed to eat:", ["Chocolate", "Bread", "Fruit", "Vegetables"], 0, "'Don't eat that chocolate, Amanda!'"],
      ["Why does Amanda want to be an orphan?", ["She hates her parents", "To roam the streets free, with no one to nag her", "To be rich", "To get sympathy"], 1, "She imagines drawing patterns in the dust with bare feet, free."],
      ["The stanzas in brackets show:", ["The parent's words", "Amanda's thoughts", "The teacher's words", "A narrator's comment"], 1, "Amanda's daydreams are in parentheses."],
    ] },
  { unit: "First Flight: poems", title: "The Trees", by: "Adrienne Rich",
    points: ["Trees move out of the house where they were kept, back to the forest", "The empty forest waits; the trees break free at night", "A metaphor for women breaking free of confinement"],
    quick: [["Where are the trees at the start of the poem?", "Inside the house: in pots, on the veranda and in the poet's room."], ["What will the forest be like by morning?", "Full of trees again; the empty forest, where no bird could sit and no sun bury its feet, will be filled."]],
    questions: [
      [3, "How do the trees move out of the house?", "Their roots work all night to free themselves from the cracks in the veranda floor. The leaves strain toward the glass, the twigs stiffen, and the branches shuffle under the roof, until they push out through the door, like newly discharged patients."],
      [6, "Bring out the symbolism of 'The Trees'.", "On the surface the poem describes potted trees leaving a house to return to the forest, which has been empty without them. At a deeper level, the trees stand for women, confined to the home by society, and the forest for the freedom and identity that belong to them. The trees struggle all night: roots loosen, leaves strain, branches shuffle, and at last they break out through the glass. The poet stays in the house writing letters, not mentioning this departure, which suggests how quietly such change happens. The poem celebrates the struggle to break free, and argues that nature and people should live where they belong."],
    ],
    mcqs: [
      ["What is missing from the forest at the start of the poem?", ["Birds", "Trees", "Water", "Sunlight"], 1, "The forest is empty without its trees."],
      ["The trees in the poem are compared to:", ["Prisoners", "Newly discharged patients", "Soldiers", "Children"], 1, "They move like newly discharged patients half-dazed towards the clinic doors."],
      ["The trees symbolise:", ["Pollution", "Women seeking freedom", "Old age", "Wealth"], 1, "The poem is read as a feminist metaphor."],
      ["What is the poet doing while the trees move out?", ["Sleeping", "Writing long letters", "Watering plants", "Cooking"], 1, "She sits inside writing long letters."],
    ] },
  { unit: "First Flight: poems", title: "Fog", by: "Carl Sandburg",
    points: ["Fog compared to a cat that comes silently", "It sits looking over the harbour and city on silent haunches", "Then moves on, quietly, as a cat does"],
    quick: [["How does the fog come?", "On little cat feet: silently."], ["What figure of speech runs through the poem?", "An extended metaphor: the fog is a cat."]],
    questions: [
      [3, "How is the fog like a cat?", "A cat comes silently on soft feet, sits quietly on its haunches watching, and then moves away without a sound. The fog does the same: it creeps in without notice, settles over the harbour and city, and drifts away."],
      [6, "How does Sandburg use an extended metaphor in 'Fog'?", "The whole poem compares fog to a cat without using 'like' or 'as'. The fog comes 'on little cat feet', just as a cat moves silently. It 'sits looking over harbour and city on silent haunches', the way a cat sits still and watches everything. Then it 'moves on', as a cat leaves without warning. The poem is a short free-verse piece of six lines with no rhyme, matching the soft, unhurried movement of fog. Through one simple image the poet makes an ordinary weather event vivid, quiet and a little mysterious."],
    ],
    mcqs: [
      ["The fog in the poem is compared to:", ["A dog", "A cat", "A ghost", "A cloud"], 1, "It comes 'on little cat feet'."],
      ["The fog sits looking over:", ["The mountains", "The harbour and city", "The forest", "The desert"], 1, "'It sits looking over harbour and city.'"],
      ["The poem is written in:", ["Rhyming couplets", "Free verse", "Sonnet form", "Blank verse with rhyme"], 1, "There is no regular rhyme or metre."],
      ["The main figure of speech is:", ["Simile", "Metaphor", "Hyperbole", "Pun"], 1, "The fog is directly presented as a cat."],
    ] },
  { unit: "First Flight: poems", title: "The Tale of Custard the Dragon", by: "Ogden Nash",
    points: ["Belinda and her pets: Ink, Blink, Mustard and Custard the 'cowardly' dragon", "The pirate's attack: the brave pets hide, Custard fights", "A ballad mocking boastfulness: real courage shows when it is needed"],
    quick: [["Who were Belinda's pets?", "Ink the black kitten, Blink the grey mouse, Mustard the yellow dog and Custard the dragon."], ["What happened to the pirate?", "Custard jumped on him and ate him up."]],
    questions: [
      [3, "Why did the others laugh at Custard?", "Custard cried for a nice safe cage and seemed afraid, so the others, who boasted of their bravery, teased him and called him a coward."],
      [6, "'Appearances can be deceptive.' Discuss with reference to 'The Tale of Custard the Dragon'.", "Belinda's pets all boast that they are brave: Ink is as brave as a barrel of bears, Blink as a tiger in a rage, Mustard as an angry lion. Custard alone cries for a safe cage and is mocked as a coward. When a pirate climbs in at the window, the 'brave' ones run: Belinda cries for help, Ink and Blink go upstairs, and Mustard flees. Custard snorts and attacks, and gobbles up the pirate. After the danger, the others again claim they are braver, and Custard still asks for a cage. The ballad shows that true courage is not in words but in action, and that those who boast are often the weakest."],
    ],
    mcqs: [
      ["Belinda's kitten was named:", ["Blink", "Ink", "Mustard", "Custard"], 1, "Ink was the little black kitten."],
      ["Who killed the pirate?", ["Mustard", "Custard", "Belinda", "Ink"], 1, "Custard gobbled every bit of him."],
      ["What did Custard keep crying for?", ["Food", "A nice safe cage", "His mother", "Water"], 1, "He cried for a nice safe cage."],
      ["The poem is a:", ["Sonnet", "Ballad", "Ode", "Elegy"], 1, "It tells a story in rhyming quatrains, like a ballad."],
    ] },
  { unit: "First Flight: poems", title: "For Anne Gregory", by: "W. B. Yeats",
    points: ["A young woman wants to be loved for herself, not for her yellow hair", "The poet argues that young men will love her beauty", "Only God could love her for herself alone"],
    quick: [["What does 'ramparts' mean in the poem?", "Defensive walls; her honey-coloured hair falls like walls around her ears."], ["What did the old religious man say?", "He found a text proving that only God could love her for herself alone and not her yellow hair."]],
    questions: [
      [3, "Why does Anne want to dye her hair?", "She wants to be loved for her inner self, not her beautiful yellow hair. If she dyed it brown, black or carrot, young men would have to love her for her character, she thinks."],
      [6, "Bring out the theme of inner and outer beauty in 'For Anne Gregory'.", "The poem is a dialogue between the poet and a young woman with beautiful yellow hair. The poet tells her that young men, driven to despair by her hair, will never love her for herself alone. Anne replies that she can dye her hair so that men will love her for her inner beauty. The poet answers with a story of an old religious man who found a text proving that only God can love a person for herself alone. The poem says that human love is drawn first to outward beauty, while love for the soul alone is divine. It invites us to value inner beauty even though the world often does not."],
    ],
    mcqs: [
      ["Anne Gregory had hair the colour of:", ["Black", "Yellow (golden)", "Red", "Brown"], 1, "She had beautiful yellow hair."],
      ["Who can love a person for herself alone, according to the poem?", ["Parents", "Young men", "Only God", "Friends"], 2, "The old man's text said only God could."],
      ["'Ramparts' in the poem refers to:", ["Mountains", "Her hair around her ears", "Castle walls in war", "Dresses"], 1, "Her hair is like ramparts at her ears."],
      ["The poem is written as a:", ["Monologue", "Dialogue", "Letter", "Ballad"], 1, "It is a conversation between the poet and Anne."],
    ] },

  // ---------- Footprints without Feet ----------
  { unit: "Footprints without Feet", title: "A Triumph of Surgery", by: "James Herriot",
    points: ["Tricki, a pampered dog, falls ill from overfeeding by Mrs Pumphrey", "The vet takes him to his surgery and cures him with diet and exercise", "The irony of the 'triumph of surgery': common sense, not an operation"],
    quick: [["What was wrong with Tricki?", "He was grossly fat, lethargic, refused food and vomited, all from overfeeding and no exercise."], ["What did Mrs Pumphrey send to the surgery?", "Eggs, and bottles of wine and brandy as 'tonics' for Tricki, which the vet and his colleagues enjoyed."]],
    questions: [
      [3, "Why was Mrs Pumphrey worried, and what did the vet advise?", "Tricki had become very fat, refused food and was listless. The vet said he needed a strict diet and exercise, and less of the cream cakes and chocolates she gave him. When she could not refuse Tricki, he took the dog to his surgery for observation."],
      [3, "Why does the narrator call Tricki's recovery 'a triumph of surgery'?", "There was no operation; Tricki recovered simply by eating with other dogs, playing and getting exercise. The title is ironic: the vet lets Mrs Pumphrey believe it was a medical triumph."],
      [6, "Do you think Mrs Pumphrey loved Tricki wisely? What lesson does the story teach?", "Mrs Pumphrey loved Tricki deeply but foolishly. She fed him cream cakes, chocolates and extra meals, and gave in whenever he looked at her pleadingly. As a result he became obese and ill. The vet saw that the problem was too much love without sense, and cured Tricki by taking him away from her: plain food, exercise and the company of other dogs. When she took him back, she wept with joy and called it a triumph of surgery. The lesson is that love must be balanced with discipline. Parents and pet owners harm those they love when they indulge every wish."],
    ],
    mcqs: [
      ["Who was Tricki?", ["A cat", "A small dog", "A pony", "A parrot"], 1, "Tricki was Mrs Pumphrey's pet dog."],
      ["How was Tricki finally cured?", ["An operation", "Medicines", "No food for two days, then plain food and play", "Injections"], 2, "He was given only water for two days and then joined the other dogs."],
      ["What did Mrs Pumphrey send to the surgery for Tricki?", ["Toys", "Eggs, wine and brandy", "Blankets", "Cakes"], 1, "Fresh eggs, wine and brandy came as 'tonics'."],
      ["The title 'A Triumph of Surgery' is:", ["Literal", "Ironic", "Tragic", "Scientific"], 1, "No surgery was performed."],
    ] },
  { unit: "Footprints without Feet", title: "The Thief's Story", by: "Ruskin Bond",
    points: ["Hari Singh, a fifteen-year-old thief, wins Anil's trust", "He steals six hundred rupees but cannot go through with it", "Anil's silent forgiveness and the promise of education change him"],
    quick: [["What did Anil teach Hari?", "To write his name, and he promised to teach him whole sentences and to add figures."], ["How did Anil show he knew about the theft?", "The fifty-rupee note he gave Hari was still damp from the night's rain."]],
    questions: [
      [3, "Why did Hari Singh return the money he had stolen?", "At the station he realised that if he left, he would lose the chance to learn to read and write and become a respectable man, which Anil had offered. That was worth more than the money, so he returned and put it back."],
      [3, "How did Anil react when he found the money returned?", "He did not say a word about the theft. He gave Hari a fifty-rupee note, still damp from the rain, and said they would start on whole sentences that day. His silence showed he had forgiven Hari."],
      [6, "How does trust bring about a change in Hari Singh?", "Hari was a clever thief who chose his victims carefully. Anil was easy to rob, but he also trusted Hari completely: he gave him food, work and a home, and taught him to write. When Hari stole the money, he felt that Anil's sad face would not be angry, only hurt, as he had been trusted fully. At the station he saw that stealing was nothing compared to the chance of an education. He returned the money. Anil knew everything but forgave him silently. Trust and kindness achieved what punishment could not: they turned a thief toward an honest life."],
    ],
    mcqs: [
      ["How old was Hari Singh?", ["Twelve", "Fifteen", "Eighteen", "Twenty-five"], 1, "Hari Singh was fifteen."],
      ["How much money did Hari steal?", ["Fifty rupees", "Two hundred rupees", "Six hundred rupees", "A thousand rupees"], 2, "Anil had been paid for a book; Hari took the bundle of notes."],
      ["Why did Hari not board the train?", ["He missed it", "He wanted to learn to read and write", "The police stopped him", "He had no ticket"], 1, "He realised education mattered more than the money."],
      ["How did Hari know that Anil knew of the theft?", ["Anil scolded him", "The fifty-rupee note was still wet", "Anil called the police", "A neighbour told him"], 1, "The damp note showed Anil had found the money returned."],
    ] },
  { unit: "Footprints without Feet", title: "The Midnight Visitor", by: "Robert Arthur",
    points: ["Ausable, a fat secret agent, and Fowler, a writer looking for romance and adventure", "Max, a rival agent with a pistol, waits for a secret paper", "Ausable's quick invention of a balcony outwits Max"],
    quick: [["What did Max want?", "A report about new missiles, which Ausable was to receive that night."], ["What happened to Max?", "He went out of the window to hide on the 'balcony' that did not exist and fell."]],
    questions: [
      [3, "Why was Fowler disappointed with Ausable?", "Fowler expected a secret agent to be glamorous and adventurous. Ausable was fat, spoke with an accent and lived in a dull room on the sixth floor of a shabby hotel; there was nothing mysterious about him."],
      [3, "How did Ausable get rid of Max?", "He said the balcony below his window had let someone in before, and that the knock on the door was the police he had called for protection. Max, frightened, climbed out to hide on the balcony, but there was none, and he fell."],
      [6, "Ausable did not fit the image of a secret agent. How does the story show his real ability?", "Ausable did not look like an agent: he was fat, slow and lived in a dull hotel room, which disappointed the young writer Fowler. But when Max appeared with a pistol, Ausable showed his true skill. He stayed calm, did not reveal fear, and invented a balcony under his window and an annoyance about it with the management. When the waiter knocked with drinks, Ausable said it was the police. Max believed the story and stepped out of the window to hide, falling to the ground. Without any weapon, Ausable won through presence of mind and quick thinking, the real qualities of a secret agent."],
    ],
    mcqs: [
      ["Ausable's room was on which floor?", ["Second", "Fourth", "Sixth", "Tenth"], 2, "His room was at the top of a hotel, on the sixth floor."],
      ["Who was Fowler?", ["A police officer", "A writer", "A rival agent", "The hotel manager"], 1, "Fowler was a young writer hoping for adventure."],
      ["Who actually knocked on the door?", ["The police", "A waiter with drinks", "Fowler's friend", "Max's partner"], 1, "It was the waiter with the drinks Ausable had ordered."],
      ["Ausable won through his:", ["Gun", "Strength", "Presence of mind", "Money"], 2, "He outwitted Max by quick thinking."],
    ] },
  { unit: "Footprints without Feet", title: "A Question of Trust", by: "Victor Canning",
    points: ["Horace Danby, a lonely locksmith who steals once a year to buy rare books", "The robbery at Shotover Grange and the young woman in red", "Tricked into opening the safe: there is no honour among thieves"],
    quick: [["Why did Horace steal?", "To buy rare and expensive books; he robbed one safe a year."], ["What gave Horace away to the police?", "His fingerprints on the safe, because he had taken off his gloves to open it for the woman."]],
    questions: [
      [3, "How did the lady in red trick Horace?", "She pretended to be the lady of the house and said she would not call the police if he opened the safe for her, as she needed her jewels for a party. Believing her, Horace opened it without gloves. She took the jewels and he was later arrested."],
      [3, "Why does the story's title fit it?", "Horace trusted the young woman's word, as one honest person might trust another, but she was a thief herself. The story asks whether criminals can trust each other and shows that they cannot."],
      [6, "Horace Danby was 'not really honest' though 'good and respectable'. Explain.", "Horace Danby was about fifty, unmarried and a skilled locksmith with a good business and two assistants, so he looked respectable. But every year he robbed one house to buy rare books, so he was not honest. He planned the Shotover Grange robbery carefully, studying the house and the servants. He suffered from hay fever, which made him sneeze. When a charming woman in red claimed to be the owner, he believed her and opened the safe with bare hands. She was a thief and he was caught by his fingerprints. In prison he hated her, the one person who tricked him. The story shows that crime, however clever, ends in punishment."],
    ],
    mcqs: [
      ["What was Horace Danby's profession?", ["Banker", "Locksmith", "Book-seller", "Police officer"], 1, "He was a skilled maker of locks."],
      ["Horace was allergic to:", ["Dust", "Flowers (hay fever)", "Dogs", "Books"], 1, "He had hay fever and the house was full of flowers."],
      ["The woman in red was actually:", ["The owner", "A maid", "A thief", "A policewoman"], 2, "She pretended to be the lady of the house."],
      ["How was Horace caught?", ["The dog barked", "His fingerprints on the safe", "The woman reported him", "A neighbour saw him"], 1, "He had removed his gloves to open the safe."],
    ] },
  { unit: "Footprints without Feet", title: "Footprints without Feet", by: "H. G. Wells",
    points: ["Griffin, a brilliant scientist, makes himself invisible", "His lawless acts in London and at Iping: burning a house, robbing stores", "Science without morality: a genius turned dangerous"],
    quick: [["How did Griffin become invisible?", "He swallowed certain rare drugs that made his body as transparent as a sheet of glass."], ["Where did Griffin stay in Iping?", "At the Coach and Horses inn, run by Mrs Hall."]],
    questions: [
      [3, "How did Griffin become invisible, and what was the drawback?", "After long experiments he swallowed rare drugs that made his body as transparent as glass. The drawback was that he could not become visible again, and in winter he was cold without clothes; anything he wore or carried could be seen."],
      [3, "Why did the people of Iping become suspicious of Griffin?", "He was wrapped in bandages, wore dark glasses and a false nose, was rude, and stayed shut in his room. When the clergyman's house was robbed and money disappeared, people suspected him."],
      [6, "'Griffin was a brilliant scientist but a lawless man.' Discuss.", "Griffin discovered how to make the human body invisible, a remarkable scientific achievement. But he used it for selfish and criminal ends. He set fire to his landlord's house in revenge, stole clothes and food from a London store, robbed a theatrical company and attacked a shopkeeper. At Iping he stole money from the clergyman's house, behaved rudely, and when Mrs Hall and others tried to question him, he threw off his clothes and attacked them. He showed no respect for law or for other people. The story shows that genius without moral values becomes a danger to society."],
    ],
    mcqs: [
      ["Who was Griffin?", ["A police officer", "A scientist", "An innkeeper", "A clergyman"], 1, "Griffin was a brilliant but lawless scientist."],
      ["Where did the boys see footprints without feet?", ["Iping", "London", "Paris", "The Coach and Horses"], 1, "Two boys followed fresh muddy footprints in a London square."],
      ["What did Griffin do to his landlord's house?", ["Rented it out", "Set it on fire", "Sold it", "Painted it"], 1, "He set fire to it in revenge."],
      ["What made Griffin visible while he was invisible?", ["Sunlight", "Clothes and things he carried", "Water", "Mirrors"], 1, "Anything he wore could be seen, which made him hide in bandages."],
    ] },
  { unit: "Footprints without Feet", title: "The Making of a Scientist", by: "Robert W. Peterson",
    points: ["Richard Ebright's childhood interest in collecting butterflies", "His mother's support, science fairs and the monarch butterfly experiments", "Curiosity, hard work and the will to win make a scientist"],
    quick: [["Which book changed Ebright's interest?", "The Travels of Monarch X, which led him to tag and study monarch butterflies."], ["What did Ebright discover about viceroy butterflies?", "That they copy the monarch's appearance, because birds avoid the bad-tasting monarch."]],
    questions: [
      [3, "What role did Ebright's mother play in his success?", "She was his only companion after his father's death. She bought him books, telescopes, microscopes and cameras, took him on trips, and encouraged him to learn, saying he could do anything if he worked hard."],
      [3, "What lesson did Ebright learn from losing at a science fair?", "His exhibit of frog tissues won nothing because the winners had done real experiments. He learnt that a project needs a genuine experiment, not just a neat display, and that changed the way he worked."],
      [6, "What qualities make Richard Ebright a successful scientist?", "Ebright had curiosity from childhood: he collected butterflies, rocks and coins and wanted to learn everything. He had a competitive spirit and wanted to win, not to come first but to do good work. He worked hard, running careful experiments on monarch butterflies and the gold spots on their pupa. He learnt from failure, and his mother encouraged him at every step. A teacher's advice, books such as The Travels of Monarch X, and his own persistence helped him reach a theory of how cells read their DNA. Ebright shows that a first-rate mind, curiosity and the will to win make a scientist."],
    ],
    mcqs: [
      ["Ebright's first interest was in collecting:", ["Stamps", "Butterflies", "Rocks", "Coins"], 1, "By the second grade he had collected all the butterflies around his home town."],
      ["Which book opened the world of science to him?", ["The Travels of Monarch X", "A Brief History of Time", "On the Origin of Species", "Silent Spring"], 0, "His mother gave him this children's book."],
      ["Ebright's theory explained:", ["How birds migrate", "How cells read their DNA", "How plants grow", "How stars form"], 1, "His research led to a new theory about how cells read DNA."],
      ["Who encouraged Ebright the most?", ["His teacher", "His father", "His mother", "His brother"], 2, "His mother helped him in every way."],
    ] },
  { unit: "Footprints without Feet", title: "The Necklace", by: "Guy de Maupassant",
    points: ["Matilda Loisel's dissatisfaction with her modest life", "The borrowed diamond necklace, the ball and the loss", "Ten years of poverty for a necklace that was fake: pride and its price"],
    quick: [["How much did the replacement necklace cost?", "Thirty-six thousand francs."], ["What was the real necklace worth?", "At most five hundred francs; it was paste, an imitation."]],
    questions: [
      [3, "Why was Matilda unhappy with her life?", "She was pretty and charming but born into a clerk's family, and married a petty clerk. She dreamt of luxury, fine clothes and a grand house, and suffered from the shabbiness of her own home and dresses."],
      [3, "How did the Loisels repay the cost of the new necklace?", "They borrowed money and spent ten years repaying it. They moved to a garret, dismissed the servant, and Matilda did all the heavy housework while her husband worked extra hours copying manuscripts."],
      [6, "'The Necklace' shows how one moment of pride can ruin a life. Discuss.", "Matilda was not content with her modest life and longed for luxury. When her husband brought an invitation to a ball, she wanted to look rich, so she borrowed a diamond necklace from her friend Madame Forestier. She was the most admired woman at the ball, but on the way home she lost the necklace. Too proud to admit the loss, the Loisels bought a replacement for thirty-six thousand francs and spent ten years in hard poverty repaying the debt. Matilda grew old and coarse. In the end she learnt that the original necklace was imitation, worth only five hundred francs. Pride and the lack of honesty cost her her youth and happiness."],
    ],
    mcqs: [
      ["From whom did Matilda borrow the necklace?", ["Her sister", "Madame Forestier", "Her neighbour", "The minister's wife"], 1, "Madame Forestier was her rich school friend."],
      ["For how long did the Loisels work to pay off the debt?", ["Two years", "Five years", "Ten years", "Twenty years"], 2, "It took them ten years."],
      ["The original necklace was:", ["Real diamonds", "Imitation (paste)", "Gold", "Pearls"], 1, "It was worth at most five hundred francs."],
      ["Matilda's husband worked as a:", ["Doctor", "Clerk", "Teacher", "Shopkeeper"], 1, "He was a clerk in the Ministry of Public Instruction."],
    ] },
];
