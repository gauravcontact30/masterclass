/*
 * English tenses in depth for the IELTS dashboard's "Improve English" page (components/improve-english.tsx, user
 * request 2026-12-01). Hand-written: the twelve tenses (present, past and future, each simple, continuous, perfect and
 * perfect continuous), then the other ways English talks about time (going to, used to, would, be about to) and the
 * four conditionals. Each has its formula in all three forms, when to use it with examples, how a Hindi speaker can
 * recognise it, signal words, the mistakes Indian learners make most, a workplace line, and practice with answers.
 */
export type TenseExample = { en: string; hi: string };
export type TensePractice = { q: string; answer: string; why: string };
export type Tense = {
  id: string; name: string; hindiName: string;
  time: "Present" | "Past" | "Future" | "Beyond the 12";
  /** One line on what the tense is for. */
  idea: string;
  /** How the same idea is usually said in Hindi, to recognise it. */
  hindiCue: string;
  formula: { affirmative: string; negative: string; question: string };
  uses: { use: string; example: TenseExample }[];
  signals: string[];
  mistakes: { wrong: string; right: string; why: string }[];
  workplace: string;
  practice: TensePractice[];
};

const ex = (en: string, hi: string): TenseExample => ({ en, hi });

export const TENSES: Tense[] = [
  /* ------------------------------------------------------------------ Present */
  {
    id: "present-simple", name: "Present Simple", hindiName: "सामान्य वर्तमान काल", time: "Present",
    idea: "Facts, habits, routines, schedules and permanent situations.",
    hindiCue: "Hindi sentences ending in ता है / ती है / ते हैं: वह रोज़ दौड़ता है → He runs every day.",
    formula: { affirmative: "Subject + base verb (+s/es with he, she, it)", negative: "Subject + do/does + not + base verb", question: "Do/Does + subject + base verb?" },
    uses: [
      { use: "Habits and routines", example: ex("I check my email before the stand-up every morning.", "मैं हर सुबह स्टैंड-अप से पहले अपना ईमेल देखता हूँ।") },
      { use: "Facts and general truths", example: ex("Water boils at 100 degrees Celsius.", "पानी 100 डिग्री सेल्सियस पर उबलता है।") },
      { use: "Timetables and fixed schedules (even in the future)", example: ex("The train leaves at 6:40 tomorrow.", "ट्रेन कल 6:40 पर छूटती है।") },
      { use: "Permanent states", example: ex("She works in the finance team.", "वह फ़ाइनेंस टीम में काम करती है।") },
    ],
    signals: ["always", "usually", "often", "sometimes", "never", "every day", "on Mondays", "once a week"],
    mistakes: [
      { wrong: "He go to office by metro.", right: "He goes to the office by metro.", why: "With he, she and it the verb takes -s or -es; 'office' also needs 'the'." },
      { wrong: "She don't like long meetings.", right: "She doesn't like long meetings.", why: "Use does not (doesn't) with he, she and it." },
      { wrong: "Does he works here?", right: "Does he work here?", why: "After does, the verb goes back to its base form." },
    ],
    workplace: "We hold a review every Friday, and the client usually joins for the first ten minutes.",
    practice: [
      { q: "My manager ___ (approve) leave requests on Mondays.", answer: "approves", why: "A routine with 'my manager' (he/she): base verb + s." },
      { q: "They ___ (not / work) on weekends.", answer: "don't work", why: "Negative with they: do not + base verb." },
      { q: "___ the flight ___ (land) at 9 pm?", answer: "Does … land", why: "A schedule question with 'the flight' (it): Does + base verb." },
    ],
  },
  {
    id: "present-continuous", name: "Present Continuous", hindiName: "अपूर्ण वर्तमान काल", time: "Present",
    idea: "Actions happening now or around now, temporary situations, and fixed personal plans.",
    hindiCue: "रहा है / रही है / रहे हैं: मैं रिपोर्ट लिख रहा हूँ → I am writing the report.",
    formula: { affirmative: "Subject + am/is/are + verb-ing", negative: "Subject + am/is/are + not + verb-ing", question: "Am/Is/Are + subject + verb-ing?" },
    uses: [
      { use: "Happening at this moment", example: ex("I'm presenting to the board right now, so I'll call you back.", "मैं अभी बोर्ड के सामने प्रेज़ेंट कर रहा हूँ, इसलिए आपको बाद में कॉल करूँगा।") },
      { use: "Temporary situations", example: ex("She is working from Pune this month.", "वह इस महीने पुणे से काम कर रही है।") },
      { use: "Arranged plans in the near future", example: ex("We are meeting the vendor on Thursday.", "हम गुरुवार को वेंडर से मिल रहे हैं।") },
      { use: "Changing or developing situations", example: ex("Prices are rising every quarter.", "हर तिमाही दाम बढ़ रहे हैं।") },
    ],
    signals: ["now", "right now", "at the moment", "currently", "this week", "these days", "Look!", "Listen!"],
    mistakes: [
      { wrong: "I am knowing the answer.", right: "I know the answer.", why: "State verbs (know, believe, own, need, prefer) rarely take -ing." },
      { wrong: "He is work on the deck.", right: "He is working on the deck.", why: "The verb after am/is/are needs -ing." },
      { wrong: "Why you are calling?", right: "Why are you calling?", why: "In questions, am/is/are comes before the subject." },
    ],
    workplace: "We are currently migrating the database, so reports may load slowly this week.",
    practice: [
      { q: "Please hold on, I ___ (look) for the file.", answer: "am looking", why: "An action happening at this moment." },
      { q: "The team ___ (not / use) the old tool any more these days.", answer: "is not using", why: "A temporary current situation; 'the team' takes is." },
      { q: "We ___ (fly) to Singapore on Monday; the tickets are booked.", answer: "are flying", why: "An arranged plan for the near future." },
    ],
  },
  {
    id: "present-perfect", name: "Present Perfect", hindiName: "पूर्ण वर्तमान काल", time: "Present",
    idea: "A past action connected to now: results, experience, and situations that started in the past and continue.",
    hindiCue: "चुका है / लिया है / गया है: मैंने रिपोर्ट भेज दी है → I have sent the report.",
    formula: { affirmative: "Subject + have/has + past participle (V3)", negative: "Subject + have/has + not + V3", question: "Have/Has + subject + V3?" },
    uses: [
      { use: "A result that matters now (no finished time given)", example: ex("I have shared the deck, so you can review it now.", "मैंने डेक शेयर कर दिया है, अब आप उसे देख सकते हैं।") },
      { use: "Life experience", example: ex("She has worked with clients in three countries.", "उसने तीन देशों के क्लाइंट्स के साथ काम किया है।") },
      { use: "From the past until now (for / since)", example: ex("We have used this vendor since 2021.", "हम 2021 से इस वेंडर का इस्तेमाल कर रहे हैं।") },
      { use: "Recent news and progress updates", example: ex("We have closed 40 of the 55 tickets this sprint.", "इस स्प्रिंट में हमने 55 में से 40 टिकट बंद कर दिए हैं।") },
    ],
    signals: ["already", "yet", "just", "ever", "never", "so far", "since", "for", "recently", "this week (unfinished)"],
    mistakes: [
      { wrong: "I have sent it yesterday.", right: "I sent it yesterday.", why: "A finished past time (yesterday, last week, in 2020) needs the past simple." },
      { wrong: "I am working here since 2022.", right: "I have been working here since 2022. / I have worked here since 2022.", why: "From the past until now uses the present perfect, not the present continuous." },
      { wrong: "Did you finish the report yet?", right: "Have you finished the report yet?", why: "'Yet' and 'already' go with the present perfect in progress questions." },
    ],
    workplace: "So far we have onboarded three of the five teams; the last two go live next month.",
    practice: [
      { q: "I ___ (just / send) you the invoice.", answer: "have just sent", why: "A very recent action with a result now: have + just + V3." },
      { q: "She ___ (be) our client for six years.", answer: "has been", why: "Started in the past and still true: has + V3 with 'for'." },
      { q: "We ___ (finish) the audit last Friday.", answer: "finished", why: "'Last Friday' is a finished time: past simple, not present perfect." },
    ],
  },
  {
    id: "present-perfect-continuous", name: "Present Perfect Continuous", hindiName: "पूर्ण अपूर्ण वर्तमान काल", time: "Present",
    idea: "An activity that started in the past and is still going on, or has just stopped with visible effects; it stresses duration.",
    hindiCue: "से … रहा है: मैं दो घंटे से इंतज़ार कर रहा हूँ → I have been waiting for two hours.",
    formula: { affirmative: "Subject + have/has + been + verb-ing", negative: "Subject + have/has + not + been + verb-ing", question: "Have/Has + subject + been + verb-ing?" },
    uses: [
      { use: "Duration up to now", example: ex("We have been negotiating this contract for three weeks.", "हम तीन हफ़्तों से इस कॉन्ट्रैक्ट पर बातचीत कर रहे हैं।") },
      { use: "A recent activity with effects you can see", example: ex("You look tired. Have you been working late?", "आप थके हुए लग रहे हैं। क्या आप देर तक काम कर रहे थे?") },
      { use: "Repeated actions over a period", example: ex("Customers have been asking for a dark mode.", "ग्राहक डार्क मोड की माँग करते आ रहे हैं।") },
    ],
    signals: ["for", "since", "all day", "lately", "recently", "How long …?"],
    mistakes: [
      { wrong: "I am waiting since 10 o'clock.", right: "I have been waiting since 10 o'clock.", why: "Duration from a point in the past until now needs have/has been + -ing." },
      { wrong: "I have been knowing him for years.", right: "I have known him for years.", why: "State verbs use the present perfect simple, not the continuous." },
      { wrong: "She has been wrote three reports.", right: "She has written three reports.", why: "A number of finished results uses the present perfect simple." },
    ],
    workplace: "The team has been testing the new checkout flow since Monday, and conversion is up 4%.",
    practice: [
      { q: "How long ___ you ___ (work) on this feature?", answer: "have … been working", why: "A 'how long' question about an activity that continues: have + been + -ing." },
      { q: "It ___ (rain) all morning, so the site visit is postponed.", answer: "has been raining", why: "Duration up to now with a visible effect." },
      { q: "I ___ (read) four chapters so far.", answer: "have read", why: "A counted, finished result uses the present perfect simple." },
    ],
  },

  /* ------------------------------------------------------------------ Past */
  {
    id: "past-simple", name: "Past Simple", hindiName: "सामान्य भूत काल", time: "Past",
    idea: "Finished actions and states at a finished time in the past.",
    hindiCue: "आ / ई / ए (गया, लिखा, मिला): कल मैं क्लाइंट से मिला → I met the client yesterday.",
    formula: { affirmative: "Subject + past form (V2)", negative: "Subject + did + not + base verb", question: "Did + subject + base verb?" },
    uses: [
      { use: "A finished action at a stated time", example: ex("We launched the app in March.", "हमने मार्च में ऐप लॉन्च किया।") },
      { use: "A sequence of past events", example: ex("She opened the file, checked the totals and called the auditor.", "उसने फ़ाइल खोली, कुल राशि जाँची और ऑडिटर को फ़ोन किया।") },
      { use: "Past habits and states", example: ex("I lived in Lucknow for ten years.", "मैं दस साल लखनऊ में रहा।") },
    ],
    signals: ["yesterday", "last week", "ago", "in 2020", "when I was …", "then", "after that"],
    mistakes: [
      { wrong: "Did you sent the mail?", right: "Did you send the mail?", why: "After did, use the base verb." },
      { wrong: "I didn't went to the meeting.", right: "I didn't go to the meeting.", why: "The negative is did not + base verb." },
      { wrong: "We have met him two days ago.", right: "We met him two days ago.", why: "'Ago' marks a finished time, so use the past simple." },
    ],
    workplace: "Last quarter we missed the target by 3%, mainly because two large deals slipped.",
    practice: [
      { q: "The client ___ (sign) the contract on Tuesday.", answer: "signed", why: "A finished action at a stated past time." },
      { q: "We ___ (not / receive) the payment last month.", answer: "did not receive", why: "Negative past: did not + base verb." },
      { q: "When ___ you ___ (join) the company?", answer: "did … join", why: "A question about a finished past time: did + base verb." },
    ],
  },
  {
    id: "past-continuous", name: "Past Continuous", hindiName: "अपूर्ण भूत काल", time: "Past",
    idea: "An action in progress at a moment in the past, often the background to another action.",
    hindiCue: "रहा था / रही थी / रहे थे: जब बिजली गई, मैं प्रेज़ेंट कर रहा था → I was presenting when the power went out.",
    formula: { affirmative: "Subject + was/were + verb-ing", negative: "Subject + was/were + not + verb-ing", question: "Was/Were + subject + verb-ing?" },
    uses: [
      { use: "Background to a shorter action", example: ex("I was presenting the results when the call dropped.", "जब कॉल कटी, मैं नतीजे प्रेज़ेंट कर रहा था।") },
      { use: "In progress at a past time", example: ex("At 8 pm yesterday we were still fixing the bug.", "कल रात 8 बजे हम अभी भी बग ठीक कर रहे थे।") },
      { use: "Two actions in progress together", example: ex("While she was drafting the proposal, he was preparing the budget.", "जब वह प्रस्ताव लिख रही थी, वह बजट तैयार कर रहा था।") },
    ],
    signals: ["while", "when", "at that moment", "at 5 pm yesterday", "all evening"],
    mistakes: [
      { wrong: "When he called, I watched a webinar.", right: "When he called, I was watching a webinar.", why: "The longer background action needs was/were + -ing." },
      { wrong: "They was waiting outside.", right: "They were waiting outside.", why: "Use were with you, we and they." },
      { wrong: "I was understanding the problem.", right: "I understood the problem.", why: "State verbs do not usually take the continuous." },
    ],
    workplace: "We were reviewing the draft when legal flagged the data-sharing clause.",
    practice: [
      { q: "I ___ (drive) to work when the manager texted me.", answer: "was driving", why: "The background action in progress." },
      { q: "What ___ you ___ (do) at 3 pm yesterday?", answer: "were … doing", why: "An action in progress at a past time." },
      { q: "While the engineers ___ (test), the designers updated the icons.", answer: "were testing", why: "An action in progress while another happened." },
    ],
  },
  {
    id: "past-perfect", name: "Past Perfect", hindiName: "पूर्ण भूत काल", time: "Past",
    idea: "The earlier of two past actions: what had already happened before another past moment.",
    hindiCue: "चुका था / लिया था: मेरे पहुँचने से पहले मीटिंग शुरू हो चुकी थी → The meeting had started before I arrived.",
    formula: { affirmative: "Subject + had + V3", negative: "Subject + had + not + V3", question: "Had + subject + V3?" },
    uses: [
      { use: "The earlier past action", example: ex("By the time we called, they had already chosen another supplier.", "जब तक हमने फ़ोन किया, वे पहले ही दूसरा सप्लायर चुन चुके थे।") },
      { use: "Reported speech (one step back)", example: ex("She said she had finished the review.", "उसने कहा कि उसने समीक्षा पूरी कर ली थी।") },
      { use: "Regret with 'if only' or 'wish'", example: ex("I wish I had read the contract more carefully.", "काश मैंने कॉन्ट्रैक्ट और ध्यान से पढ़ा होता।") },
    ],
    signals: ["before", "after", "already", "by the time", "until then", "never … before"],
    mistakes: [
      { wrong: "When I reached, the train already left.", right: "When I reached the station, the train had already left.", why: "The earlier of two past actions takes had + V3; 'reach' needs an object." },
      { wrong: "I had went there before.", right: "I had gone there before.", why: "After had, use the past participle (V3), not the past form." },
      { wrong: "Yesterday I had completed the task.", right: "Yesterday I completed the task.", why: "With one past action only, use the past simple." },
    ],
    workplace: "By the time the audit started, we had reconciled every account.",
    practice: [
      { q: "The client ___ (leave) before the demo began.", answer: "had left", why: "The earlier of two past actions." },
      { q: "She told me she ___ (not / see) the email.", answer: "had not seen", why: "Reported speech moves one step back." },
      { q: "___ you ever ___ (lead) a team before you joined us?", answer: "Had … led", why: "Experience before a past point." },
    ],
  },
  {
    id: "past-perfect-continuous", name: "Past Perfect Continuous", hindiName: "पूर्ण अपूर्ण भूत काल", time: "Past",
    idea: "An activity that had been going on for a while before another past moment; it stresses duration or cause.",
    hindiCue: "से … रहा था: मैं एक घंटे से इंतज़ार कर रहा था जब वह आया → I had been waiting for an hour when he came.",
    formula: { affirmative: "Subject + had + been + verb-ing", negative: "Subject + had + not + been + verb-ing", question: "Had + subject + been + verb-ing?" },
    uses: [
      { use: "Duration before a past moment", example: ex("We had been working on the bid for a month when the client cancelled.", "हम एक महीने से बोली पर काम कर रहे थे जब क्लाइंट ने रद्द कर दिया।") },
      { use: "The cause of a past situation", example: ex("His eyes were red because he had been staring at spreadsheets all day.", "उसकी आँखें लाल थीं क्योंकि वह पूरे दिन स्प्रेडशीट देख रहा था।") },
    ],
    signals: ["for", "since", "before", "by the time", "all day", "how long"],
    mistakes: [
      { wrong: "I was waiting for two hours when the bus came.", right: "I had been waiting for two hours when the bus came.", why: "Duration up to a past moment needs had been + -ing." },
      { wrong: "She had been knowing the answer.", right: "She had known the answer.", why: "State verbs stay in the simple form." },
    ],
    workplace: "The server had been running at full load for hours before it finally crashed.",
    practice: [
      { q: "They ___ (discuss) the budget for two hours when the CFO joined.", answer: "had been discussing", why: "Duration before a past moment." },
      { q: "The floor was wet because it ___ (rain).", answer: "had been raining", why: "A past cause with a visible effect." },
    ],
  },

  /* ------------------------------------------------------------------ Future */
  {
    id: "future-simple", name: "Future Simple (will)", hindiName: "सामान्य भविष्य काल", time: "Future",
    idea: "Decisions made now, promises, offers, predictions and future facts.",
    hindiCue: "गा / गी / गे: मैं आपको शाम तक बता दूँगा → I will let you know by this evening.",
    formula: { affirmative: "Subject + will + base verb", negative: "Subject + will not (won't) + base verb", question: "Will + subject + base verb?" },
    uses: [
      { use: "A decision made at the moment", example: ex("The printer is down? I'll email you the file.", "प्रिंटर खराब है? मैं आपको फ़ाइल ईमेल कर देता हूँ।") },
      { use: "Promises and commitments", example: ex("We will deliver the fix by Friday.", "हम शुक्रवार तक फ़िक्स दे देंगे।") },
      { use: "Predictions based on opinion", example: ex("I think the client will accept the revised price.", "मुझे लगता है क्लाइंट संशोधित कीमत मान लेगा।") },
      { use: "Offers and requests", example: ex("Will you review my slides before the call?", "क्या आप कॉल से पहले मेरी स्लाइड्स देख लेंगे?") },
    ],
    signals: ["tomorrow", "next week", "soon", "I think", "probably", "I'm sure", "by Friday"],
    mistakes: [
      { wrong: "I will to send it.", right: "I will send it.", why: "After will, use the base verb without 'to'." },
      { wrong: "When I will reach, I will call you.", right: "When I reach, I will call you.", why: "After when, if, as soon as and before, use the present simple for the future." },
      { wrong: "Will I open the window?", right: "Shall I open the window?", why: "For offers with I or we, 'shall' sounds natural." },
    ],
    workplace: "I'll circulate the minutes after the call, and we'll confirm the timeline by Wednesday.",
    practice: [
      { q: "Don't worry, I ___ (fix) it right away.", answer: "will fix", why: "A decision and promise made now." },
      { q: "As soon as the approval ___ (come), we will start.", answer: "comes", why: "After 'as soon as', use the present simple for the future." },
      { q: "I'm sure the board ___ (not / reject) the plan.", answer: "will not reject", why: "A prediction based on opinion." },
    ],
  },
  {
    id: "future-continuous", name: "Future Continuous", hindiName: "अपूर्ण भविष्य काल", time: "Future",
    idea: "An action in progress at a future moment, or a polite question about plans.",
    hindiCue: "रहा होगा / रही होगी: कल इस समय मैं उड़ान में होऊँगा → This time tomorrow I will be flying.",
    formula: { affirmative: "Subject + will be + verb-ing", negative: "Subject + will not be + verb-ing", question: "Will + subject + be + verb-ing?" },
    uses: [
      { use: "In progress at a future time", example: ex("At 10 am tomorrow I will be presenting to the investors.", "कल सुबह 10 बजे मैं निवेशकों के सामने प्रेज़ेंट कर रहा होऊँगा।") },
      { use: "Polite questions about plans", example: ex("Will you be joining us for dinner?", "क्या आप डिनर पर हमारे साथ आएँगे?") },
      { use: "Expected events in the normal course", example: ex("The team will be working from the new office next month.", "अगले महीने टीम नए ऑफ़िस से काम कर रही होगी।") },
    ],
    signals: ["this time tomorrow", "at 5 pm next Monday", "all day tomorrow", "in an hour"],
    mistakes: [
      { wrong: "Tomorrow at 9 I will present to the board when you call.", right: "Tomorrow at 9 I will be presenting to the board.", why: "An action in progress at a future moment needs will be + -ing." },
      { wrong: "I will be know the result tomorrow.", right: "I will know the result tomorrow.", why: "State verbs do not take the continuous." },
    ],
    workplace: "I'll be travelling on Thursday, so please send any approvals by Wednesday evening.",
    practice: [
      { q: "This time next week we ___ (move) into the new office.", answer: "will be moving", why: "In progress at a future time." },
      { q: "___ you ___ (use) the projector this afternoon?", answer: "Will … be using", why: "A polite question about someone's plans." },
    ],
  },
  {
    id: "future-perfect", name: "Future Perfect", hindiName: "पूर्ण भविष्य काल", time: "Future",
    idea: "An action that will be complete before a future time: deadlines and targets.",
    hindiCue: "चुका होगा: शुक्रवार तक हम परियोजना पूरी कर चुके होंगे → We will have completed the project by Friday.",
    formula: { affirmative: "Subject + will have + V3", negative: "Subject + will not have + V3", question: "Will + subject + have + V3?" },
    uses: [
      { use: "Complete before a deadline", example: ex("By March we will have hired twelve engineers.", "मार्च तक हम बारह इंजीनियर भर्ती कर चुके होंगे।") },
      { use: "Targets and milestones", example: ex("By the end of the year, the app will have reached a million users.", "साल के अंत तक ऐप दस लाख उपयोगकर्ताओं तक पहुँच चुका होगा।") },
    ],
    signals: ["by", "by the time", "before", "by the end of", "within"],
    mistakes: [
      { wrong: "By Friday I will finish the report.", right: "By Friday I will have finished the report.", why: "'By' a future time stresses completion: will have + V3 sounds precise." },
      { wrong: "We will have complete it.", right: "We will have completed it.", why: "After will have, use the past participle." },
    ],
    workplace: "By the time you land, we will have shared the updated forecast with the board.",
    practice: [
      { q: "By 2027 the company ___ (open) ten stores.", answer: "will have opened", why: "Complete before a future time." },
      { q: "___ you ___ (finish) the slides by noon?", answer: "Will … have finished", why: "A question about completion before a deadline." },
    ],
  },
  {
    id: "future-perfect-continuous", name: "Future Perfect Continuous", hindiName: "पूर्ण अपूर्ण भविष्य काल", time: "Future",
    idea: "How long an activity will have been going on at a future moment.",
    hindiCue: "से … रहा होगा: अगले साल मैं दस साल से यहाँ काम कर रहा होऊँगा → Next year I will have been working here for ten years.",
    formula: { affirmative: "Subject + will have been + verb-ing", negative: "Subject + will not have been + verb-ing", question: "Will + subject + have been + verb-ing?" },
    uses: [
      { use: "Duration up to a future point", example: ex("In June she will have been leading the team for five years.", "जून में उसे टीम का नेतृत्व करते हुए पाँच साल हो जाएँगे।") },
      { use: "Explaining a future situation", example: ex("They will be exhausted; they will have been travelling all night.", "वे थके होंगे; वे पूरी रात सफ़र करते रहे होंगे।") },
    ],
    signals: ["for … by", "by the time", "by next month", "how long"],
    mistakes: [
      { wrong: "By December I will work here for two years.", right: "By December I will have been working here for two years.", why: "Duration up to a future point needs will have been + -ing." },
    ],
    workplace: "By launch day we will have been testing the platform for six months.",
    practice: [
      { q: "By 6 pm I ___ (write) this proposal for eight hours.", answer: "will have been writing", why: "Duration up to a future moment." },
      { q: "Next month the plant ___ (operate) for twenty years.", answer: "will have been operating", why: "How long, up to a future point." },
    ],
  },

  /* ------------------------------------------------------------------ Beyond the 12 */
  {
    id: "going-to", name: "Be going to", hindiName: "योजना और संकेत वाला भविष्य", time: "Beyond the 12",
    idea: "Plans and intentions decided before now, and predictions from evidence you can see.",
    hindiCue: "वाला है / सोचा है: हम नया दफ़्तर खोलने वाले हैं → We are going to open a new office.",
    formula: { affirmative: "Subject + am/is/are + going to + base verb", negative: "Subject + am/is/are + not + going to + base verb", question: "Am/Is/Are + subject + going to + base verb?" },
    uses: [
      { use: "A plan decided earlier", example: ex("We are going to restructure the sales team next quarter.", "हम अगली तिमाही सेल्स टीम का पुनर्गठन करने वाले हैं।") },
      { use: "A prediction from present evidence", example: ex("Look at the backlog; we are going to miss the deadline.", "बैकलॉग देखिए; हम डेडलाइन चूकने वाले हैं।") },
    ],
    signals: ["next …", "soon", "Look!", "already decided"],
    mistakes: [{ wrong: "I am going to calling him.", right: "I am going to call him.", why: "After going to, use the base verb." }],
    workplace: "We are going to pilot the tool with one region before rolling it out.",
    practice: [{ q: "The sky is dark; it ___ (rain).", answer: "is going to rain", why: "A prediction from evidence now." }],
  },
  {
    id: "used-to", name: "Used to and would (past habits)", hindiName: "पहले की आदतें", time: "Beyond the 12",
    idea: "Past habits and states that are no longer true.",
    hindiCue: "पहले … करता था: मैं पहले बस से दफ़्तर जाता था → I used to take the bus to the office.",
    formula: { affirmative: "Subject + used to + base verb", negative: "Subject + did not use to + base verb", question: "Did + subject + use to + base verb?" },
    uses: [
      { use: "A past habit, now stopped", example: ex("We used to send reports by fax.", "हम पहले रिपोर्ट फ़ैक्स से भेजते थे।") },
      { use: "A past state (only used to, not would)", example: ex("This building used to be a mill.", "यह इमारत पहले एक मिल हुआ करती थी।") },
      { use: "Repeated past actions in a story (would)", example: ex("Every Friday the founder would buy lunch for the whole team.", "हर शुक्रवार संस्थापक पूरी टीम के लिए खाना मँगवाते थे।") },
    ],
    signals: ["when I was …", "in those days", "years ago", "any more"],
    mistakes: [
      { wrong: "I am used to go to the gym.", right: "I used to go to the gym. / I am used to going to the gym.", why: "'Used to + verb' is a past habit; 'be used to + -ing' means accustomed to." },
      { wrong: "Did you used to live here?", right: "Did you use to live here?", why: "After did, write 'use to'." },
    ],
    workplace: "We used to approve every expense by hand; now the system does it.",
    practice: [{ q: "She ___ (live) in Delhi, but now she lives in Bengaluru.", answer: "used to live", why: "A past state that is no longer true." }],
  },
  {
    id: "about-to", name: "Be about to", hindiName: "तुरंत होने वाला", time: "Beyond the 12",
    idea: "Something will happen in the next moment.",
    hindiCue: "ही वाला है: मीटिंग शुरू होने ही वाली है → The meeting is about to start.",
    formula: { affirmative: "Subject + am/is/are + about to + base verb", negative: "Subject + am/is/are + not + about to + base verb", question: "Am/Is/Are + subject + about to + base verb?" },
    uses: [{ use: "The very near future", example: ex("I was about to call you when your message arrived.", "मैं आपको फ़ोन करने ही वाला था कि आपका संदेश आ गया।") }],
    signals: ["just", "any minute", "in a moment"],
    mistakes: [{ wrong: "The call is about to starting.", right: "The call is about to start.", why: "After about to, use the base verb." }],
    workplace: "We are about to go live, so please hold any changes for an hour.",
    practice: [{ q: "Hurry, the train ___ (leave).", answer: "is about to leave", why: "It will happen in a moment." }],
  },
  {
    id: "conditionals", name: "Conditionals (0, 1, 2, 3) for risks and options", hindiName: "शर्त वाले वाक्य", time: "Beyond the 12",
    idea: "If-sentences: general truths (0), real future possibilities (1), unlikely or imagined situations (2), and past situations that did not happen (3).",
    hindiCue: "अगर … तो: अगर क्लाइंट मान जाए, तो हम आज शुरू करेंगे → If the client agrees, we will start today.",
    formula: {
      affirmative: "0: If + present, present · 1: If + present, will + verb · 2: If + past, would + verb · 3: If + had + V3, would have + V3",
      negative: "If + do not / did not / had not …, … will not / would not / would not have …",
      question: "What will happen if …? · What would you do if …? · What would have happened if …?",
    },
    uses: [
      { use: "Zero: always true", example: ex("If you heat ice, it melts.", "अगर बर्फ़ को गर्म करें, तो वह पिघल जाती है।") },
      { use: "First: a real risk or option", example: ex("If the vendor delays, we will switch to plan B.", "अगर वेंडर देर करता है, तो हम प्लान B पर चले जाएँगे।") },
      { use: "Second: imagined or unlikely now", example: ex("If we had a bigger budget, we would hire two more analysts.", "अगर हमारे पास बड़ा बजट होता, तो हम दो और एनालिस्ट रखते।") },
      { use: "Third: an unreal past and its result", example: ex("If we had tested earlier, we would have caught the bug.", "अगर हमने पहले टेस्ट किया होता, तो हम बग पकड़ लेते।") },
    ],
    signals: ["if", "unless", "provided that", "as long as", "in case", "otherwise"],
    mistakes: [
      { wrong: "If it will rain, the event will move indoors.", right: "If it rains, the event will move indoors.", why: "In a first conditional the if-clause takes the present simple." },
      { wrong: "If I would know, I would tell you.", right: "If I knew, I would tell you.", why: "In a second conditional the if-clause takes the past simple, not would." },
      { wrong: "If we would have known, we would have acted.", right: "If we had known, we would have acted.", why: "In a third conditional the if-clause takes had + V3." },
    ],
    workplace: "If we sign by Friday, we will lock in this year's pricing; if we had signed last month, we would have saved 8%.",
    practice: [
      { q: "If the numbers ___ (look) good, we will expand.", answer: "look", why: "First conditional: if + present simple." },
      { q: "If I ___ (be) you, I would ask for a written quote.", answer: "were", why: "Second conditional advice: if I were you." },
      { q: "We ___ (meet) the deadline if the data had arrived on time.", answer: "would have met", why: "Third conditional result: would have + V3." },
    ],
  },
];

/** The twelve tenses side by side, for the overview table. */
export const TENSE_GRID: { time: "Present" | "Past" | "Future"; simple: string; continuous: string; perfect: string; perfectContinuous: string }[] = [
  { time: "Present", simple: "I work", continuous: "I am working", perfect: "I have worked", perfectContinuous: "I have been working" },
  { time: "Past", simple: "I worked", continuous: "I was working", perfect: "I had worked", perfectContinuous: "I had been working" },
  { time: "Future", simple: "I will work", continuous: "I will be working", perfect: "I will have worked", perfectContinuous: "I will have been working" },
];
