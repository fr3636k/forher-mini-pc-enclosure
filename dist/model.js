import * as THREE from "three";

// V15 cardboard prototype. Geometry uses millimetres; the GLB export scales the root to metres.
// Outer size and the two 80 x 70 boards are the measured prototype values given by the user.
// Positions of the divider, the round hole and the mini PC are estimated from photos and video.
export const cardboard = {
  version: "15.0 cardboard prototype 190 x 140 x 70",
  outer: { length: 190, depth: 140, height: 70 },
  thickness: 3,
  holeBoard: { width: 80, height: 70, holeDiameter: 18, holeCenterFromLeft: 40 },
  divider: { depth: 80, height: 70, centerFromLeft: 55 },
  pc: { width: 124, height: 53.7, depth: 124 },
  doorMaxDegrees: 110,
};

const L = cardboard.outer.length,
  D = cardboard.outer.depth,
  H = cardboard.outer.height;
// Board thickness is chosen per build (the page lets the viewer try wood thicknesses);
// the outer size stays 190 x 140 x 70, so thicker boards shrink the inside.
let T = cardboard.thickness,
  INNER_H = H - 2 * T;
const X0 = -L / 2,
  X1 = L / 2,
  Z0 = -D / 2,
  Z1 = D / 2;

const mat = (color, roughness = 0.85, metalness = 0) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness });
const kraft = mat("#c89b63"),
  kraftInner = mat("#a8743c"),
  graphite = mat("#2f3439", 0.5),
  black = mat("#15181b", 0.55),
  steel = mat("#a2aaa5", 0.3, 0.7),
  usbBlue = mat("#3c7c94", 0.5),
  tape = mat("#d8c39a", 0.6);

function group(parent, name) {
  const g = new THREE.Group();
  g.name = name;
  parent?.add(g);
  return g;
}
function block(parent, name, w, h, d, x, y, z, material = kraft) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  m.name = name;
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true;
  parent.add(m);
  return m;
}
// Flat board in the XY plane with optional circular holes, extruded along Z.
function sheet(parent, name, w, h, holes = [], material = kraft) {
  const s = new THREE.Shape();
  s.moveTo(-w / 2, -h / 2);
  s.lineTo(w / 2, -h / 2);
  s.lineTo(w / 2, h / 2);
  s.lineTo(-w / 2, h / 2);
  s.closePath();
  for (const [x, y, r] of holes) {
    const p = new THREE.Path();
    p.absarc(x, y, r, 0, Math.PI * 2, true);
    s.holes.push(p);
  }
  const geo = new THREE.ExtrudeGeometry(s, { depth: T, steps: 1, bevelEnabled: false, curveSegments: 32 });
  geo.translate(0, 0, -T / 2);
  const m = new THREE.Mesh(geo, material);
  m.name = name;
  m.castShadow = m.receiveShadow = true;
  parent.add(m);
  return m;
}
function cable(parent, name, points, r, color) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
  const m = new THREE.Mesh(new THREE.TubeGeometry(curve, 64, r, 10, false), mat(color, 0.6));
  m.name = name;
  m.castShadow = true;
  parent.add(m);
  return m;
}
function arrow(parent, a, b, color = 0x7a2cb0) {
  a = new THREE.Vector3(...a);
  b = new THREE.Vector3(...b);
  const v = b.clone().sub(a),
    len = v.length();
  parent.add(
    new THREE.ArrowHelper(v.clone().normalize(), a, len, color, 6, 3),
    new THREE.ArrowHelper(v.clone().negate().normalize(), b, len, color, 6, 3),
  );
}

