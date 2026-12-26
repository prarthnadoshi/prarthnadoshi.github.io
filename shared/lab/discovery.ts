/**
 * ActionBridge in miniature: from recorded requests to an API and to actions, on a made-up bike shop. Every step here is plain
 * code, as it is in the real tool. Only the last one, reading a sentence, stands in for a language model with a word match.
 */
export type Method = "GET" | "POST" | "PATCH";
export type Value = string | number;
export type Item = Record<string, Value>;

export interface Call {
  method: Method;
  /** Where it went. The shop's own server is "app". */
  host: string;
  path: string;
  query?: Item;
  body?: Item;
  /** The records in the answer. */
  answer?: Item[];
  /** The words on the control that caused it: "Move". */
  by?: string;
}

/** Fonts, images and calls to other companies' servers say nothing about how the application works. */
export const isNoise = (c: Call) => c.host !== "app" || /\.(woff2?|css|js|svg|png|jpe?g)$/.test(c.path);

/** Whether a piece of an address is an ID: a number, a UUID, or a short code with a digit in it. "v2" is a version. */
export const isId = (piece: string) => /^\d+$/.test(piece) || /^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(piece) || (/\d/.test(piece) && /^[0-9a-z]{4,}$/i.test(piece));

export const singular = (word: string) => (word.endsWith("ies") ? `${word.slice(0, -3)}y` : word.replace(/s$/, ""));

/** "/bookings/7f21/cancel" becomes "/bookings/{bookingId}/cancel". */
export function template(path: string) {
  const pieces = path.split("/");
  return pieces.map((p, i) => (isId(p) ? `{${singular(pieces[i - 1] || "item")}Id}` : p)).join("/");
}

export interface Field {
  name: string;
  /** What the field is called on the screen, read out of the value that was typed into it. */
  label?: string;
  /** For an ID: the read that showed it, and the name beside it. */
  lookup?: { from: string; name: string };
  id: boolean;
}

export interface Operation {
  key: string;
  method: Method;
  address: string;
  /** How many recorded requests prove it. */
  seen: number;
  fields: Field[];
  by?: string;
}

/** The tag typed into every field of a capture, before the field's own label. */
export const TAG = "Test4";
const labelIn = (value: Value) => (typeof value === "string" && value.startsWith(`${TAG} `) ? value.slice(TAG.length + 1) : undefined);

/** Finds a read whose answer shows this ID with a name next to it. */
export function findLookup(id: Value, calls: Call[]) {
  for (const c of calls) {
    if (c.method !== "GET" || isNoise(c)) continue;
    for (const item of c.answer ?? []) {
      const key = Object.keys(item).find((k) => String(item[k]) === String(id) && /id$/i.test(k));
      if (!key) continue;
      const base = key.replace(/Id$/, "");
      const name = item[`${base}Name`] ?? item.name;
      if (typeof name === "string") return { from: template(c.path), name };
    }
  }
}

/** Groups the recorded requests into operations, and proves what each field means. */
export function operations(calls: Call[]): Operation[] {
  const found = new Map<string, Operation>();
  for (const c of calls) {
    if (isNoise(c)) continue;
    const address = template(c.path);
    const key = `${c.method} ${address}`;
    const op = found.get(key) ?? { key, method: c.method, address, seen: 0, fields: [], by: c.by };
    op.seen++;
    const pieces = c.path.split("/");
    const ids = address.split("/").flatMap((a, i) => (a.startsWith("{") ? [[a.slice(1, -1), pieces[i]] as const] : []));
    for (const [name, value] of [...ids, ...Object.entries({ ...c.query, ...c.body })]) {
      const id = /Id$/.test(name);
      const field = op.fields.find((f) => f.name === name) ?? { name, id };
      field.label ??= labelIn(value);
      field.lookup ??= id ? findLookup(value, calls) : undefined;
      if (!op.fields.includes(field)) op.fields.push(field);
    }
    found.set(key, op);
  }
  return [...found.values()];
}

export interface Action {
  name: string;
  /** The words a person might use for it. */
  words: string[];
  operation: Operation;
  writes: boolean;
  /** Off, with the reason, until every ID it needs can be traced to a name. */
  off?: string;
}

