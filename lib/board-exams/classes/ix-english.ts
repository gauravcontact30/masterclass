import { facts } from "../facts";
import { imp, mcq, pack, solved, unsolved } from "../types";

/*
 * Class 9 English (2026-12-07). Grammar and vocabulary practice comes from the generated English bank; this pack
 * adds writing formats, reading skills and the NCERT readers Beehive and Moments (set by CBSE, tagged c).
 */
const F = facts("ix-english", `
# Literature: Beehive (Prose) @c
Who wrote 'The Fun They Had'? | Isaac Asimov | Ruskin Bond; R. K. Laxman; Jerome K. Jerome
In 'The Fun They Had', what did Tommy find? | A real printed book | A robot; A mechanical teacher; A letter
In which year is 'The Fun They Had' set? | 2157 | 2057; 2257; 1957
Why did Margie hate school? | Her mechanical teacher kept giving her tests in geography and she did badly. | She had no friends; School was far away; She disliked her mother
Who is the subject of 'The Sound of Music' (Part I)? | Evelyn Glennie | Ustad Bismillah Khan; Lata Mangeshkar; Ravi Shankar
How does Evelyn Glennie, who is profoundly deaf, hear music? | She feels its vibrations through her body. | Through a hearing aid only; By lip-reading; She cannot hear music at all
Which instrument did Ustad Bismillah Khan make famous? | The shehnai | The sitar; The tabla; The flute
Who was the emperor who banned the pungi in his royal residence? | Aurangzeb | Akbar; Shah Jahan; Babur
Who wrote 'The Little Girl'? | Katherine Mansfield | Ruskin Bond; R. K. Narayan; Isaac Asimov
What was Kezia's attitude to her father at first? | She was afraid of him. | She loved to play with him; She ignored him; She was angry with him
What changed Kezia's view of her father? | He comforted her after a nightmare and she saw his love. | He gave her a gift; He took her to a party; Her grandmother told her
'A Truly Beautiful Mind' is about | Albert Einstein | Isaac Newton; C. V. Raman; Stephen Hawking
In which year did Einstein publish the special theory of relativity? | 1905 | 1915; 1879; 1945
Who wrote 'The Snake and the Mirror'? | Vaikom Muhammad Basheer | R. K. Narayan; Premchand; Ruskin Bond
In 'The Snake and the Mirror', where did the snake fall? | On the doctor's shoulder | On the table; Into the mirror; Into a bucket
'My Childhood' is an extract from whose autobiography? | A. P. J. Abdul Kalam | Mahatma Gandhi; Jawaharlal Nehru; Rabindranath Tagore
Name Kalam's three close childhood friends. | Ramanadha Sastry, Aravindan and Sivaprakasan | Rahul and Mohan; Arun and Raju; Krishna and Gopal
Who is the subject of 'Reach for the Top' (Part I)? | Santosh Yadav, who climbed Everest twice | Bachendri Pal; Kalpana Chawla; Arunima Sinha
Who is the subject of 'Reach for the Top' (Part II)? | Maria Sharapova | Serena Williams; Steffi Graf; Sania Mirza
Who wrote 'Kathmandu'? | Vikram Seth | Ruskin Bond; Amitav Ghosh; Khushwant Singh
Which two temples does the author visit in 'Kathmandu'? | Pashupatinath and the Baudhnath stupa | Kashi Vishwanath and Somnath; Meenakshi and Ramanathaswamy; Kedarnath and Badrinath
'If I Were You' is a | One-act play | Poem; Short story; Biography
In 'If I Were You', what is the name of the playwright the intruder threatens? | Gerrard | Gerald; Gerard Smith; George
# Literature: Beehive (Poetry) @c
Who wrote 'The Road Not Taken'? | Robert Frost | William Wordsworth; John Keats; W. B. Yeats
What does the poet choose in 'The Road Not Taken'? | The road that was less travelled by | The road most travelled; No road at all; To go back home
Who wrote 'Wind'? | Subramania Bharati | Rabindranath Tagore; Sarojini Naidu; Kamala Das
What does the wind do to weak things in 'Wind'? | It crumbles them | It strengthens them; It ignores them; It protects them
Who wrote 'Rain on the Roof'? | Coates Kinney | Robert Frost; Gordon Lord Byron; John Keats
What does the rain remind the poet of in 'Rain on the Roof'? | His mother | His school; His friends; His village fields
Who wrote 'The Lake Isle of Innisfree'? | W. B. Yeats | Robert Frost; William Blake; Walter de la Mare
Who wrote 'No Men Are Foreign'? | James Kirkup | Robert Frost; Gieve Patel; W. B. Yeats
What is the message of 'No Men Are Foreign'? | All people are alike and war against others is war against ourselves. | Foreigners are dangerous; Every country is different; We should not travel
Who wrote 'On Killing a Tree'? | Gieve Patel | Robert Frost; James Kirkup; Coates Kinney
According to 'On Killing a Tree', how is a tree finally killed? | By pulling out its roots from the earth | By cutting it with an axe; By burning its leaves; By breaking its branches
# Literature: Moments @c
Who wrote 'The Lost Child'? | Mulk Raj Anand | Ruskin Bond; R. K. Narayan; Premchand
Where was the child lost in 'The Lost Child'? | At a village fair | In a forest; In a city market; At school
Who wrote 'The Adventures of Toto'? | Ruskin Bond | R. K. Narayan; Mulk Raj Anand; Vikram Seth
What was Toto? | A monkey | A dog; A parrot; A goat
Who tells the stories in 'Iswaran the Storyteller'? | Iswaran, Mahendra's cook | Mahendra; A ghost; A teacher
Who wrote 'The Happy Prince'? | Oscar Wilde | O. Henry; Leo Tolstoy; Katherine Mansfield
What did the swallow pluck from the Happy Prince for the poor? | The rubies, sapphires and gold leaf | Only his sword; His crown; His shoes
Who wrote 'The Last Leaf'? | O. Henry | Oscar Wilde; Ruskin Bond; Mulk Raj Anand
Who painted the last leaf? | Behrman, the old artist | Sue; Johnsy; The doctor
# Writing: Diary Entry
What goes at the top of a diary entry? | The date, day and time | The address; The subject line; Dear Sir
In which person is a diary entry written? | First person | Second person; Third person; Any person
What tone suits a diary entry? | Personal and informal, sharing feelings and reflections | Formal and official; Business-like; Technical
How does a diary entry usually end? | With the writer's name or signature | With 'Yours faithfully'; With a subject line; With a bibliography
# Writing: Story Writing
What three parts should a good story have? | A beginning, a middle with a conflict, and an ending | Only a title; A list of characters; An address and date
What should a story's title do? | Suit the story and catch the reader's interest | Give away the ending; Repeat the first line; Be very long
In which tense are stories usually told? | The past tense | The future tense; The present continuous only; The imperative
# Writing: Letter and E-mail
How does a formal letter begin after the address and date? | With the receiver's address, the subject line and 'Sir/Madam' | With 'Dear friend'; With the signature; With the closing line
Which closing goes with a formal letter? | Yours faithfully (or Yours sincerely) | Yours lovingly; With love; Your friend
Which closing goes with an informal letter to a friend? | Yours lovingly (or Your loving friend) | Yours faithfully; Yours obediently; Thanking you
What line in an e-mail tells the reader its topic? | The subject line | The CC line; The signature; The attachment
# Writing: Descriptive Paragraph
What makes a descriptive paragraph vivid? | Specific details that appeal to the senses | Long sentences only; Technical terms; Repetition of the topic
How should a description of a place be ordered? | In a clear order, such as from outside to inside or near to far | At random; Only by colour; Alphabetically
# Reading Comprehension
What is skimming? | Reading quickly to get the general idea | Reading slowly for detail; Reading aloud; Copying the passage
What is scanning? | Looking quickly for a particular piece of information | Reading the whole text closely; Summarising; Translating
What should you do before answering comprehension questions? | Read the passage and the questions carefully | Answer from memory; Copy the whole passage; Skip the passage
How should you find the meaning of an unfamiliar word in a passage? | Use the context of the sentence around it | Guess at random; Leave it blank; Use any meaning
`);

