// ═══════════════════════════════════════════════════════
//  SOLAR_OPTIX — Three.js Dynamic House Builder
//  Fully parametric: every input drives the geometry.
// ═══════════════════════════════════════════════════════

import * as THREE from 'three'

// ── Material Factory ────────────────────────────────────
function createMaterials() {
  return {
    concrete: new THREE.MeshStandardMaterial({ color: 0xb0b4b8, roughness: 0.70, metalness: 0.05 }),
    slab:     new THREE.MeshStandardMaterial({ color: 0x606468, roughness: 0.80 }),
    glass:    new THREE.MeshPhysicalMaterial({
      color: 0xcceeee, transmission: 0.80, transparent: true,
      opacity: 0.40, roughness: 0.0, metalness: 0.05,
    }),
    warm:  new THREE.MeshStandardMaterial({ color: 0xffdd88, emissive: 0xffaa22, emissiveIntensity: 0.9, transparent: true, opacity: 0.45 }),
    cool:  new THREE.MeshStandardMaterial({ color: 0xaaddff, emissive: 0x88ccff, emissiveIntensity: 0.6, transparent: true, opacity: 0.35 }),
    steel: new THREE.MeshStandardMaterial({ color: 0x888c90, metalness: 0.80, roughness: 0.25 }),
    garage: new THREE.MeshStandardMaterial({ color: 0x5a5e62, roughness: 0.85 }),
    railing: new THREE.MeshStandardMaterial({ color: 0x909498, metalness: 0.85, roughness: 0.20 }),
    solar:   new THREE.MeshStandardMaterial({ color: 0x1a2530, emissive: 0x00e8d5, emissiveIntensity: 0.9, metalness: 0.3, roughness: 0.1 }),
    solarLine: new THREE.LineBasicMaterial({ color: 0x00e8d5, transparent: true, opacity: 1.0 }),
    ground: new THREE.MeshStandardMaterial({ color: 0x3a3e42, roughness: 0.90 }),
    car:    new THREE.MeshStandardMaterial({ color: 0x606468, metalness: 0.85, roughness: 0.20 }),
    carGlass: new THREE.MeshPhysicalMaterial({ color: 0xaaccdd, transmission: 0.65, transparent: true, opacity: 0.50 }),
    wheel: new THREE.MeshStandardMaterial({ color: 0x303438, roughness: 0.80 }),
    rim:   new THREE.MeshStandardMaterial({ color: 0x909498, metalness: 0.90, roughness: 0.15 }),
    tank:  new THREE.MeshStandardMaterial({ color: 0x707478, metalness: 0.50, roughness: 0.40 }),
    tree:  new THREE.MeshLambertMaterial({ color: 0x555850 }),
    leaf:  new THREE.MeshLambertMaterial({ color: 0x607060 }),
    axis: {
      x: new THREE.LineBasicMaterial({ color: 0xff3355, transparent: true, opacity: 0.80 }),
      y: new THREE.LineBasicMaterial({ color: 0x44ff66, transparent: true, opacity: 0.80 }),
      z: new THREE.LineBasicMaterial({ color: 0x4466ff, transparent: true, opacity: 0.80 }),
    },
  }
}

// ── Mesh Helper ─────────────────────────────────────────
function addMesh(scene, geo, mat, px = 0, py = 0, pz = 0, rx = 0, ry = 0, rz = 0) {
  const m = new THREE.Mesh(geo, mat)
  m.position.set(px, py, pz)
  m.rotation.set(rx, ry, rz)
  m.castShadow   = true
  m.receiveShadow = true
  scene.add(m)
  return m
}

// ── Line Helper ─────────────────────────────────────────
function addLine(scene, points, mat) {
  const geo = new THREE.BufferGeometry().setFromPoints(
    points.map(([x, y, z]) => new THREE.Vector3(x, y, z))
  )
  scene.add(new THREE.Line(geo, mat))
}

