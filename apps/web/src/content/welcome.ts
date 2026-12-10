// D26, D177, D178: the note, used exactly as written in the spec, and the words around it.
export const WELCOME = {
  tapToOpen: "Tap to open",
  go: "Continue",
  // D196: under the iPhone steps. The link works once, so it should be used in the app.
  carryOnInApp: "Put your name in there, not here. Your link works only once.",
  // One entry per paragraph.
  note: [
    "Hi kanmani ❤️",
    "Our beloved Uno game on discord disappeared 💔 so I made us our own 😉",
    "I get the feeling that you and I are going to have a lot of fun playing this hehehehe 😏",
    "I decided to have some fun with it and you will see what I mean by that very soon 👀",
    "Hope you like it 🥰",
    "Kanna ❤️",
  ],
  // D17, D175: the starting pet names, sent when the link is used. `senderCalls` is what the
  // sender sees for the new player, `guestCalls` what the new player sees for the sender.
  titles: { senderCalls: "Kanmani", guestCalls: "Kanna" },
} as const
