/*
 * Reading passages for the "Improve English" page (components/improve-english.tsx, user request 2026-12-01): eight
 * hand-written passages at IELTS band 6.5–8, on work, technology, society and science. The difficult words are not
 * marked by hand: the page finds every word of the vocabulary handbook (lib/pro-learn/english-exam-vocabulary.ts) in
 * the text and shows its English and Hindi meaning on hover or tap, so each gloss is a reviewed one. A few questions
 * with answers follow each passage.
 */
export type Passage = { id: string; title: string; topic: string; level: "Medium" | "High" | "Tough"; minutes: number; paragraphs: string[]; questions: { q: string; answer: string }[] };

export const PASSAGES: Passage[] = [
  {
    id: "remote-work", title: "The quiet discipline of remote work", topic: "Workplace", level: "Medium", minutes: 4,
    paragraphs: [
      "When offices closed almost overnight, many managers assumed that productivity would dwindle. Instead, the most diligent teams discovered that working from home rewarded a quieter kind of discipline. Without a manager walking past their desks, people had to become accountable for their own time, and those who were meticulous about planning their week often delivered more than before.",
      "Yet the arrangement was never as simple as it first appeared. Communication that had once happened in the corridor now needed to be explicit, concise and written down. Ambiguous messages that a colleague could once clarify with a glance turned into long email threads. Teams that thrived learned to be candid about blockers early, rather than waiting for a weekly call.",
      "Today most companies have settled on a pragmatic middle path. Hybrid schedules are ubiquitous, and the debate has moved from whether remote work is feasible to how it can be made fair. The most astute leaders now measure outcomes rather than hours, which is a quiet but pivotal change in how work is judged.",
    ],
    questions: [
      { q: "What did many managers expect when offices closed?", answer: "They expected productivity to dwindle (fall)." },
      { q: "Why did email threads become longer?", answer: "Ambiguous messages could no longer be cleared up with a quick glance in person." },
      { q: "What is the 'pivotal change' in the last paragraph?", answer: "Leaders now judge outcomes rather than the hours people work." },
    ],
  },
  {
    id: "ai-classroom", title: "Artificial intelligence in the classroom", topic: "Technology & education", level: "High", minutes: 5,
    paragraphs: [
      "Few technologies have spread as quickly through schools as generative artificial intelligence. Within two years, tools that write essays and solve equations became pervasive, and teachers faced an unprecedented question: if a machine can produce a coherent answer in seconds, what exactly should a student be asked to do?",
      "Some institutions reacted with austere bans, arguing that the tools would exacerbate cheating and make genuine learning elusive. Others took the opposite view, treating the technology as a catalyst for better teaching. In their classrooms, students use an assistant to draft an argument and are then asked to scrutinize it: to find the spurious claims, the dubious sources and the reasoning that sounds plausible but collapses under examination.",
      "The evidence so far is mixed, and researchers remain ambivalent. What seems clear is that rigorous thinking cannot be outsourced. A student who simply accepts a fluent answer learns little; one who questions it learns a great deal. The task for schools is to make that questioning a habit rather than an exception.",
    ],
    questions: [
      { q: "What 'unprecedented question' did teachers face?", answer: "What students should be asked to do when a machine can write a coherent answer in seconds." },
      { q: "How do some teachers use AI as a 'catalyst'?", answer: "Students draft with an assistant, then examine the draft for false claims, weak sources and faulty reasoning." },
      { q: "Why are researchers 'ambivalent'?", answer: "The evidence is mixed, with both benefits and risks." },
    ],
  },
  {
    id: "frugal-innovation", title: "Frugal innovation", topic: "Business", level: "High", minutes: 4,
    paragraphs: [
      "In many emerging economies, the most innovative products are not the most expensive ones. Engineers working with tight budgets have built portable medical devices, low-cost water filters and payment systems that run on basic phones. This approach, often called frugal innovation, is driven by a simple constraint: the product has to work for customers who cannot afford lavish features.",
      "Far from being a compromise, frugal design often produces more robust products. Because every component must justify its cost, the final device tends to be simpler, easier to repair and more sustainable. Several multinational companies, once complacent about their premium ranges, have adopted these methods after watching smaller rivals win substantial market share.",
      "Critics point out that cheap is not always good, and that cutting costs can have adverse effects on safety. The most credible frugal innovators therefore pair their low prices with transparent testing. When done well, the result is a product that is affordable, dependable and, in many cases, surprisingly lucrative.",
    ],
    questions: [
      { q: "What constraint drives frugal innovation?", answer: "Products must work for customers who cannot pay for expensive extra features." },
      { q: "Why are frugal products often more robust?", answer: "Every part must justify its cost, so the design is simpler and easier to repair." },
      { q: "How do credible innovators answer the safety criticism?", answer: "They test openly (transparent testing) alongside their low prices." },
    ],
  },
  {
    id: "urban-heat", title: "Cities and the urban heat island", topic: "Environment", level: "Medium", minutes: 4,
    paragraphs: [
      "On a summer afternoon, the centre of a large city can be several degrees warmer than the countryside around it. This urban heat island effect is caused by dense buildings, dark roads and the heat released by traffic and air conditioners. As cities grow, the effect becomes harder to ignore.",
      "The consequences are not negligible. Hot nights make it difficult for people to recover from the day, and the elderly are especially vulnerable. Electricity demand can surge as millions of air conditioners run at once, which in turn adds more heat to the streets outside.",
      "Fortunately, several measures can alleviate the problem. Planting trees, painting roofs in light colours and protecting open water all help to mitigate the heat. None of these is a single solution, but together they make a tangible difference. Planners now treat green space not as a lavish extra but as essential infrastructure.",
    ],
    questions: [
      { q: "Name two causes of the urban heat island effect.", answer: "Any two of: dense buildings, dark roads, heat from traffic and air conditioners." },
      { q: "Why can electricity demand 'surge'?", answer: "Millions of air conditioners run at the same time." },
      { q: "How do planners now view green space?", answer: "As essential infrastructure rather than an expensive extra." },
    ],
  },
  {
    id: "negotiation", title: "What good negotiators do differently", topic: "Communication", level: "High", minutes: 5,
    paragraphs: [
      "Popular culture likes to portray negotiators as shrewd, aggressive figures who win by intimidation. Research on real negotiations tells a different story. The most effective negotiators are usually assertive without being condescending, and tactful without being vague.",
      "Before a meeting, they prepare meticulously, identifying not only what they want but also what the other side needs. During the discussion they listen more than they speak, ask open questions and avoid verbose explanations that weaken their position. When they make an offer, they keep it succinct and back it with a cogent reason.",
      "Perhaps most importantly, good negotiators are empathetic. They recognise that the person across the table is under pressure too. By staying diplomatic when talks become contentious, they protect the relationship as well as the deal, which is paramount when the two sides must work together for years afterwards.",
    ],
    questions: [
      { q: "How does research describe effective negotiators?", answer: "Assertive without being condescending, and tactful without being vague." },
      { q: "Why do they avoid verbose explanations?", answer: "Long explanations weaken their position." },
      { q: "Why is protecting the relationship 'paramount'?", answer: "The two sides often have to work together for years afterwards." },
    ],
  },
  {
    id: "misinformation", title: "Why false stories spread", topic: "Media & society", level: "Tough", minutes: 5,
    paragraphs: [
      "False stories often travel faster than accurate ones, and the reason is not simply that people are gullible. A story that is vivid, emotional and surprising is more likely to be shared than one that is careful and accurate. Social platforms, which reward engagement, can therefore proliferate spurious claims with remarkable speed.",
      "Correcting such claims is difficult. A correction is usually less compelling than the original story, and people who have already accepted a claim may be skeptical of anyone who challenges it. Some readers become indifferent, assuming that every source is equally dubious; others become entrenched in their original view.",
      "The most promising remedies are modest but practical. Teaching people to pause before sharing, to check whether a source is credible and to look for the original evidence has a measurable effect. Lucid explanations from trusted local voices also help. None of these will remove misinformation entirely, but each makes it a little less inevitable.",
    ],
    questions: [
      { q: "Why do false stories spread faster?", answer: "They are often more vivid, emotional and surprising, and platforms reward engagement." },
      { q: "Why is correcting them difficult?", answer: "Corrections are less compelling, and believers may distrust whoever challenges the claim." },
      { q: "Name one 'modest but practical' remedy.", answer: "Pausing before sharing, checking whether a source is credible, or clear explanations from trusted local voices." },
    ],
  },
  {
    id: "microfinance", title: "Small loans, large ambitions", topic: "Economy", level: "Medium", minutes: 4,
    paragraphs: [
      "Microfinance began with a simple idea: people with little money can still be reliable borrowers. Small loans, often to women running household businesses, allowed many families to buy a sewing machine, a few goats or stock for a roadside stall. For some, these loans were a catalyst for a more secure income.",
      "Over time, the picture became more complex. In some regions lenders competed aggressively, borrowers took several loans at once, and repayment pressure became intense. Critics argued that a well-meant, altruistic idea had turned into a lucrative business for a few lenders.",
      "Today, the most prudent programmes combine credit with savings accounts, training and transparent interest rates. They are judicious about how much each borrower can repay. Microfinance is no longer seen as a cure for poverty, but used carefully, it remains a genuine tool for families who want to build something of their own.",
    ],
    questions: [
      { q: "What was the original idea of microfinance?", answer: "People with little money can still be reliable borrowers." },
      { q: "What went wrong in some regions?", answer: "Aggressive lending, multiple loans per borrower and heavy pressure to repay." },
      { q: "What do prudent programmes combine?", answer: "Credit with savings, training and transparent interest rates." },
    ],
  },
  {
    id: "sleep-science", title: "The science of sleep and memory", topic: "Health & science", level: "Tough", minutes: 5,
    paragraphs: [
      "For centuries sleep was regarded as a passive state, a mundane interruption of useful activity. Modern research has overturned that view. During deep sleep, the brain replays the experiences of the day and transfers important memories into long-term storage, a process that is paramount for learning.",
      "Students who sacrifice sleep before an examination may therefore be undermining the very revision they are trying to complete. Experiments show that people who sleep after learning a list of words recall substantially more than those who stay awake. Even a short afternoon nap can produce a tangible improvement.",
      "Chronic sleep loss has more adverse consequences. Over months, it is associated with weaker concentration, volatile moods and a higher risk of illness. The message from the research is not complicated: a consistent bedtime, a dark room and fewer screens late at night are among the most effective study tools available, and they cost nothing.",
    ],
    questions: [
      { q: "How was sleep viewed for centuries?", answer: "As a passive, unimportant interruption of useful activity." },
      { q: "What happens to memories during deep sleep?", answer: "The brain replays the day and moves important memories into long-term storage." },
      { q: "Name two effects of chronic sleep loss.", answer: "Any two of: weaker concentration, volatile moods, higher risk of illness." },
    ],
  },
];