// ── Main Build Function ─────────────────────────────────
export function buildHouse(scene, house, panels) {
  const MAT = createMaterials()
  const {
    length: L,
    width: W,
    floorHeight: FH,
    floors: FLOORS,
    bedrooms,
    bathrooms,
    kitchens,
    livingRooms,
    hasGarage,
    garageWidth: GW,
    balconies,
    hasStudy,
  } = house

  const TOTAL_H = FH * FLOORS

  // ── GROUND ───────────────────────────────────────────
  addMesh(scene, new THREE.PlaneGeometry(80, 80), MAT.ground, 0, 0, 0, -Math.PI / 2)
  const grid = new THREE.GridHelper(60, 30, 0x4a5055, 0x3a3e42)
  grid.position.y = 0.004
  scene.add(grid)

  // Driveway slab
  if (hasGarage) {
    addMesh(scene, new THREE.BoxGeometry(GW + 1.8, 0.04, 6), MAT.slab,
      -L / 2 + GW / 2 + 0.25, 0.02, W / 2 + 3.1)
  }

  // ── FLOORS ───────────────────────────────────────────
  for (let f = 0; f < FLOORS; f++) {
    const baseY = f * FH
    const midY  = baseY + FH * 0.5
    const isGF  = f === 0
    const isTop = f === FLOORS - 1

    // Base slab (ground only)
    if (isGF) addMesh(scene, new THREE.BoxGeometry(L, 0.18, W), MAT.slab, 0, 0.09, 0)

    // Main wall box for this floor
    addMesh(scene, new THREE.BoxGeometry(L, FH, W), MAT.concrete, 0, baseY + FH / 2, 0)

    // Floor boundary slab
    addMesh(scene, new THREE.BoxGeometry(L + 0.3, 0.22, W + 0.2), MAT.slab, 0, baseY + FH + 0.11, 0)

    // ── FRONT FACE (z = +W/2) ────────────────────────
    // Ground floor: large living-room glass
    if (isGF && livingRooms > 0) {
      const gW2 = Math.min(L * 0.52, 6.5)
      const gX  = hasGarage ? L * 0.18 : L * 0.05
      addMesh(scene, new THREE.BoxGeometry(gW2, FH * 0.70, 0.10), MAT.glass, gX, midY, W / 2 + 0.05)
      addMesh(scene, new THREE.BoxGeometry(gW2 - 0.2, FH * 0.67, 0.06), MAT.warm, gX, midY, W / 2 + 0.02)
      ;[-1, 1].forEach(s =>
        addMesh(scene, new THREE.BoxGeometry(0.12, FH * 0.74, 0.20), MAT.steel,
          gX + s * (gW2 / 2 + 0.1), midY, W / 2)
      )
    }

    // Ground floor: entrance door
    if (isGF) {
      const dX = hasGarage ? L * 0.28 : 0
      addMesh(scene, new THREE.BoxGeometry(1.1, FH * 0.58, 0.10), MAT.steel, dX, baseY + FH * 0.29, W / 2 + 0.06)
      addMesh(scene, new THREE.BoxGeometry(0.9, FH * 0.22, 0.08), MAT.cool,  dX, baseY + FH * 0.49, W / 2 + 0.04)
      // Door canopy
      addMesh(scene, new THREE.BoxGeometry(2.2, 0.10, 0.80), MAT.slab, dX, baseY + FH * 0.61, W / 2 + 0.36)
    }

    // Upper floors: bedroom windows on front
    if (!isGF) {
      const bedsPerFloor = Math.max(1, Math.ceil(bedrooms / Math.max(FLOORS - 1, 1)))
      const showBeds     = Math.min(bedsPerFloor, Math.floor(L / 2.2))
      const spacing      = L / (showBeds + 1)
      for (let b = 0; b < showBeds; b++) {
        const wx = -L / 2 + spacing * (b + 1)
        addMesh(scene, new THREE.BoxGeometry(1.3, FH * 0.44, 0.10), MAT.glass, wx, midY + FH * 0.04, W / 2 + 0.05)
        addMesh(scene, new THREE.BoxGeometry(1.1, FH * 0.41, 0.06), MAT.warm,  wx, midY + FH * 0.04, W / 2 + 0.02)
        // Window sill ledge
        addMesh(scene, new THREE.BoxGeometry(1.5, 0.06, 0.20), MAT.steel, wx, midY - FH * 0.18, W / 2 + 0.08)
      }
    }

    // Study window — top floor, left side wall
    if (hasStudy && isTop) {
      addMesh(scene, new THREE.BoxGeometry(0.08, FH * 0.32, 1.1), MAT.glass, -L / 2 - 0.05, midY + FH * 0.06, W * 0.15)
      addMesh(scene, new THREE.BoxGeometry(0.06, FH * 0.28, 0.9), MAT.cool,  -L / 2 - 0.02, midY + FH * 0.06, W * 0.15)
    }

    // ── BACK FACE (z = -W/2): bathroom windows ────────
    const bathPerFloor = Math.max(1, Math.ceil(bathrooms / FLOORS))
    const showBath     = Math.min(bathPerFloor, Math.floor(L / 2))
    const bSpacing     = L / (showBath + 1)
    for (let b = 0; b < showBath; b++) {
      const bx = -L / 2 + bSpacing * (b + 1)
      addMesh(scene, new THREE.BoxGeometry(0.65, FH * 0.25, 0.10), MAT.glass, bx, midY + FH * 0.18, -W / 2 - 0.05)
      addMesh(scene, new THREE.BoxGeometry(0.58, FH * 0.22, 0.06), MAT.cool,  bx, midY + FH * 0.18, -W / 2 - 0.02)
    }

    // ── RIGHT SIDE (x = +L/2): kitchen window on GF ───
    if (isGF && kitchens > 0) {
      addMesh(scene, new THREE.BoxGeometry(0.08, FH * 0.32, 1.5), MAT.glass, L / 2 + 0.05, midY + FH * 0.08, -W * 0.18)
      addMesh(scene, new THREE.BoxGeometry(0.06, FH * 0.28, 1.3), MAT.warm,  L / 2 + 0.02, midY + FH * 0.08, -W * 0.18)
    }

    // ── GARAGE — ground floor left wing ───────────────
    if (isGF && hasGarage) {
      const gx = -L / 2 + GW / 2
      addMesh(scene, new THREE.BoxGeometry(GW, FH * 0.78, W * 0.48), MAT.garage,
        gx, baseY + FH * 0.39, W * 0.26)
      // Garage door
      addMesh(scene, new THREE.BoxGeometry(GW - 0.3, FH * 0.58, 0.12), MAT.steel,
        gx, baseY + FH * 0.30, W / 2 + 0.07)
      // Door panel seam lines
      for (let p = 1; p < 4; p++) {
        addLine(scene, [
          [gx - GW / 2 + 0.2, baseY + FH * 0.085 * p, W / 2 + 0.14],
          [gx + GW / 2 - 0.2, baseY + FH * 0.085 * p, W / 2 + 0.14],
        ], new THREE.LineBasicMaterial({ color: 0x808488, transparent: true, opacity: 0.7 }))
      }
    }

    // ── BALCONIES — upper floors ───────────────────────
    if (f > 0 && balconies > 0) {
      const bCount = Math.min(balconies, 2)
      for (let bi = 0; bi < bCount; bi++) {
        const side  = bi === 0 ? 1 : -1
        const balZ  = side * (W / 2 + 0.85)
        const balW2 = Math.min(3.0, L * 0.34)
        const balX  = side === 1 ? L * 0.06 : -L * 0.07
        // Floor slab
        addMesh(scene, new THREE.BoxGeometry(balW2 + 0.2, 0.14, 1.75), MAT.slab,     balX, baseY + 0.07, balZ)
        // Glass front railing
        addMesh(scene, new THREE.BoxGeometry(balW2 + 0.2, 0.90, 0.05), MAT.glass,    balX, baseY + 0.52, balZ + side * 0.88)
        // Side rails
        addMesh(scene, new THREE.BoxGeometry(0.05, 0.88, 1.75), MAT.railing, balX - balW2 / 2 - 0.1, baseY + 0.51, balZ)
        addMesh(scene, new THREE.BoxGeometry(0.05, 0.88, 1.75), MAT.railing, balX + balW2 / 2 + 0.1, baseY + 0.51, balZ)
        // Balcony door in wall
        addMesh(scene, new THREE.BoxGeometry(balW2 - 0.1, FH * 0.65, 0.10), MAT.glass, balX, midY, side * W / 2 + side * 0.05)
        addMesh(scene, new THREE.BoxGeometry(balW2 - 0.3, FH * 0.61, 0.06), MAT.warm,  balX, midY, side * W / 2 + side * 0.02)
      }
    }

    // ── VERTICAL STEEL FINS on front facade ───────────
    const fins = Math.min(5, Math.ceil(L / 2.5))
    for (let fi = 0; fi < fins; fi++) {
      const fx = -L / 2 + (fi + 1) * (L / (fins + 1))
      addMesh(scene, new THREE.BoxGeometry(0.10, FH, 0.18), MAT.steel, fx, midY, W / 2 + 0.12)
    }
  }

  // ── ROOF SLAB & PARAPET ──────────────────────────────
  addMesh(scene, new THREE.BoxGeometry(L + 0.3, 0.28, W + 0.2), MAT.slab, 0, TOTAL_H + 0.14, 0)
  addMesh(scene, new THREE.BoxGeometry(L + 0.3, 0.55, 0.18),  MAT.slab, 0, TOTAL_H + 0.55,  W / 2 + 0.10)
  addMesh(scene, new THREE.BoxGeometry(L + 0.3, 0.55, 0.18),  MAT.slab, 0, TOTAL_H + 0.55, -W / 2 - 0.10)
  addMesh(scene, new THREE.BoxGeometry(0.18, 0.55, W + 0.56), MAT.slab,  L / 2 + 0.15, TOTAL_H + 0.55, 0)
  addMesh(scene, new THREE.BoxGeometry(0.18, 0.55, W + 0.56), MAT.slab, -L / 2 - 0.15, TOTAL_H + 0.55, 0)

  // ── WATER TANK ───────────────────────────────────────
  addMesh(scene, new THREE.CylinderGeometry(0.55, 0.55, 1.10, 10), MAT.tank,  -L * 0.36, TOTAL_H + 1.00, -W * 0.30)
  addMesh(scene, new THREE.CylinderGeometry(0.12, 0.12, 0.50, 6),  MAT.steel, -L * 0.36, TOTAL_H + 1.75, -W * 0.30)

  // ── SOLAR PANELS ─────────────────────────────────────
  const pCount = Math.max(1, Math.min(panels, 24))
  const pCols  = Math.ceil(Math.sqrt(pCount * (L / W)))
  const pRows  = Math.ceil(pCount / pCols)
  const pw     = (L * 0.76) / pCols
  const ph     = (W * 0.70) / pRows

  for (let r = 0; r < pRows; r++) {
    for (let c = 0; c < pCols; c++) {
      if (r * pCols + c >= pCount) break
      const px = -L * 0.36 + (c + 0.5) * pw
      const pz = -W * 0.32 + (r + 0.5) * ph
      const py = TOTAL_H + 0.32
      addMesh(scene, new THREE.BoxGeometry(pw * 0.88, 0.045, ph * 0.88), MAT.solar, px, py, pz, -0.16)
      // Cell outline
      addLine(scene, [
        [px - pw * 0.43, py + 0.05, pz - ph * 0.43],
        [px + pw * 0.43, py + 0.05, pz - ph * 0.43],
        [px + pw * 0.43, py + 0.05, pz + ph * 0.43],
        [px - pw * 0.43, py + 0.05, pz + ph * 0.43],
        [px - pw * 0.43, py + 0.05, pz - ph * 0.43],
      ], MAT.solarLine)
      addLine(scene, [[px, py + 0.05, pz - ph * 0.43], [px, py + 0.05, pz + ph * 0.43]], MAT.solarLine)
      addLine(scene, [[px - pw * 0.43, py + 0.05, pz], [px + pw * 0.43, py + 0.05, pz]], MAT.solarLine)
      // Glow every 3rd panel
      if ((r * pCols + c) % 3 === 0) {
        const g = new THREE.PointLight(0x00c8d5, 0.28, 2.5)
        g.position.set(px, py + 0.4, pz)
        scene.add(g)
      }
    }
  }

  // ── EV CAR ───────────────────────────────────────────
  if (hasGarage) {
    const cx = -L / 2 + GW / 2
    const cz = W / 2 + 2.8
    addMesh(scene, new THREE.BoxGeometry(3.5, 0.72, 1.55), MAT.car,      cx,        0.46, cz)
    addMesh(scene, new THREE.BoxGeometry(1.95, 0.58, 1.45), MAT.carGlass, cx - 0.08, 0.95, cz)
    addMesh(scene, new THREE.BoxGeometry(3.5, 0.30, 0.18),  MAT.car,      cx,        0.30, cz + 0.72)
    addMesh(scene, new THREE.BoxGeometry(3.5, 0.30, 0.18),  MAT.car,      cx,        0.30, cz - 0.72)
    const wPositions = [
      [-1.15, cz + 0.68],
      [ 1.15, cz + 0.68],
      [-1.15, cz - 0.68],
      [ 1.15, cz - 0.68],
    ]
    wPositions.forEach(([wx, wz]) => {
      addMesh(scene, new THREE.CylinderGeometry(0.31, 0.31, 0.20, 12), MAT.wheel, cx + wx, 0.31, wz, 0, 0, Math.PI / 2)
      addMesh(scene, new THREE.CylinderGeometry(0.17, 0.17, 0.22,  8), MAT.rim,   cx + wx, 0.31, wz, 0, 0, Math.PI / 2)
    })
    // EV Charger post
    const chX = cx - GW / 2 - 0.55
    addMesh(scene, new THREE.BoxGeometry(0.14, 1.30, 0.14), MAT.steel, chX, 0.65, W / 2 + 0.45)
    addMesh(scene, new THREE.BoxGeometry(0.28, 0.40, 0.10), MAT.solar, chX, 1.25, W / 2 + 0.50)
    const evG = new THREE.PointLight(0x00e8d5, 0.45, 3.5)
    evG.position.set(chX, 1.30, W / 2 + 0.45)
    scene.add(evG)
  }

  // ── TREES ────────────────────────────────────────────
  const treePositions = [[L * 1.55, W * 1.0], [L * 0.9, -W * 1.35], [-L * 1.3, -W * 0.8]]
  treePositions.forEach(([tx, tz]) => {
    addMesh(scene, new THREE.CylinderGeometry(0.10, 0.15, 1.1, 6), MAT.tree, tx, 0.55, tz)
    addMesh(scene, new THREE.ConeGeometry(0.70, 1.8, 6), MAT.leaf, tx, 1.80, tz)
  })

  // ── WORLD AXIS INDICATOR ─────────────────────────────
  const ao = [-L * 0.9, 0.06, -W * 0.9]
  addLine(scene, [[ao[0], ao[1], ao[2]], [ao[0] + 2.2, ao[1], ao[2]]], MAT.axis.x)
  addLine(scene, [[ao[0], ao[1], ao[2]], [ao[0], ao[1] + 2.2, ao[2]]], MAT.axis.y)
  addLine(scene, [[ao[0], ao[1], ao[2]], [ao[0], ao[1], ao[2] + 2.2]], MAT.axis.z)
}