const synonyms: Record<string, string[]> = {
  move: ["move", "reschedule", "shift", "change", "postpone"],
  cancel: ["cancel", "drop", "remove", "delete"],
  book: ["book", "reserve", "add", "create", "new"],
  find: ["find", "search", "show", "which", "any", "look"],
  assign: ["assign", "give", "mechanic", "repair", "fix"],
};

/** An operation somebody can ask for: named after the control on the screen and the thing it works on. */
export function actions(ops: Operation[]): Action[] {
  return ops
    .filter((o) => o.by)
    .map((o) => {
      const verb = o.by!.toLowerCase();
      const thing = singular(o.address.split("/").filter((p) => p && !p.startsWith("{"))[0]);
      const unknown = o.fields.find((f) => f.id && !f.lookup);
      return {
        name: `${verb}_${thing}`,
        words: [...(synonyms[verb] ?? [verb]), thing],
        operation: o,
        writes: o.method !== "GET",
        off: unknown && o.method !== "GET" ? `Nothing recorded shows where ${unknown.name} comes from` : undefined,
      };
    });
}

export interface Match {
  action: Action;
  /** Share of the sentence's telling words that point at this action, for ranking. */
  score: number;
}

const tokens = (s: string) => s.toLowerCase().match(/[a-z]+/g) ?? [];

/** Ranks the actions against a sentence by shared words; the verb counts for more than the thing. */
export function match(sentence: string, all: Action[]): Match[] {
  const said = new Set(tokens(sentence).flatMap((t) => [t, singular(t)]));
  return all
    .map((action) => {
      const [thing, ...verbs] = [...action.words].reverse();
      return { action, score: (verbs.some((v) => said.has(v)) ? 0.7 : 0) + (said.has(thing) ? 0.3 : 0) };
    })
    .filter((m) => m.score >= 0.3)
    .sort((a, b) => b.score - a.score);
}

/** The first of these names or words that a sentence mentions. */
export const mentioned = <T>(sentence: string, options: T[], text: (o: T) => string) => {
  const said = new Set(tokens(sentence));
  return options.find((o) => tokens(text(o)).some((t) => t.length > 2 && said.has(t)));
};

// ---------------------------------------------------------------- the shop

export interface Booking {
  id: string;
  customerId: number;
  customerName: string;
  bike: string;
  day: string;
  canceled?: boolean;
  mechanic?: string;
}

export const days = ["Thursday", "Friday", "Saturday", "Sunday"];
export const bookings: Booking[] = [
  { id: "7f21", customerId: 318, customerName: "Maya Lind", bike: "Gravel", day: "Thursday" },
  { id: "9c02", customerId: 204, customerName: "Oren Adu", bike: "City", day: "Friday" },
  { id: "b5e8", customerId: 377, customerName: "Ines Roca", bike: "Cargo", day: "Saturday" },
];
export const mechanics = [
  { mechanicId: 55, name: "Lou Park" },
  { mechanicId: 58, name: "Sam Ode" },
];

/** What the shop's own screens send. */
export const sends = {
  open: (list: Booking[]): Call[] => [
    { method: "GET", host: "app", path: "/bookings", answer: list.map((b) => ({ bookingId: b.id, name: b.customerName, customerId: b.customerId, customerName: b.customerName, bike: b.bike, day: b.day })) },
    { method: "GET", host: "app", path: "/fonts/shop.woff2" },
    { method: "POST", host: "stats", path: "/collect" },
  ],
  move: (b: Booking, day: string): Call => ({ method: "PATCH", host: "app", path: `/bookings/${b.id}`, body: { day }, by: "Move" }),
  cancel: (b: Booking): Call => ({ method: "POST", host: "app", path: `/bookings/${b.id}/cancel`, body: { memo: `${TAG} Workshop note` }, by: "Cancel" }),
  find: (bike: string): Call => ({ method: "GET", host: "app", path: "/bikes", query: { q: bike }, answer: [{ bikeId: 12, name: `${bike} bike` }], by: "Find" }),
  assign: (b: Booking, mechanicId: number): Call => ({ method: "POST", host: "app", path: `/bookings/${b.id}/assign`, body: { mechanicId }, by: "Assign" }),
  /** The screen nobody had opened: it shows where a mechanic's ID comes from. */
  staff: (): Call => ({ method: "GET", host: "app", path: "/mechanics", answer: mechanics }),
};

