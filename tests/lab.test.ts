/** Checks the maths behind the live models against known results. Run: npm run test:lab */
import assert from "node:assert/strict";
import { cancellationCurve, outputCurrent, outputRipple, outputWave, phaseCurrent, phaseRipple, phaseWave, rippleRatio } from "../shared/lab/buck.ts";
import { detectionChance, drawSample, interval, normalCdf, resampleGains, verdict } from "../shared/lab/bootstrap.ts";
import { envelope, FAULT_RATIO, faultLine, features, fft, HZ_PER_BIN, outerRaceHz, SAMPLE_RATE, SAMPLES, SHAFT_HZ, spectrum, vibration } from "../shared/lab/bearing.ts";
import { drive, driveDistance, matchNearest, matchViterbi, rightCount, roads, snap } from "../shared/lab/viterbi.ts";
import { citationHolds, fingerprint, fuse, type Passage } from "../shared/lab/agent.ts";
import { balancedLine, diagnose, lineAt, phaseLine, phaseVoltage, phaseVoltageRipple, PHASES, readVoltage, ripples } from "../shared/lab/drift.ts";
import { uniform } from "../shared/lab/random.ts";
import { asked, patterns, requestText, telling } from "../shared/lab/site.ts";
import { siteTools } from "../shared/content/apart.ts";
import { actFrom, amperes, arrival, calibration, cases, conversions, copperFor, costAt, everyTime, fixes, limitOf, lossAgainst800, rippleOf, startsOf, stillPossible, sumOf, swing, triesOf, tripsOf } from "../shared/lab/notes.ts";

let passed = 0;
const test = (name: string, fn: () => void) => {
  fn();
  passed++;
  console.log(`ok  ${name}`);
};
const near = (a: number, b: number, tol: number, what = "") => assert.ok(Math.abs(a - b) <= tol, `${what} ${a} is not within ${tol} of ${b}`);

test("buck: the ripple formula matches the summed waveform for 1 to 8 phases", () => {
  for (const n of [1, 2, 3, 4, 6, 8])
    for (let d = 0.05; d < 0.96; d += 0.035) {
      let lo = Infinity;
      let hi = -Infinity;
      for (const p of outputWave(n, d, 2)) {
        lo = Math.min(lo, p.i);
        hi = Math.max(hi, p.i);
      }
      near(hi - lo, outputRipple(n, d), 1e-6, `n=${n} d=${d.toFixed(3)}`);
    }
});
test("buck: four phases cancel fully at a duty cycle of 25, 50 and 75%", () => {
  for (const d of [0.25, 0.5, 0.75]) near(rippleRatio(4, d), 0, 1e-9);
  near(rippleRatio(1, 0.3), 1, 1e-12);
  near(phaseRipple(0.5), 0.25, 1e-12);
});
test("buck: every phase averages zero and the wave repeats each period", () => {
  let mean = 0;
  for (let i = 0; i < 4000; i++) mean += outputCurrent(i / 4000, 4, 0.31) / 4000;
  near(mean, 0, 1e-4);
  near(outputCurrent(0.13, 4, 0.31), outputCurrent(1.13, 4, 0.31), 1e-9);
  assert.ok(phaseWave(0.3, 0.25, 3).every((p) => Math.abs(p.i) <= phaseRipple(0.3) / 2 + 1e-12));
  assert.equal(cancellationCurve(4, 100).length, 101);
});

test("bootstrap: resampled gains centre on the measured gain with the textbook spread", () => {
  const s = drawSample(400, 0.7, 0.1, 3);
  const g = resampleGains(s, 4000, 5);
  const mean = g.reduce((a, b) => a + b, 0) / g.length;
  near(mean, s.gain, 0.002);
  const sd = Math.sqrt(g.reduce((a, b) => a + (b - mean) ** 2, 0) / g.length);
  const p = s.gained / s.n;
  const q = s.lost / s.n;
  near(sd, Math.sqrt((p + q - (p - q) ** 2) / s.n), 0.001);
});
test("bootstrap: no real gain rarely ships, a large gain does", () => {
  let ships = 0;
  for (let i = 0; i < 200; i++) if (verdict(interval(resampleGains(drawSample(200, 0.75, 0, i + 1), 400, i + 900))) === "ship") ships++;
  assert.ok(ships <= 14, `${ships} of 200 null tests shipped`);
  assert.equal(verdict(interval(resampleGains(drawSample(400, 0.72, 0.18, 4), 1000, 1))), "ship");
});
test("bootstrap: the lab opens on a gain that 100 questions cannot prove and 500 can", () => {
  const at = (n: number) => {
    const s = drawSample(n, 0.72, 0.05, 4);
    return { gain: s.gain, v: verdict(interval(resampleGains(s, 4000, 105))) };
  };
  near(at(100).gain, 0.05, 0.011);
  near(at(500).gain, 0.05, 0.011);
  assert.equal(at(100).v, "wait");
  assert.equal(at(500).v, "ship");
});
test("bootstrap: detection chance matches simulation and grows with the test set", () => {
  let hits = 0;
  for (let i = 0; i < 300; i++) if (verdict(interval(resampleGains(drawSample(200, 0.75, 0.05, i + 50), 300, i))) === "ship") hits++;
  near(hits / 300, detectionChance(200, 0.75, 0.05), 0.1);
  assert.ok(detectionChance(400, 0.75, 0.05) > detectionChance(100, 0.75, 0.05));
  near(normalCdf(1.96), 0.975, 1e-4);
});

