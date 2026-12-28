// Recomputes every number quoted in the paper from the archived engine (evidence/engine.js).
// Run from this folder:  node paper_numbers.cjs          (prints the table)
//                        node paper_numbers.cjs --md     (prints it as Markdown, as saved in PAPER-NUMBERS.md)
//                        node paper_numbers.cjs path/to/engine.js   (tests another build of the engine against the paper)
// The "paper" column is what the paper prints. The "computed" column comes from the engine at run time.
// A row passes when the computed value, rounded to the paper's number of decimals, equals the printed value.
const fs = require('node:fs'), vm = require('node:vm')
const ENGINE = process.argv.slice(2).find(a => !a.startsWith('--')) || __dirname + '/evidence/engine.js'
vm.runInThisContext(fs.readFileSync(ENGINE, 'utf8'))
const REF = require('./evidence/config.json').reference // Table I of the paper
const solve = o => AvishaCalc.EX.solve({ ...REF, dTsub: 0, dPsub: 0, ...o })
const step = (r, id) => { const t = r.trace.find(t => t.id === id); return t ? t.result.value : undefined }

const A = solve({ dTsub: 2 }), B = solve({ dTsub: 5 })                  // the two cooling cases
const C40 = solve({ dTsub: 2, dPsub: 40000 }), C50 = solve({ dTsub: 2, dPsub: 50000 })
const E0 = solve({ dTsub: 1 }), E1 = solve({ dTsub: 1, z: 1.9 })         // Figure III example
const g = REF.g

// Pressure reduction at which the margin equals m (2 K cooling), by bisection with the engine at each trial.
function dPforMargin(m) {
  let lo = 0, hi = REF.Pc - step(A, 'S2.psat') - 1
  for (let i = 0; i < 80; i++) { const mid = (lo + hi) / 2; (solve({ dTsub: 2, dPsub: mid }).units.P101.margin > m) ? lo = mid : hi = mid }
  return (lo + hi) / 2
}

const rows = []
const num = (where, what, paper, value, unit) => {
  const dec = (String(paper).split('.')[1] || '').length
  rows.push({ where, what, paper: paper + (unit ? ' ' + unit : ''), computed: value, ok: Number(value.toFixed(dec)) === Number(paper) })
}
const chk = (where, what, paper, value, ok) => rows.push({ where, what, paper, computed: value, ok })
const K = 273.15

// Section V-A, the worked 2 K case
num('V-A', 'Saturation temperature at 1.0 MPa', '179.886', step(A, 'S1.T') - K, '°C')
num('V-A', 'Outlet temperature, 2 K', '177.886', step(A, 'S2.T') - K, '°C')
num('V-A', 'Enthalpy h1', '762.683', step(A, 'S1.h') / 1000, 'kJ/kg')
num('V-A', 'Enthalpy h2, 2 K', '753.880', step(A, 'S2.h') / 1000, 'kJ/kg')
num('V-A', 'Cooling duty, 2 K', '26.41', step(A, 'HX001.Q') / 1000, 'kW')
num('V-A', 'Outlet density', '889.28', step(A, 'S2.rho'), 'kg/m³')
num('V-A', 'Viscosity', '0.1523', step(A, 'S2.mu') * 1000, 'mPa·s')
num('V-A', 'Velocity', '1.56', step(A, 'L5.v'), 'm/s')
chk('V-A', 'Reynolds number', '≈ 478 000', step(A, 'L5.Re'), Math.round(step(A, 'L5.Re') / 1000) === 478)
num('V-A', 'Friction factor', '0.01962', step(A, 'L5.f'), '')
num('V-A', 'Line loss', '0.694', step(A, 'L5.hf'), 'm')
num('V-A', 'Vapour pressure', '954.803', step(A, 'S2.psat') / 1000, 'kPa')
num('V-A', 'Outlet pressure above vapour pressure', '45197', step(A, 'S2.P') - step(A, 'S2.psat'), 'Pa')
num('V-A', 'Pressure head, eq. (8)', '5.183', A.units.P101.pressureHead, 'm')
num('V-A', 'NPSHa, eq. (10)', '6.49', step(A, 'P101.NPSHa'), 'm')
num('V-A', 'Margin', '3.99', step(A, 'P101.margin'), 'm')

// Table II, 2 K and 5 K
for (const [tag, r, p] of [['2 K', A, ['1010.310', '1000.000', '177.886', '954.803', '5.183', '0.694', '6.489', '3.989', '26.407']],
                           ['5 K', B, ['1010.394', '1000.000', '174.886', '890.044', '12.563', '0.689', '13.874', '11.374', '65.932']]]) {
  num('Table II', 'Flange pressure, ' + tag, p[0], step(r, 'P101.Ps') / 1000, 'kPa')
  num('Table II', 'Outlet pressure, ' + tag, p[1], step(r, 'S2.P') / 1000, 'kPa')
  num('Table II', 'Outlet temperature, ' + tag, p[2], step(r, 'S2.T') - K, '°C')
  num('Table II', 'Vapour pressure, ' + tag, p[3], step(r, 'S2.psat') / 1000, 'kPa')
  num('Table II', 'Pressure head in (8), ' + tag, p[4], r.units.P101.pressureHead, 'm')
  num('Table II', 'Line loss, ' + tag, p[5], step(r, 'L5.hf'), 'm')
  num('Table II', 'Available NPSH, ' + tag, p[6], step(r, 'P101.NPSHa'), 'm')
  num('Table II', 'Margin, ' + tag, p[7], step(r, 'P101.margin'), 'm')
  num('Table II', 'Subcooling duty, ' + tag, p[8], step(r, 'HX001.Q') / 1000, 'kW')
}

