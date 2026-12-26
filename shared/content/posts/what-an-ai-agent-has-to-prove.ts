import type { PostBody } from "../model";

export const agentHasToProve: PostBody = {
  parts: [
    {
      title: "Read the record, not the reply",
      text: [
        "“Done. You are booked for Friday at 10.” An agent writes that sentence when the booking exists. It writes the same one when the booking failed, went through twice or went to somebody else.",
        "A test that grades the reply passes all four. So grade what the run left behind. Compare the database before and after: everything expected has changed, and nothing else has. Two public benchmarks do this. Tau-bench compares the final database with the expected one [1], and AppWorld compares it before and after [2].",
      ],
      figure: "record",
      scene: { happened: "lost" },
    },
    {
      title: "Ask for the same task eight times",
      text: [
        "An agent that gets a task right nine times in ten sounds ready. If every try were independent, it would get through eight in a row only 43% of the time. People who use it every day live with the second number.",
        "Real agents are uneven. Some tasks always work and others fail now and then. On 507 business workflows, one leading model finished two thirds in a single try and fewer than half in all of 20 tries [3]. Report both numbers, and plan with the lower one.",
      ],
      figure: "runs",
      scene: { once: 90, tries: 8 },
      from: { tries: 1 },
    },
    {
      title: "Know what a clean test proves",
      text: [
        "Thirty tests without a failure do not mean that failures are gone. At 95% confidence the true rate can still be close to 10%, and it takes 300 clean tests to bring that down to 1%. The rule behind it is old and short: divide three by the number of tests [4].",
        "So start from the harm. Decide how rare a wrong action has to be, and let that set the number of tests. Reading a calendar needs a few dozen. Sending money needs thousands.",
      ],
      figure: "clean",
      scene: { tests: 30 },
      from: { tests: 300 },
    },
    {
      title: "Put the person in front of the action",
      text: [
        "A yes protects nobody unless the person sees the exact change: this name, this day, this amount. Ask at every small step and people stop reading. Keep the question for actions that are hard to undo.",
        "Then make sure that the approved action is the one that runs. An audit of ten agent runtimes could measure this in eight. In four of those, the values could still change after the yes [5]. Tie the approval to those exact values, and refuse the call if one of them moves.",
      ],
      figure: "record",
      scene: { happened: "other" },
    },
  ],
  check: {
    title: "The release checklist",
    rows: [
      { name: "The record", text: "Every test compares the data before and after, and fails on anything missing or extra." },
      { name: "Repeats", text: "Every task runs at least eight times, and the report shows how many worked each time." },
      { name: "Retries", text: "Every action carries its own ID, so a request that is sent again does not act twice [6]." },
      { name: "Attacks", text: "Hostile instructions sit in the test data, in emails, files and web pages. In a public contest, thousands of them worked and left a harmless reply behind [7]." },
      { name: "Limits", text: "An action that keeps failing is paused, and a person can switch each one off." },
      { name: "The log", text: "It shows what was asked, what was approved and what was sent, in that order." },
    ],
  },
  mine: {
    text: "ActionBridge, the tool I built at MindSyncX Labs, follows these rules. The model names an action, code draws a card with the exact change, and the click approves that one request and nothing else. An action that keeps failing is paused.",
    links: [
      { label: "how ActionBridge proves an action", href: "/work/actionbridge" },
      { label: "an assistant that has to prove its answer", href: "/research#agent" },
      { label: "the release test in the lab", href: "/research#release" },
    ],
  },
  sources: [
    { label: "Tau-bench: tool, agent and user interaction in real-world domains", href: "https://arxiv.org/abs/2406.12045", note: "ICLR 2025. Compares the database after a conversation with the goal." },
    { label: "AppWorld: a controllable world of apps and people", href: "https://aclanthology.org/2024.acl-long.850", note: "ACL 2024. Checks for all expected changes and no unexpected ones." },
    { label: "One Success Isn’t Reliability: Thinkingbox", href: "https://arxiv.org/abs/2608.19741", note: "arXiv, 2026. The 507 workflows, with 20 tries each." },
    { label: "Probability of adverse events that have not yet occurred", href: "https://pmc.ncbi.nlm.nih.gov/articles/PMC2550668", note: "BMJ, 1995. The rule of three, from medicine." },
    { label: "Approve what, exactly?", href: "https://arxiv.org/abs/2610.21063", note: "arXiv, 2026. Ten agent runtimes audited, eight of them measured for changes after approval." },
    { label: "Idempotent requests", href: "https://docs.stripe.com/api/idempotent_requests", note: "Stripe. How a payment service recognizes a repeated request." },
    { label: "How vulnerable are AI agents to indirect prompt injections?", href: "https://arxiv.org/abs/2603.15714", note: "arXiv, 2026. A public contest with 13 models." },
  ],
};