test("bearing: the transform inverts and reads a sine at its true height", () => {
  const re = Float64Array.from({ length: 1024 }, (_, i) => Math.sin(i * 0.37) + 0.2 * Math.cos(i * 1.1));
  const im = new Float64Array(1024);
  const before = Float64Array.from(re);
  fft(re, im);
  fft(re, im, true);
  before.forEach((v, i) => near(re[i], v, 1e-9));
  const hz = 200 * HZ_PER_BIN;
  const s = spectrum(Float64Array.from({ length: SAMPLES }, (_, i) => 0.7 * Math.sin((2 * Math.PI * hz * i) / SAMPLE_RATE)));
  near(s[200], 0.7, 0.01);
});
test("bearing: noise hides the knocks from kurtosis long before it hides them from the envelope", () => {
  const read = (noise: number) => ({ k: features(vibration(1, noise)).kurtosis, r: faultLine(envelope(vibration(1, noise))).ratio });
  assert.ok(read(0.05).k > 6, `quiet kurtosis ${read(0.05).k}`);
  assert.ok(read(0.45).k < 3.3, `noisy kurtosis ${read(0.45).k}`);
  assert.ok(read(0.9).r > FAULT_RATIO, `noisy ratio ${read(0.9).r}`);
  for (let n = 0.05; n <= 1.3; n += 0.05) assert.ok(faultLine(envelope(vibration(0, n))).ratio < FAULT_RATIO, "a healthy bearing never raises the alarm");
});
test("bearing: outer-ring strike rate is 3.58 times shaft speed for a 6205", () => near(outerRaceHz() / SHAFT_HZ, 3.585, 0.005));
test("bearing: the envelope shows the fault line, and a healthy bearing does not", () => {
  const bad = faultLine(envelope(vibration(0.5, 0.25)));
  const good = faultLine(envelope(vibration(0, 0.25)));
  assert.ok(bad.ratio > 8, `fault ratio ${bad.ratio}`);
  assert.ok(good.ratio < 5, `healthy ratio ${good.ratio}`);
  const peak = bad.spectrum.slice(Math.round(40 / HZ_PER_BIN), Math.round(170 / HZ_PER_BIN)).reduce((b, v, i, a) => (v > a[b] ? i : b), 0) + Math.round(40 / HZ_PER_BIN);
  near(peak * HZ_PER_BIN, outerRaceHz(), 3);
  assert.ok(features(vibration(1.2, 0.1)).kurtosis > features(vibration(0, 0.1)).kurtosis);
});

test("viterbi: snapping and driving distance", () => {
  const h2 = roads.find((r) => r.id === "h2")!;
  const s = snap([300, 230], h2);
  near(s.off, 20, 1e-9);
  near(s.x, 300, 1e-9);
  const service = snap([300, 252], roads.find((r) => r.id === "f2")!);
  assert.ok(driveDistance(s, service) > 300, "the highway and the service road only meet at the ramp");
});
test("viterbi: perfect GPS is matched perfectly by both methods away from junctions", () => {
  const p = drive(0.01);
  assert.ok(rightCount(p, matchNearest(p)) >= p.length - 2);
  assert.ok(rightCount(p, matchViterbi(p, 5)) >= p.length - 2);
});
test("viterbi: with noisy GPS the hidden Markov model cuts wrong matches by at least 40%", () => {
  let a = 0;
  let b = 0;
  let n = 0;
  for (let seed = 1; seed <= 60; seed++) {
    const p = drive(18, 45, seed);
    n += p.length;
    a += rightCount(p, matchNearest(p));
    b += rightCount(p, matchViterbi(p, 18));
  }
  console.log(`    nearest road ${((100 * a) / n).toFixed(1)}%, hidden Markov model ${((100 * b) / n).toFixed(1)}% at 18 m noise`);
  assert.ok(1 - b / n < 0.6 * (1 - a / n));
});

