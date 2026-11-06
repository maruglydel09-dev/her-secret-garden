
/* HER SECRET GARDEN: ENTRANCE AND SCREEN NAVIGATION */

const openButton = document.getElementById("openGate");
const gate = document.querySelector(".gate");
const gateScene = document.querySelector(".gate-scene");
const entrance = document.getElementById("entrance");
const welcomeIntro = document.getElementById("welcomeIntro");
const gateContent = document.getElementById("gateContent");
const gardenLoading = document.getElementById("gardenLoading");
const welcome = document.getElementById("welcome");
const flowerMeadow = document.getElementById("flowerMeadow");
const lettersCottage = document.getElementById("lettersCottage");
const fireflyWishes = document.getElementById("fireflyWishes");
const soundtrack = document.getElementById("soundtrack");
const birthdayRoom = document.getElementById("birthdaySurprise");
const solacewoodRoom = document.getElementById("solacewood");
const fairyMazeRoom = document.getElementById("fairyMaze");
const starlightObservatoryRoom = document.getElementById("starlightObservatory");
const birthdayTarget = new Date("2026-11-21T16:00:00Z");

function hideDestinationScreens() {
  if (flowerMeadow) flowerMeadow.hidden = true;
  if (lettersCottage) lettersCottage.hidden = true;
  if (fireflyWishes) fireflyWishes.hidden = true;
  if (soundtrack) soundtrack.hidden = true;
  if (birthdayRoom) birthdayRoom.hidden = true;
  if (solacewoodRoom) solacewoodRoom.hidden = true;
  if (fairyMazeRoom) fairyMazeRoom.hidden = true;
  if (starlightObservatoryRoom) starlightObservatoryRoom.hidden = true;
}

