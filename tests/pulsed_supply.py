"""The 800 V, 35 A pulsed supply as its Simulink model is wired, checked against the figures on /work/pulsed-power-supply.

In that model the source neutral and one DC rail are both grounded, so three diodes charge the link capacitor straight
from the phases and the 6 mH choke sits outside that loop. The second filter (100 mH, 6,800 uF) hangs on the link
through a stage that is always on and lets current flow back. At power-on this filter rings to about 1,470 V, and the
energy it gives back lifts the link to about 1,300 V.

Usage: python tests/pulsed_supply.py    (about 5 seconds)
"""
import numpy as np

PHASE_PEAK = 593.0 * np.sqrt(2)  # V, line to neutral
C1 = C2 = 6.8e-3                 # F, link and second filter
BLEED = 100.0                    # ohm across the link
L2 = 0.1                         # H, second filter
LOAD = 23.0                      # ohm, switched at 50%, so 46 ohm on average
STEP, END = 5e-6, 2.5            # s

n = int(END / STEP)
t = np.arange(n) * STEP
phases = [PHASE_PEAK * np.sin(2 * np.pi * 50 * t - k * 2 * np.pi / 3) for k in range(3)]
rectified = np.max(phases, axis=0) - 0.8
link, output = np.empty(n), np.empty(n)
v1 = v2 = i2 = 0.0
for k in range(n):
    v1 = max(v1 - STEP * (v1 / BLEED + i2) / C1, rectified[k])
    i2 += STEP * (v1 - v2) / L2
    v2 += STEP * (i2 - v2 / (2 * LOAD)) / C2
    link[k], output[k] = v1, v2

settled = t > END - 0.2
found = {
    "second filter at power-on, V": (output.max(), 1470, 15),
    "load current at power-on, A": (output.max() / LOAD, 64, 1),
    "DC link at power-on, V": (link.max(), 1300, 15),
    "settled DC link, V": (link[settled].mean(), 830, 10),
    "settled pulses, V": (output[settled].mean(), 820, 12),
    "settled pulses, A": (output[settled].mean() / LOAD, 36, 0.5),
}
for name, (value, page, margin) in found.items():
    print(f"{name:32} {value:8.1f}   on the page {page}")
    assert abs(value - page) <= margin, name
assert output.argmax() < link.argmax(), "the filter should peak first, then the link"
print("pulsed supply: the model as wired gives the figures on the page.")
