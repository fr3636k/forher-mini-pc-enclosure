import * as THREE from "three";
import { buildUltrasoundCart } from "./cart-view.js";

// The cardboard box beside the ultrasound machine (machine on the box's right), with the
// three cables drawn from the real sources. Millimetres; machine shape and placement are
// photo-informed from the previous design, not surveyed.
export const placement = {
  // Same left-of-machine spot as the previous wooden box; how it is held is still open.
  box: [-407, 650, -260],
  // Rear of the box (round hole and PC ports) faces the machine, the door faces outward.
  rotationY: -Math.PI / 2,
  ultrasoundHdmiOut: [-311, 759.5, -70],
  // Card reader sits on top of the machine: front-left corner of the operation deck (deck-local mm).
  readerOnDeck: [-262, 43, 150],
  adapter: [-450, 18, -250],
  outlet: [-600, 20, -430],
  // Wall network jack, position illustrative (no wall surveyed).
  networkJack: [-560, 320, -470],
};
const COLORS = { video: "#3e7ed4", reader: "#22988b", power: "#cc8b32", network: "#8a5ad6" };
const mat = (color, roughness = 0.6) => new THREE.MeshStandardMaterial({ color, roughness });

function block(parent, name, size, pos, material) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(...size), material);
  m.name = name;
  m.position.set(...pos);
  m.castShadow = m.receiveShadow = true;
  parent.add(m);
  return m;
}
function cable(parent, name, points, r, color) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
  const m = new THREE.Mesh(new THREE.TubeGeometry(curve, 80, r, 10, false), mat(color));
  m.name = name;
  m.castShadow = true;
  parent.add(m);
  return m;
}

