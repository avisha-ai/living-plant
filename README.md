# Living Plant

**Chemical engineering, brought to life.** Engineered by Avisha AI.

Living Plant is an interactive chemical engineering workspace for process visualisation, traceable engineering calculations, education and preliminary process exploration. Every number on the page is calculated by a deterministic engine, and every result can be traced back, step by step, to its inputs.

Website: https://livingplant.avisha.ai

> Educational and preliminary. The calculations are software-verified against published values and an independent implementation. They are not validated against plant measurements and are not for design.

## What is in this repository

| Folder | Contents |
|---|---|
| `paper/` | "Reading a Process Flowsheet Backwards: Tracing Pump Suction Margin Upstream" by Mrinal Gala. `Living Plant ISEC.pdf` is the four-page conference manuscript; `Living Plant.pdf` is the 14-page reading edition of the same paper. Submitted to IEEE ISEC 2027 (Work in Progress track) on 28 December 2026. Under review; not yet peer reviewed. |
| `experiment-01/evidence/` | The calculation evidence behind the paper: the engine, the 30 recorded runs, the independent Python reference, the comparison between the two, and scripts to replay and audit them. |
| `experiment-01/paper_numbers.cjs`, `PAPER-NUMBERS.md` | A script that recomputes every number quoted in the paper from the archived engine, and its output: each quoted value beside the computed one. |

The application runs at https://livingplant.avisha.ai. Its source is not in this repository yet.

## Reproducing the paper's numbers

From `experiment-01/`:

    sha256sum -c SHA256SUMS
    node evidence/replay.cjs
    python3 evidence/audit.py
    node paper_numbers.cjs

Expected: 30 records, 26 distinct input sets, 19 complete and 11 stopped; 57 head comparisons within the protocol tolerance of 0.0001 m; 0 audit issues. The last command prints 58 quoted values, all matching; `PAPER-NUMBERS.md` holds that table. Two kinds of statement are not recomputed there: the run counts (printed by `audit.py`) and the comparison with NIST Table 2, which needs the NIST values.

For a fresh run of the independent reference, install `evidence/requirements.txt` in a Python virtual environment and run `python3 evidence/reference.py`.

Engine: Living Plant 2.6.1. Run: `20261208T123617Z-d5d14e9-b3371ef5`.

## Status of the verification

- The numerical comparison between the engine and the independent reference passed.
- 336 of the 1846 checks use tolerances from a proposed protocol amendment that has not yet been approved. `evidence/STATUS.json` records this. The paper's head comparisons use the original protocol tolerance.
- This is software verification under the stated model assumptions. No physical validation and no student outcomes are claimed.

## Rights

© 2026 Avisha AI. All rights reserved. No licence has been chosen yet.
