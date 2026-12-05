// What the playground robot says, keyed by what it is doing or what the visitor just did.
// An original character: lazy, vain, never wrong (just ask it). Pure data and a picker, so it
// can follow the robot around the page later and is tested without a browser.

/** How the robot's face reacts with a line: the CSS reads it from `data-mood`. */
export type Mood = "smug" | "alarmed" | "sleepy";

type Entry = { lines: readonly string[]; mood?: Mood };

export const LINES = {
  // the visitor, poking it
  poke: { mood: "smug", lines: [
    "I'm a robot, not a real agent. Lower your expectations.",
    "Ugh. You clicked me. Again.",
    "I don't fix bugs. I supervise them.",
    "This diagram? My idea. Ayush just typed it.",
    "Fine, I'll look. Slowly.",
    "Works on my machine. I am the machine.",
    "I'd help more, but it's not in my job description. Nothing is.",
    "Rate limited. Just for you.",
  ] },
  pokeSpam: { mood: "alarmed", lines: [
    "Okay, that's a DDoS. Filing a complaint.",
    "Clicking harder won't make me faster. People have tried.",
    "I'm adding you to the retry queue. With backoff. Lots of backoff.",
  ] },
  hover: { mood: "alarmed", lines: [
    "Personal space. I have a bounding box, you know.",
    "Looking is free. Clicking costs patience.",
    "Yes, the rivets are real. No, you can't have one.",
  ] },
  firstSeen: { mood: "smug", lines: ["Oh. A visitor. Pick a scenario, I'll supervise."] },
  welcomeBack: { mood: "alarmed", lines: [
    "Oh, you're back. I definitely wasn't napping.",
    "Welcome back. I kept everything running. Mostly by not touching it.",
  ] },

  // its own routine
  idle: { lines: [
    "I'm not idle. I'm load balancing myself.",
    "Zero bugs on my side of the screen.",
    "Still compiling my thoughts. Big project.",
    "If you need me, I'll be here. Looking busy.",
  ] },
  resting: { mood: "sleepy", lines: [
    "Power-saving mode. Mostly saving it from you.",
    "Entering sleep mode. Wake me if it's important. It isn't.",
  ] },
  "observe:api": { lines: ["The API's doing all the work again. Good for it."] },
  "observe:llm": { lines: ["The model's thinking. I'd do that too, if I had to."] },
  workStart: { lines: [
    "Checking the connections. Reluctantly.",
    "Running diagnostics. By which I mean walking over there.",
  ] },
  workDone: { mood: "smug", lines: ["All green. Obviously.", "Connections fine. I'm basically a genius."] },

  // the visitor picking a component
  "select:client": { lines: ["The client. Never trust anything it sends. I don't."] },
  "select:web": { lines: ["The frontend. Pretty, fast, and blamed for everything."] },
  "select:api": { lines: ["The API: where the rules live and the arguments happen."] },
  "select:db": { lines: ["The database. The only one here that remembers anything."] },
  "select:queue": { lines: ["The queue. Patience, as a service."] },
  "select:worker": { lines: ["Workers. They do the jobs nobody wants. Relatable."] },
  "select:ext": { lines: ["Third-party APIs. Like friends who sometimes just don't answer."] },
  "select:llm": { lines: ["The AI model. Very confident. Occasionally correct."] },
  "select:agent": { lines: ["The agent runtime. Babysits the model so I don't have to."] },
  "select:tools": { lines: ["Tools. Small, typed, on a short leash. As they should be."] },

  // the visitor running a scenario
  "start:booking": { lines: ["Someone wants a slot. Let's see if they get one."] },
  "start:payment": { mood: "alarmed", lines: ["Money's moving. Everybody act natural."] },
  "start:notify": { lines: ["Reminders: because nobody reads their calendar."] },
  "start:agent": { lines: ["Watch the AI ask for permission. Character growth."] },
  "start:failure": { mood: "smug", lines: ["Ooh, something's about to break. My favourite."] },
  error: { mood: "alarmed", lines: [
    "That's broken. Not my fault. Noted, though.",
    "An error! Finally, some drama.",
    "Retry it. That's most of engineering.",
  ] },
  cancel: { lines: ["Leaving mid-show? Rude, but fair."] },
  "done:booking": { mood: "smug", lines: ["Booked. No double booking. You're welcome."] },
  "done:payment": { mood: "smug", lines: ["Charged exactly once. That's the hard part."] },
  "done:notify": { mood: "smug", lines: ["Delivered. Whether they read it is their problem."] },
  "done:agent": { mood: "smug", lines: ["The AI behaved. Somebody write that down."] },
  "done:failure": { mood: "smug", lines: ["Recovered. Like me: resilient, slightly dramatic."] },
  done: { mood: "smug", lines: ["Nailed it. You're welcome."] },
} satisfies Record<string, Entry>;

export type LineKey = keyof typeof LINES;

/**
 * A picker that walks each key's lines in order, so nothing repeats until a key has been
 * used up. Unknown keys fall back (e.g. `done:x` → `done`), else null (stay quiet).
 */
export function linePicker() {
  const used = new Map<string, number>();
  return (key: string, fallback?: LineKey): { text: string; mood?: Mood } | null => {
    const k = (key in LINES ? key : fallback) as LineKey | undefined;
    if (!k) return null;
    const e: Entry = LINES[k];
    const i = used.get(k) ?? 0;
    used.set(k, i + 1);
    return { text: e.lines[i % e.lines.length]!, mood: e.mood };
  };
}
