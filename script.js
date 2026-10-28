
/* HER SECRET GARDEN: ENTRANCE AND SCREEN NAVIGATION */

const openButton = document.getElementById("openGate");
const gate = document.querySelector(".gate");
const entrance = document.getElementById("entrance");
const gardenLoading = document.getElementById("gardenLoading");
const welcome = document.getElementById("welcome");
const flowerMeadow = document.getElementById("flowerMeadow");
const lettersCottage = document.getElementById("lettersCottage");

function hideDestinationScreens() {
  if (flowerMeadow) flowerMeadow.hidden = true;
  if (lettersCottage) lettersCottage.hidden = true;
}

function showWelcome() {
  hideDestinationScreens();

  if (gardenLoading) gardenLoading.hidden = true;
  if (entrance) entrance.hidden = true;
  if (welcome) welcome.hidden = false;

  window.scrollTo({ top: 0, behavior: "smooth" });
}

if (openButton) {
  openButton.addEventListener("click", () => {
    if (gate) gate.classList.add("open");

    openButton.textContent = "The garden is opening ♡";
    openButton.disabled = true;

    // Let the gate animation play before showing the loading screen.
    window.setTimeout(() => {
      if (entrance) entrance.hidden = true;
      if (gardenLoading) gardenLoading.hidden = false;

      // Short loading animation before entering the garden.
      window.setTimeout(() => {
        if (gardenLoading) gardenLoading.hidden = true;
        if (welcome) welcome.hidden = false;

        window.scrollTo({ top: 0, behavior: "smooth" });
      }, 1500);
    }, 850);
  });
}

// Open each destination separately from the welcome screen.
document
  .querySelectorAll(".destination-card[data-destination]")
  .forEach((card) => {
    card.addEventListener("click", () => {
      const destination = card.dataset.destination;

      hideDestinationScreens();

      if (welcome) welcome.hidden = true;

      if (destination === "flowerMeadow" && flowerMeadow) {
        flowerMeadow.hidden = false;
      } else if (destination === "lettersCottage" && lettersCottage) {
        lettersCottage.hidden = false;
      }

      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  });

// Back buttons return to the welcome screen.
document.querySelectorAll(".back-to-garden").forEach((button) => {
  button.addEventListener("click", showWelcome);
});


/* OPTIONAL INTERACTIVE MAP */

const placeDetails = document.getElementById("placeDetails");

document.querySelectorAll(".map-place").forEach((place) => {
  place.addEventListener("click", () => {
    const title =
      place.dataset.title ||
      place.dataset.place ||
      place.textContent.trim();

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
    message:
      "Some things are beautiful without even trying.\nAnd sometimes, someone makes an ordinary day feel a little more special just by being part of it."
  },

  tulip: {
    icon: "🌷",
    title: "A Little Reminder",
    message:
      "You don't have to have everything figured out.\nYou can take your time, make mistakes, rest when you need to, and begin again whenever you're ready."
  },

  sunflower: {
    icon: "🌻",
    title: "A Little Sunshine",
    message:
      "May the world be a little kinder to you today.\nAnd if today feels a little heavy, I hope something small finds its way to make you smile."
  },

  lavender: {
    icon: "🪻",
    title: "For a Quiet Day",
    message:
      "You deserve moments when nothing is expected of you.\nNo pressure to explain, no need to pretend, just a little peace and room to breathe."
  },

  cherry: {
    icon: "🌸",
    title: "A Tiny Secret",
    message:
      "Some little things are worth keeping close.\nSo here's one for you: I hope you never forget that your existence can make someone's world brighter in ways you might not even notice."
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

    if (flowerMessageIcon) {
      flowerMessageIcon.textContent = message.icon;
    }

    if (flowerMessageTitle) {
      flowerMessageTitle.textContent = message.title;
    }

    if (flowerMessageText) {
      flowerMessageText.textContent = message.message;
    }

    if (flowerMessage) {
      flowerMessage.hidden = false;

      flowerMessage.scrollIntoView({
        behavior: "smooth",
        block: "nearest"
      });
    }

    playMagicChime("flower");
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

    if (letterGreeting) letterGreeting.textContent = letter.greeting;
    if (letterHeading) letterHeading.textContent = letter.heading;
    if (letterBody) letterBody.textContent = letter.body;
    if (letterSignoff) letterSignoff.textContent = letter.signoff;

    if (letterPaper) {
      letterPaper.hidden = false;

      // Restart the opening animation each time.
      letterPaper.classList.remove("letter-opening");
      void letterPaper.offsetWidth;
      letterPaper.classList.add("letter-opening");

      // Create floating sparkles around the letter.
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
    }

    playMagicChime("letter");
  });
});

if (closeLetter) {
  closeLetter.addEventListener("click", () => {
    if (letterPaper) {
      letterPaper.hidden = true;
      letterPaper.classList.remove("letter-opening");

      // Remove any sparkles left behind.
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

// Create the audio engine only when the visitor enables sound.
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

// Play a gentle, original chime using the browser's audio engine.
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

    volume.gain.setValueAtTime(
      0.0001,
      startTime + index * 0.13
    );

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
  if (soundIcon) {
    soundIcon.textContent = magicSoundsEnabled ? "🔔" : "🔇";
  }

  if (soundLabel) {
    soundLabel.textContent = magicSoundsEnabled
      ? "Magic Sounds: ON"
      : "Magic Sounds: OFF";
  }

  if (soundToggle) {
    soundToggle.setAttribute(
      "aria-pressed",
      String(magicSoundsEnabled)
    );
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