test("viterbi: every drive gets a full match, up to the largest GPS error on the page", () => {
  for (const noise of [30, 40])
    for (let seed = 1; seed <= 1200; seed++) {
      const p = drive(noise, 45, seed);
      assert.ok(matchViterbi(p, noise).every(Boolean), `seed ${seed} at ${noise} m left a point without a road`);
    }
});

test("drift: the voltage ripple is the integral of the current ripple, and its lines match the closed form", () => {
  for (const d of [0.12, 0.3, 0.5, 0.77]) {
    const n = 4000;
    let mean = 0;
    let lo = Infinity;
    let hi = -Infinity;
    for (let i = 0; i < n; i++) {
      const v = phaseVoltage(i / n, d);
      mean += v / n;
      lo = Math.min(lo, v);
      hi = Math.max(hi, v);
      near((phaseVoltage((i + 1) / n, d) - v) * n, phaseCurrent((i + 0.5) / n, d), 1e-3, "slope");
    }
    near(mean, 0, 1e-7);
    near(hi - lo, phaseVoltageRipple(d), 1e-6);
    const fine = Array.from({ length: 2048 }, (_, i) => phaseVoltage(i / 2048, d));
    for (const h of [1, 2, 3, 4]) {
      near(lineAt(fine, h)[0], phaseLine(d, h)[0], 1e-8, `line ${h}`);
      near(lineAt(fine, h)[1], phaseLine(d, h)[1], 1e-8, `line ${h}`);
    }
  }
});
test("drift: four equal phases leave only the line at four times the switching frequency", () => {
  const r = diagnose(readVoltage([1, 1, 1, 1], 0.12, 1e-6), 0.12, 0.01);
  for (const h of [0, 1, 2]) near(r.lines[h], 0, 1e-3);
  near(r.lines[3], balancedLine(0.12), 0.01);
});
test("drift: with little noise the right phase and the right change come back", () => {
  for (const d of [0.12, 0.3, 0.7])
    for (let k = 0; k < PHASES; k++)
      for (const change of [-0.3, -0.1, 0.1, 0.35]) {
        const r = diagnose(readVoltage(ripples(k, change), d, 0.02, 5), d, 0.02);
        assert.equal(r.best, k, `phase ${k + 1}, change ${change}, duty ${d}`);
        assert.ok(r.drifted && r.chances[k] > 0.99);
        near(r.change, change, 0.02);
      }
});
test("drift: at 50% duty a fall in one phase and a rise in the opposite one look the same", () => {
  const fell = readVoltage(ripples(1, -0.2), 0.5, 0);
  // The rise that changes the ripple by as much as the fall does, with the other sign.
  const rose = readVoltage(ripples(3, 1 / 0.75 - 1), 0.5, 0);
  fell.forEach((v, i) => near(v, rose[i], 1e-12));
  const r = diagnose(readVoltage(ripples(1, -0.2), 0.5, 0.3, 2), 0.5, 0.3);
  near(r.chances[1], 0.5, 1e-6);
  near(r.chances[3], 0.5, 1e-6);
});
test("drift: a stated chance is right that often, and equal phases rarely raise an alarm", () => {
  const u = uniform(77);
  let stated = 0;
  let right = 0;
  let covered = 0;
  const n = 6000;
  const bins = Array.from({ length: 3 }, () => ({ n: 0, stated: 0, right: 0 }));
  for (let i = 0; i < n; i++) {
    const k = Math.floor(4 * u());
    const ripple = u() - 0.5;
    const d = 0.1 + 0.8 * u();
    const noise = 0.1 + 0.9 * u();
    const r = diagnose(readVoltage(Array.from({ length: 4 }, (_, j) => (j === k ? 1 + ripple : 1)), d, noise, i + 1), d, noise);
    const p = r.chances[r.best];
    const ok = r.best === k ? 1 : 0;
    const bin = bins[p < 0.6 ? 0 : p < 0.9 ? 1 : 2];
    bin.n++;
    bin.stated += p;
    bin.right += ok;
    stated += p / n;
    right += ok / n;
    const truth = 1 / (1 + ripple) - 1;
    if (r.best === k && truth >= r.interval[0] && truth <= r.interval[1]) covered++;
  }
  for (const b of bins) near(b.right / b.n, b.stated / b.n, 0.035, `of ${b.n} cases`);
  near(right, stated, 0.015);
  console.log(`    stated ${(100 * stated).toFixed(1)}%, right ${(100 * right).toFixed(1)}%, interval covers ${((100 * covered) / (right * n)).toFixed(1)}% of the named phases`);
  let alarms = 0;
  for (let i = 0; i < 5000; i++) if (diagnose(readVoltage([1, 1, 1, 1], 0.2, 0.5, i + 1), 0.2, 0.5).drifted) alarms++;
  assert.ok(alarms <= 10, `${alarms} false alarms in 5,000`);
});

