"""Does a worn switch show in the output voltage of a four-phase buck converter as clearly as a changed inductor does?

  python tests/worn_switch.py

The research page says that a 20% fall in one phase's inductance brings back a line at the switching frequency worth a
quarter of that phase's own ripple, and that a switch with half as much resistance again brings back less than 1% of it
and shows in how the phases share the current. This checks both, at a processor supply and at the design point of the
student converter. The circuit is solved exactly: a matrix exponential for each interval between switching instants, and
the state that repeats after one period. Needs numpy and scipy.
"""
import numpy as np
from scipy.linalg import expm

PHASES = 4


def steady_state(vin, vout, load, fsw, L, C, r_switch, r_low, r_coil, worn=None, inductance=1.0, resistance=1.0, steps=4000):
    """Lines of the output voltage at 1 to 4 times the switching frequency, and the mean current of each phase."""
    n, T, r_load = PHASES, 1 / fsw, vout / load
    Ls, Rs = np.full(n, L), np.full(n, r_switch)
    if worn is not None:
        Ls[worn] *= inductance
        Rs[worn] *= resistance

    def system(on):
        a = np.zeros((n + 1, n + 1))
        for k in range(n):
            a[k, k] = -((Rs[k] if on[k] else r_low) + r_coil) / Ls[k]
            a[k, n] = -1 / Ls[k]
            a[n, k] = 1 / C
        a[n, n] = -1 / (r_load * C)
        return a, np.array([vin / Ls[k] if on[k] else 0 for k in range(n)] + [0.0])

    def advance(a, u, h):
        m = np.zeros((n + 2, n + 2))
        m[: n + 1, : n + 1], m[: n + 1, n + 1] = a, u
        return expm(m * h)

    def period(duty):
        edges = sorted({0.0, 1.0} | {k / n for k in range(n)} | {(k / n + duty) % 1 for k in range(n)})
        parts = [(b - a, *system([((a + b) / 2 - k / n) % 1 < duty for k in range(n)])) for a, b in zip(edges, edges[1:])]
        whole = np.eye(n + 2)
        for length, a, u in parts:
            whole = advance(a, u, length * T) @ whole
        x = np.append(np.linalg.solve(np.eye(n + 1) - whole[: n + 1, : n + 1], whole[: n + 1, n + 1]), 1.0)
        out = []
        for length, a, u in parts:
            count = max(2, round(length * steps))
            step = advance(a, u, length * T / count)
            for _ in range(count):
                out.append((x[n], *x[:n]))
                x = step @ x
        return np.array(out)

    # Closed loop: the duty cycle that gives the output voltage asked for.
    lo, hi = 0.5 * vout / vin, min(0.98, 1.6 * vout / vin)
    for _ in range(40):
        duty = (lo + hi) / 2
        lo, hi = (duty, hi) if period(duty)[:, 0].mean() < vout else (lo, duty)
    wave = period(duty)
    return np.abs(np.fft.rfft(wave[:, 0]) / len(wave) * 2)[1:5], wave[:, 1:].mean(0)


points = {
    "processor supply, 6 V to 0.72 V at 160 A": dict(vin=6, vout=0.72, load=160, fsw=500e3, L=100e-9, C=2e-3, r_switch=1e-3, r_low=0.5e-3, r_coil=0.2e-3),
    "student converter, 15 V to 10 V at 5 A": dict(vin=15, vout=10, load=5, fsw=100e3, L=115.7e-6, C=6e-6, r_switch=0.18, r_low=0.05, r_coil=0.05),
}
for name, p in points.items():
    balanced, _ = steady_state(**p)
    fell, _ = steady_state(**p, worn=1, inductance=0.8)
    worn, current = steady_state(**p, worn=1, resistance=1.5)
    # A 20% fall in inductance raises that phase's own ripple by a quarter, so the line it leaves is a quarter of it.
    own = steady_state(**{**p, "L": p["L"] * 1e6}, worn=1, inductance=1e-6)[0][0]  # the ripple of one phase alone
    share = lambda line: 100 * line[0] / own
    less = 100 * (1 - current[1] / current[0])
    print(f"{name}: balanced {share(balanced):.2f}%, inductance down 20% {share(fell):.1f}%, switch resistance up 50% {share(worn):.2f}% and {less:.0f}% less current than its neighbors")
    assert share(balanced) < 0.01 and 24 < share(fell) < 26 and share(worn) < 1 and less > 5
print("ok")