export function buildSite(product) {
  const root = new THREE.Group();
  root.name = "Ultrasound machine with cardboard box and cables";
  const cart = buildUltrasoundCart();
  root.add(cart);
  cart.updateMatrixWorld(true);
  const deck = cart.getObjectByName("Photo-reference sloping operation deck");

  const holder = new THREE.Group();
  holder.name = "Cardboard box at the left of the machine";
  holder.position.set(...placement.box);
  holder.rotation.y = placement.rotationY;
  root.add(holder);
  holder.add(product.main.clone(true));
  holder.updateMatrixWorld(true);
  const world = (p) => holder.localToWorld(new THREE.Vector3(...p)).toArray();

  const routes = {};
  for (const key of ["video", "reader", "power", "network"]) {
    routes[key] = new THREE.Group();
    routes[key].name = `${key} route`;
    root.add(routes[key]);
    // In-box part of the route (plugs, internal cables); the short stand-alone leads are replaced below.
    const inBox = product.routes[key].clone(true);
    inBox.visible = true;
    inBox.traverse((o) => o.userData.lead && (o.visible = false));
    const wrap = new THREE.Group();
    wrap.position.copy(holder.position);
    wrap.rotation.copy(holder.rotation);
    wrap.add(inBox);
    routes[key].add(wrap);
  }
  const A = product.anchors,
    hdmi = world(A.hdmi),
    usb = world(A.reader),
    dc = world(A.dc),
    lan = world(A.network);
  const [ux, uy, uz] = placement.ultrasoundHdmiOut;

  // Video: ultrasound HDMI OUT -> around the D end of the box -> into the front door hole.
  // The box front faces away from the machine, so the HDMI wraps around the box.
  block(routes.video, "HDMI plug at ultrasound output", [10, 10, 18], [ux - 4, uy, uz], mat(COLORS.video, 0.5));
  const boxFrontOut = world([A.hdmi[0], A.hdmi[1], A.hdmi[2] + 25]),
    pastDEnd = world([product.spots.hole[0] + 175, A.hdmi[1] + 20, A.hdmi[2] + 25]);
  cable(routes.video, "HDMI - ultrasound output around the box into the front hole", [
    [ux - 8, uy, uz],
    [ux - 16, uy - 8, uz - 30],
    [-330, 745, -120],
    [pastDEnd[0] + 40, 740, pastDEnd[2] + 10],
    pastDEnd,
    boxFrontOut,
    hdmi,
  ], 3.4, COLORS.video);

  // Card reader on top of the machine (front-left of the deck, tilted with it) -> PC rear USB.
  const reader = new THREE.Group();
  reader.name = "USB card reader on top of the ultrasound machine";
  reader.position.copy(deck.localToWorld(new THREE.Vector3(...placement.readerOnDeck)));
  reader.quaternion.copy(deck.quaternion);
  block(reader, "Card reader body", [90, 19, 70], [0, 0, 0], mat("#303939", 0.5));
  block(reader, "Card slot", [61, 2, 1], [0, 2, 35.5], mat("#15181b"));
  routes.reader.add(reader);
  reader.updateMatrixWorld(true);
  // Reader cable leaves the back of the reader, runs rearward along the deck (between the left
  // probe wells and the display), drops behind the deck past the rear handle and into the box.
  const onDeck = (x, y, z) => deck.localToWorld(new THREE.Vector3(x, y, z)).toArray();
  const [rdx, rdy, rdz] = placement.readerOnDeck;
  cable(routes.reader, "USB - card reader rearward over the machine to PC rear USB", [
    onDeck(rdx, rdy, rdz - 35),
    onDeck(rdx, rdy - 2, rdz - 55),
    onDeck(-205, 42, 60),
    onDeck(-205, 42, -120),
    onDeck(-205, 38, -235),
    onDeck(-215, 0, -262),
    [-300, 900, -215],
    [-335, 840, -205],
    [usb[0] - 14, 760, usb[2]],
    [usb[0] + 14, usb[1] + 12, usb[2]],
    usb,
  ], 2.4, COLORS.reader);

  // Network: wall jack -> PC rear LAN.
  const [nx, ny, nz] = placement.networkJack;
  block(routes.network, "Wall network jack plate (illustrative)", [70, 115, 10], [nx, ny, nz], mat("#f3f1f5", 0.8));
  block(routes.network, "Wall network jack port", [16, 14, 4], [nx, ny, nz + 6], mat("#15181b"));
  cable(routes.network, "Network - wall jack to PC LAN", [
    [nx, ny, nz + 8],
    [nx + 10, ny - 60, nz + 60],
    [-380, 360, lan[2] - 30],
    [-350, 600, lan[2]],
    [lan[0] + 10, lan[1] - 15, lan[2]],
    lan,
  ], 2.6, COLORS.network);

  // Power: outlet -> adapter (outside the box) -> DC into the PC.
  const [ax, ay, az] = placement.adapter,
    [ox, oy, oz] = placement.outlet;
  block(routes.power, "Power adapter 45W 35H 90D (illustrative)", [45, 35, 90], [ax, ay, az], mat("#30343c", 0.65));
  block(routes.power, "Power strip / outlet (illustrative)", [200, 40, 60], [ox, oy, oz], mat("#f3f1f5", 0.8));
  cable(routes.power, "DC - adapter to PC", [
    [ax, ay + 10, az + 45],
    [ax + 50, 100, az + 60],
    [-370, 300, dc[2]],
    [-345, 600, dc[2]],
    [dc[0] + 8, dc[1] - 15, dc[2]],
    dc,
  ], 2.2, COLORS.power);
  cable(routes.power, "AC - outlet to adapter", [
    [ax, ay, az - 45],
    [ax - 40, 8, az - 120],
    [ox + 60, oy, oz + 30],
    [ox + 40, oy, oz + 10],
  ], 2.4, COLORS.power);

  function setRoute(route) {
    for (const [k, g] of Object.entries(routes)) g.visible = route === "all" || route === k;
  }
  const spots = {
    ultrasound: [ux, uy + 30, uz],
    machine: [-80, 1020, 200],
    box: world([0, 95, 0]),
    hole: world([A.hdmi[0], A.hdmi[1] + 25, A.hdmi[2]]),
    capture: world(product.spots.capture),
    reader: [reader.position.x, reader.position.y + 35, reader.position.z],
    lan: [lan[0], lan[1] + 25, lan[2]],
    jack: [nx, ny + 70, nz],
    usb: [usb[0], usb[1] - 25, usb[2]],
    dc: [dc[0], dc[1] - 50, dc[2]],
    adapter: [ax, ay + 30, az],
    outlet: [ox, oy + 30, oz],
  };
  root.visible = false;
  return { root, routes, setRoute, spots };
}