test("drift: the figures on the research page, at a duty cycle of 12% and noise at 40% of a ripple", () => {
  const n = 20000;
  const tally = (change: number) => {
    const t = { named: 0, opposite: 0, caught: 0 };
    for (let seed = 1; seed <= n; seed++) {
      const r = diagnose(readVoltage(ripples(1, change), 0.12, 0.4, seed), 0.12, 0.4);
      if (!r.drifted) continue;
      t.caught += 1 / n;
      if (r.chances[r.best] >= 0.95) t.named += (r.best === 1 ? 1 : 0) / n;
      else if (r.best % 2 === 1) t.opposite += 1 / n;
    }
    return t;
  };
  const fifth = tally(-0.2);
  near(fifth.named, 2 / 3, 0.03, "readings that name the right phase after a fall of 20%");
  assert.ok(fifth.opposite / (1 - fifth.named) > 0.95, "the rest should be a choice between two opposite phases");
  const half = diagnose(readVoltage(ripples(1, 0), 0.12, 0.4), 0.12, 0.4).half;
  near(half, 0.125, 0.001);
  near(tally(-half).caught, 0.5, 0.03, "readings that catch a fall at the stated size");
});

test("agent: fusion, citation check and fingerprint", () => {
  const ps: Passage[] = [
    { id: "a", source: "Policy", text: "Refunds are paid within 5 working days.", keyword: 9, meaning: 0.81 },
    { id: "b", source: "FAQ", text: "Contact support by email.", keyword: 2, meaning: 0.4 },
    { id: "c", source: "Terms", text: "Deposits are not refunded.", keyword: 6, meaning: 0.7 },
  ];
  const f = fuse(ps);
  assert.deepEqual(f.map((p) => p.id), ["a", "c", "b"]);
  near(f[0].score, 1, 1e-12);
  near(f[2].score, 0, 1e-12);
  assert.ok(citationHolds("within 5 working days", "a", ps));
  assert.ok(!citationHolds("within 5 working days", "c", ps));
  assert.equal(fingerprint({ amount: 40, id: 7 }), fingerprint({ id: 7, amount: 40 }));
  assert.notEqual(fingerprint({ amount: 40, id: 7 }), fingerprint({ amount: 400, id: 7 }));
});


