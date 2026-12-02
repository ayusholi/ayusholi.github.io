// The caseback's engraving: one line from a film, the same for everyone on a given London day.
// Short, attributed quotations only. The list is the owner's to approve (see the brief, AC32).
export type Quote = { text: string; film: string; year: number };

const q = (text: string, film: string, year: number): Quote => ({ text, film, year });

export const QUOTES: readonly Quote[] = [
  q("Get busy living, or get busy dying.", "The Shawshank Redemption", 1994),
  q("Hope is a good thing, maybe the best of things.", "The Shawshank Redemption", 1994),
  q("It ain't about how hard you hit. It's about how hard you can get hit and keep moving forward.", "Rocky Balboa", 2006),
  q("Why do we fall, sir? So that we can learn to pick ourselves up.", "Batman Begins", 2005),
  q("Do not go gentle into that good night.", "Interstellar", 2014),
  q("Life finds a way.", "Jurassic Park", 1993),
  q("Just keep swimming.", "Finding Nemo", 2003),
  q("There's some good in this world, Mr. Frodo, and it's worth fighting for.", "The Lord of the Rings: The Two Towers", 2002),
  q("I can't carry it for you, but I can carry you!", "The Lord of the Rings: The Return of the King", 2003),
  q("Don't ever let somebody tell you you can't do something.", "The Pursuit of Happyness", 2006),

  q("With great power comes great responsibility.", "Spider-Man", 2002),
  q("It's not who you are underneath, it's what you do that defines you.", "Batman Begins", 2005),
  q("You either die a hero, or you live long enough to see yourself become the villain.", "The Dark Knight", 2008),
  q("A hero can be anyone.", "The Dark Knight Rises", 2012),
  q("I can do this all day.", "Captain America: The First Avenger", 2011),
  q("It is not our abilities that show what we truly are. It is our choices.", "Harry Potter and the Chamber of Secrets", 2002),
  q("Even the smallest person can change the course of the future.", "The Lord of the Rings: The Fellowship of the Ring", 2001),
  q("You must do what you feel is right, of course.", "Star Wars: A New Hope", 1977),
  q("Every man dies. Not every man really lives.", "Braveheart", 1995),
  q("I am Iron Man.", "Iron Man", 2008),

  q("There is no spoon.", "The Matrix", 1999),
  q("Free your mind.", "The Matrix", 1999),
  q("The needs of the many outweigh the needs of the few.", "Star Trek II: The Wrath of Khan", 1982),
  q("All those moments will be lost in time, like tears in rain.", "Blade Runner", 1982),
  q("Carpe diem. Seize the day, boys. Make your lives extraordinary.", "Dead Poets Society", 1989),
  q("Oh yes, the past can hurt. But you can either run from it, or learn from it.", "The Lion King", 1994),
  q("The flower that blooms in adversity is the most rare and beautiful of all.", "Mulan", 1998),
  q("Our lives are defined by opportunities, even the ones we miss.", "The Curious Case of Benjamin Button", 2008),
  q("You are who you choose to be.", "The Iron Giant", 1999),

  q("I'm gonna make him an offer he can't refuse.", "The Godfather", 1972),
  q("The greatest thing you'll ever learn is just to love and be loved in return.", "Moulin Rouge!", 2001),
  q("You are not your job. You're not how much money you have in the bank.", "Fight Club", 1999),
  q("It's only after we've lost everything that we're free to do anything.", "Fight Club", 1999),
  q("Are you watching closely?", "The Prestige", 2006),
  q("A man's got to know his limitations.", "Magnum Force", 1973),
  q("I am inevitable.", "Avengers: Endgame", 2019),
  q("Roads? Where we're going, we don't need roads.", "Back to the Future", 1985),
  q("The greatest trick the Devil ever pulled was convincing the world he didn't exist.", "The Usual Suspects", 1995),
  q("Today, I consider myself the luckiest man on the face of the Earth.", "The Pride of the Yankees", 1942),

  q("As you wish.", "The Princess Bride", 1987),
  q("You have my sword.", "The Lord of the Rings: The Fellowship of the Ring", 2001),
  q("I would rather share one lifetime with you than face all the ages of this world alone.", "The Lord of the Rings: The Fellowship of the Ring", 2001),
  q("I'll be right here.", "E.T. the Extra-Terrestrial", 1982),
  q("You complete me.", "Jerry Maguire", 1996),
  q("You is kind. You is smart. You is important.", "The Help", 2011),
  q("I think this is the beginning of a beautiful friendship.", "Casablanca", 1942),
  q("My friends, you bow to no one.", "The Lord of the Rings: The Return of the King", 2003),
  q("After all, tomorrow is another day!", "Gone with the Wind", 1939),

  q("Keep your friends close, but your enemies closer.", "The Godfather Part II", 1974),
  q("Never hate your enemies. It affects your judgment.", "The Godfather Part III", 1990),
  q("You can't handle the truth!", "A Few Good Men", 1992),
  q("Greed, for lack of a better word, is good.", "Wall Street", 1987),
  q("You talkin' to me?", "Taxi Driver", 1976),
  q("Go ahead, make my day.", "Sudden Impact", 1983),
  q("When you have to shoot, shoot. Don't talk.", "The Good, the Bad and the Ugly", 1966),
  q("Frankly, my dear, I don't give a damn.", "Gone with the Wind", 1939),
  q("I'm as mad as hell, and I'm not going to take this anymore!", "Network", 1976),

  q("Do or do not. There is no try.", "The Empire Strikes Back", 1980),
  q("Never tell me the odds!", "The Empire Strikes Back", 1980),
  q("You shall not pass!", "The Lord of the Rings: The Fellowship of the Ring", 2001),
  q("No, I am your father.", "The Empire Strikes Back", 1980),
  q("They may take our lives, but they'll never take our freedom!", "Braveheart", 1995),
  q("I'll be back.", "The Terminator", 1984),
  q("I coulda been a contender.", "On the Waterfront", 1954),
  q("I see you.", "Avatar", 2009),
  q("What we do in life echoes in eternity.", "Gladiator", 2000),
  q("All we have to decide is what to do with the time that is given us.", "The Lord of the Rings: The Fellowship of the Ring", 2001),

  q("Here's looking at you, kid.", "Casablanca", 1942),
  q("I'm the king of the world!", "Titanic", 1997),
  q("To me, you are perfect.", "Love Actually", 2003),
  q("Nobody puts Baby in a corner.", "Dirty Dancing", 1987),
  q("The stuff that dreams are made of.", "The Maltese Falcon", 1941),
  q("I am big! It's the pictures that got small.", "Sunset Boulevard", 1950),
  q("What we've got here is failure to communicate.", "Cool Hand Luke", 1967),
  q("Houston, we have a problem.", "Apollo 13", 1995),
  q("May the Force be with you.", "Star Wars: A New Hope", 1977),
  q("You make me want to be a better man.", "As Good as It Gets", 1997),

  q("You mustn't be afraid to dream a little bigger, darling.", "Inception", 2010),
  q("Some men just want to watch the world burn.", "The Dark Knight", 2008),
  q("It's a dangerous business, Frodo, going out your door.", "The Lord of the Rings: The Fellowship of the Ring", 2001),
  q("The world is not in your books and maps. It's out there.", "The Hobbit: An Unexpected Journey", 2012),
  q("It's not the years, honey. It's the mileage.", "Raiders of the Lost Ark", 1981),
  q("The first rule of Fight Club is: you do not talk about Fight Club.", "Fight Club", 1999),
  q("Why so serious?", "The Dark Knight", 2008),
  q("I am the master of my fate. I am the captain of my soul.", "Invictus", 2009)
];

/** Shown until the client knows the London date (the page is a static export, so the build day would be wrong). */
export const FALLBACK_QUOTE: Quote = QUOTES[0]!;

const DAY = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/London", year: "numeric", month: "2-digit", day: "2-digit" });

/** One quote per Europe/London calendar day: the same for every visitor, changing at London midnight. */
export function quoteFor(d: Date, list: readonly Quote[] = QUOTES): Quote {
  if (list.length === 0) return FALLBACK_QUOTE;
  try {
    const p: Record<string, string> = {};
    for (const { type, value } of DAY.formatToParts(d)) p[type] = value;
    const day = Math.floor(Date.UTC(Number(p.year), Number(p.month) - 1, Number(p.day)) / 86_400_000);
    return list[((day % list.length) + list.length) % list.length]!;
  } catch {
    return FALLBACK_QUOTE; // an invalid date makes Intl throw
  }
}
