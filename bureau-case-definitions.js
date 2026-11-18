/* Versioned, immutable case story data. This file contains no interaction state. */
(() => {
  "use strict";

  function deepFreeze(value) {
    if (!value || typeof value !== "object" || Object.isFrozen(value)) return value;
    Object.values(value).forEach(deepFreeze);
    return Object.freeze(value);
  }

  const definitions = deepFreeze({
    version: 1,
    cases: [{
      id: "training-misplaced-teaspoon-v1",
      kind: "demonstration",
      title: "The Misplaced Teaspoon",
      badge: "DEMONSTRATION FILE \u2014 THE MISPLACED TEASPOON",
      report: "A silver teaspoon has vanished from Archivist Hootsworth's desk after afternoon tea. It was last seen beside an empty saucer.",
      objective: "Follow the small clues, compare notes, and work out how the teaspoon reached the mail tray.",
      evidence: [
        {
          id: "empty-saucer",
          title: "An empty saucer",
          description: "A fine sugar ring circles the saucer. The teaspoon was being used at Hootsworth's desk during tea.",
          clueIds: ["spoon-used-at-desk"]
        },
        {
          id: "sugar-crystals",
          title: "A trail of sugar crystals",
          description: "The crystals wander from the desk toward the mail tray, as if something sweet took the scenic route.",
          clueIds: ["sugar-trail-to-mail"]
        },
        {
          id: "afternoon-tea-note",
          title: "A note about afternoon tea",
          description: "Hootsworth's neat note says Miss Moth delivered a letter to the mail tray just after tea.",
          clueIds: ["moth-letter-route"]
        }
      ],
      clues: [
        { id: "spoon-used-at-desk", title: "The spoon was at the tea desk", summary: "The empty saucer places the teaspoon at Hootsworth's desk during tea." },
        { id: "sugar-trail-to-mail", title: "Sugar leads toward the mail tray", summary: "Sugar crystals trail away from the desk and end by the mail tray." },
        { id: "moth-letter-route", title: "Miss Moth carried a letter to the tray", summary: "Miss Moth made a mail-tray delivery during afternoon tea." }
      ],
      witnesses: [
        {
          id: "archivist-hootsworth",
          name: "Archivist Hootsworth",
          introduction: "Hootsworth consults the tea ledger and adjusts it until the corners are perfectly parallel.",
          choices: [
            {
              id: "hootsworth-last-sighting",
              label: "Where did you last see the teaspoon?",
              response: "Beside my saucer. I noted it in the tea ledger, in the margin, with admirable precision.",
              clueIds: ["spoon-used-at-desk"]
            },
            {
              id: "hootsworth-mail-delivery",
              label: "Who carried mail during tea?",
              response: "Miss Moth took a letter toward the mail tray while I was pouring the second cup.",
              clueIds: ["moth-letter-route"]
            }
          ]
        },
        {
          id: "miss-moth",
          name: "Miss Moth",
          introduction: "Miss Moth smooths one wing and looks worried that the envelope may have been too chatty.",
          choices: [
            {
              id: "miss-moth-letter-direction",
              label: "Which way did you carry the letter?",
              response: "Straight to the mail tray. I was balancing the letter and thinking about being very punctual.",
              clueIds: ["moth-letter-route"]
            },
            {
              id: "moth-sugar-on-envelope",
              label: "Did you notice anything unusual?",
              response: "There was sugar on the envelope. I thought perhaps the letter had attended a cheerful tea party.",
              clueIds: ["sugar-trail-to-mail"]
            }
          ]
        }
      ],
      connectionPuzzle: {
        id: "connect-sugar-trail-and-letter-route",
        prompt: "Which two clues describe the same trip to the mail tray?",
        requiredClueIds: ["sugar-trail-to-mail", "moth-letter-route"],
        explanation: "The sugar trail ends at the mail tray, and Miss Moth carried a letter there during tea. The two clues point to one very crowded delivery."
      },
      deduction: {
        id: "deduce-the-teaspoon-route",
        prompt: "Who most likely carried the teaspoon into the mail tray?",
        choices: [
          { id: "miss-moth-mail-tray", label: "Miss Moth accidentally carried it in with the letter.", isCorrect: true },
          { id: "hootsworth-archive", label: "Hootsworth carefully filed it in an archive drawer.", isCorrect: false },
          { id: "sugar-tin", label: "It slipped into the sugar tin and took a very sweet nap.", isCorrect: false },
          { id: "moon-window", label: "A passing breeze carried it through the moonlit window.", isCorrect: false }
        ],
        correctExplanation: "Miss Moth accidentally carried the teaspoon into the mail tray while delivering the letter. The sugar trail and her delivery route made the little detour clear."
      },
      hints: {
        "connect-sugar-trail-and-letter-route": [
          { id: "connect-hint-level-1", text: "Hootsworth files this under 'follow the sugar.' It does tend to wander farther than the tea table." },
          { id: "connect-hint-level-2", text: "Compare where the sugar crystals lead with the route Miss Moth took while carrying a letter." },
          { id: "connect-hint-level-3", text: "Connect the sugar trail to the mail tray with Miss Moth's letter-delivery route." }
        ],
        "deduce-the-teaspoon-route": [
          { id: "deduction-hint-level-1", text: "A tiny chocolate inspector suggests asking who was carrying something toward the mail tray." },
          { id: "deduction-hint-level-2", text: "The mail-tray connection and Miss Moth's delivery both point to the same journey." },
          { id: "deduction-hint-level-3", text: "Miss Moth accidentally carried the teaspoon into the mail tray with her letter." }
        ]
      }
    }, {
      id: "official-case-001-missing-morning-v1",
      caseNumber: "001",
      kind: "official",
      title: "The Case of the Missing Morning",
      location: "Bellweather Village",
      badge: "CASE 001 \u2014 OFFICIAL BUREAU ASSIGNMENT",
      stamp: "URGENT (BUT PLEASE DON'T PANIC)",
      report: "At precisely 6:01 AM, the village of Bellweather woke to discover that morning had failed to arrive. The sun was shining, the clocks were ticking, and yet every breakfast remained mysteriously unfinished.",
      premise: "Bellweather's enchanted morning bell gives the first chime that officially begins each day. Today it stayed silent. Sunrise came and the clocks kept working, but the village is suspended in the moment just before morning.",
      objective: "Examine the bell tower clues, compare notes with Mr. Tick and the Passing Cloud, then connect the evidence that explains the missing chime.",
      evidence: [
        { id: "silent-morning-bell", title: "The Silent Bell", description: "The enchanted bell is intact, but its silver clapper is missing. A loose fitting suggests it came free by accident, not by force.", clueIds: ["bell-clapper-missing"] },
        { id: "mr-ticks-clock", title: "Mr. Tick's Clock", description: "The clock reached 6:01 AM exactly and has continued ticking. Its hands have not skipped a beat.", clueIds: ["clock-kept-time"] },
        { id: "golden-bell-dust", title: "The Golden Dust", description: "A fine trail of unusual golden dust rises from the bell tower toward the open sky instead of settling on the ground.", clueIds: ["gold-dust-rising"] },
        { id: "cloud-silver-object", title: "The Cloud's Silver Object", description: "A bright silver clapper rests among the cloud's soft folds. It mistook the shiny, unusually heavy object for a raindrop.", clueIds: ["cloud-silver-raindrop"], unlockedBy: [{ witnessId: "passing-cloud", choiceId: "cloud-found-object" }, { witnessId: "passing-cloud", choiceId: "cloud-good-intentions" }] }
      ],
      clues: [
        { id: "bell-clapper-missing", title: "The bell's missing clapper", summary: "The bell is intact, its silver clapper is gone, and the fitting looks loose rather than forced." },
        { id: "clock-kept-time", title: "Mr. Tick kept the correct time", summary: "The clock reached 6:01 AM and kept ticking, so time itself did not stop." },
        { id: "gold-dust-rising", title: "Golden dust rose into the sky", summary: "A dust trail rises from the bell tower, following an upward path." },
        { id: "cloud-silver-raindrop", title: "The cloud's shiny silver raindrop", summary: "The Passing Cloud collected a silver object near the tower, believing it was a heavy raindrop." }
      ],
      witnesses: [
        { id: "mr-tick", name: "Mr. Tick", introduction: "Mr. Tick's brass hands point to 6:01 with the dignity of a clock who has never once been late.", choices: [
          { id: "tick-confirm-time", label: "Did Bellweather reach 6:01?", response: "Precisely. Six hours, one minute, and not a tick out of place. Time is proceeding perfectly well.", clueIds: ["clock-kept-time"] },
          { id: "tick-ask-about-bell", label: "Did the bell ring at dawn?", response: "It did not. I have continued ticking while we wait for its first chime. I find the silence quite unpunctual.", clueIds: ["clock-kept-time"] }
        ] },
        { id: "passing-cloud", name: "The Passing Cloud", introduction: "A soft cloud drifts low, looking apologetic and trying not to drip on the case papers.", choices: [
          { id: "cloud-found-object", label: "What shiny thing did you find near the tower?", response: "A little silver sparkle! I thought it was an unusually heavy raindrop, so I tucked it away. I am beginning to suspect it was not a raindrop at all." },
          { id: "cloud-good-intentions", label: "Did you mean to take anything from the bell?", response: "Oh, goodness, no. I only gathered what I thought was a shiny raindrop. I would gladly return it if it belongs to someone." }
        ] }
      ],
      connectionPuzzle: {
        id: "connect-bell-clapper-and-cloud-object",
        prompt: "Which two clues could describe the same small silver object?",
        requiredClueIds: ["bell-clapper-missing", "cloud-silver-raindrop"],
        explanation: "The bell's silver clapper is missing, and the cloud gathered a shiny silver object beside the tower. The loose fitting and the cloud's honest confusion point to an accidental mix-up."
      },
      deduction: {
        id: "deduce-the-missing-morning",
        prompt: "What most likely kept Bellweather's morning from officially beginning?",
        choices: [
          { id: "cloud-carried-clapper", label: "The cloud accidentally carried away the bell's clapper, so the first chime never sounded.", isCorrect: true },
          { id: "clock-stopped-time", label: "Mr. Tick's clock stopped time at 6:01 AM.", isCorrect: false },
          { id: "sun-forgot", label: "The sun forgot to rise over Bellweather.", isCorrect: false },
          { id: "bell-stolen", label: "Someone deliberately stole the bell to prevent morning.", isCorrect: false }
        ],
        correctExplanation: "The silver clapper came loose and the Passing Cloud mistook it for a shiny raindrop. Without the clapper, the enchanted bell could not sound its first chime, so Bellweather's morning never officially began. The working clock, rising golden dust, and loose fitting all support an accidental journey skyward."
      },
      hints: {
        "connect-bell-clapper-and-cloud-object": [
          { id: "morning-connect-hint-1", text: "Something important may have gone missing from the bell. Perhaps it was not taken on purpose." },
          { id: "morning-connect-hint-2", text: "Compare the bell's missing silver part with the shiny object the cloud found." },
          { id: "morning-connect-hint-3", text: "Connect the bell's missing clapper to the cloud's silver 'raindrop'. They are the same object." }
        ],
        "deduce-the-missing-morning": [
          { id: "morning-deduction-hint-1", text: "Mr. Tick is still ticking, and the sun has risen. Look to the bell for the missing piece of morning." },
          { id: "morning-deduction-hint-2", text: "The clapper came loose, then the cloud picked up a shiny silver object near the tower." },
          { id: "morning-deduction-hint-3", text: "The cloud's silver raindrop is the bell's clapper. It carried it away by accident, leaving the bell unable to chime." }
        ]
      },
      endings: [
        { id: "return-the-clapper", title: "Return the Clapper", label: "Return the clapper to the enchanted bell", scene: "The cloud carefully floats the silver clapper back to the bell tower. With a gentle click, it settles into the loose fitting. The first chime rings across Bellweather, and morning begins at last. At breakfast, every toast is perfectly ordinary, which everyone agrees is a lovely change." },
        { id: "appoint-the-cloud", title: "Appoint the Cloud", label: "Make the cloud Bellweather's official Morning Ringer", scene: "The village appoints the Passing Cloud as its official Morning Ringer. It arrives at dawn wearing a tiny brass badge and takes its new duty very seriously. The clapper is safely returned, and the cloud gives it one careful tap. Bellweather wakes to a bright chime and a very proud puff of cloud." },
        { id: "invent-a-new-ritual", title: "Invent a New Ritual", label: "Begin each day with an act of kindness", scene: "Bellweather decides that morning can begin with people caring for one another, too. The clapper is returned, then neighbors gather for a shared breakfast. The first new morning starts as someone passes the jam, someone pours tea, and the Passing Cloud offers to dry the dishes." }
      ]
    }, {
      id: "official-case-002-laugh-never-arrived-v1",
      caseNumber: "002",
      kind: "official",
      title: "The Laugh That Never Arrived",
      location: "The Quiet Quarter of Bellweather Village",
      badge: "CASE 002 — OFFICIAL BUREAU ASSIGNMENT",
      stamp: "MISSING: ONE (1) LAUGH — LAST HEARD NOWHERE",
      report: "At half past afternoon, a perfectly good joke was told in Bellweather's Quiet Quarter. A smile appeared, a music box played, and everyone waited for the laugh. It never arrived. The goose insists this is not a laughing matter.",
      premise: "The village cannot account for the missing laugh. The joke was heard, a music box played, and the Quiet Quarter is waiting for the sound to turn up.",
      objective: "Inspect the joke, music box, and goose's feather. Speak with the three witnesses, then connect the missing beat with the Echo's note.",
      evidence: [
        { id: "unfinished-joke", title: "The Unfinished Joke", description: "The joke was delivered perfectly. Several witnesses remember the punchline, and one smile appeared right on cue.", clueIds: ["joke-was-told"] },
        { id: "music-box-missing-beat", title: "The Music Box's Missing Beat", description: "The music box played immediately after the joke. Its melody has a tiny gap where a laugh-like sound should have echoed.", clueIds: ["missing-music-box-beat"] },
        { id: "goose-feather", title: "The Goose's Feather", description: "A feather rests beside the music box. It places the very serious goose nearby, but says nothing about what the goose did.", clueIds: ["goose-was-present"] },
        { id: "echo-folded-note", title: "The Echo's Folded Note", description: "The note reads: “I thought it sounded silly when I repeated it.” The ink is smudged where someone hesitated.", clueIds: ["echo-felt-embarrassed"], unlockedBy: [{ witnessId: "embarrassed-echo", choiceId: "echo-admits-laugh" }] }
      ],
      clues: [
        { id: "joke-was-told", title: "The joke was successfully told", summary: "Witnesses remember the punchline, so a forgotten joke cannot explain the missing laugh." },
        { id: "missing-music-box-beat", title: "The Music Box's Missing Beat", summary: "The music box heard a tiny missing beat exactly where a laugh-like echo belonged." },
        { id: "goose-was-present", title: "The goose was near the music box", summary: "A feather confirms the goose was present, but does not show that it took anything." },
        { id: "echo-felt-embarrassed", title: "The Echo worried its voice sounded silly", summary: "The Echo's note reveals embarrassment about repeating the laugh aloud." }
      ],
      witnesses: [
        { id: "serious-goose", name: "The Very Serious Goose", introduction: "The goose wears a tiny sash marked PROCEEDINGS and regards frivolity with professional concern.", choices: [
          { id: "goose-denies-laugh", label: "Did you take the laugh?", response: "Absolutely not. I did not laugh, either. I did hear a peculiar half-sound beside the music box, but I filed no formal report." },
          { id: "goose-feather-account", label: "Why is your feather here?", response: "I was inspecting the music box. A feather is evidence of proximity, not guilt. The distinction is quite important." }
        ] },
        { id: "polite-music-box", name: "The Music Box", introduction: "The music box gives a small, courteous bow and winds itself with theatrical care.", choices: [
          { id: "box-remembers-melody", label: "What do you remember?", response: "I played my entire melody. I am certain of it, though the final beat felt as if someone had left room for a guest." },
          { id: "box-heard-half-sound", label: "Did you hear anything after the joke?", response: "A smile, then a tiny half-sound. I expected a laugh to join my last note, but the room stayed very politely quiet." }
        ] },
        { id: "embarrassed-echo", name: "The Embarrassed Echo", introduction: "A small Echo peeks from behind the music box, practicing a hello too softly to interrupt anyone.", choices: [
          { id: "echo-admits-laugh", label: "Were you holding something back?", response: "I caught a little laugh as it was forming, and I didn't repeat it. I worried my voice might make it sound silly. I am sorry; I was only embarrassed." },
          { id: "echo-practices-voice", label: "Would you like to try your voice?", response: "Perhaps, if nobody minds a small and wobbly first try. I can repeat almost anything, but I am still learning not to worry about how it sounds." }
        ] }
      ],
      connectionPuzzle: {
        id: "connect-missing-beat-and-echo-note",
        prompt: "Which two clues explain where the missing laugh went?",
        requiredClueIds: ["missing-music-box-beat", "echo-felt-embarrassed"],
        explanation: "The music box left room for a missing sound, and the Echo's note explains why it held that sound back. The laugh was waiting, not lost."
      },
      deduction: {
        id: "deduce-the-missing-laugh",
        prompt: "What happened to the laugh?",
        choices: [
          { id: "echo-held-laugh", label: "The Echo caught the laugh and kept it quiet because it felt embarrassed.", isCorrect: true },
          { id: "goose-confiscated-laugh", label: "The goose confiscated it for disrupting village proceedings.", isCorrect: false },
          { id: "joke-never-told", label: "The joke was never told, so there was no laugh to hear.", isCorrect: false },
          { id: "box-swallowed-laugh", label: "The music box swallowed the laugh with its final beat.", isCorrect: false }
        ],
        correctExplanation: "The joke was told, the music box noticed a missing sound, and the Echo's note explains why it stayed quiet. The goose was present but did not take the laugh. It was waiting for permission to be heard."
      },
      hints: {
        "connect-missing-beat-and-echo-note": [
          { id: "laugh-connect-hint-1", text: "Not every missing thing has been taken. Sometimes it is being held back." },
          { id: "laugh-connect-hint-2", text: "The music box noticed a missing sound. Someone else seems worried about how that sound might be heard." },
          { id: "laugh-connect-hint-3", text: "Connect the Music Box's Missing Beat with the Echo's Folded Note. The Echo kept the laugh quiet because it felt embarrassed." }
        ],
        "deduce-the-missing-laugh": [
          { id: "laugh-deduction-hint-1", text: "The joke was remembered and the music box left a gap. Look for someone who might hold a sound back." },
          { id: "laugh-deduction-hint-2", text: "The feather places the goose nearby, while the Echo's note tells you how it felt about repeating a sound." },
          { id: "laugh-deduction-hint-3", text: "The Echo caught the laugh before it could be heard and kept it quiet because it was embarrassed." }
        ]
      },
      endings: [
        { id: "let-the-laugh-go", title: "Let the Laugh Go", label: "Invite the Echo to release the laugh", scene: "The Echo opens its hands, and the laugh tumbles across the Quiet Quarter like a bright little marble. The goose startles, honks, and produces a noise suspiciously similar to a giggle. It immediately classifies the sound as a procedural exception." },
        { id: "give-the-echo-a-stage", title: "Give the Echo a Stage", label: "Build a tiny practice stage for the Echo", scene: "The villagers build a tiny stage from a fruit crate and hang a velvet curtain no taller than a teacup. The Echo practices the punchline, then its own laugh, until both feel welcome. The missing laugh returns with a confident little encore." },
        { id: "make-room-for-quiet-joy", title: "Make Room for Quiet Joy", label: "Welcome a soft and quiet laugh", scene: "The village settles into a comfortable hush. The Echo lets the laugh out as a small, delighted whisper, and everyone leans in to hear it. Even the goose agrees that quiet joy may be entered into the minutes." }
      ]
    }, {
      id: "official-case-003-courage-left-on-train-v1",
      caseNumber: "003",
      kind: "official",
      title: "The Courage Left on a Train",
      location: "The Railway of Almost-Places",
      badge: "CASE 003 — OFFICIAL BUREAU ASSIGNMENT",
      stamp: "UNCLAIMED PROPERTY — HANDLE WITH BRAVERY",
      report: "At Platform Seven-and-a-Half, the conductor discovered a small parcel of courage beneath an empty seat. Its owner had already departed. The ticket was valid. The destination was not.",
      premise: "The Railway of Almost-Places stops at destinations people nearly visited and decisions they nearly made. Its timetables are exact, although its definition of “arrived” can be surprisingly flexible.",
      objective: "Compare the parcel's ticket with the conductor's register, then learn what Elian chose to do when plans changed.",
      evidence: [
        { id: "unclaimed-courage-parcel", title: "The Unclaimed Parcel", description: "A small brass-trimmed parcel is labeled COURAGE. It has no damage and no signs of theft.", clueIds: ["parcel-was-unharmed"] },
        { id: "stamped-faraway-ticket", title: "The Stamped Ticket", description: "A ticket to Faraway-on-Sea was stamped before departure. Its brass luggage tag is tied to the courage parcel.", clueIds: ["ticket-stamped-for-faraway"] },
        { id: "changed-platform-notice", title: "The Changed Platform Notice", description: "A handwritten notice says, “Not every journey requires a train.” The handwriting matches Elian's luggage tag.", clueIds: ["elian-changed-destination"] },
        { id: "conductors-register", title: "The Conductor's Register", description: "The register records the courage parcel traveling to Faraway-on-Sea, while Elian's name is marked “did not board.”", clueIds: ["parcel-traveled-without-elian"] },
        { id: "unsent-farewell-letter", title: "The Unsent Farewell Letter", description: "Elian's letter explains that an honest, difficult conversation at home still needed to happen. Elian chose to stay for it.", clueIds: ["elian-stayed-for-conversation"], unlockedBy: [{ witnessId: "passenger-elian", choiceId: "elian-explains-choice" }] }
      ],
      clues: [
        { id: "parcel-was-unharmed", title: "The courage parcel was not stolen", summary: "The parcel is undamaged and shows no sign that anyone took or discarded it." },
        { id: "ticket-stamped-for-faraway", title: "The ticket was stamped for Faraway-on-Sea", summary: "The parcel's ticket had already been stamped for its distant-city journey." },
        { id: "elian-changed-destination", title: "Elian chose a different destination", summary: "The matching handwriting on the notice shows that Elian deliberately changed plans." },
        { id: "parcel-traveled-without-elian", title: "The parcel traveled, but Elian did not board", summary: "The conductor's register confirms the parcel continued its trip without its passenger." },
        { id: "elian-stayed-for-conversation", title: "Elian stayed for an honest conversation", summary: "The unsent letter explains that Elian chose to stay and speak honestly with someone important." }
      ],
      witnesses: [
        { id: "railway-conductor", name: "The Conductor", introduction: "The conductor checks every watch twice and apologizes to a timetable for being one minute ahead.", choices: [
          { id: "conductor-parcel-trip", label: "Did the parcel board the train?", response: "Indeed. It was properly ticketed, placed beneath seat seven, and arrived at Faraway-on-Sea. Its owner did not board." },
          { id: "conductor-register", label: "May I see the register?", response: "Certainly. The register records the parcel's journey and Elian's absence. The columns are quite firm on this matter." }
        ] },
        { id: "nervous-ticket", name: "The Nervous Ticket", introduction: "A ticket trembles in the conductor's hand, worried that one bent corner might make it invalid.", choices: [
          { id: "ticket-stamp-rule", label: "What happens after a ticket is stamped?", response: "Once stamped, I can carry a parcel along the route printed on me, even if my passenger changes their mind. I did not know I was so persuasive." },
          { id: "ticket-destination", label: "Where were you taking Elian?", response: "Faraway-on-Sea. A lovely place, apparently, though I have only seen the timetable and a very dramatic postcard." }
        ] },
        { id: "passenger-elian", name: "Elian", introduction: "Elian holds a small suitcase and speaks with the calm of someone who has made a difficult choice for themself.", choices: [
          { id: "elian-explains-choice", label: "Why did you leave the train?", response: "I did want to see the distant city. At the platform, I realized I also needed to stay and have an honest conversation with someone important. That took courage too. I didn't give up on my dream; I chose what needed doing today." },
          { id: "elian-dream", label: "Do you still want to travel someday?", response: "Yes. The city will still be there when the time is right. Staying today doesn't make the dream less mine." }
        ] }
      ],
      connectionPuzzle: {
        id: "connect-stamped-ticket-and-register",
        prompt: "Which two clues show how the courage parcel left without its owner?",
        requiredClueIds: ["ticket-stamped-for-faraway", "parcel-traveled-without-elian"],
        explanation: "The ticket was already stamped for Faraway-on-Sea, and the register confirms the parcel traveled while Elian stayed behind. The railway followed the ticket even after Elian changed plans."
      },
      deduction: {
        id: "deduce-courage-left-on-train",
        prompt: "Why did the parcel of courage continue on the train without Elian?",
        choices: [
          { id: "elian-changed-plans-ticket-stamped", label: "Elian chose to stay for an important conversation; the already-stamped ticket carried the parcel onward.", isCorrect: true },
          { id: "conductor-stole-courage", label: "The conductor took the courage parcel for themself.", isCorrect: false },
          { id: "elian-lost-courage", label: "Elian lost all their courage and fled the platform.", isCorrect: false },
          { id: "train-trapped-parcel", label: "The train deliberately trapped the parcel and would not let it off.", isCorrect: false }
        ],
        correctExplanation: "Elian deliberately changed destinations to stay for a difficult, honest conversation. The conductor's register and stamped ticket show the railway carried the parcel onward anyway. Elian did not abandon courage; both staying and pursuing a dream can take bravery."
      },
      hints: {
        "connect-stamped-ticket-and-register": [
          { id: "courage-connect-hint-1", text: "Sometimes a journey changes before the traveler even reaches the platform." },
          { id: "courage-connect-hint-2", text: "Look closely at who boarded the train—and what the stamped ticket was still allowed to carry." },
          { id: "courage-connect-hint-3", text: "Connect the Stamped Ticket with the Conductor's Register. The parcel traveled without Elian because the ticket had already been stamped." }
        ],
        "deduce-courage-left-on-train": [
          { id: "courage-deduction-hint-1", text: "Elian's changed notice and unfinished letter point to a choice made at home." },
          { id: "courage-deduction-hint-2", text: "The ticket explains why the parcel went; Elian's letter explains why Elian stayed." },
          { id: "courage-deduction-hint-3", text: "Elian stayed for an important conversation. The already-stamped ticket carried the parcel onward without them." }
        ]
      },
      endings: [
        { id: "return-courage-to-elian", title: "Return the Courage", label: "Bring the parcel back to Elian", scene: "The Bureau returns the brass-trimmed parcel to Elian. Its little clasp opens with a click, and a warm glow spills across the station bench. Elian says the courage may help with the difficult conversation just as much as with a distant adventure. The conductor records the delivery twice, for accuracy and for comfort." },
        { id: "let-courage-travel", title: "Let the Courage Travel", label: "Let the parcel continue its journey", scene: "Elian gives the parcel permission to continue along the route it began. At the next Almost-Place, the conductor ties on a fresh label: “FOR SOMEONE WHO NEEDS A LITTLE.” Elian keeps their dream, and the parcel meets a traveler who could use a bit of help today." },
        { id: "share-the-courage", title: "Share the Courage", label: "Open the parcel at Platform Seven-and-a-Half", scene: "At Platform Seven-and-a-Half, the parcel opens into tiny glowing tickets of courage—enough for Elian and the other almost-travelers. The conductor reluctantly approves this highly irregular procedure, then requests one ticket for a difficult timetable conversation of their own." }
      ]
    }]
  });

  const byId = new Map(definitions.cases.map((caseFile) => [caseFile.id, caseFile]));
  window.HerSecretGardenBureauCaseDefinitions = Object.freeze({
    version: definitions.version,
    cases: definitions.cases,
    getCase(caseId) {
      return typeof caseId === "string" ? byId.get(caseId) || null : null;
    }
  });
})();