// ---- ActionBridge in miniature ----
{
  const { actions, apply, bookings, days, findLookup, isId, isNoise, match, mentioned, operations, plan, sends, template } = await import("../shared/lab/discovery");
  const run = [...sends.open(bookings), sends.move(bookings[0], "Friday"), sends.move(bookings[1], "Sunday"), sends.cancel(bookings[2]), sends.find("Gravel"), sends.assign(bookings[0], 55)];

  test("discovery: IDs become parameters, words and versions do not", () => {
    assert.equal(template("/bookings/7f21/cancel"), "/bookings/{bookingId}/cancel");
    assert.equal(template("/companies/318/bikes/9"), "/companies/{companyId}/bikes/{bikeId}");
    assert.equal(template("/v2/bikes"), "/v2/bikes");
    assert.ok(isId("4f6b1c2a-9d3e-4b7a-8c1d-2e5f6a7b8c9d") && !isId("cancel"));
  });
  test("discovery: fonts and other companies' servers are left out", () => {
    assert.equal(run.filter(isNoise).length, 2);
    assert.ok(operations(run).every((o) => !/fonts|collect/.test(o.address)));
  });
  test("discovery: two bookings moved are one operation, seen twice", () => {
    const move = operations(run).find((o) => o.by === "Move")!;
    assert.equal(move.address, "/bookings/{bookingId}");
    assert.equal(move.seen, 2);
  });
  test("discovery: a field is named by the label typed into it", () => {
    const memo = operations(run).find((o) => o.by === "Cancel")!.fields.find((f) => f.name === "memo")!;
    assert.equal(memo.label, "Workshop note");
  });
  test("discovery: an ID is traced to the read that showed it with a name", () => {
    assert.deepEqual(findLookup("7f21", run), { from: "/bookings", name: "Maya Lind" });
    assert.equal(findLookup(55, run), undefined);
  });
  test("discovery: an action that writes stays off until its IDs are explained", () => {
    const before = actions(operations(run));
    assert.deepEqual(before.map((a) => a.name), ["move_booking", "cancel_booking", "find_bike", "assign_booking"]);
    assert.deepEqual(before.map((a) => !!a.off), [false, false, false, true]);
    assert.ok(actions(operations([...run, sends.staff()])).every((a) => !a.off));
  });
  test("discovery: a sentence finds its action, the person and the day", () => {
    const all = actions(operations(run));
    assert.equal(match("Move Maya’s booking to Friday", all)[0].action.name, "move_booking");
    assert.equal(match("Please drop the booking for Oren", all)[0].action.name, "cancel_booking");
    assert.equal(match("Any gravel bikes left", all)[0].action.name, "find_bike");
    assert.equal(match("What is the weather", all).length, 0);
    assert.equal(mentioned("Move Maya’s booking to Friday", bookings, (b) => b.customerName)?.id, "7f21");
    assert.equal(mentioned("Move Maya’s booking to Friday", days, (d) => d), "Friday");
  });
  test("discovery: what is missing is asked for, and IDs come from the records", () => {
    const all = actions(operations([...run, sends.staff()]));
    const asked = plan("Move Maya’s booking", all, bookings);
    assert.ok(asked.kind === "question" && asked.need === "day" && !asked.options.some((o) => o.value === "Thursday"));
    const ready = plan("Move Maya’s booking", all, bookings, { day: "Saturday" });
    assert.ok(ready.kind === "ready" && ready.call.path === "/bookings/7f21" && ready.call.body!.day === "Saturday");
    assert.equal(apply(ready.call, bookings)[0].day, "Saturday");
    assert.equal(bookings[0].day, "Thursday");
    assert.equal(plan("Give Ines a mechanic", actions(operations(run)), bookings).kind, "off");
    assert.equal(plan("Tell me a joke", all, bookings).kind, "none");
    // The words the model may pass on hold no ID and no address.
    assert.ok(ready.kind === "ready" && ready.said.every((w) => !isId(w) && !w.includes("/")));
  });
}

{
  test("site: three values in the same place make a pattern, two do not", () => {
    const found = patterns(["/work/actionbridge", "/work/workmate", "/work/voice-agent", "/work", "/lab", "/experience/vtti", "/experience/ecocar", "/work/actionbridge"], { work: "project" });
    assert.deepEqual(found[0], { address: "/work/{project}", seen: 3 });
    assert.ok(found.some((p) => p.address === "/experience/vtti" && p.seen === 1));
    assert.ok(found.some((p) => p.address === "/lab" && p.seen === 1));
    assert.equal(patterns(["/assets/a.js", "/assets/b.js", "/assets/c.js", "/assets/d.css"])[0].address, "/assets/{file}.js");
  });
  test("site: a sentence finds its action and its value", () => {
    const cases: [string, string, string?][] = [
      ["Show me the power electronics work", "show_projects", "power"],
      ["Open the model about bearings", "open_model", "bearing"],
      ["Download the academic CV", "get_document", "cv"],
      ["Make it dark", "switch_theme", "dark"],
      ["How did you test the voice agent?", "open_project", "voice-agent"],
      ["Tell me about HAigenie", "open_project", "hand-hygiene-vision"],
      ["Take me to the research page", "open_page", "/research"],
      ["What is your email address?", "copy_email"],
      ["Try the ripple model", "open_model", "buck"],
      ["Show me the AI products", "show_projects", "ai"],
      ["Get the résumé", "get_document"],
      ["Pizza near me", "find"],
      ["Find mitmproxy", "find"],
    ];
    for (const [sentence, tool, value] of cases) {
      const a = asked(sentence, siteTools);
      assert.equal(a?.tool.name, tool, sentence);
      if (value) assert.equal(a?.option?.value, value, sentence);
    }
    assert.equal(asked("the of and", siteTools), null);
  });
  test("site: names are unique, and every request has one text", () => {
    assert.equal(new Set(siteTools.map((t) => t.name)).size, siteTools.length);
    for (const t of siteTools) for (const o of t.input?.options ?? []) assert.ok(telling(`${o.label} ${o.words}`).length, `${t.name} ${o.value}`);
    assert.equal(requestText("a", { y: "1", x: "2" }), requestText("a", { x: "2", y: "1" }));
    assert.notEqual(requestText("a", { x: "1" }), requestText("a", { x: "2" }));
  });
}