export const bikes = ["Gravel", "City", "Cargo", "Road"];

/** What the person has already settled by answering a question. */
export interface Given {
  booking?: string;
  day?: string;
  mechanic?: string;
}

export type Plan =
  | { kind: "none" }
  | { kind: "off"; action: Action }
  | { kind: "question"; action: Action; need: keyof Given; ask: string; options: { value: string; label: string }[] }
  | { kind: "ready"; action: Action; call: Call; said: string[]; lines: { name: string; text: string }[]; done: string };

/**
 * From a sentence to a request, the way the engine does it: the action and the words come from the sentence, the IDs
 * from the application's own records, and whatever is missing is asked for, never made up.
 */
export function plan(sentence: string, all: Action[], list: Booking[], given: Given = {}): Plan {
  const action = match(sentence, all)[0]?.action;
  if (!action) return { kind: "none" };
  if (action.off) return { kind: "off", action };
  const verb = action.operation.by;
  if (verb === "Find") {
    const bike = mentioned(sentence, bikes, (b) => b) ?? "Gravel";
    return { kind: "ready", action, call: sends.find(bike), said: [bike.toLowerCase()], lines: [{ name: "Looks up", text: `${bike} bikes` }], done: `One ${bike.toLowerCase()} bike is free.` };
  }
  const open = list.filter((b) => !b.canceled);
  const booking = open.find((b) => b.id === given.booking) ?? mentioned(sentence, open, (b) => b.customerName);
  if (!booking) return { kind: "question", action, need: "booking", ask: "Whose booking?", options: open.map((b) => ({ value: b.id, label: b.customerName })) };
  const first = booking.customerName.split(" ")[0];
  const lines = [{ name: "Booking", text: `${booking.customerName}, ${booking.bike.toLowerCase()} bike, ${booking.day}` }];
  if (verb === "Cancel") return { kind: "ready", action, call: { ...sends.cancel(booking), body: {} }, said: [first], lines: [...lines, { name: "Change", text: "Cancel it" }], done: `${booking.customerName}’s booking is canceled.` };
  if (verb === "Assign") {
    const who = mechanics.find((m) => String(m.mechanicId) === given.mechanic) ?? mentioned(sentence, mechanics, (m) => m.name);
    if (!who) return { kind: "question", action, need: "mechanic", ask: "Which mechanic?", options: mechanics.map((m) => ({ value: String(m.mechanicId), label: m.name })) };
    return { kind: "ready", action, call: sends.assign(booking, who.mechanicId), said: [first, who.name.split(" ")[0]], lines: [...lines, { name: "Change", text: `${who.name} takes care of the bike` }], done: `${who.name} is on ${booking.customerName}’s bike.` };
  }
  const day = given.day ?? mentioned(sentence, days, (d) => d);
  if (!day || day === booking.day) return { kind: "question", action, need: "day", ask: day ? `It is already on ${day}. Which day instead?` : "Which day?", options: days.filter((d) => d !== booking.day).map((d) => ({ value: d, label: d })) };
  return { kind: "ready", action, call: sends.move(booking, day), said: [first, day], lines: [...lines, { name: "Change", text: `Move it from ${booking.day} to ${day}` }], done: `${booking.customerName}’s booking is on ${day}.` };
}

/** What a request does to the shop's own list. */
export function apply(call: Call, list: Booking[]): Booking[] {
  const id = call.path.split("/")[2];
  return list.map((b) => {
    if (b.id !== id) return b;
    if (call.by === "Move") return { ...b, day: String(call.body!.day) };
    if (call.by === "Cancel") return { ...b, canceled: true };
    if (call.by === "Assign") return { ...b, mechanic: mechanics.find((m) => m.mechanicId === call.body!.mechanicId)?.name };
    return b;
  });
}
