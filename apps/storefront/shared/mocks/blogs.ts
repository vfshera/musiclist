import type { BlogAdmin } from "../types/blog";
import { fixtureDate } from "@musiclist/catalog";

/** Newest first. `type` mirrors `category` for the admin update endpoint. */
export const blogs: BlogAdmin[] = [
  {
    id: 1,
    title: "How I Mix 808s",
    category: "Production",
    type: "Production",
    reflink: "https://example.com/mixing-808s",
    content:
      "<p>An 808 is not just a bass note. It is the foundation of the low end, and it needs space, texture and a clear relationship with the kick.</p><h3>Start with the arrangement</h3><p>Before touching a plugin, make sure the 808 pattern leaves room for the drums. If the kick and the 808 fight for the same beat, no amount of EQ will fix the groove.</p><ul><li>Tune the 808 to the key of the record.</li><li>High-pass the kick around 30 Hz.</li><li>Use sidechain compression sparingly.</li></ul><blockquote>Mix the low end in mono, then widen everything above it.</blockquote>",
    image: "/storage/blogs/blog-01.svg",
    created_at: fixtureDate(0),
  },
  {
    id: 2,
    title: "Building A Home Studio",
    category: "Educational",
    type: "Educational",
    reflink: "",
    content:
      "<p>You do not need a treated room to make a good record, but you do need to understand the room you have.</p><p>Start with the listening position, then treat the first reflection points. A few panels and a rug will do more than an expensive microphone.</p><h3>A practical order</h3><ul><li>Desk and monitors in the right place.</li><li>Treat the corners and the wall behind you.</li><li>Upgrade the interface before the microphone.</li><li>Learn the room with reference tracks.</li></ul>",
    image: "/storage/blogs/blog-02.svg",
    created_at: fixtureDate(3),
  },
  {
    id: 3,
    title: "The Anatomy Of A Trap Beat",
    category: "Production",
    type: "Production",
    reflink: "https://example.com/trap-anatomy",
    content:
      "<p>A trap record is a system of interlocking parts. The drums carry the energy, the 808 carries the weight, and the melody carries the mood.</p><h3>The four layers</h3><ul><li>Kick and 808 relationship.</li><li>Hats and percussion patterns.</li><li>Melodic loop or chord progression.</li><li>Texture and ear candy.</li></ul><p>Once the layers are clear, arrangement becomes a matter of adding and removing energy.</p>",
    image: "/storage/blogs/blog-03.svg",
    created_at: fixtureDate(6),
  },
  {
    id: 4,
    title: "Five Plugins I Use Daily",
    category: "Music",
    type: "Music",
    reflink: "https://example.com/daily-plugins",
    content:
      "<p>Tools do not make the record, but the right tools remove friction. These are the five I reach for most often.</p><ol><li>A transparent EQ.</li><li>A fast compressor.</li><li>A saturation box.</li><li>A tape emulation.</li><li>A reliable limiter.</li></ol><p>The goal is not to use all five on every track. The goal is to know exactly which one solves the problem in front of you.</p>",
    image: "/storage/blogs/blog-04.svg",
    created_at: fixtureDate(9),
  },
  {
    id: 5,
    title: "Why Less Is More",
    category: "Self Help",
    type: "Self Help",
    reflink: "",
    content:
      "<p>Every element you add takes space from something else. The best arrangements are often the ones that trust a small number of ideas.</p><p>Try this: mute one layer in your chorus and listen to how much clearer the vocal becomes. Then try removing another. If the record still works, the removed parts were not carrying their weight.</p><blockquote>Clarity is a creative decision, not a mixing accident.</blockquote>",
    image: "/storage/blogs/blog-05.svg",
    created_at: fixtureDate(12),
  },
  {
    id: 6,
    title: "Sampling Without Losing The Groove",
    category: "Music",
    type: "Music",
    reflink: "https://example.com/sampling-groove",
    content:
      "<p>A sample should feel like it belongs to the new record, not like it was pasted on top.</p><h3>Three ways to make it fit</h3><ul><li>Chop around the transients, not on the grid.</li><li>Replay the bassline instead of filtering the original.</li><li>Add one new percussion layer that matches the sample.</li></ul><p>The goal is a conversation between the old record and the new one.</p>",
    image: "/storage/blogs/blog-06.svg",
    created_at: fixtureDate(15),
  },
  {
    id: 7,
    title: "From Loop To Full Track",
    category: "Production",
    type: "Production",
    reflink: "",
    content:
      "<p>A loop is a starting point. A track is a journey through that loop.</p><p>Map the energy first: intro, verse, chorus, bridge, outro. Then decide which layers enter and leave at each section. If the loop is strong, the arrangement can do the rest.</p><h3>Arrangement checklist</h3><ul><li>Does the intro earn the first drop?</li><li>Does the chorus feel different from the verse?</li><li>Is there a moment of silence before the final section?</li></ul>",
    image: "/storage/blogs/blog-07.svg",
    created_at: fixtureDate(18),
  },
  {
    id: 8,
    title: "Mixing Vocals In A Bedroom",
    category: "Educational",
    type: "Educational",
    reflink: "https://example.com/bedroom-vocals",
    content:
      "<p>Room noise, reflections and inconsistent levels are the real challenges of a bedroom vocal. Fix the source before you reach for a plugin.</p><p>Sing close to the microphone, use a pop filter, and record a few takes. Comping a great take is faster than repairing a weak one.</p><p>In the mix, start with level and pan. EQ and compression should make the vocal sit, not make it sound processed.</p>",
    image: "/storage/blogs/blog-08.svg",
    created_at: fixtureDate(21),
  },
  {
    id: 9,
    title: "The Business Of Beats",
    category: "Entertainment",
    type: "Entertainment",
    reflink: "https://example.com/beat-business",
    content:
      "<p>Selling beats is a business, even when it feels like a hobby. Clear licenses, organized files and fast delivery matter as much as the music.</p><h3>Keep it simple</h3><ul><li>Name files consistently.</li><li>Deliver stems when the license promises them.</li><li>Keep a record of every sale.</li><li>Answer questions before they become disputes.</li></ul><p>Professional habits build repeat clients.</p>",
    image: "/storage/blogs/blog-09.svg",
    created_at: fixtureDate(24),
  },
  {
    id: 10,
    title: "Staying Creative",
    category: "Psychology",
    type: "Psychology",
    reflink: "",
    content:
      "<p>Creative blocks are usually a signal, not a failure. Sometimes the work needs more input; sometimes it needs rest.</p><p>Change the constraint. Make a beat with only three sounds. Write to a tempo you never use. Finish something in thirty minutes. The point is to move, not to be perfect.</p><blockquote>Inspiration is a habit of showing up.</blockquote>",
    image: "/storage/blogs/blog-10.svg",
    created_at: fixtureDate(27),
  },
  {
    id: 11,
    title: "My Favourite Drum Machines",
    category: "Music",
    type: "Music",
    reflink: "https://example.com/drum-machines",
    content:
      "<p>Every drum machine has a personality. The 808 is weight, the 909 is drive, and the SP-1200 is texture.</p><p>I reach for different machines depending on the record. For trap, the 808 and a tight hat pattern. For house, the 909 and a deep kick. For lo-fi, anything that adds dirt.</p><p>Learn one machine deeply before collecting another.</p>",
    image: "/storage/blogs/blog-11.svg",
    created_at: fixtureDate(30),
  },
  {
    id: 12,
    title: "Lessons From 100 Sessions",
    category: "Self Help",
    type: "Self Help",
    reflink: "",
    content:
      "<p>After a hundred sessions, the patterns are clear. Preparation beats inspiration, communication beats technical skill, and finishing beats perfection.</p><h3>What I wish I knew earlier</h3><ul><li>Save a template so you can start fast.</li><li>Ask the artist what they hear before you play anything.</li><li>Render rough mixes often.</li><li>Leave the session with a next step.</li></ul><p>The best session is the one that ends with a finished idea.</p>",
    image: "/storage/blogs/blog-12.svg",
    created_at: fixtureDate(33),
  },
];