export function buildProducts(thickness = cardboard.thickness) {
  T = thickness;
  INNER_H = H - 2 * T;
  const root = group(null, "ForHer ultrasound recorder cardboard prototype V15");
  root.userData = {
    units: "millimetres before export",
    design: "V15 cardboard prototype: hinged front door, rear round-hole board, internal divider",
    outerMm: "190 x 140 x 70",
    holeBoardMm: "80 x 70",
    dividerMm: "80 x 70",
    positionsEstimatedFromPhotos: true,
    manufacturingReady: false,
  };
  const main = group(root, "Cardboard box 190L 140D 70H mm");

  const top = group(main, "A Top 190 x 140");
  block(top, "A top cardboard 190 x 140", L, T, D, 0, H - T / 2, 0);
  const bottom = group(main, "B Bottom 190 x 140");
  block(bottom, "B bottom cardboard 190 x 140", L, T, D, 0, T / 2, 0);
  const left = group(main, "C Left end 140 x 70");
  block(left, "C left end cardboard 140 x 70", T, INNER_H, D, X0 + T / 2, H / 2, 0);
  const right = group(main, "D Right end 140 x 70");
  block(right, "D right end cardboard 140 x 70", T, INNER_H, D, X1 - T / 2, H / 2, 0);

  // Front door: one long board hinged on the left vertical edge, swings outward to the left.
  const doorPivot = group(main, "E front door hinge - rotate local Y to open");
  doorPivot.position.set(X0 + T, 0, Z1);
  const door = group(doorPivot, "E Front door 190 x 70");
  const doorW = L - 2 * T;
  // Front hole lines up with the rear round hole (photo of the prototype, same centre and size).
  const frontHoleX = X0 + cardboard.holeBoard.holeCenterFromLeft - (X0 + T);
  const doorMesh = sheet(door, "E front door cardboard 190 x 70 with hole", doorW, INNER_H, [[frontHoleX - doorW / 2, 0, cardboard.holeBoard.holeDiameter / 2]]);
  doorMesh.position.set(doorW / 2, H / 2, -T / 2);
  block(door, "Door pull tab", 14, 22, 2, doorW - 12, H / 2, 1, tape);
  block(left, "Folded hinge tape", 4, INNER_H - 6, 10, X0 + 1, H / 2, Z1 - 3, tape);

  // Rear: 80 x 70 board with a round hole at the left end; the remaining rear stays open for ports.
  const hb = cardboard.holeBoard;
  const holeBoard = group(main, "F Rear round-hole board 80 x 70");
  const hbW = hb.width - T,
    hbCenterX = X0 + T + hbW / 2,
    holeX = X0 + hb.holeCenterFromLeft;
  const hbMesh = sheet(
    holeBoard,
    "F rear board with round cable hole",
    hbW,
    INNER_H,
    [[holeX - hbCenterX, 0, hb.holeDiameter / 2]],
  );
  hbMesh.position.set(hbCenterX, H / 2, Z0 + T / 2);

  // Divider: 80 x 70 board standing from the rear wall, leaving a gap toward the door.
  const dv = cardboard.divider;
  const divider = group(main, "G Internal divider 80 x 70");
  const dividerX = X0 + dv.centerFromLeft;
  block(divider, "G divider cardboard 80 x 70", T, INNER_H, dv.depth, dividerX, H / 2, Z0 + T + dv.depth / 2, kraftInner);

  // Mini PC reference (size from previous design, form illustrative).
  const equipment = group(main, "Internal equipment - illustrative");
  const pc = group(equipment, "Mini PC reference 124 x 124 x 53.7 mm");
  const pcX = X1 - T - 1 - cardboard.pc.width / 2,
    pcZ = Z0 + 2 + cardboard.pc.depth / 2,
    pcY = T + 2 + cardboard.pc.height / 2;
  block(pc, "Mini PC chassis", cardboard.pc.width, cardboard.pc.height, cardboard.pc.depth, pcX, pcY, pcZ, graphite);
  block(pc, "Mini PC top grille", cardboard.pc.width - 10, 0.8, cardboard.pc.depth - 30, pcX, pcY + cardboard.pc.height / 2 + 0.4, pcZ - 6, black);
  for (const dx of [-50, 50])
    for (const dz of [-50, 50]) block(pc, "Rubber foot", 10, 2, 10, pcX + dx, T + 1, pcZ + dz, black);
  const front = pcZ + cardboard.pc.depth / 2 + 0.6,
    rear = pcZ - cardboard.pc.depth / 2 - 0.6;
  for (const [dx, dy] of [[-44, -6], [-44, 6]]) {
    block(pc, "Front USB-A", 12, 5, 1.4, pcX + dx, pcY + dy, front, black);
    block(pc, "Front USB insert", 8, 1.6, 1.6, pcX + dx, pcY + dy, front + 0.2, usbBlue);
  }
  block(pc, "Front USB-C", 9, 3.2, 1.4, pcX - 18, pcY, front, black);
  const power = new THREE.Mesh(new THREE.CylinderGeometry(4.5, 4.5, 1.4, 24), steel);
  power.name = "Power button";
  power.rotation.x = Math.PI / 2;
  power.position.set(pcX + 46, pcY, front);
  pc.add(power);
  // Rear ports face the open part of the rear wall. DC sits at the hole-board end of the
  // opening (the right side when seen from behind), as requested by the user.
  const portSpots = {};
  const ports = [
    ["hdmi", "Rear HDMI out - unused", -20, 8, 15, 5],
    ["dp", "Rear DisplayPort - unused", -20, -8, 15, 6],
    ["lan1", "Rear LAN 1 - network", 0, 2, 13, 11],
    ["lan2", "Rear LAN 2 - spare", 16, 2, 13, 11],
    ["usb1", "Rear USB-A 1 - card reader", 34, 7, 12, 5],
    ["usb2", "Rear USB-A 2 - capture device", 34, -4, 12, 5],
  ];
  for (const [id, name, dx, dy, w, h] of ports) {
    block(pc, name, w, h, 1.4, pcX + dx, pcY + dy, rear, black);
    portSpots[id] = [pcX + dx, pcY + dy, rear];
  }
  const dc = new THREE.Mesh(new THREE.CylinderGeometry(3, 3, 1.4, 20), steel);
  dc.name = "Rear DC in";
  dc.rotation.x = Math.PI / 2;
  // DC must sit inside the rear opening, just right of the hole board (pcX - 36 is x = -7).
  dc.position.set(pcX - 36, pcY + 5, rear);
  pc.add(dc);
  portSpots.dc = [pcX - 36, pcY + 5, rear];
  portSpots.frontUsb = [pcX - 44, pcY + 6, front];
  portSpots.power = [pcX + 46, pcY, front];
  const led = new THREE.Mesh(new THREE.CircleGeometry(1.2, 12), mat("#7fd0ff", 0.3));
  led.name = "Power LED";
  led.position.set(pcX + 34, pcY, front + 0.8);
  pc.add(led);

  // Capture device in the small left compartment (size from the previous design: 45W 90D 20H).
  const capture = group(equipment, "USB capture device 44W 90D 18H mm - size assumption");
  const capX = (X0 + T + dividerX - T / 2) / 2,
    capY = T + 1 + 9,
    capZ = 3;
  block(capture, "Capture device body", 44, 18, 90, capX, capY, capZ, black);
  block(capture, "Capture label strip", 30, 0.6, 20, capX, capY + 9.3, capZ + 10, mat("#3e7ed4", 0.5));
  const capRear = capZ - 45,
    capFront = capZ + 45;

  // Cables. Colours match the previous design: blue video, teal card reader, orange power.
  const routes = {
    video: group(root, "Video route - ultrasound HDMI to capture, capture USB to PC"),
    reader: group(root, "Card reader USB route"),
    power: group(root, "Power route - adapter DC to PC"),
    network: group(root, "Network route - wall jack to PC LAN"),
  };
  const VIDEO = "#3e7ed4",
    READER = "#22988b",
    POWER = "#cc8b32",
    NETWORK = "#8a5ad6";
  const holeY = H / 2;
  // Each route has the part inside/at the box plus a short "lead" outside it. The lead is
  // hidden in the ultrasound scene, where site-view.js draws the full cable to the machine.
  const lead = (m) => ((m.userData.lead = true), m);
  // Capture faces USB to the rear and HDMI IN to the front (user's prototype):
  // PC rear USB -> rear round hole -> capture USB; ultrasound HDMI -> front door hole -> capture HDMI IN.
  const [u2x, u2y] = portSpots.usb2;
  block(routes.video, "Capture USB plug", 10, 5, 7, capX, capY, capRear - 3.5, mat(VIDEO, 0.5));
  block(routes.video, "Capture USB plug at PC rear", 12, 5, 8, u2x, u2y, rear - 4, mat(VIDEO, 0.5));
  cable(routes.video, "USB - capture through rear hole to PC rear USB", [
    [capX, capY, capRear - 7],
    [capX + 2, capY + 6, capRear - 14],
    [holeX - 2, holeY - 6, -62],
    [holeX, holeY, -68.5],
    [holeX, holeY, -76],
    [holeX + 14, holeY - 6, -88],
    [(holeX + u2x) / 2, u2y, -94],
    [u2x, u2y, rear - 16],
    [u2x, u2y, rear - 8],
  ], 2, VIDEO);
  block(routes.video, "HDMI plug at capture input", 15, 7, 9, capX, capY, capFront + 4.5, mat(VIDEO, 0.5));
  cable(routes.video, "HDMI - capture input to front door hole", [
    [capX, capY, capFront + 9],
    [capX + 2, capY + 6, capFront + 13],
    [holeX - 2, holeY - 5, Z1 - 7],
    [holeX, holeY, Z1 - 1.5],
    [holeX, holeY, Z1 + 6],
  ], 3, VIDEO);
  lead(cable(routes.video, "HDMI lead from ultrasound", [[holeX, holeY, Z1 + 5], [holeX, holeY, Z1 + 40], [holeX - 10, holeY - 6, Z1 + 80]], 3, VIDEO));
  // Card reader USB -> rear opening -> PC rear USB.
  const [u1x, u1y] = portSpots.usb1;
  block(routes.reader, "Reader USB plug at PC rear", 12, 5, 8, u1x, u1y, rear - 4, mat(READER, 0.5));
  lead(cable(routes.reader, "USB lead from card reader", [[u1x + 10, u1y - 10, -150], [u1x + 3, u1y, -105], [u1x, u1y, rear - 7]], 2.2, READER));
  // Adapter DC -> PC DC in.
  const [dcx, dcy] = portSpots.dc;
  const dcPlug = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.2, 10, 16), mat(POWER, 0.5));
  dcPlug.name = "DC plug at PC rear";
  dcPlug.rotation.x = Math.PI / 2;
  dcPlug.position.set(dcx, dcy, rear - 5);
  routes.power.add(dcPlug);
  lead(cable(routes.power, "DC lead from adapter", [[dcx + 6, dcy - 20, -150], [dcx + 2, dcy, -105], [dcx, dcy, rear - 9]], 2.2, POWER));
  // Network: wall jack -> PC rear LAN 1.
  const [lx, ly] = portSpots.lan1;
  block(routes.network, "Network plug at PC rear", 12, 10, 12, lx, ly, rear - 6, mat(NETWORK, 0.5));
  lead(cable(routes.network, "Network lead from wall jack", [[lx - 4, ly - 14, -150], [lx - 1, ly, -105], [lx, ly, rear - 12]], 2.4, NETWORK));
  // Where the external cables meet the box (box-local mm), used by site-view.js.
  const anchors = {
    hdmi: [holeX, holeY, Z1 + 5],
    reader: [u1x, u1y, rear - 7],
    dc: [dcx, dcy, rear - 9],
    network: [lx, ly, rear - 12],
  };
  const spots = { ...portSpots, hole: [holeX, holeY, Z0], frontHole: [holeX, holeY, Z1], capture: [capX, capY + 9, capZ] };

  // Dimension arrows for the overview.
  const dims = group(root, "Dimension guides - not part of the box");
  arrow(dims, [X0, 0, Z1 + 22], [X1, 0, Z1 + 22]);
  arrow(dims, [X1 + 22, 0, Z0], [X1 + 22, 0, Z1]);
  arrow(dims, [X0 - 16, 0, Z1], [X0 - 16, H, Z1]);
  dims.visible = false;

  const boards = { A: top, B: bottom, C: left, D: right, E: door, F: holeBoard, G: divider };
  let routeFilter = "all",
    showCables = true;
  function applyRoutes() {
    for (const [k, g] of Object.entries(routes)) g.visible = showCables && (routeFilter === "all" || routeFilter === k);
  }
  function setRoute(r) {
    routeFilter = r;
    applyRoutes();
  }
  // See-through cardboard for the wiring view.
  const boxMaterials = [kraft, kraftInner, tape];
  function setXray(on) {
    for (const m of boxMaterials) {
      m.transparent = on;
      m.opacity = on ? 0.28 : 1;
      m.depthWrite = !on;
      m.needsUpdate = true;
    }
  }
  let explodeValue = 0,
    doorAngle = 0;
  function setExplode(v) {
    explodeValue = v;
    top.position.y = v * 90;
    bottom.position.y = -v * 45;
    left.position.x = -v * 95;
    right.position.x = v * 95;
    doorPivot.position.z = Z1 + v * 110;
    holeBoard.position.z = -v * 95;
    divider.position.set(v * 30, v * 50, -v * 190);
    equipment.visible = v === 0;
    showCables = v === 0;
    applyRoutes();
  }
  function setDoor(degrees) {
    doorAngle = Math.min(cardboard.doorMaxDegrees, Math.max(0, degrees));
    doorPivot.rotation.y = -THREE.MathUtils.degToRad(doorAngle);
  }
  function selectBoard(id) {
    Object.entries(boards).forEach(([key, g]) =>
      g.traverse((o) => {
        if (!o.isMesh || !o.material?.isMeshStandardMaterial) return;
        if (!o.userData.originalMaterial) o.userData.originalMaterial = o.material;
        if (o.material !== o.userData.originalMaterial) o.material.dispose();
        o.material = o.userData.originalMaterial;
        if (key === id) {
          o.material = o.material.clone();
          o.material.emissive.set("#7a2cb0");
          o.material.emissiveIntensity = 0.3;
        }
      }),
    );
  }
  function setDimensions(visible) {
    dims.visible = visible;
  }
  setExplode(0);
  setDoor(0);
  return {
    root,
    main,
    boards,
    door,
    doorPivot,
    holeBoard,
    divider,
    pc,
    equipment,
    dims,
    capture,
    routes,
    anchors,
    spots,
    setRoute,
    setXray,
    setExplode,
    setDoor,
    selectBoard,
    setDimensions,
    getExplode: () => explodeValue,
    getDoor: () => doorAngle,
  };
}