test("posts: tries that all succeed get rarer, and a better agent breaks no run", () => {
  const passed = [1, 2, 3, 5, 8].map((k) => triesOf(40, k, 0.9).filter((t) => t.every(Boolean)).length);
  passed.forEach((n, i) => near(n, 40 * everyTime(0.9, [1, 2, 3, 5, 8][i]), 1, "tasks that always work"));
  const [weak, strong] = [0.8, 0.95].map((once) => triesOf(40, 8, once).flat());
  assert.ok(weak.every((ok, i) => !ok || strong[i]));
  near(stillPossible(30), 0.095, 0.001);
  near(stillPossible(300), 0.01, 0.0001);
});
test("posts: the same positions make six, four or two trips", () => {
  const count = (limit: number) => Math.max(...tripsOf(limit)) + 1;
  assert.deepEqual([1, 5, 10, 35].map(count), [6, 4, 2, 1]);
  assert.equal(fixes.length, 141);
  assert.deepEqual([...arrival].sort((a, b) => a - b), fixes.map((_, i) => i));
});
test("posts: phases on time cancel, and one that is 20 degrees late brings 30% back", () => {
  for (const n of [1, 2, 3, 4, 6]) for (const d of [0.12, 0.25, 0.5, 0.8]) near(swing(sumOf(startsOf(n, 0), d, 3)), outputRipple(n, d), 1e-6, `n=${n} d=${d}`);
  near(swing(sumOf(startsOf(4, 20), 0.25, 3)) / phaseRipple(0.25), 0.3, 0.01);
});
test("posts: a temperature mends the promise and not the accuracy, until the room changes", () => {
  const at = (t: number, room = false) => calibration(t, room);
  assert.equal(at(1).right, at(3).right);
  assert.ok([1, 1.5, 2.5, 3, 4].every((t) => at(t).error > at(2).error) && at(2).error < 0.02);
  assert.ok(at(2, true).error > 0.08 && at(2, true).said - at(2, true).right > 0.08);
});
test("posts: the cheapest limit follows from what a miss costs, and the dots agree with the averages", () => {
  for (const miss of [1, 4, 9, 19]) for (let l = 0.02; l < 0.99; l += 0.02) assert.ok(costAt(actFrom(miss), miss).cost <= costAt(l, miss).cost + 1e-9);
  near(actFrom(9), 0.1, 1e-12);
  for (const l of [0.05, 0.1, 0.3, 0.5, 0.7]) {
    near(cases.filter((c) => c.p >= l && !c.is).length / 2, costAt(l, 1).alarms, 0.5);
    near(cases.filter((c) => c.p < l && c.is).length / 2, costAt(l, 1).misses, 0.5);
  }
});
test("posts: a megawatt at 54 and at 800 volts, and what is left after every conversion", () => {
  near(amperes(1000, 54), 18519, 1);
  assert.equal(amperes(1000, 800), 1250);
  near(Math.sqrt(copperFor(amperes(1000, 54))), 96.2, 0.1);
  near(lossAgainst800(54), 219.5, 0.1);
  assert.deepEqual([conversions["54"].length - 1, conversions["800"].length - 1], [5, 3]);
  near(0.98 ** 5, 0.9, 0.005);
  near(0.98 ** 3, 0.94, 0.005);
});
test("posts: a fixed limit fails in the cold, and the next converter needs its own", () => {
  const alarm = (rule: "fixed" | "temperature" | "own", unit: "first" | "next", wear: number, celsius: number) => rippleOf(unit, wear, celsius) >= limitOf(rule, unit, celsius);
  assert.deepEqual([alarm("fixed", "first", 100, 20), alarm("fixed", "first", 0, 20)], [true, false]);
  assert.deepEqual([alarm("fixed", "first", 0, 0), alarm("temperature", "first", 0, 0)], [true, false]);
  assert.deepEqual([alarm("temperature", "next", 100, 20), alarm("own", "next", 100, 20), alarm("own", "next", 0, 0)], [false, true, false]);
});

console.log(`\nlab: ${passed} tests passed.`);
