// HCIRN Colorblind Simulation Algorithm
// Based on the work of Matthew Wickline and the Human-Computer Interaction Resource Network
// Copyright (c) 2000-2001 by Matthew Wickline and HCIRN
// Used with permission for non-commercial use

const rBlind = {
    protan: { cpu: 0.735, cpv: 0.265, am: 1.273463, ayi: -0.073894 },
    deutan: { cpu: 1.14, cpv: -0.14, am: 0.968437, ayi: 0.003331 },
    tritan: { cpu: 0.171, cpv: -0.003, am: 0.062921, ayi: 0.292119 }
};

// Precompute gamma lookup table for performance
const powGammaLookup = (() => {
    const lookup = new Array(256);
    for (let i = 0; i < 256; i++) {
        lookup[i] = Math.pow(i / 255, 2.2);
    }
    return lookup;
})();

function blindMK(rgb, type) {
    const gamma = 2.2;
    const wx = 0.312713;
    const wy = 0.329016;
    const wz = 0.358271;

    const b = rgb[2];
    const g = rgb[1];
    const r = rgb[0];

    const cr = powGammaLookup[Math.round(r)];
    const cg = powGammaLookup[Math.round(g)];
    const cb = powGammaLookup[Math.round(b)];

    // RGB to XYZ conversion
    const cx = 0.430574 * cr + 0.341550 * cg + 0.178325 * cb;
    const cy = 0.222015 * cr + 0.706655 * cg + 0.071330 * cb;
    const cz = 0.020183 * cr + 0.129553 * cg + 0.939180 * cb;

    const sum_xyz = cx + cy + cz;
    let cu = 0;
    let cv = 0;

    if (sum_xyz !== 0) {
        cu = cx / sum_xyz;
        cv = cy / sum_xyz;
    }

    const nx = wx * cy / wy;
    const nz = wz * cy / wy;

    let clm;
    const dy = 0;

    if (cu < rBlind[type].cpu) {
        clm = (rBlind[type].cpv - cv) / (rBlind[type].cpu - cu);
    } else {
        clm = (cv - rBlind[type].cpv) / (cu - rBlind[type].cpu);
    }

    const clyi = cv - cu * clm;
    const du = (rBlind[type].ayi - clyi) / (clm - rBlind[type].am);
    const dv = clm * du + clyi;

    const sx = du * cy / dv;
    const sy = cy;
    const sz = (1 - (du + dv)) * cy / dv;

    // XYZ to RGB conversion
    let sr = 3.063218 * sx - 1.393325 * sy - 0.475802 * sz;
    let sg = -0.969243 * sx + 1.875966 * sy + 0.041555 * sz;
    let sb = 0.067871 * sx - 0.228834 * sy + 1.069251 * sz;

    const dx = nx - sx;
    const dz = nz - sz;

    const dr = 3.063218 * dx - 1.393325 * dy - 0.475802 * dz;
    const dg = -0.969243 * dx + 1.875966 * dy + 0.041555 * dz;
    const db = 0.067871 * dx - 0.228834 * dy + 1.069251 * dz;

    const adjr = dr ? ((sr < 0 ? 0 : 1) - sr) / dr : 0;
    const adjg = dg ? ((sg < 0 ? 0 : 1) - sg) / dg : 0;
    const adjb = db ? ((sb < 0 ? 0 : 1) - sb) / db : 0;

    const adjust = Math.max(
        adjr > 1 || adjr < 0 ? 0 : adjr,
        adjg > 1 || adjg < 0 ? 0 : adjg,
        adjb > 1 || adjb < 0 ? 0 : adjb
    );

    sr = sr + adjust * dr;
    sg = sg + adjust * dg;
    sb = sb + adjust * db;

    return [inversePow(sr), inversePow(sg), inversePow(sb)];
}

function inversePow(v) {
    return 255 * (v <= 0 ? 0 : v >= 1 ? 1 : Math.pow(v, 1 / 2.2));
}

function anomylize(a, b) {
    const v = 1.75;
    const d = v + 1;

    return [
        (v * b[0] + a[0]) / d,
        (v * b[1] + a[1]) / d,
        (v * b[2] + a[2]) / d
    ];
}

function monochrome(r) {
    const z = Math.round(r[0] * 0.299 + r[1] * 0.587 + r[2] * 0.114);
    return [z, z, z];
}

const fBlind = {
    Normal: (v) => v,
    Protanopia: (v) => blindMK(v, 'protan'),
    Protanomaly: (v) => anomylize(v, blindMK(v, 'protan')),
    Deuteranopia: (v) => blindMK(v, 'deutan'),
    Deuteranomaly: (v) => anomylize(v, blindMK(v, 'deutan')),
    Tritanopia: (v) => blindMK(v, 'tritan'),
    Tritanomaly: (v) => anomylize(v, blindMK(v, 'tritan')),
    Achromatopsia: (v) => monochrome(v),
    Achromatomaly: (v) => anomylize(v, monochrome(v))
};

if (typeof window !== 'undefined') {
    window.fBlind = fBlind;
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { fBlind };
}
