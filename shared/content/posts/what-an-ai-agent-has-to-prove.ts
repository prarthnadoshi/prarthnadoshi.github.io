import type { PostBody } from "../model";

export const agentHasToProve: PostBody = {
  parts: [
    {
      title: "A convincing reply can still be wrong",
      text: [
        "An assistant says, “Your appointment is booked for Friday at 10.” The sentence sounds complete. But the booking might not exist, it might have been created twice, or it might belong to the wrong person.",
        "A test that checks only the final reply can pass all three failures. For an agent that changes a system, the final reply is not the ground truth. The ground truth is the state left behind.",
        "Before and after each test, inspect the relevant records. Confirm that every expected change happened, that no unrelated record changed, and that the response agrees with the saved result. Benchmarks such as AppWorld and the newer Thinkingbox benchmark use executable checks of application state and side effects rather than relying only on the agent’s wording.",
      ],
      figure: "record",
      scene: { happened: "lost" },
    },
    {
      title: "One successful run is not reliability",
      text: [
        "A task that works once may fail on the next attempt. The failure can come from a different tool response, a timing issue, an ambiguous instruction, or a small change in the data.",
        "A 2026 study evaluated agents on 507 stateful business workflows with 20 attempts per task. It distinguishes two useful measures: pass@20, where at least one of 20 attempts succeeds, and all-20 success, where every attempt succeeds. For GPT-5.4 in that benchmark, pass@1 was 65.36%, pass@20 was 91.12%, but the all-20 measure was 30.62%. Finding one successful path is very different from reproducing it consistently. These are benchmark results, not universal production failure rates, but they show why repeated trials matter. Thinkingbox, 2026.",
        "The simple arithmetic makes the point. If a task succeeds independently 90% of the time, the chance of eight consecutive successes is only about 43%. Real failures are not always independent, so measure repeated runs on the actual workflow instead of treating this calculation as a reliability estimate.",
      ],
      figure: "runs",
      scene: { once: 90, tries: 8 },
      from: { tries: 1 },
    },
    {
      title: "Know what a clean test can prove",
      text: [
        "If 300 representative, independent tests produce no failures, the rule of three gives an approximate 95% upper bound of 1% for the underlying failure rate. Thirty clean tests still leave an upper bound near 10%.",
        "That is a statistical guide, not a release certificate. It assumes the tests represent the conditions in which the agent will operate. A test set made of easy, repeated examples cannot establish reliability on rare or high-impact workflows.",
        "Set the test budget from the consequence of an incorrect action. Include ordinary cases, edge cases, retries, timeouts, partial tool failures and cases where the agent should refuse or ask for clarification.",
      ],
      figure: "clean",
      scene: { tests: 300 },
      from: { tests: 30 },
    },
    {
      title: "Approval must apply to the action that runs",
      text: [
        "A confirmation button is useful only when the person can see what will happen: the recipient, destination, amount, record and exact parameters. The approval must be tied to those values. If the agent changes a parameter after approval, the execution layer should reject the call and ask for a new approval.",
        "The current OWASP AI Agent Security guidance recommends least-privilege tools, independent pre-execution policy checks, action-level approval, short-lived authorization and replay protection. A 2026 study of agent approval systems also examines substitution and post-approval parameter changes: Approve What, Exactly?",
      ],
      figure: "record",
      scene: { happened: "other" },
    },
  ],
  check: {
    title: "A practical release checklist",
    rows: [
      { name: "State", text: "Compare expected and actual records, including unintended side effects." },
      { name: "Repeatability", text: "Run each important workflow multiple times and report both first-run success and all-run success." },
      { name: "Retries", text: "Use idempotency keys or equivalent deduplication so a retried request does not create a second action. See Stripe’s idempotency guidance." },
      { name: "Permissions", text: "Give each tool only the access it needs. Separate read-only actions from write, delete, payment or publishing actions." },
      { name: "Adversarial inputs", text: "Test instructions hidden in emails, files, web pages and tool results. Include attacks that try to alter the evidence used for a decision, not only attacks that ask the agent to abandon the user’s task. See the 2026 task-tampering benchmark." },
      { name: "Audit trail", text: "Log the request, proposed action, approval, parameters actually executed, outcome and any retry." },
    ],
  },
  mine: {
    text: [
      "In ActionBridge at MindSyncX Labs, the agent proposes an action, the application renders the exact change for review, and the user’s confirmation authorizes that specific request. The execution layer, not the model’s final message, is responsible for carrying out the operation. That separation is the central idea: the model can propose; the system must verify and enforce.",
    ],
    links: [
      { label: "How ActionBridge proves an action", href: "/work/actionbridge" },
      { label: "Agent engineering notes", href: "/research#agent" },
      { label: "Release testing", href: "/research#release" },
    ],
  },
  refs: [
    { label: "Thinkingbox, 2026", href: "https://arxiv.org/abs/2608.19741" },
    { label: "AI Agent Security guidance", href: "https://cheatsheetseries.owasp.org/cheatsheets/AI_Agent_Security_Cheat_Sheet.html" },
    { label: "Approve What, Exactly?", href: "https://arxiv.org/abs/2610.21063" },
    { label: "Stripe’s idempotency guidance", href: "https://docs.stripe.com/api/idempotent_requests" },
    { label: "2026 task-tampering benchmark", href: "https://arxiv.org/abs/2611.07640" },
  ],
  sources: [
    { label: "Thinkingbox: A Sandbox and Benchmark for Agents in Stateful Business Workflows", href: "https://arxiv.org/abs/2608.19741", note: "2026." },
    { label: "AppWorld: A Controllable World of Apps and People", href: "https://aclanthology.org/2024.acl-long.850", note: "ACL 2024." },
    { label: "OWASP AI Agent Security Cheat Sheet", href: "https://cheatsheetseries.owasp.org/cheatsheets/AI_Agent_Security_Cheat_Sheet.html", note: "Current guidance." },
    { label: "Approve What, Exactly? Effect Binding and Trusted Rendering for Agent Step-Up Authorization", href: "https://arxiv.org/abs/2610.21063", note: "2026." },
    { label: "Beyond Instruction Override: Benchmarking Indirect Prompt Injection with Task-Tampering Attacks", href: "https://arxiv.org/abs/2611.07640", note: "2026." },
    { label: "Idempotent requests", href: "https://docs.stripe.com/api/idempotent_requests", note: "Stripe documentation." },
    { label: "Probability of adverse events that have not yet occurred: the rule of three", href: "https://pmc.ncbi.nlm.nih.gov/articles/PMC2550668", note: "BMJ, 1995." },
  ],
};
