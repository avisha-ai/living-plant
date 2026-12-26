# Numbers quoted in the paper

Every value the paper prints, recomputed from the archived engine (`evidence/engine.js`, Living Plant 2.6.1) by `node paper_numbers.cjs --md`. A value matches when the computed figure, rounded to the paper's number of decimals, equals the printed one. Differences were taken before rounding, as in the paper.

| Where in the paper | Quantity | Paper prints | Computed by the engine | Match |
|---|---|---|---|---|
| V-A | Saturation temperature at 1.0 MPa | 179.886 °C | 179.8856324 | yes |
| V-A | Outlet temperature, 2 K | 177.886 °C | 177.8856324 | yes |
| V-A | Enthalpy h1 | 762.683 kJ/kg | 762.6828443 | yes |
| V-A | Enthalpy h2, 2 K | 753.880 kJ/kg | 753.8804448 | yes |
| V-A | Cooling duty, 2 K | 26.41 kW | 26.40719865 | yes |
| V-A | Outlet density | 889.28 kg/m³ | 889.2832341 | yes |
| V-A | Viscosity | 0.1523 mPa·s | 0.1522867169 | yes |
| V-A | Velocity | 1.56 m/s | 1.558377474 | yes |
| V-A | Reynolds number | ≈ 478 000 | 477760.286 | yes |
| V-A | Friction factor | 0.01962 | 0.01961600381 | yes |
| V-A | Line loss | 0.694 m | 0.6939643258 | yes |
| V-A | Vapour pressure | 954.803 kPa | 954.8030152 | yes |
| V-A | Outlet pressure above vapour pressure | 45197 Pa | 45196.98482 | yes |
| V-A | Pressure head, eq. (8) | 5.183 m | 5.182611841 | yes |
| V-A | NPSHa, eq. (10) | 6.49 m | 6.488647516 | yes |
| V-A | Margin | 3.99 m | 3.988647516 | yes |
| Table II | Flange pressure, 2 K | 1010.310 kPa | 1010.309963 | yes |
| Table II | Outlet pressure, 2 K | 1000.000 kPa | 1000 | yes |
| Table II | Outlet temperature, 2 K | 177.886 °C | 177.8856324 | yes |
| Table II | Vapour pressure, 2 K | 954.803 kPa | 954.8030152 | yes |
| Table II | Pressure head in (8), 2 K | 5.183 m | 5.182611841 | yes |
| Table II | Line loss, 2 K | 0.694 m | 0.6939643258 | yes |
| Table II | Available NPSH, 2 K | 6.489 m | 6.488647516 | yes |
| Table II | Margin, 2 K | 3.989 m | 3.988647516 | yes |
| Table II | Subcooling duty, 2 K | 26.407 kW | 26.40719865 | yes |
| Table II | Flange pressure, 5 K | 1010.394 kPa | 1010.394497 | yes |
| Table II | Outlet pressure, 5 K | 1000.000 kPa | 1000 | yes |
| Table II | Outlet temperature, 5 K | 174.886 °C | 174.8856324 | yes |
| Table II | Vapour pressure, 5 K | 890.044 kPa | 890.0441161 | yes |
| Table II | Pressure head in (8), 5 K | 12.563 m | 12.56319157 | yes |
| Table II | Line loss, 5 K | 0.689 m | 0.6894235041 | yes |
| Table II | Available NPSH, 5 K | 13.874 m | 13.87376806 | yes |
| Table II | Margin, 5 K | 11.374 m | 11.37376806 | yes |
| Table II | Subcooling duty, 5 K | 65.932 kW | 65.93201137 | yes |
| VI-A | Flange pressures differ (kPa) | < 0.1 | 0.08453430948 | yes |
| VI-A | Fall in vapour pressure | 64.759 kPa | 64.75889911 | yes |
| VI-A | Gain in the pressure term | 7.38 m | 7.380579724 | yes |
| VI-A | Lower friction contributes (mm) | < 5 | 4.540821686 | yes |
| VI-A and abstract | Gain in margin | 7.385 m | 7.385120546 | yes |
| VI-C | ΔP for a margin of 0.50 m | 30.42 kPa | 30.42417981 | yes |
| VI-C | ΔP for a margin of zero | 34.78 kPa | 34.78452182 | yes |
| VI-C | Outlet saturation, Pc − Pv | 45.20 kPa | 45.19698482 | yes |
| Table IV | T2, 40 kPa | 177.89 °C | 177.8856324 | yes |
| Table IV | P2, 40 kPa | 960.0 kPa | 960 | yes |
| Table IV | Pv, 40 kPa | 954.8 kPa | 954.8030152 | yes |
| Table IV | Density, 40 kPa | 889.3 kg/m³ | 889.2567747 | yes |
| Table IV | Loss, 40 kPa | 0.694 m | 0.6940040886 | yes |
| Table IV | NPSHa, 40 kPa | 1.902 m | 1.901937357 | yes |
| Table IV | Margin, 40 kPa | -0.598 m | -0.598062643 | yes |
| VI-C | S2 above saturation at 40 kPa | 5.2 kPa | 5.196984818 | yes |
| Table IV | T2, 50 kPa | 177.89 °C | 177.8856324 | yes |
| Table IV | P2, 50 kPa | 950.0 kPa | 950 | yes |
| Table IV | Pv, 50 kPa | 954.8 kPa | 954.8030152 | yes |
| VI-C | S2 below saturation at 50 kPa | 4.8 kPa | 4.803015182 | yes |
| VI-C | 50 kPa record ends at step 5 (S2.psat), no margin | stops | unsupported, 5 steps, last S2.psat | yes |
| VI-E | NPSHa decrease, level 2.00 → 1.90 m | 0.10 m | 0.1 | yes |
| VI-E | Subcooling duty at 1 K, level 2.00 m | 13.21 kW | 13.20944008 | yes |
| VI-E | Subcooling duty at 1 K, level 1.90 m | 13.21 kW | 13.20944008 | yes |
58 of 58 quoted values match. Engine