const items = [
  imp("Literature: Beehive (Prose)", 5, "How was Margie's school different from schools of today in 'The Fun They Had'?", "Margie studied alone at home with a mechanical teacher; old schools had a human teacher and children learning together.", ["Margie's school was in a room next to her bedroom, with a mechanical teacher.", "It set lessons and tests and marked them at once; she studied alone at fixed times.", "The old schools Tommy described had a man as teacher and children of the same age in a building.", "Children learnt together, played and helped each other.", "Margie thought those children must have had fun."], 5, "c"),
  imp("Literature: Beehive (Prose)", 5, "How did Evelyn Glennie overcome her deafness to become a great musician?", "Through determination, the support of her teachers and learning to feel music through her body.", ["She was found to be profoundly deaf at eleven.", "Her percussionist teacher Ron Forbes taught her to sense notes through different parts of her body.", "She trained her body to feel vibrations, often playing barefoot.", "She joined the Royal Academy of Music and won top awards.", "Her hard work and courage inspire everyone, especially people with disabilities."], 5, "c"),
  imp("Literature: Beehive (Prose)", 4, "Why did Kalam's science teacher, Sivasubramania Iyer, try to break social barriers?", "He wanted to change the rigid caste divisions, so he invited Kalam, a Muslim boy, to eat at his home.", ["The new teacher had made Kalam sit apart from Ramanadha Sastry.", "Sivasubramania Iyer, though an orthodox Brahmin, was a rebel against social inequality.", "He invited Kalam home and served him food himself when his wife hesitated.", "He told Kalam that when you change the system, such problems come.", "His wife later served Kalam in her own kitchen."], 4, "c"),
  imp("Literature: Moments", 5, "Why did the lost child lose interest in the things he had wanted at the fair?", "He could think only of finding his parents; nothing else mattered.", ["At the fair the child wanted sweets, a garland, a balloon and a ride.", "When he lost his parents, he panicked and cried for them.", "A kind man offered him each of those things.", "He refused them all and kept crying, 'I want my mother, I want my father'.", "The story shows that a child's real security is his parents' love."], 5, "c"),
  imp("Writing: Diary Entry", 5, "Write a diary entry about your first day at a new school (model answer).", "A first-person entry with the date, day and time, events and feelings.", ["Monday, 3 April 2026, 9:00 pm", "Dear Diary,", "Today was my first day at my new school. I felt nervous as I entered the gate.", "My class teacher welcomed me warmly and introduced me to the class. Rohan showed me the library and the playground.", "By lunch I had made two friends. I think I am going to like it here.", "Riya"], 5),
  imp("Writing: Letter and E-mail", 5, "Write a letter to the Principal requesting two days' leave (model answer).", "A formal letter: address, date, receiver, subject, salutation, body and closing.", ["12 Park Road, Lucknow, 5 December 2026", "The Principal, ABC School, Lucknow", "Subject: Application for two days' leave", "Sir/Madam,", "I request leave on 6 and 7 December 2026 as I have high fever and the doctor has advised rest. I shall cover the work I miss.", "Yours obediently, Aman Gupta, Class 9 A, Roll No. 14"], 5),
  solved("Reading Comprehension", "Read: 'The bamboo is the fastest-growing plant; some kinds grow almost a metre a day.' Answer: (a) Which is the fastest-growing plant? (b) Find a word that means 'quickest'.", "(a) The bamboo. (b) Fastest.", ["// (a) The passage names the plant directly", "The bamboo", "// (b) 'Fastest' is the superlative of 'fast', meaning quickest", "Fastest"], 2),
  unsolved("Writing: Story Writing", "Complete a story in about 150 words beginning: 'The lights went out just as the storm reached the village…'", "A complete story with a conflict and a resolution and a suitable title.", "Plan a problem (someone missing, a fallen tree) and how it is solved; keep it in the past tense.", 5),
];
const mcqs = [
  mcq("Reading Comprehension", "The word 'enormous' is closest in meaning to", ["tiny", "huge", "ancient", "noisy"], 1, "Enormous means very large."),
  mcq("Writing: Letter and E-mail", "Which part of a formal letter states its purpose in a few words?", ["The salutation", "The subject line", "The closing", "The date"], 1, "The subject line states the topic of the letter."),
];
const sheets = [
  { title: "Writing formats", lines: ["Diary entry: date, day and time · Dear Diary · first person, personal feelings · name", "Story: title · beginning · conflict · climax · ending · past tense", "Formal letter: sender's address · date · receiver · subject · Sir/Madam · body · Yours faithfully · name", "Informal letter: address · date · Dear … · body · Yours lovingly · name", "E-mail: To · CC · Subject · greeting · body · closing · name", "Descriptive paragraph: topic sentence · details for the senses · clear order · concluding line"] },
  { title: "Grammar rules", lines: ["Tenses: the time word decides the tense (yesterday → past; since/for → perfect)", "Subject–verb agreement: a singular subject takes a singular verb", "Passive: object + form of 'be' + past participle (+ by + doer)", "Reported speech: said → said that; tense moves one step back (is → was)", "Modals: can (ability), may (permission), must (necessity), should (advice)", "Articles: a before consonant sounds, an before vowel sounds, the for something specific"] },
];

export const quick = F.quick;
export default pack("ix-english", [...items, ...F.items], [...mcqs, ...F.mcqs], sheets);
