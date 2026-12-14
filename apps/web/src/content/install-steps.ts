// D75: the add-to-home-screen steps. Neutral placeholders until Phase 3.
export const INSTALL_STEPS = {
  title: "Add Onnu to your home screen",
  steps: [
    "Tap the Share button at the bottom of Safari.",
    "Scroll down and tap Add to Home Screen.",
    "Open Onnu from its new icon.",
  ],
  otherBrowsers: "In another browser, look for Add to Home Screen in its share or menu button.",
  // For someone already playing in Safari: the new app starts with no name.
  linkFirst:
    "You already have a name here. Before you open the new app, go to your profile, tap Link a device, and in the app tap I have a code.",
  skip: "Play in Safari instead",
  back: "Back",
} as const

// D190: the same, for a browser that is not on an iPhone and offers no install box of its own.
export const INSTALL_OTHER = {
  title: "Install Onnu",
  steps: [
    "Open your browser's menu.",
    "Choose Install app or Add to Home screen.",
    "Open Onnu from its new icon.",
  ],
} as const
