"""Repeat the 30 cases with iapws 1.5.5. Solver functions from the archived reference, with a local file wrapper."""

import hashlib, json, math, sys, platform, datetime
from pathlib import Path
import iapws
from iapws.iapws97 import _TSat_P, _PSat_T, _Region1
from iapws._iapws import _Viscosity

ROOT = Path(__file__).resolve().parent
CFG_PATH = ROOT / 'config.json'
CFG = json.loads(CFG_PATH.read_text())
TOL_SAT = CFG['sat_rel_tol']

CLASS = {'above': 'Above assumed caution criterion', 'caution': 'Caution', 'below': 'Assumed NPSH criterion not satisfied',
         'FLASH_HX_OUTLET': 'Unsupported: flashing at HX-001 outlet', 'FLASH_PUMP_SUCTION': 'Unsupported: flashing at pump suction',
         'TRANSITIONAL': 'Unsupported: transitional flow in Line 5, friction not evaluated'}


def liquid(P, T):
    """Region 1 liquid at P [Pa], T [K] -> rho [kg/m3], h [J/kg]."""
    r = _Region1(T, P / 1e6)
    return 1.0 / r['v'], r['h'] * 1e3


def colebrook(Re, rr):
    """Root of F(x) = x + 2 log10(rr/3.7 + 2.51 x / Re), x = 1/sqrt(f), by bisection. F is strictly increasing in x."""
    F = lambda x: x + 2.0 * math.log10(rr / 3.7 + 2.51 * x / Re)
    lo, hi = 1.0, 40.0          # f between 1 and 0.000625
    assert F(lo) < 0 < F(hi)
    for _ in range(200):
        mid = 0.5 * (lo + hi)
        if F(mid) < 0: lo = mid
        else: hi = mid
        if hi - lo < 1e-15 * hi: break
    x = 0.5 * (lo + hi)
    return 1.0 / (x * x)


def solve(c):
    Pc, mdot, z, D, L, eps, NPSHr, caution, g = (c[k] for k in ('Pc', 'mdot', 'z', 'D', 'L', 'eps', 'NPSHr', 'caution', 'g'))
    dT, dP = c['dTsub'], c['dPsub']
    v = {}
    # S1: saturated liquid, specified by (Pc, x = 0)
    T1 = _TSat_P(Pc / 1e6)
    rho1, h1 = liquid(Pc, T1)
    v.update(T1=T1, h1=h1, x1=0)
    # S2: HX-001 outlet
    T2, P2 = T1 - dT, Pc - dP
    saturated = (dT == 0 and dP == 0)
    psat2 = P2 if saturated else _PSat_T(T2) * 1e6
    v.update(T2=T2, P2=P2, psat2=psat2)
    if P2 < psat2 * (1 - TOL_SAT):
        return dict(status='unsupported', unsupported='FLASH_HX_OUTLET', classification=CLASS['FLASH_HX_OUTLET'], values=v)
    rho2, h2 = liquid(P2, T2)
    mu2 = _Viscosity(rho2, T2)
    Q = mdot * (h1 - h2)
    v.update(rho2=rho2, h2=h2, mu2=mu2, Q=Q, x2=0 if saturated else None)
    # Line 5
    A = math.pi * D ** 2 / 4
    vel = mdot / (rho2 * A)
    Re = rho2 * vel * D / mu2
    v.update(A=A, v=vel, Re=Re)
    if Re <= 2300: f = 64 / Re
    elif Re >= 4000: f = colebrook(Re, eps / D)
    else: return dict(status='unsupported', unsupported='TRANSITIONAL', classification=CLASS['TRANSITIONAL'], values=v)
    hf = f * (L / D) * vel ** 2 / (2 * g)
    v.update(f=f, hf=hf)
    # Pressure budget, drop-leg surface (at P2, velocity ~ 0, z above the pump centreline) to the suction flange
    hydrostatic = rho2 * g * z            # gain
    friction = rho2 * g * hf              # loss
    velocity = rho2 * vel ** 2 / 2        # static pressure given up to accelerate to v
    Ps = P2 + hydrostatic - friction - velocity
    v.update(Ps=Ps)
    budget = dict(P2=P2, hydrostatic_gain=hydrostatic, friction_loss=friction, velocity_pressure=velocity, Ps=Ps)
    if Ps < psat2 * (1 - TOL_SAT):
        return dict(status='unsupported', unsupported='FLASH_PUMP_SUCTION', classification=CLASS['FLASH_PUMP_SUCTION'], values=v, pressure_budget=budget)
    # NPSH available at the flange: static head above vapour pressure plus velocity head (velocity head counted once)
    NPSHa = (Ps - psat2) / (rho2 * g) + vel ** 2 / (2 * g)
    # the same quantity written from the liquid surface; the two must agree if nothing is omitted or double-counted
    NPSHa_surface = (P2 - psat2) / (rho2 * g) + z - hf
    margin = NPSHa - NPSHr
    v.update(NPSHa=NPSHa, margin=margin)
    cls = CLASS['above'] if margin > caution else CLASS['caution'] if margin > 0 else CLASS['below']
    e_tol = 1e-9 * max(abs(Q), mdot * 1000.0)
    Q_streams = mdot * h1 - mdot * h2
    return dict(status='ok', unsupported=None, classification=cls, values=v, pressure_budget=budget,
                accounting_closure_m=abs(NPSHa - NPSHa_surface),
                balances=dict(mass_residual=0.0, energy_residual=abs(Q - Q_streams), energy_tolerance=e_tol))



points=json.loads((ROOT/'reference.json').read_text())['points']
assert len(points)==30
for p in points:
    r=solve(p['input'])
    assert r['status']==p['status'] and r['unsupported']==p['unsupported'],p['id']
    for k,v in p['values'].items():
        if isinstance(v,(float,int)):
            assert math.isclose(r['values'][k],v,rel_tol=1e-10,abs_tol=1e-10),(p['id'],k)
print('Replayed 30 reference cases. Numerical replay only.')
