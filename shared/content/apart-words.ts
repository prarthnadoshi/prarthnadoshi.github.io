/**
 * The words of "How AI sees this page", the button in the header. It tilts the page in front of the visitor and lays
 * out what is under it, which is what ActionBridge does to a whole application.
 */
export const apartWords = {
  /** The button in the header, the entry in the search and the link on other pages. */
  open: "How AI sees this page",
  title: "How an AI agent sees this page",
  lead: "You see text and buttons. An AI agent needs what lies underneath. Here is the page you were reading, opened into its four layers.",
  live: "Your browser is reading the page live, and nothing is sent anywhere.",
  page: {
    name: "What you see",
    text: "The page as it was designed for people. An agent that works from the screen has to search all of this again on every visit, which is slow and prone to mistakes.",
  },
  files: {
    name: "What your browser asked for",
    text: "To show the page, the browser sent requests to a server. In business software, requests like these also read and change records. That is why ActionBridge listens at this layer.",
  },
  addresses: {
    name: "How the site is organized",
    text: "Every project has an address of the same form, so one pattern stands for all of them. ActionBridge compares addresses in this way and arrives at a map of an application nobody has documented.",
  },
  actions: {
    name: "What an agent can do here",
    text: "Each action has a name, accepts one value and states whether it changes anything. An agent chooses from this list and can do nothing else.",
  },
  ask: {
    label: "Try it: tell the site what to do",
    hint: "Use your own words. The site finds the matching action and shows it to you before anything happens.",
    button: "Find the action",
    try: ["Show me the power electronics work", "Open the model about bearings", "Download the academic CV"],
  },
  card: { yes: "Approve", no: "Cancel", note: "The fingerprint is calculated from this exact request and checked again after you approve, so what runs is what you saw." },
  none: "Nothing on this site matches those words. Try a field, a tool or the name of a project.",
  agents: {
    on: "Your browser supports WebMCP, so an agent in it can use the same actions right now.",
    off: "The same actions are offered to agents through WebMCP, a draft that Chrome and Edge are trying out. This browser does not have it yet.",
  },
  details: "Show the list",
  close: "Back to the page",
  more: "How ActionBridge does this to a whole application",
};