function showWelcome() {
  hideDestinationScreens();
  if (gardenLoading) gardenLoading.hidden = true;
  if (entrance) entrance.hidden = true;
  if (welcome) welcome.hidden = false;
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// APOLOGY SCREEN FLOW

const apologyScreen = document.getElementById("apologyScreen");
const apologyChoices = document.getElementById("apologyChoices");
const apologyResponse = document.getElementById("apologyResponse");
const apologyNotReady = document.getElementById("apologyNotReady");
const apologyContinue = document.getElementById("apologyContinue");

const acceptApologyButton = document.getElementById("acceptApology");
const notReadyApologyButton = document.getElementById("notReadyApology");
const continueWithoutAccepting = document.getElementById("continueWithoutAccepting");
const continueAfterApology = document.getElementById("continueAfterApology");

// Check whether the apology was already accepted.
if (apologyScreen && entrance) {
  const apologyAccepted =
    localStorage.getItem("gardenApologyAccepted") === "true";

  if (apologyAccepted) {
    apologyScreen.hidden = true;
    entrance.hidden = false;
    startGardenWelcomeIntro();
  } else {
    apologyScreen.hidden = false;
    entrance.hidden = true;
  }
}

// Remember acceptance and open the personal response field.
acceptApologyButton?.addEventListener("click", () => {
  localStorage.setItem("gardenApologyAccepted", "true");

  if (apologyChoices) apologyChoices.hidden = true;
  if (apologyResponse) apologyResponse.hidden = false;
});

// Choosing not to accept shows the reassurance.
notReadyApologyButton?.addEventListener("click", () => {
  if (apologyChoices) apologyChoices.hidden = true;
  if (apologyNotReady) apologyNotReady.hidden = false;
});

// Continue without accepting.
continueWithoutAccepting?.addEventListener("click", () => {
  if (apologyScreen) apologyScreen.hidden = true;
  if (entrance) entrance.hidden = false;
  startGardenWelcomeIntro();
  window.scrollTo({ top: 0, behavior: "smooth" });
});

// Continue after accepting.
continueAfterApology?.addEventListener("click", () => {
  if (apologyScreen) apologyScreen.hidden = true;
  if (entrance) entrance.hidden = false;
  startGardenWelcomeIntro();
  window.scrollTo({ top: 0, behavior: "smooth" });
});
// Send the apology response privately through Formspree.
const apologyMessage = document.getElementById("apologyMessage");
const apologySendStatus = document.getElementById("apologySendStatus");
const sendApologyMessage = document.getElementById("sendApologyMessage");

sendApologyMessage?.addEventListener("click", async () => {
  const message = apologyMessage?.value.trim();

  if (!message) {
    apologySendStatus.textContent = "Write me a little something first. ♡";
    return;
  }

  sendApologyMessage.disabled = true;
  sendApologyMessage.textContent = "Sending your message...";

  if (apologySendStatus) {
    apologySendStatus.textContent = "Sending your message... ♡";
  }

  try {
    const response = await fetch("https://formspree.io/f/xzeekgpd", {
      method: "POST",
      headers: {
        Accept: "application/json"
      },
      body: new URLSearchParams({
        message: message,
        subject: "A message from Her Secret Garden"
      })
    });

    if (!response.ok) {
      throw new Error("Message submission failed.");
    }

    if (apologyResponse) apologyResponse.hidden = true;
    if (apologyContinue) apologyContinue.hidden = false;

    if (apologySendStatus) {
      apologySendStatus.textContent = "Your message has been sent. Thank you for sharing it with me. ♡";
    }
  } catch (error) {
    if (apologySendStatus) {
      apologySendStatus.textContent = "Something went wrong. Please try sending your message again. ♡";
    }

    sendApologyMessage.disabled = false;
    sendApologyMessage.textContent = "Send my message ♡";
  }
});

/// Start the welcome introduction only after the apology screen.
function startGardenWelcomeIntro() {
  if (entrance && welcomeIntro && gateContent) {
    entrance.classList.remove("intro-finished");
    gateContent.setAttribute("aria-hidden", "true");

    window.setTimeout(() => {
      entrance.classList.add("intro-finished");
      gateContent.setAttribute("aria-hidden", "false");
    }, 3200);
  }
}

if (openButton) {
  openButton.addEventListener("click", () => {
    // Swing the doors open and move the camera forward through the entrance.
    if (entrance) entrance.classList.add("gate-zooming");
    if (gateScene) gateScene.classList.add("zoom-through");
    if (gate) gate.classList.add("open");

    openButton.textContent = "The garden is opening ♡";
    openButton.disabled = true;

    // Wait for the door swing and forward zoom before showing the loading screen.
    window.setTimeout(() => {
      if (entrance) entrance.hidden = true;
      if (gardenLoading) gardenLoading.hidden = false;

      // Preserve the existing loading-to-garden transition.
      window.setTimeout(() => {
        if (gardenLoading) gardenLoading.hidden = true;
        if (welcome) welcome.hidden = false;
        window.scrollTo({ top: 0, behavior: "smooth" });
      }, 1500);
    }, 2400);
  });
}

// The welcome screen's destination cards open their own separate sections.
document.querySelectorAll(".destination-card[data-destination]").forEach((card) => {
  card.addEventListener("click", () => {
    const destination = card.dataset.destination;
    hideDestinationScreens();
    if (welcome) welcome.hidden = true;

    if (destination === "flowerMeadow" && flowerMeadow) {
      flowerMeadow.hidden = false;
    } else if (destination === "lettersCottage" && lettersCottage) {
      lettersCottage.hidden = false;
    }
    else if (destination === "fireflyWishes" && fireflyWishes) {
      fireflyWishes.hidden = false;
    }
    else if (destination === "soundtrack" && soundtrack) {
  soundtrack.hidden = false;
}
else if (destination === "birthdaySurprise" && birthdayRoom) {
  birthdayRoom.hidden = false;
  checkBirthdayAccess();
}
else if (destination === "solacewood" && solacewoodRoom) {
  solacewoodRoom.hidden = false;
}
else if (destination === "fairyMaze" && fairyMazeRoom) {
  fairyMazeRoom.hidden = false;
}
else if (destination === "starlightObservatory" && starlightObservatoryRoom) {
  starlightObservatoryRoom.hidden = false;
}
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
});


// Back buttons return to the welcome screen without reopening the gate.
document.querySelectorAll(".back-to-garden").forEach((button) => {
  button.addEventListener("click", showWelcome);
});

/* OPTIONAL INTERACTIVE MAP */

const placeDetails = document.getElementById("placeDetails");

document.querySelectorAll(".map-place").forEach((place) => {
  place.addEventListener("click", () => {
    const title = place.dataset.title || place.dataset.place || place.textContent.trim();
    const description = place.dataset.description;

    if (placeDetails && description) {
      placeDetails.textContent = `${title}\n${description}`;
    }

    playMagicChime("map");
  });
});

/* FLOWER MEADOW INTERACTIONS */

const flowerMessages = {
  rose: {
    icon: "🌹",
    title: "A Rose for You",
    message: "Some things are beautiful without even trying.\nAnd sometimes, someone makes an ordinary day feel a little more special just by being part of it."
  },

  tulip: {
    icon: "🌷",
    title: "A Little Reminder",
    message: "You don't have to have everything figured out.\nYou can take your time, make mistakes, rest when you need to, and begin again whenever you're ready."
  },

  sunflower: {
    icon: "🌻",
    title: "A Little Sunshine",
    message: "May the world be a little kinder to you today.\nAnd if today feels a little heavy, I hope something small finds its way to make you smile."
  },

  lavender: {
    icon: "🪻",
    title: "For a Quiet Day",
    message: "You deserve moments when nothing is expected of you.\nNo pressure to explain, no need to pretend, just a little peace and room to breathe."
  },

  cherry: {
    icon: "🌸",
    title: "A Tiny Secret",
    message: "Some little things are worth keeping close.\nSo here's one for you: I hope you never forget that your existence can make someone's world brighter in ways you might not even notice."
  },

   forgetme: {
    icon: "💠",
    title: "Forget-Me-Not",
    message: "Some connections don't need constant reminders to remain meaningful.\nEven in the quiet moments, even when life gets busy, some people leave little pieces of themselves in our days.\n\nThis flower is a tiny reminder that being remembered is its own kind of magic. And no matter how many days pass, I hope you never forget that you are someone worth remembering."
  }

};

const flowerMessage = document.getElementById("flowerMessage");
const flowerMessageIcon = document.getElementById("flowerMessageIcon");
const flowerMessageTitle = document.getElementById("flowerMessageTitle");
const flowerMessageText = document.getElementById("flowerMessageText");
const closeFlowerMessage = document.getElementById("closeFlowerMessage");

document.querySelectorAll(".flower").forEach((flower) => {
  flower.addEventListener("click", () => {
    const message = flowerMessages[flower.dataset.flower];

    if (!message) return;

    flowerMessageIcon.textContent = message.icon;
    flowerMessageTitle.textContent = message.title;
    flowerMessageText.textContent = message.message;

    flowerMessage.hidden = false;
    playMagicChime("flower");

    flowerMessage.scrollIntoView({
      behavior: "smooth",
      block: "nearest"
    });
  });
});

if (closeFlowerMessage) {
  closeFlowerMessage.addEventListener("click", () => {
    if (flowerMessage) flowerMessage.hidden = true;
    playMagicChime("close");
  });
}
/* THE LETTERS COTTAGE INTERACTIONS */

const letters = {
  comfort: {
    greeting: "For you, on a difficult day,",
    heading: "When You Need Comfort",
    body: `Hey, you.

If today feels heavier than usual, I hope you remember that you don't have to figure everything out all at once.

You are allowed to pause. You're allowed to rest. You're allowed to have days when all you can do is get through the day, and that is enough.

You don't have to turn every difficult moment into a lesson or pretend that everything is okay. Sometimes, it's enough to take a breath and give yourself a little kindness.

I hope this tiny letter reminds you to be as gentle with yourself as you can be. You deserve that, too.`,
    signoff: "Take your time, okay? ♡"
  },

  special: {
    greeting: "A little something to remember,",
    heading: "You Are Special",
    body: `I wonder if you know how much there is to appreciate about you.

Not just the things you do for other people, or the moments when you're at your best, but the little things that make you who you are.

You don't have to be perfect to be appreciated. You don't have to accomplish something extraordinary to deserve kindness.

I hope you never measure your worth only by what you can give, how much you can handle, or how useful you can be to others.

You matter simply because you're you. And I hope you get to see yourself with a little more kindness, too.`,
    signoff: "A little reminder, just for you. ♡"
  },

  secret: {
    greeting: "Psst... this one's just between us,",
    heading: "A Secret Letter",
    body: `There's something quite lovely about getting to know someone little by little.

The small stories, the random thoughts, the unexpected conversations, and even the silly things that somehow become memorable.

Sometimes, I find myself appreciating those little moments more than I know how to explain.

So here's my little secret: I'm glad our paths crossed. I'm glad I got to know a little more of you, and I'm glad there are memories that can make an ordinary day feel a bit different.

I don't think every meaningful thing needs a grand explanation. Sometimes, it's enough to appreciate it for what it is.`,
    signoff: "And that's my little secret. ♡"
  },

  happy: {
    greeting: "For one of your brighter days,",
    heading: "Keep This Happiness",
    body: `Hey, happy girl!

If something wonderful happened today, I hope you let yourself enjoy every little bit of it.

Celebrate the small wins. Laugh as much as you want. Tell someone about the thing that made your day. Take pictures, make memories, and let yourself be excited about the things you love.

You don't have to save all your happiness for a special occasion. Sometimes the smallest things deserve to be celebrated, too.

And if you ever read this on a day when everything is going right, I hope this letter gives you one more reason to smile.`,
    signoff: "May there be more days like this. 🌷"
  },

  tired: {
    greeting: "For when the world feels a little too loud,",
    heading: "You Can Rest Here",
    body: `You can put things down for a little while.

The unfinished tasks, the expectations, the things you haven't figured out yet. They can wait while you take a breath.

You don't owe the world a version of yourself that is always strong, always available, and always doing something productive.

It's okay to be tired. It's okay to need quiet. And it's okay if all you manage today is taking care of yourself in small ways.

Imagine this little cottage as a place where you can sit by the window, listen to the rain, and let the world slow down for a moment.

Nothing to prove. Nothing to rush. Just a little room to breathe.`,
    signoff: "Rest a little. The world can wait. ☾"
  },

  wizard: {
    greeting: "By owl post, from a rather unusual place,",
    heading: "An Unexpected Letter",
    body: `Dear Keeper of This Little Garden,

We are pleased to inform you that a little magic has found its way into your ordinary world.

It may not arrive in a letter delivered by an owl, nor appear as sparks from a wand. Sometimes, magic hides in the books that make you forget the time, the people who make you laugh unexpectedly, and the tiny moments that become treasured memories.

Remember that courage does not mean never being afraid. Wisdom does not mean knowing every answer. And even the most remarkable witches and wizards need a little rest now and then.

Your next adventure does not have to be grand. It can begin with one small step, one curious question, or one new thing you decide to try.

Until the next chapter, may you always find a little wonder in the world.`,
    signoff: "Mischief managed. ✨"
  }
};

const letterPaper = document.getElementById("letterPaper");
const letterGreeting = document.getElementById("letterGreeting");
const letterHeading = document.getElementById("letterHeading");
const letterBody = document.getElementById("letterBody");
const letterSignoff = document.getElementById("letterSignoff");
const closeLetter = document.getElementById("closeLetter");

document.querySelectorAll(".letter-envelope").forEach((envelope) => {
  envelope.addEventListener("click", () => {
    const letter = letters[envelope.dataset.letter];

    if (!letter) return;

    letterGreeting.textContent = letter.greeting;
    letterHeading.textContent = letter.heading;
    letterBody.textContent = letter.body;
    letterSignoff.textContent = letter.signoff;

    letterPaper.hidden = false;
    playMagicChime("letter");

    // Restart the opening animation each time
    letterPaper.classList.remove("letter-opening");
    void letterPaper.offsetWidth;
    letterPaper.classList.add("letter-opening");

    // Create floating sparkles around the letter
    const sparkleSymbols = ["✧", "✦", "⋆", "✧", "♡"];

    for (let i = 0; i < 9; i++) {
      const sparkle = document.createElement("span");

      sparkle.className = "magic-sparkle";
      sparkle.textContent =
        sparkleSymbols[Math.floor(Math.random() * sparkleSymbols.length)];

      sparkle.style.left = `${8 + Math.random() * 84}%`;
      sparkle.style.top = `${15 + Math.random() * 70}%`;
      sparkle.style.animationDelay = `${Math.random() * 0.35}s`;

      letterPaper.appendChild(sparkle);

      sparkle.addEventListener("animationend", () => {
        sparkle.remove();
      });
    }

    letterPaper.scrollIntoView({
      behavior: "smooth",
      block: "nearest"
    });
  });
});

if (closeLetter) {
  closeLetter.addEventListener("click", () => {
    if (letterPaper) {
      letterPaper.hidden = true;
      letterPaper.classList.remove("letter-opening");

      // Remove any sparkles left behind
      letterPaper.querySelectorAll(".magic-sparkle").forEach((sparkle) => {
        sparkle.remove();
      });
    }

    playMagicChime("close");
  });
}

/* HER SECRET GARDEN: MAGICAL SOUND ENGINE */

const soundToggle = document.getElementById("soundToggle");
const soundIcon = document.getElementById("soundIcon");
const soundLabel = document.getElementById("soundLabel");

let magicSoundsEnabled = false;
let magicAudioContext = null;

// Create the audio engine only when the visitor enables sound
function getMagicAudio() {
  const AudioContextClass =
    window.AudioContext || window.webkitAudioContext;

  if (!AudioContextClass) {
    return null;
  }

  if (!magicAudioContext) {
    magicAudioContext = new AudioContextClass();
  }

  return magicAudioContext;
}

// Play a gentle, original chime using the browser's audio engine
function playMagicChime(kind = "letter") {
  if (!magicSoundsEnabled) return;

  const audio = getMagicAudio();
  if (!audio) return;

  if (audio.state === "suspended") {
    audio.resume();
  }

  const sounds = {
    letter: [523.25, 659.25, 783.99],
    flower: [659.25, 783.99],
    map: [392.00, 523.25, 659.25],
    close: [659.25, 523.25]
  };

  const notes = sounds[kind] || sounds.letter;
  const startTime = audio.currentTime;

  notes.forEach((frequency, index) => {
    const oscillator = audio.createOscillator();
    const volume = audio.createGain();

    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(
      frequency,
      startTime + index * 0.13
    );

    volume.gain.setValueAtTime(0.0001, startTime + index * 0.13);
    volume.gain.exponentialRampToValueAtTime(
      0.08,
      startTime + index * 0.13 + 0.025
    );
    volume.gain.exponentialRampToValueAtTime(
      0.0001,
      startTime + index * 0.13 + 0.65
    );

    oscillator.connect(volume);
    volume.connect(audio.destination);

    oscillator.start(startTime + index * 0.13);
    oscillator.stop(startTime + index * 0.13 + 0.7);
  });
}

function updateSoundButton() {
  if (soundIcon) soundIcon.textContent = magicSoundsEnabled ? "🔔" : "🔇";

  if (soundLabel) {
    soundLabel.textContent = magicSoundsEnabled
      ? "Magic Sounds: ON"
      : "Magic Sounds: OFF";
  }

  if (soundToggle) {
    soundToggle.setAttribute("aria-pressed", String(magicSoundsEnabled));
  }
}

if (soundToggle) {
  soundToggle.addEventListener("click", async () => {
    magicSoundsEnabled = !magicSoundsEnabled;

    if (magicSoundsEnabled) {
      const audio = getMagicAudio();

      if (!audio) {
        magicSoundsEnabled = false;
        updateSoundButton();
        alert("Sorry, this browser does not support the magical sounds.");
        return;
      }

      try {
        await audio.resume();
        updateSoundButton();
        playMagicChime("letter");
      } catch (error) {
        magicSoundsEnabled = false;
        updateSoundButton();
        alert("The sound could not start. Please try again.");
      }
    } else {
      updateSoundButton();
    }
  });
}

updateSoundButton();
/* THE FIREFLY WISHES */


const fireflyWishesMessages = [
  {
    title: "A Wish for Happiness",
    message: "I hope life gives you more reasons to smile, even on the most ordinary days. May you find happiness in little things and never feel guilty for enjoying them. ♡"
  },
  {
    title: "A Wish for Courage",
    message: "May you always find the courage to choose yourself, speak your mind, and take the chances that make your heart feel alive. You are allowed to be brave and uncertain at the same time."
  },
  {
    title: "A Wish for Peace",
    message: "I hope you find a quiet corner of the world whenever everything becomes too loud. Somewhere you can breathe, collect your thoughts, and simply exist without having to explain yourself."
  },
  {
    title: "A Wish for Adventure",
    message: "May you never run out of things to discover, places to explore, stories to collect, and little adventures that remind you how wonderful it is to be alive."
  },
  {
    title: "A Little Wish from Me",
    message: "And for my own little wish... I hope the world is gentle with you. I hope you receive the same kindness you give, and that even when days get difficult, you never forget how much you deserve good things. ♡"
  },

  {
    title: "A Wish for Softer Days",
    message: "Sana naman the coming days are a little kinder to you. Hindi naman kailangang laging exciting or productive. Sometimes, having a day that doesn't ask too much from you is already a blessing."
  },
  {
    title: "A Gentle Reminder",
    message: "You don't have to figure everything out today, okay? One thing at a time lang. Hindi naman karera ang buhay, and you're not falling behind just because you're taking your time."
  },
  {
    title: "A Wish for Rest",
    message: "I hope you allow yourself to rest without feeling like you have to earn it first. Puwede kang mapagod. Puwede kang huminto. The world can wait a little while."
  },
  {
    title: "A Wish for Self-Kindness",
    message: "Sana you learn to speak to yourself with the same patience you sometimes give to other people. You deserve that kind of understanding too, especially from yourself."
  },
  {
    title: "A Wish for Little Victories",
    message: "I hope you celebrate even the smallest wins. Nakabangon ka, natapos mo yung kailangan mong gawin, or simply made it through another day. Count those too. They matter."
  },
  {
    title: "A Wish for Better Tomorrows",
    message: "Whatever feels heavy right now, I hope it becomes easier to carry eventually. Hindi man agad-agad, I hope one day you'll look back and realize how far you've come."
  },
  {
    title: "A Wish for Being Understood",
    message: "Sana you find people who don't always need a lengthy explanation to understand you. People who are willing to listen, learn, and meet you halfway."
  },
  {
    title: "A Wish for Your Own Pace",
    message: "You can take your time, okay? Hindi mo kailangang sabayan ang timeline ng ibang tao. Your life is yours to experience, not a checklist you need to finish."
  },
  {
    title: "A Wish for Brighter Mornings",
    message: "May you wake up one day feeling a little lighter, with fewer things weighing on your mind and something small to look forward to. Sana marami pang ganung mornings."
  },
  {
    title: "A Wish for Acceptance",
    message: "I hope you never feel like you have to shrink yourself just to be easier for others to understand. You can be a work in progress and still be worthy of love, patience, and respect."
  },
  {
    title: "A Tiny Reminder",
    message: "Hindi lahat ng bagay kailangan mong i-overthink hanggang madaling-araw, ha? HAHAHA. Sometimes, you can just let things be and give your brain a much-needed vacation."
  },
  {
    title: "A Wish for Laughter",
    message: "I hope life keeps surprising you with the kind of laughter that makes your stomach hurt and your cheeks ache. Yung tipong kahit saglit, nakakalimutan mo lahat ng iniisip mo."
  },
  {
    title: "A Wish for Boundaries",
    message: "You are allowed to say no without writing an entire thesis to explain why. Protecting your peace doesn't make you unkind. Sometimes, it's simply necessary."
  },
  {
    title: "A Wish for Confidence",
    message: "Sana makita mo rin sa sarili mo yung good things na madaling mapansin ng ibang tao. Don't be too quick to dismiss your own worth. Give yourself some credit, please."
  },
  {
    title: "A Wish for Unexpected Joy",
    message: "May random little things find their way to you: a favorite song playing at the right moment, a good meal, a pretty sky, or a message that makes you smile for no particular reason."
  },
  {
    title: "A Wish for Patience",
    message: "Not everything will make sense right away, and that's okay. Hindi mo kailangang pilitin magkaroon ng sagot sa lahat ngayon. Some things become clearer with time."
  },
  {
    title: "A Wish for Your Dreams",
    message: "I hope you never lose sight of the things that make you excited about the future. Kahit gaano pa kaliit yung steps mo, I hope you keep moving toward the life you want."
  },
  {
    title: "A Little Pang-aasar",
    message: "Reminder lang na hindi mo kailangang makipag-compete sa sarili mong thoughts every single day. Give that brain of yours a break naman. HAHAHA. You deserve some peace too."
  },
  {
    title: "A Wish for Warmth",
    message: "I hope you encounter people who make kindness feel natural, not something you have to beg for. Yung presence pa lang nila, you can breathe a little easier."
  },
  {
    title: "A Wish for New Beginnings",
    message: "Whatever didn't work out before doesn't mean the story ends there. Marami pang chapters na hindi mo pa nababasa. I hope some of them turn out more beautiful than you imagined."
  },
  {
    title: "One More Little Wish",
    message: "And if there's one thing I hope you remember, it's this: you don't have to be at your best every day to deserve good things. Kahit ikaw lang muna, exactly as you are, that's enough. ♡"
  }
];
// FIREFLY WISHES - SAVED STAR COLLECTION

const FIREFLY_WISHES_STORAGE_KEY = "herSecretGardenCollectedWishes";

let collectedFireflyWishes = [];

try {
  collectedFireflyWishes = JSON.parse(
    localStorage.getItem(FIREFLY_WISHES_STORAGE_KEY) || "[]"
  );

  if (!Array.isArray(collectedFireflyWishes)) {
    collectedFireflyWishes = [];
  }
} catch (error) {
  console.warn("Could not load collected Firefly Wishes:", error);
  collectedFireflyWishes = [];
}
// RENDER FIREFLY WISH STARS

function renderCollectedWishStars() {
  const insideJar = document.getElementById("collectedWishStars");
  const outsideJar = document.getElementById("undiscoveredWishStars");

  if (!insideJar || !outsideJar) return;

  insideJar.innerHTML = "";
  outsideJar.innerHTML = "";

  // Positions for collected stars inside the jar.
  const collectedPositions = [
    [12, 15], [42, 28], [76, 12], [25, 48], [62, 55],
    [88, 38], [8, 72], [48, 78], [72, 85], [30, 22],
    [55, 10], [18, 88], [84, 68], [38, 62], [65, 35],
    [5, 42], [93, 18], [52, 45], [22, 65], [78, 50],
    [35, 8], [68, 72], [14, 32], [90, 88], [45, 92]
  ];

  // Positions for undiscovered stars around the left and right sides.
  const outsidePositions = [
  [4, 18], [24, 30], [12, 48], [32, 65],
  [6, 78], [27, 88], [17, 12], [35, 43],
  [68, 18], [91, 30], [78, 48], [96, 65],
  [72, 80], [88, 90], [65, 38], [83, 12],
  [3, 55], [30, 78], [70, 58], [97, 43],
  [20, 95], [80, 95], [10, 30], [93, 20],
  [35, 18], [66, 88]
];
const isMobile = window.matchMedia("(max-width: 600px)").matches;

const mobileOutsidePositions = [
  [5, 15], [95, 18],
  [22, 25], [78, 28],
  [8, 38], [92, 40],
  [25, 48], [75, 50],
  [4, 58], [96, 60],
  [20, 68], [80, 70],
  [7, 78], [93, 80],
  [25, 88], [75, 90],
  [12, 32], [88, 35],
  [5, 48], [95, 52],
  [18, 58], [82, 62],
  [10, 85], [90, 86],
  [28, 18], [72, 20]
];

  fireflyWishesMessages.forEach((wish, index) => {
    const isCollected = collectedFireflyWishes.includes(index);
    const star = document.createElement(isCollected ? "span" : "button");

    star.className = isCollected
      ? "collected-wish-star"
      : "firefly";

    star.textContent = "✦";

    if (isCollected) {
      const position = collectedPositions[
        collectedFireflyWishes.indexOf(index)
      ];

      if (!position) return;

      star.style.left = `${position[0]}%`;
      star.style.top = `${position[1]}%`;
      insideJar.appendChild(star);
    } else {
      star.type = "button";
      star.dataset.wish = index;
      star.setAttribute("aria-label", `Discover wish ${index + 1}`);

      const position = isMobile
  ? mobileOutsidePositions[index]
  : outsidePositions[index];

      if (!position) return;

      star.style.left = `${position[0]}%`;
      star.style.top = `${position[1]}%`;
      outsideJar.appendChild(star);
    }

    star.style.animationDelay = `${(index % 6) * 0.25}s`;
  });
}

// Restore previously collected stars
renderCollectedWishStars();

const solacewoodFireflyMessage = document.getElementById("solacewoodFireflyMessage");
const fireflyMessage = document.getElementById("fireflyMessage");
const fireflyMessageIcon = document.getElementById("fireflyMessageIcon");
const fireflyMessageTitle = document.getElementById("fireflyMessageTitle");
const fireflyMessageText = document.getElementById("fireflyMessageText");
const closeFireflyMessage = document.getElementById("closeFireflyMessage");

// CLICKABLE FIREFLY WISH STARS

document.getElementById("undiscoveredWishStars")?.addEventListener("click", (event) => {
  const firefly = event.target.closest(".firefly");
  if (!firefly) return;

  const wishIndex = Number(firefly.dataset.wish);
  const wish = fireflyWishesMessages[wishIndex];

  if (!wish) return;

  // Collect the selected wish
  if (!collectedFireflyWishes.includes(wishIndex)) {
    collectedFireflyWishes.push(wishIndex);

    try {
      localStorage.setItem(
        FIREFLY_WISHES_STORAGE_KEY,
        JSON.stringify(collectedFireflyWishes)
      );
    } catch (error) {
      console.warn("Could not save collected Firefly Wish:", error);
    }

    renderCollectedWishStars();
  }

  if (fireflyMessageIcon) {
    fireflyMessageIcon.textContent = "✨";
  }

  if (fireflyMessageTitle) {
    fireflyMessageTitle.textContent = wish.title;
  }

  if (fireflyMessageText) {
    fireflyMessageText.textContent = wish.message;
  }

  if (fireflyMessage) {
    fireflyMessage.hidden = false;
    fireflyMessage.classList.remove("letter-opening");
    void fireflyMessage.offsetWidth;
    fireflyMessage.classList.add("letter-opening");
  }

  playMagicChime("flower");
});

if (closeFireflyMessage) {
  closeFireflyMessage.addEventListener("click", () => {
    if (fireflyMessage) {
      fireflyMessage.hidden = true;
    }

    playMagicChime("close");
  });
}

/* =================================
   HER SECRET GARDEN - OUTRO ACTIONS
   ================================= */

const leaveGardenButton = document.getElementById("leaveGarden");
const gardenOutro = document.getElementById("gardenOutro");
const gardenGoodnight = document.getElementById("gardenGoodnight");
const stayInGardenButton = document.getElementById("stayInGarden");
const closeGardenButton = document.getElementById("closeGarden");

// Open the final goodbye scene
if (leaveGardenButton) {
  leaveGardenButton.addEventListener("click", () => {
    hideDestinationScreens();

    if (welcome) welcome.hidden = true;
    if (gardenOutro) gardenOutro.hidden = false;

    window.scrollTo({ top: 0, behavior: "smooth" });
    playMagicChime("close");
  });
}

// Return to the garden map
if (stayInGardenButton) {
  stayInGardenButton.addEventListener("click", () => {
    if (gardenOutro) gardenOutro.hidden = true;
    if (gardenGoodnight) gardenGoodnight.hidden = true;

    showWelcome();
  });
}

// End with a final glowing star
if (closeGardenButton) {
  closeGardenButton.addEventListener("click", () => {
    if (gardenOutro) gardenOutro.hidden = true;
    if (gardenGoodnight) gardenGoodnight.hidden = false;

    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}
/* =================================
   MIMI'S BIRTHDAY SURPRISE
   Unlocks November 22, 2026 at midnight in the Philippines
   ================================= */

const birthdayLocked = document.getElementById("birthdayLocked");
const birthdayUnlocked = document.getElementById("birthdayUnlocked");
const birthdayCardDescription = document.getElementById("birthdayCardDescription");

const birthdayDays = document.getElementById("birthdayDays");
const birthdayHours = document.getElementById("birthdayHours");
const birthdayMinutes = document.getElementById("birthdayMinutes");
const birthdaySeconds = document.getElementById("birthdaySeconds");

const blowCandlesButton = document.getElementById("blowCandlesButton");
const cakeCandles = document.getElementById("cakeCandles");
const birthdayLetter = document.getElementById("birthdayLetter");
const closeBirthdayLetter = document.querySelector(
  '[data-close-target="birthdayLetter"]'
);

if (closeBirthdayLetter && birthdayLetter) {
  closeBirthdayLetter.addEventListener("click", () => {
    birthdayLetter.hidden = true;
  });
}
const birthdayFinalMessage = document.getElementById("birthdayFinalMessage");
const birthdayCakeHint = document.getElementById("birthdayCakeHint");
const birthdayConfetti = document.getElementById("birthdayConfetti");
// INTERACTIVE BIRTHDAY CANDLES

const birthdayCandleMessage = document.getElementById("birthdayCandleMessage");
const closeBirthdayCandleMessage = document.getElementById("closeBirthdayCandleMessage");

if (closeBirthdayCandleMessage && birthdayCandleMessage) {
  closeBirthdayCandleMessage.addEventListener("click", () => {
    birthdayCandleMessage.hidden = true;
  });
}
const birthdayCandleMessageText = document.getElementById("birthdayCandleMessageText");

const birthdayCandleMessages = {
  1: "First candle: I hope you never forget how special you are, even on days when you find it difficult to see it yourself. ♡",
  2: "Second candle: May this new chapter bring you little adventures, unexpected happiness, and moments that make you genuinely smile. ✨",
  3: "Third candle: And may you never run out of reasons to be your wonderfully chaotic self. Please, I still need someone to rage bait. HAHAHA. ♡"
};

document.querySelectorAll("[data-birthday-candle]").forEach((candle) => {
  candle.addEventListener("click", () => {
    const candleNumber = candle.dataset.birthdayCandle;
    const message = birthdayCandleMessages[candleNumber];

    if (!message || !birthdayCandleMessage || !birthdayCandleMessageText) return;

    birthdayCandleMessageText.textContent = message;
    birthdayCandleMessage.hidden = false;

    playMagicChime("flower");

    birthdayCandleMessage.scrollIntoView({
      behavior: "smooth",
      block: "center"
    });
  });
});

const birthdayMusicButton = document.getElementById("birthdayMusicButton");

let birthdayUnlockedState = false;
let birthdayMusicPlaying = false;
let birthdayAudioContext = null;
let birthdaySongTimeouts = [];

function getPhilippineTime() {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Manila",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23"
  }).formatToParts(new Date());

  const values = {};
  parts.forEach((part) => {
    if (part.type !== "literal") values[part.type] = Number(part.value);
  });

  return Date.UTC(
    values.year,
    values.month - 1,
    values.day,
    values.hour - 8,
    values.minute,
    values.second
  );
}

function createBirthdayConfetti() {
  if (!birthdayConfetti) return;

  birthdayConfetti.innerHTML = "";

  for (let i = 0; i < 65; i++) {
    const piece = document.createElement("span");
    piece.className = "confetti-piece";
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.animationDelay = `${Math.random() * 2.5}s`;
    piece.style.animationDuration = `${3 + Math.random() * 3}s`;
    birthdayConfetti.appendChild(piece);
  }
}

function unlockBirthdayRoom() {
  if (birthdayUnlockedState) return;

  birthdayUnlockedState = true;

  if (birthdayLocked) birthdayLocked.hidden = true;
  if (birthdayUnlocked) birthdayUnlocked.hidden = false;

  if (birthdayCardDescription) {
    birthdayCardDescription.textContent = "Your birthday surprise is ready ♡";
  }

  createBirthdayConfetti();
  playMagicChime("letter");
}

function updateBirthdayCountdown() {
  const now = getPhilippineTime();
  const target = birthdayTarget.getTime();
  const difference = target - now;

  if (difference <= 0) {
    unlockBirthdayRoom();
    return;
  }

  const days = Math.floor(difference / 86400000);
  const hours = Math.floor((difference % 86400000) / 3600000);
  const minutes = Math.floor((difference % 3600000) / 60000);
  const seconds = Math.floor((difference % 60000) / 1000);

  if (birthdayDays) birthdayDays.textContent = String(days).padStart(2, "0");
  if (birthdayHours) birthdayHours.textContent = String(hours).padStart(2, "0");
  if (birthdayMinutes) birthdayMinutes.textContent = String(minutes).padStart(2, "0");
  if (birthdaySeconds) birthdaySeconds.textContent = String(seconds).padStart(2, "0");
}


function checkBirthdayAccess() {
  const PREVIEW_BIRTHDAY = false; // TEMPORARY PREVIEW

  if (PREVIEW_BIRTHDAY || getPhilippineTime() >= birthdayTarget.getTime()) {
    unlockBirthdayRoom();
  } else {
    if (birthdayLocked) birthdayLocked.hidden = false;
    if (birthdayUnlocked) birthdayUnlocked.hidden = true;
  }
}

const birthdayMapCard = document.getElementById("birthdayMapCard");

if (birthdayMapCard) {
  birthdayMapCard.addEventListener("click", () => {
    checkBirthdayAccess();
  });
}

if (blowCandlesButton) {
  blowCandlesButton.addEventListener("click", () => {
    if (cakeCandles) cakeCandles.classList.add("blown-out");

    if (birthdayCakeHint) {
      birthdayCakeHint.textContent = "Wish made? I hope it comes true. ♡";
    }

    blowCandlesButton.disabled = true;
    blowCandlesButton.textContent = "Your wish is on its way ✨";

    if (birthdayLetter) birthdayLetter.hidden = false;
    if (birthdayFinalMessage) birthdayFinalMessage.hidden = false;

    createBirthdayConfetti();
    playMagicChime("flower");

    birthdayLetter?.scrollIntoView({
      behavior: "smooth",
      block: "center"
    });
  });
}
// BIRTHDAY WISH JAR
const openWishJar = document.getElementById("openWishJar");
const birthdayWishNote = document.getElementById("birthdayWishNote");
const birthdayWishText = document.getElementById("birthdayWishText");
const closeWishNote = document.querySelector(
  '[data-close-target="birthdayWishNote"]'
);

if (closeWishNote && birthdayWishNote) {
  closeWishNote.addEventListener("click", () => {
    birthdayWishNote.hidden = true;
  });
}

const birthdayWishes = [
  "May you always find little reasons to smile, even on the most ordinary days. ♡",
  "May life surprise you with beautiful things you never knew you needed. ✨",
  "May you have the courage to chase the things that make your heart happy.",
  "May the people around you remind you that you are appreciated and loved.",
  "May your days be filled with laughter, peaceful moments, and unexpected adventures.",
  "May you never feel like you have to shrink yourself to fit into someone else's world.",
  "May every little dream you keep close to your heart find its way to you.",
  "And may you always have someone willing to bother you just enough. HAHAHA. ♡"
];

let lastBirthdayWishIndex = -1;

if (openWishJar && birthdayWishNote && birthdayWishText) {
  openWishJar.addEventListener("click", () => {
    let nextWishIndex;

    do {
      nextWishIndex = Math.floor(Math.random() * birthdayWishes.length);
    } while (
      birthdayWishes.length > 1 &&
      nextWishIndex === lastBirthdayWishIndex
    );

    lastBirthdayWishIndex = nextWishIndex;

    birthdayWishText.textContent = birthdayWishes[nextWishIndex];
    birthdayWishNote.hidden = false;

    playMagicChime("flower");

    birthdayWishNote.scrollIntoView({
      behavior: "smooth",
      block: "center"
    });
  });
}
// PERSONAL BIRTHDAY CONSTELLATION
const birthdayConstellation = document.getElementById("birthdayConstellation");
const constellationMessage = document.getElementById("constellationMessage");
const constellationMessageText = document.getElementById("constellationMessageText");
const closeConstellationMessage = document.querySelector(
  '[data-close-target="constellationMessage"]'
);

if (closeConstellationMessage && constellationMessage) {
  closeConstellationMessage.addEventListener("click", () => {
    constellationMessage.hidden = true;
  });
}

if (birthdayConstellation && constellationMessage && constellationMessageText) {
  const constellationStars = birthdayConstellation.querySelectorAll(".constellation-star");

  constellationStars.forEach((star) => {
    star.addEventListener("click", () => {
      constellationMessageText.textContent = star.dataset.message;
      constellationMessage.hidden = false;

      playMagicChime("flower");

      constellationMessage.scrollIntoView({
        behavior: "smooth",
        block: "center"
      });
    });
  });
}
// MYSTERY BIRTHDAY GIFT
const openMysteryGift = document.getElementById("openMysteryGift");
const mysteryGiftMessage = document.getElementById("mysteryGiftMessage");
const mysteryGiftMessageText = document.getElementById("mysteryGiftMessageText");
const closeMysteryGift = document.querySelector(
  '[data-close-target="mysteryGiftMessage"]'
);

if (closeMysteryGift && mysteryGiftMessage) {
  closeMysteryGift.addEventListener("click", () => {
    mysteryGiftMessage.hidden = true;
  });
}

if (openMysteryGift && mysteryGiftMessage && mysteryGiftMessageText) {
  openMysteryGift.addEventListener("click", () => {
    const giftMessage = `I hope you never feel the need to make yourself smaller just to fit into a world that doesn't always understand you. Keep exploring, questioning, dreaming, and being wonderfully yourself. You have your own way of seeing the world, and that's something worth celebrating. And even if I remain your resident rage baiter, I'll always be cheering for you and all the little adventures ahead. HAHAHA. ♡`;

    mysteryGiftMessageText.textContent = giftMessage;
    mysteryGiftMessage.hidden = false;
    openMysteryGift.classList.add("is-open");

    playMagicChime("flower");

    mysteryGiftMessage.scrollIntoView({
      behavior: "smooth",
      block: "center"
    });
  });
}

/* A little original synthesized birthday melody */

function playBirthdayMelody() {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;

  if (!AudioContextClass) {
    alert("Sorry, this browser does not support the birthday melody.");
    return;
  }

  if (!birthdayAudioContext) {
    birthdayAudioContext = new AudioContextClass();
  }

  birthdayAudioContext.resume();

  const notes = [
    [392.00, 0.0], [392.00, 0.25], [440.00, 0.5],
    [392.00, 0.75], [523.25, 1.0], [493.88, 1.5],
    [392.00, 2.0], [392.00, 2.25], [440.00, 2.5],
    [392.00, 2.75], [587.33, 3.0], [523.25, 3.5],
    [392.00, 4.0], [392.00, 4.25], [783.99, 4.5],
    [659.25, 5.0], [523.25, 5.5], [493.88, 6.0],
    [440.00, 6.5], [698.46, 7.0], [698.46, 7.25],
    [659.25, 7.5], [523.25, 8.0], [587.33, 8.5],
    [523.25, 9.0]
  ];

  const start = birthdayAudioContext.currentTime + 0.1;

  notes.forEach(([frequency, offset]) => {
    const oscillator = birthdayAudioContext.createOscillator();
    const gain = birthdayAudioContext.createGain();

    oscillator.type = "sine";
    oscillator.frequency.value = frequency;

    gain.gain.setValueAtTime(0.0001, start + offset);
    gain.gain.exponentialRampToValueAtTime(0.12, start + offset + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + offset + 0.45);

    oscillator.connect(gain);
    gain.connect(birthdayAudioContext.destination);

    oscillator.start(start + offset);
    oscillator.stop(start + offset + 0.5);
  });
}

if (birthdayMusicButton) {
  birthdayMusicButton.addEventListener("click", async () => {
    if (birthdayMusicPlaying) {
      birthdayMusicPlaying = false;
      birthdayMusicButton.textContent = "🎵 Play Birthday Song";
      birthdayMusicButton.setAttribute("aria-pressed", "false");
      return;
    }

    birthdayMusicPlaying = true;
    birthdayMusicButton.textContent = "♪ Birthday melody played!";
    birthdayMusicButton.setAttribute("aria-pressed", "true");

    playBirthdayMelody();

    window.setTimeout(() => {
      birthdayMusicPlaying = false;
      birthdayMusicButton.textContent = "🎵 Play Birthday Song Again";
      birthdayMusicButton.setAttribute("aria-pressed", "false");
    }, 11000);
  });
}

checkBirthdayAccess();
updateBirthdayCountdown();

window.setInterval(() => {
  updateBirthdayCountdown();
}, 1000);

// BIRTHDAY TIME CAPSULE

const timeCapsuleMessage = document.getElementById("timeCapsuleMessage");
const timeCapsuleSymbol = document.getElementById("timeCapsuleSymbol");
const timeCapsuleTitle = document.getElementById("timeCapsuleTitle");
const timeCapsuleText = document.getElementById("timeCapsuleText");
const closeTimeCapsuleMessage = document.getElementById("closeTimeCapsuleMessage");

const timeCapsuleMessages = {
  1: {
    symbol: "⏳",
    title: "A Month From Now",
    text: "Hey, Mimi. I hope the past month has been kind to you. I hope you've had reasons to smile, little things to look forward to, and moments when you felt proud of yourself. Whatever happened, I hope you're giving yourself credit for making it this far. ♡"
  },
  2: {
    symbol: "🌙",
    title: "For Your Next Birthday",
    text: "If you're reading this on your next birthday, I hope you've grown in ways that make you happy. I hope you've experienced things you've always wanted to try and found even more reasons to love the person you're becoming. Happy birthday, future Mimi. ♡"
  },
  3: {
    symbol: "💜",
    title: "Whenever You Need It",
    text: "A little reminder from the past: you don't have to accomplish something extraordinary to be worthy of appreciation. You are allowed to rest, make mistakes, change your mind, and take your time. I hope you never forget that. ♡"
  }
};

// AUTOMATIC TIME-BASED CAPSULE LOCKS

const capsuleUnlockDates = {
  1: new Date("2026-12-21T16:00:00Z"),
  2: new Date("2027-11-21T16:00:00Z"),
  3: null
};

function updateCapsuleLocks() {
  const now = new Date();

  document.querySelectorAll("[data-capsule]").forEach((capsule) => {
    const capsuleNumber = Number(capsule.dataset.capsule);
    const unlockDate = capsuleUnlockDates[capsuleNumber];
    const isUnlocked = !unlockDate || now >= unlockDate;

    const lockLabel = capsule.querySelector(".capsule-lock");
    const countdown = document.querySelector(
      `[data-capsule-countdown="${capsuleNumber}"]`
    );

    capsule.disabled = !isUnlocked;

    if (lockLabel) {
      lockLabel.textContent = isUnlocked ? "🔓 Available" : "🔒 Locked";
    }

    if (countdown) {
      if (isUnlocked) {
        countdown.textContent = capsuleNumber === 3
          ? "Always open ♡"
          : "Your capsule is ready ♡";
      } else {
        const remaining = unlockDate.getTime() - now.getTime();

        const days = Math.floor(remaining / 86400000);
        const hours = Math.floor((remaining % 86400000) / 3600000);
        const minutes = Math.floor((remaining % 3600000) / 60000);
        const seconds = Math.floor((remaining % 60000) / 1000);

        countdown.textContent =
          `${days}d ${hours}h ${minutes}m ${seconds}s remaining`;
      }
    }
  });
}

updateCapsuleLocks();
setInterval(updateCapsuleLocks, 1000);

// OPEN CAPSULE MESSAGES

document.querySelectorAll("[data-capsule]").forEach((capsule) => {
  capsule.addEventListener("click", () => {
    const capsuleNumber = Number(capsule.dataset.capsule);
    const message = timeCapsuleMessages[capsuleNumber];

    if (!message || capsule.disabled) return;

    timeCapsuleSymbol.textContent = message.symbol;
    timeCapsuleTitle.textContent = message.title;
    timeCapsuleText.textContent = message.text;
    timeCapsuleMessage.hidden = false;

    playMagicChime("letter");

    timeCapsuleMessage.scrollIntoView({
      behavior: "smooth",
      block: "center"
    });
  });
});

// CLOSE CAPSULE MESSAGE

if (closeTimeCapsuleMessage && timeCapsuleMessage) {
  closeTimeCapsuleMessage.addEventListener("click", () => {
    timeCapsuleMessage.hidden = true;
  });
}
// THE SOLACEWOOD - MAGICAL AMBIENT SOUND

const solacewoodSoundToggle = document.getElementById("solacewoodSoundToggle");

let solacewoodAudioContext = null;
let solacewoodMasterGain = null;
let solacewoodOscillators = [];
let solacewoodChimeInterval = null;
let solacewoodSoundOn = false;

function playSolacewoodChime() {
  if (!solacewoodAudioContext || !solacewoodMasterGain) return;

  const frequencies = [659.25, 783.99, 987.77, 1174.66];
  const frequency = frequencies[
    Math.floor(Math.random() * frequencies.length)
  ];

  const chime = solacewoodAudioContext.createOscillator();
  const chimeGain = solacewoodAudioContext.createGain();

  chime.type = "sine";
  chime.frequency.value = frequency;

  const now = solacewoodAudioContext.currentTime;

  chimeGain.gain.setValueAtTime(0, now);
  chimeGain.gain.linearRampToValueAtTime(0.035, now + 0.15);
  chimeGain.gain.exponentialRampToValueAtTime(0.001, now + 3);

  chime.connect(chimeGain);
  chimeGain.connect(solacewoodMasterGain);

  chime.start(now);
  chime.stop(now + 3.1);
}

async function startSolacewoodSound() {
  const AudioContextClass =
    window.AudioContext || window.webkitAudioContext;

  if (!AudioContextClass) return;

  if (!solacewoodAudioContext) {
    solacewoodAudioContext = new AudioContextClass();

    solacewoodMasterGain = solacewoodAudioContext.createGain();
    solacewoodMasterGain.gain.value = 0.045;
    solacewoodMasterGain.connect(solacewoodAudioContext.destination);

    const ambientNotes = [130.81, 164.81, 196.00];

    ambientNotes.forEach((frequency, index) => {
      const oscillator = solacewoodAudioContext.createOscillator();
      const gain = solacewoodAudioContext.createGain();

      oscillator.type = index === 0 ? "sine" : "triangle";
      oscillator.frequency.value = frequency;

      gain.gain.value = index === 0 ? 0.35 : 0.12;

      oscillator.connect(gain);
      gain.connect(solacewoodMasterGain);

      oscillator.start();
      solacewoodOscillators.push(oscillator);
    });
  }

  await solacewoodAudioContext.resume();

  playSolacewoodChime();

  solacewoodChimeInterval = setInterval(() => {
    if (solacewoodSoundOn) {
      playSolacewoodChime();
    }
  }, 8500);

  solacewoodSoundOn = true;

  if (solacewoodSoundToggle) {
    solacewoodSoundToggle.textContent = "♫ Sound On";
    solacewoodSoundToggle.setAttribute("aria-pressed", "true");
  }
}

function stopSolacewoodSound() {
  if (solacewoodChimeInterval) {
    clearInterval(solacewoodChimeInterval);
    solacewoodChimeInterval = null;
  }

  solacewoodSoundOn = false;

  if (solacewoodAudioContext && solacewoodMasterGain) {
    solacewoodMasterGain.gain.setTargetAtTime(
      0,
      solacewoodAudioContext.currentTime,
      0.3
    );

    setTimeout(() => {
      if (!solacewoodSoundOn && solacewoodAudioContext) {
        solacewoodAudioContext.suspend();
      }
    }, 1200);
  }

  if (solacewoodSoundToggle) {
    solacewoodSoundToggle.textContent = "♫ Sound Off";
    solacewoodSoundToggle.setAttribute("aria-pressed", "false");
  }
}

if (solacewoodSoundToggle) {
  solacewoodSoundToggle.addEventListener("click", async () => {
    if (solacewoodSoundOn) {
      stopSolacewoodSound();
    } else {
      if (solacewoodMasterGain && solacewoodAudioContext) {
        solacewoodMasterGain.gain.setTargetAtTime(
          0.045,
          solacewoodAudioContext.currentTime,
          0.5
        );
      }

      await startSolacewoodSound();
    }
  });
}
  // SOLACEWOOD - DISCOVER FIREFLIES

const discoverFireflies = document.getElementById("discoverFireflies");
const changeSky = document.getElementById("changeSky");
// SOLACEWOOD - CHANGE THE SKY

const solacewoodWorld = document.querySelector(".solacewood-world");

const skyThemes = ["moonlit", "twilight", "enchanted"];
let currentSkyIndex = 0;

if (changeSky && solacewoodWorld) {
  changeSky.addEventListener("click", () => {
    currentSkyIndex = (currentSkyIndex + 1) % skyThemes.length;

    solacewoodWorld.classList.remove(
      "sky-twilight",
      "sky-enchanted"
    );

    if (skyThemes[currentSkyIndex] !== "moonlit") {
      solacewoodWorld.classList.add(
        `sky-${skyThemes[currentSkyIndex]}`
      );
    }

    if (typeof playMagicChime === "function") {
      playMagicChime("flower");
    }
  });
}
const fireflyDiscovery = document.getElementById("fireflyDiscovery");
const closeFirefly = document.getElementById("closeFirefly");


const solacewoodMessages = [
  "You don't have to have everything figured out. It's okay to take your time. ♡",
  "Even the smallest light can make the darkest night feel a little less lonely.",
  "You deserve days that feel gentle, peaceful, and kind.",
  "Rest is not something you have to earn. You are allowed to pause.",
  "May you never lose the little things that make you wonderfully yourself.",
  "Not every day needs to be extraordinary. Sometimes simply being here is enough.",
  "Wherever life takes you, I hope you always find your way back to yourself. ♡",
  "A little reminder from your resident garden nuisance: you're doing just fine. HAHAHA."
];

let fireflyMessageIndex = -1;

if (discoverFireflies && fireflyDiscovery && solacewoodFireflyMessage) {
  discoverFireflies.addEventListener("click", () => {
    fireflyMessageIndex =
  (fireflyMessageIndex + 1) % solacewoodMessages.length;

  const nextIndex = fireflyMessageIndex;

solacewoodFireflyMessage.replaceChildren(
  document.createTextNode(solacewoodMessages[nextIndex])
);

fireflyDiscovery.hidden = true;

requestAnimationFrame(() => {
  fireflyDiscovery.hidden = false;
});
    if (typeof playMagicChime === "function") {
      playMagicChime("flower");
    }
  });
}

if (closeFirefly && fireflyDiscovery) {
  closeFirefly.addEventListener("click", () => {
    fireflyDiscovery.hidden = true;
  });
}
// SOLACEWOOD - RELEASE A WISH PANEL

const releaseWishButton = document.getElementById("releaseWish");
const solacewoodWishPanel = document.getElementById("solacewoodWishPanel");
const closeWishPanel = document.getElementById("closeWishPanel");

if (releaseWishButton && solacewoodWishPanel) {
  releaseWishButton.addEventListener("click", () => {
    solacewoodWishPanel.hidden = false;
  });
}

if (closeWishPanel && solacewoodWishPanel) {
  closeWishPanel.addEventListener("click", () => {
    solacewoodWishPanel.hidden = true;
  });
}
// SOLACEWOOD - RELEASE THE WISH
// SOLACEWOOD - SAVE WISH STARS

const SOLACEWOOD_WISH_STARS_KEY = "solacewoodWishStars";

function addSolacewoodWishStar(left, top, wish = "") {
  const wishStars = document.getElementById("solacewoodWishStars");
  if (!wishStars) return;

  const star = document.createElement("button");
  star.type = "button";
  star.className = "solacewood-wish-star";
  star.textContent = "✦";
  star.style.left = `${left}%`;
  star.style.top = `${top}%`;
  star.setAttribute("aria-label", "Open a saved wish");

  star.addEventListener("click", () => {
    const savedWish = document.getElementById("solacewoodSavedWish");
    const savedWishText = document.getElementById("solacewoodSavedWishText");

    if (savedWish && savedWishText) {
      savedWishText.textContent = wish || "A wish once released into the night. ♡";
      savedWish.hidden = false;
    }

    if (typeof playMagicChime === "function") {
      playMagicChime("flower");
    }
  });

  wishStars.appendChild(star);
}
function restoreSolacewoodWishStars() {
  const wishStars = document.getElementById("solacewoodWishStars");
  if (!wishStars) return;

  try {
    const savedStars = JSON.parse(
      localStorage.getItem(SOLACEWOOD_WISH_STARS_KEY) || "[]"
    );

    savedStars.forEach((star) => {
      addSolacewoodWishStar(star.left, star.top, star.wish || "");
    });
  } catch (error) {
    console.warn("Could not restore Solacewood wish stars:", error);
  }
}

restoreSolacewoodWishStars();
// SOLACEWOOD - CLOSE SAVED WISH

const closeSavedWish = document.getElementById("closeSavedWish");
const savedWishPanel = document.getElementById("solacewoodSavedWish");

if (closeSavedWish && savedWishPanel) {
  closeSavedWish.addEventListener("click", () => {
    savedWishPanel.hidden = true;
  });
}
const releaseWishSubmit = document.getElementById("releaseWishSubmit");
const solacewoodWishInput = document.getElementById("solacewoodWishInput");
const releasedWish = document.getElementById("releasedWish");
const releasedWishText = document.getElementById("releasedWishText");

if (
  releaseWishSubmit &&
  solacewoodWishInput &&
  releasedWish &&
  releasedWishText
) {
  releaseWishSubmit.addEventListener("click", () => {
    const wish = solacewoodWishInput.value.trim();

    if (!wish) {
      solacewoodWishInput.focus();
      solacewoodWishInput.placeholder = "Write a little wish first, dear ♡";
      return;
    }

    releasedWishText.textContent = wish;
    releasedWish.hidden = false;
    solacewoodWishPanel.hidden = true;
    const solacewoodReleasedLantern = document.getElementById("solacewoodReleasedLantern");

if (solacewoodReleasedLantern) {
  solacewoodReleasedLantern.hidden = false;
  solacewoodReleasedLantern.classList.remove("lantern-takeoff");

  void solacewoodReleasedLantern.offsetWidth;

  solacewoodReleasedLantern.classList.add("lantern-takeoff");

  solacewoodReleasedLantern.onanimationend = () => {
   const isMobile = window.matchMedia("(max-width: 700px)").matches;

const left = isMobile
  ? 8 + Math.random() * 84
  : 15 + Math.random() * 70;

const top = isMobile
  ? 28 + Math.random() * 28
  : 12 + Math.random() * 55;
const wish = solacewoodWishInput.value.trim();

addSolacewoodWishStar(left, top, wish);

try {
  const savedStars = JSON.parse(
    localStorage.getItem(SOLACEWOOD_WISH_STARS_KEY) || "[]"
  );

  savedStars.push({ left, top, wish });

  localStorage.setItem(
    SOLACEWOOD_WISH_STARS_KEY,
    JSON.stringify(savedStars)
  );
} catch (error) {
  console.warn("Could not save Solacewood wish:", error);
}
    };
  }

    solacewoodWishInput.hidden = true;
    releaseWishSubmit.hidden = true;

    playMagicChime("flower");

    releasedWish.scrollIntoView({
      behavior: "smooth",
      block: "center"
    });
  });
}
// ENCHANTED GARDEN GUIDE INTERACTION

const openGardenGuide = document.getElementById("openGardenGuide");
const closeGardenGuide = document.getElementById("closeGardenGuide");
const gardenGuidePages = document.getElementById("gardenGuidePages");

openGardenGuide?.addEventListener("click", () => {
  if (gardenGuidePages) {
    gardenGuidePages.hidden = false;
  }

  openGardenGuide.hidden = true;
  openGardenGuide.setAttribute("aria-expanded", "true");
});

closeGardenGuide?.addEventListener("click", () => {
  if (gardenGuidePages) {
    gardenGuidePages.hidden = true;
  }

  if (openGardenGuide) {
    openGardenGuide.hidden = false;
    openGardenGuide.setAttribute("aria-expanded", "false");
    openGardenGuide.focus();
  }
});
// ENCHANTED BOOK PAGE TURNING

const guideBookSpread = document.getElementById("guideBookSpread");
const previousGuidePage = document.getElementById("previousGuidePage");
const nextGuidePage = document.getElementById("nextGuidePage");
const guidePageCounter = document.getElementById("guidePageCounter");

let currentGuideSpread = 0;

const guidePages = guideBookSpread
  ? Array.from(guideBookSpread.querySelectorAll(".guide-page"))
  : [];

const totalGuideSpreads = Math.ceil(guidePages.length / 2);

function showGuideSpread() {
  guidePages.forEach((page, index) => {
    page.hidden = index < currentGuideSpread * 2 ||
                  index >= currentGuideSpread * 2 + 2;
  });

  if (guidePageCounter) {
    guidePageCounter.textContent =
      `${currentGuideSpread + 1} / ${totalGuideSpreads}`;
  }

  if (previousGuidePage) {
    previousGuidePage.disabled = currentGuideSpread === 0;
  }

  if (nextGuidePage) {
    nextGuidePage.disabled =
      currentGuideSpread === totalGuideSpreads - 1;
  }
}

nextGuidePage?.addEventListener("click", () => {
  if (currentGuideSpread < totalGuideSpreads - 1) {
    currentGuideSpread++;
    showGuideSpread();
  }
});

previousGuidePage?.addEventListener("click", () => {
  if (currentGuideSpread > 0) {
    currentGuideSpread--;
    showGuideSpread();
  }
});

// Always reopen the book at the beginning.
openGardenGuide?.addEventListener("click", () => {
  currentGuideSpread = 0;
  showGuideSpread();
});

// =================================
// THE LOST FAIRY'S MAZE - GAME LOGIC
// =================================
const fairyMazeLevels = [
  {
    name: "The Whispering Garden",
    map: [
      "###############",
      "#S....#.......#",
      "#####.#.#####.#",
      "#.....#.....#.#",
      "#.#######.#.#.#",
      "#.......#.#...#",
      "#######.#.###.#",
      "#.....#.#...#.#",
      "#.##..#...#.#.#",
      "#....*......#E#",
      "###############"
    ]
  },
  {
    name: "The Forgotten Woods",
    map: [
      "###############",
      "#S....#.......#",
      "#.###.#.#####.#",
      "#...#.#.....#.#",
      "###.#.#####.#.#",
      "#...#.....#...#",
      "#.#######.###.#",
      "#.........#...#",
      "#.#########.#.#",
      "#....*......#E#",
      "###############"
    ]
  },
  {
    name: "The Lost Sanctuary",
    map: [
      "###############",
      "#S....#.......#",
      "#.###.#.#####.#",
      "#...#.#.....#.#",
      "###.#.#####.#.#",
      "#...#.....#...#",
      "#.#######.###.#",
      "#.........#...#",
      "#.#########.#.#",
      "#....*......#E#",
      "###############"
    ]
  }
];
const fairyMazeBoard = document.getElementById("fairyMazeBoard");
const fairyMazeLevelLabel = document.getElementById("fairyMazeLevel");
const fairyMazeProgress = document.getElementById("fairyMazeProgress");
const fairyMazeMessage = document.getElementById("fairyMazeMessage");
const fairyMazeMessageTitle = document.getElementById("fairyMazeMessageTitle");
const fairyMazeMessageText = document.getElementById("fairyMazeMessageText");
const fairyMazeContinue = document.getElementById("fairyMazeContinue");

let currentFairyMazeLevel = 0;
let fairyMazeMap = [];
let fairyMazePlayer = { row: 0, col: 0 };
let fairyMazeCollected = false;

function renderFairyMaze() {
  if (!fairyMazeBoard) return;

  fairyMazeBoard.replaceChildren();
  fairyMazeBoard.dataset.level = currentFairyMazeLevel + 1;

  const map = fairyMazeMap;

  fairyMazeBoard.style.setProperty(
    "--maze-columns",
    map[0].length
  );

  map.forEach((row, rowIndex) => {
    [...row].forEach((cell, colIndex) => {
      const tile = document.createElement("div");
      tile.classList.add("maze-cell");

      if (cell === "#") {
        tile.classList.add("maze-wall");
      } else {
        tile.classList.add("maze-path");
      }

      if (
        rowIndex === fairyMazePlayer.row &&
        colIndex === fairyMazePlayer.col
      ) {
        tile.classList.add("maze-player");
        tile.textContent = "🧚";
      } else if (cell === "E") {
        tile.classList.add("maze-exit");
        tile.textContent = "🏡";
      } else if (cell === "*" && !fairyMazeCollected) {
  tile.classList.add("maze-collectible");

  const collectibles = ["🌸", "🍄", "🔑"];
  tile.textContent = collectibles[currentFairyMazeLevel];
}

      fairyMazeBoard.appendChild(tile);
    });
  });
}
function moveFairyMaze(direction) {
  if (!fairyMazeMap.length || !fairyMazeBoard) return;
  if (fairyMazeMessage && !fairyMazeMessage.hidden) return;

  const moves = {
    up: [-1, 0],
    down: [1, 0],
    left: [0, -1],
    right: [0, 1]
  };

  const [rowChange, colChange] = moves[direction] || [0, 0];

  const nextRow = fairyMazePlayer.row + rowChange;
  const nextCol = fairyMazePlayer.col + colChange;

  const nextCell = fairyMazeMap[nextRow]?.[nextCol];

  if (!nextCell || nextCell === "#") return;

  fairyMazePlayer.row = nextRow;
  fairyMazePlayer.col = nextCol;

  if (nextCell === "*") {
    fairyMazeCollected = true;
  }

 renderFairyMaze();

if (nextCell === "*") {
  const fairyTile = fairyMazeBoard.querySelector(".maze-player");

  if (fairyTile) {
    fairyTile.classList.add("maze-collecting");
  }
}

checkFairyMazeCompletion();

  if (fairyMazeProgress) {
  const collectibleNames = ["Enchanted flower", "Glowing mushroom", "Sanctuary key"];

  fairyMazeProgress.textContent = fairyMazeCollected
    ? `${collectibleNames[currentFairyMazeLevel]} collected! ♡`
    : `Find the ${collectibleNames[currentFairyMazeLevel].toLowerCase()} ✧`;
}
}
function loadFairyMazeLevel(levelIndex) {
  const level = fairyMazeLevels[levelIndex];
  if (!level || !fairyMazeBoard) return;

  currentFairyMazeLevel = levelIndex;
  fairyMazeMap = level.map.map(row => [...row]);
  fairyMazeCollected = false;

  const startRow = fairyMazeMap.findIndex(row => row.includes("S"));
  const startCol = fairyMazeMap[startRow].indexOf("S");

  fairyMazePlayer = {
    row: startRow,
    col: startCol
  };

  fairyMazeMap[startRow][startCol] = ".";

  if (fairyMazeLevelLabel) {
    fairyMazeLevelLabel.textContent =
      `Level ${levelIndex + 1}: ${level.name}`;
  }

  if (fairyMazeProgress) {
    fairyMazeProgress.textContent = "Find the way home ✧";
  }

  if (fairyMazeMessage) {
    fairyMazeMessage.hidden = true;
  }

  renderFairyMaze();
  fairyMazeBoard.classList.remove("maze-level-arrival");

void fairyMazeBoard.offsetWidth;

fairyMazeBoard.classList.add("maze-level-arrival");
}
function checkFairyMazeCompletion() {
  const currentCell = fairyMazeMap[fairyMazePlayer.row]?.[fairyMazePlayer.col];

  if (currentCell !== "E") return;

  if (!fairyMazeCollected) {
    if (fairyMazeProgress) {
      fairyMazeProgress.textContent = "Find the magical star first! ✨";
    }
    return;
  }

  if (fairyMazeMessage) {
    fairyMazeMessage.hidden = false;
  }

  const completionMessages = [
  {
    title: "A Blooming Beginning 🌸",
    text: "The little fairy found the enchanted flower and made it through the Whispering Garden. But her journey isn't over yet. ♡"
  },
  {
    title: "Through the Forgotten Woods 🍄",
    text: "With the glowing mushroom lighting her way, the little fairy made it through the woods. Her home is closer now. ✨"
  },
  {
    title: "The Lost Sanctuary ♡",
    text: "The little fairy found the sanctuary key and finally reached her hidden home. A little message has been waiting just for you."
  }
];

const completedLevel = completionMessages[currentFairyMazeLevel];

if (fairyMazeMessageTitle && fairyMazeMessageText) {
  fairyMazeMessageTitle.textContent = completedLevel.title;
  fairyMazeMessageText.textContent = completedLevel.text;
}

  if (fairyMazeContinue) {
    fairyMazeContinue.textContent =
      currentFairyMazeLevel === 2
        ? "Discover your message ♡"
        : "Next adventure →";
  }
}
const fairyMazeControls = {
  mazeUp: "up",
  mazeDown: "down",
  mazeLeft: "left",
  mazeRight: "right"
};

Object.entries(fairyMazeControls).forEach(([buttonId, direction]) => {
  const button = document.getElementById(buttonId);

  if (button) {
    button.addEventListener("click", () => {
      moveFairyMaze(direction);
    });
  }
});

document.addEventListener("keydown", (event) => {
  if (!fairyMazeRoom || fairyMazeRoom.hidden) return;

  const keyDirections = {
    ArrowUp: "up",
    ArrowDown: "down",
    ArrowLeft: "left",
    ArrowRight: "right"
  };

  const direction = keyDirections[event.key];

  if (direction) {
    event.preventDefault();
    moveFairyMaze(direction);
  }
});
if (fairyMazeContinue) {
  fairyMazeContinue.addEventListener("click", () => {
    if (currentFairyMazeLevel < fairyMazeLevels.length - 1) {
      loadFairyMazeLevel(currentFairyMazeLevel + 1);
    } else {
      if (fairyMazeMessage) {
  fairyMazeMessage.hidden = true;
}

if (fairyMazeLetter) {
  fairyMazeLetter.hidden = false;
}
    }
  });
}
// START THE LOST FAIRY'S MAZE
loadFairyMazeLevel(0);
// OPEN THE LOST FAIRY'S SECRET LETTER

const openFairyMazeLetter = document.getElementById("openFairyMazeLetter");
const fairyMazeLetter = document.getElementById("fairyMazeLetter");
const fairyMazeLetterContent = document.getElementById("fairyMazeLetterContent");

if (openFairyMazeLetter && fairyMazeLetterContent) {
  openFairyMazeLetter.addEventListener("click", () => {
    const isClosed = fairyMazeLetterContent.hidden;

    fairyMazeLetterContent.hidden = !isClosed;
    if (fairyMazeLetter) {
  fairyMazeLetter.classList.toggle("is-open", isClosed);
}

    openFairyMazeLetter.textContent = isClosed
      ? "Close your letter ✧"
      : "Open your letter 💌";
  });
}
// THE STARLIGHT OBSERVATORY - CONSTELLATION MESSAGES

const constellationMessages = {
  moon: {
    symbol: "☾",
    title: "The Moon",
    text: "Even on the quietest nights, you deserve warmth, comfort, and a place where you can simply be yourself. ♡"
  },
  star: {
    symbol: "✧",
    title: "The Guiding Star",
    text: "You don't have to have everything figured out. Take your time, follow your own light, and trust your little steps."
  },
   heart: {
    symbol: "♡",
    title: "The Heart",
    text: "Some feelings are difficult to put into words, but that doesn't make them any less real. You are appreciated more than you know. ♡"
  },
  sagittarius: {
    symbol: "♐",
    title: "The Archer's Star",
    text: "Born beneath the sign of the Archer, may you always have the courage to explore, the freedom to choose your own path, and the hope to follow every dream written among the stars. ♡"
  }
};

document.querySelectorAll(".constellation-card").forEach((card) => {
  card.addEventListener("click", () => {
    const constellation = constellationMessages[card.dataset.constellation];

    if (!constellation) return;

    document.getElementById("observatorySymbol").textContent = constellation.symbol;
document.getElementById("observatoryTitle").textContent = constellation.title;
document.getElementById("observatoryText").textContent = constellation.text;

document.getElementById("observatoryMessage").hidden = false;
  });
});
// CLOSE OBSERVATORY CONSTELLATION POPUP

const closeObservatoryMessage = document.getElementById("closeObservatoryMessage");
const observatoryMessage = document.getElementById("observatoryMessage");

if (closeObservatoryMessage && observatoryMessage) {
  closeObservatoryMessage.addEventListener("click", () => {
    observatoryMessage.hidden = true;
  });
}
// SAGITTARIUS ARCHER'S STAR BLESSINGS

const archerStarMessages = {
  adventure: {
    title: "Adventure",
    text: "May you never lose that part of yourself na curious sa mundo. There's still so much waiting for you to explore, and I hope you get to experience all the little and big adventures you've been dreaming of. ♡"
  },
  freedom: {
    title: "Freedom",
    text: "Always remember na you are allowed to choose your own path, take your time, and live life at your own pace. You don't have to fit into anyone else's expectations. ♡"
  },
  courage: {
    title: "Courage",
    text: "I hope you always find the courage to face whatever comes your way, even on days when things feel a little too heavy. And don't forget, you don't always have to be strong. ♡"
  },
  hope: {
    title: "Hope",
    text: "No matter how uncertain tomorrow may seem, I hope you never run out of reasons to look forward to something good. Better days and beautiful little surprises are still waiting for you. ♡"
  },
  birthday: {
    title: "Your Birthday Star",
    text: "November 22 is your little reminder na the universe became a little more special when you came into this world. This star will always have your name written among the constellations. ♡"
  }
};

// TRACK DISCOVERED STARS

const discoveredArcherStars = new Set();

const starConnections = [
  ["adventure", "freedom"],
  ["freedom", "courage"],
  ["courage", "hope"],
  ["hope", "birthday"]
];

document.querySelectorAll(".archer-star").forEach((star) => {
  star.addEventListener("click", () => {
    const blessing = archerStarMessages[star.dataset.star];

    if (!blessing) return;

    discoveredArcherStars.add(star.dataset.star);

    document.getElementById("archerStarTitle").textContent = blessing.title;
    document.getElementById("archerStarText").textContent = blessing.text;
    document.getElementById("archerStarMessage").hidden = false;

    document.getElementById("archerStarProgress").textContent =
      `Stars discovered: ${discoveredArcherStars.size} / 5 ✦`;

    star.classList.add("discovered");

    // REVEAL LINES WHEN BOTH CONNECTING STARS ARE DISCOVERED

    starConnections.forEach((connection, index) => {
      const bothDiscovered = connection.every((name) =>
        discoveredArcherStars.has(name)
      );

      if (bothDiscovered) {
        document.querySelectorAll(".archer-line")[index]
          .classList.add("revealed");
      }
    });

    // REVEAL COMPLETION MESSAGE

    if (discoveredArcherStars.size === 5) {
      document.getElementById("archerStarCompletion").hidden = false;
    }
  });
});

// END STAR DISCOVERY TRACKER

// END SAGITTARIUS ARCHER'S STAR BLESSINGS
showGuideSpread();