// Section VI-A, differences (taken before rounding)
const dFlange = (step(B, 'P101.Ps') - step(A, 'P101.Ps')) / 1000
chk('VI-A', 'Flange pressures differ (kPa)', '< 0.1', dFlange, Math.abs(dFlange) < 0.1)
num('VI-A', 'Fall in vapour pressure', '64.759', (step(A, 'S2.psat') - step(B, 'S2.psat')) / 1000, 'kPa')
num('VI-A', 'Gain in the pressure term', '7.38', B.units.P101.pressureHead - A.units.P101.pressureHead, 'm')
const dFric = (step(A, 'L5.hf') - step(B, 'L5.hf')) * 1000
chk('VI-A', 'Lower friction contributes (mm)', '< 5', dFric, dFric > 0 && dFric < 5)
num('VI-A and abstract', 'Gain in margin', '7.385', step(B, 'P101.margin') - step(A, 'P101.margin'), 'm')

// Section VI-C and Table IV, pressure reduction at 2 K
num('VI-C', 'ΔP for a margin of 0.50 m', '30.42', dPforMargin(REF.caution) / 1000, 'kPa')
num('VI-C', 'ΔP for a margin of zero', '34.78', dPforMargin(0) / 1000, 'kPa')
num('VI-C', 'Outlet saturation, Pc − Pv', '45.20', (REF.Pc - step(A, 'S2.psat')) / 1000, 'kPa')
num('Table IV', 'T2, 40 kPa', '177.89', step(C40, 'S2.T') - K, '°C')
num('Table IV', 'P2, 40 kPa', '960.0', step(C40, 'S2.P') / 1000, 'kPa')
num('Table IV', 'Pv, 40 kPa', '954.8', step(C40, 'S2.psat') / 1000, 'kPa')
num('Table IV', 'Density, 40 kPa', '889.3', step(C40, 'S2.rho'), 'kg/m³')
num('Table IV', 'Loss, 40 kPa', '0.694', step(C40, 'L5.hf'), 'm')
num('Table IV', 'NPSHa, 40 kPa', '1.902', step(C40, 'P101.NPSHa'), 'm')
num('Table IV', 'Margin, 40 kPa', '-0.598', step(C40, 'P101.margin'), 'm')
num('VI-C', 'S2 above saturation at 40 kPa', '5.2', (step(C40, 'S2.P') - step(C40, 'S2.psat')) / 1000, 'kPa')
num('Table IV', 'T2, 50 kPa', '177.89', step(C50, 'S2.T') - K, '°C')
num('Table IV', 'P2, 50 kPa', '950.0', step(C50, 'S2.P') / 1000, 'kPa')
num('Table IV', 'Pv, 50 kPa', '954.8', step(C50, 'S2.psat') / 1000, 'kPa')
num('VI-C', 'S2 below saturation at 50 kPa', '4.8', (step(C50, 'S2.psat') - step(C50, 'S2.P')) / 1000, 'kPa')
chk('VI-C', '50 kPa record ends at step 5 (S2.psat), no margin', 'stops', C50.status + ', ' + C50.trace.length + ' steps, last ' + C50.trace.at(-1).id,
  C50.status !== 'ok' && C50.trace.length === 5 && C50.trace.at(-1).id === 'S2.psat' && step(C50, 'P101.margin') === undefined)

// Section VI-E, the Figure III example (outside the 30 recorded runs)
num('VI-E', 'NPSHa decrease, level 2.00 → 1.90 m', '0.10', step(E0, 'P101.NPSHa') - step(E1, 'P101.NPSHa'), 'm')
num('VI-E', 'Subcooling duty at 1 K, level 2.00 m', '13.21', step(E0, 'HX001.Q') / 1000, 'kW')
num('VI-E', 'Subcooling duty at 1 K, level 1.90 m', '13.21', step(E1, 'HX001.Q') / 1000, 'kW')

const fmt = v => typeof v === 'number' ? String(Number(v.toPrecision(10))) : v
const bad = rows.filter(r => !r.ok).length
if (process.argv.includes('--md')) {
  console.log('| Where in the paper | Quantity | Paper prints | Computed by the engine | Match |\n|---|---|---|---|---|')
  for (const r of rows) console.log(`| ${r.where} | ${r.what} | ${r.paper} | ${fmt(r.computed)} | ${r.ok ? 'yes' : 'NO'} |`)
  console.log(`\n${rows.length - bad} of ${rows.length} quoted values match.`)
} else {
  for (const r of rows) console.log((r.ok ? 'ok   ' : 'FAIL ') + r.where.padEnd(18) + r.what.padEnd(46) + String(r.paper).padEnd(16) + fmt(r.computed))
  console.log(`${rows.length - bad} of ${rows.length} quoted values match.`)
}
process.exit(bad ? 1 : 0)
