// Export the V15 cardboard prototype (box + ultrasound scene) to dist/models/*.glb after geometry checks.
// Usage: node scripts/export-cardboard-model.mjs
import fs from "node:fs";
import { pathToFileURL, fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url)).replaceAll("\\", "/");
const threeURL = pathToFileURL(root + "dist/vendor/three.module.js").href;
const asData = (s) => "data:text/javascript;base64," + Buffer.from(s).toString("base64");
const THREE = await import(threeURL);
const modelURL = asData(fs.readFileSync(root + "dist/model.js", "utf8").replace('from "three"', `from '${threeURL}'`));
const withThree = (file) => fs.readFileSync(root + file, "utf8").replace(/from\s+(['"])three\1/g, `from '${threeURL}'`);
const textureUtilsURL = asData(withThree("dist/utils/TextureUtils.js"));
const exporterURL = asData(
  withThree("dist/vendor/GLTFExporter.js").replace(/(['"])\.\/\.\.\/utils\/TextureUtils\.js\1/, `'${textureUtilsURL}'`),
);
// GLTFExporter reads Blobs through FileReader, which Node lacks.
globalThis.FileReader = class {
  readAsArrayBuffer(blob) {
    blob.arrayBuffer().then((r) => {
      this.result = r;
      this.onloadend?.();
    });
  }
  readAsDataURL(blob) {
    blob.arrayBuffer().then((r) => {
      this.result = `data:${blob.type};base64,` + Buffer.from(r).toString("base64");
      this.onloadend?.();
    });
  }
};
const roundedURL = asData(withThree("dist/vendor/RoundedBoxGeometry.js"));
const cartURL = asData(withThree("dist/cart-view.js").replace("./vendor/RoundedBoxGeometry.js", roundedURL));
const siteURL = asData(withThree("dist/site-view.js").replace("./cart-view.js", cartURL));
const { buildProducts, cardboard } = await import(modelURL);
const { buildSite } = await import(siteURL);
const { GLTFExporter } = await import(exporterURL);
const product = buildProducts();
product.root.updateMatrixWorld(true);

// Checks: outer envelope, two 80-wide boards, hole is open, PC fits and clears the divider.
const size = (o) => new THREE.Box3().setFromObject(o).getSize(new THREE.Vector3());
const main = new THREE.Box3();
for (const k of ["A", "B", "C", "D", "E", "F"]) product.boards[k].traverse((o) => o.isMesh && /cardboard|rear board/.test(o.name) && main.union(new THREE.Box3().setFromObject(o)));
const s = main.getSize(new THREE.Vector3());
if ([s.x - 190, s.y - 70, s.z - 140].some((v) => Math.abs(v) > 0.01)) throw Error("Outer size is not 190 x 70 x 140: " + JSON.stringify(s));
const f = size(product.boards.F), g = size(product.boards.G);
if (Math.abs(f.x + cardboard.thickness - 80) > 0.01) throw Error("Hole board width");
if (Math.abs(g.z - 80) > 0.01) throw Error("Divider depth");
const hbMesh = product.boards.F.children[0];
const hx = -95 + cardboard.holeBoard.holeCenterFromLeft;
const ray = (p, d) => new THREE.Raycaster(new THREE.Vector3(...p), new THREE.Vector3(...d)).intersectObject(hbMesh, false).length;
if (ray([hx, 35, -100], [0, 0, 1]) || !ray([hx + 20, 35, -100], [0, 0, 1])) throw Error("Round hole topology");
const pcBox = new THREE.Box3().setFromObject(product.pc), divBox = new THREE.Box3().setFromObject(product.boards.G);
if (pcBox.min.x <= divBox.max.x || pcBox.max.x > 92 || pcBox.max.y > 67 || pcBox.min.z < -70) throw Error("PC does not fit");
product.setDoor(105);
product.root.updateMatrixWorld(true);
const doorBox = new THREE.Box3().setFromObject(product.boards.E);
if (doorBox.max.x > -40 || doorBox.max.z < 150) throw Error("Door does not swing open to the left front");
product.setDoor(0);
product.root.updateMatrixWorld(true);

// Every rear port and its plug must face the open part of the rear wall, not hide behind board F.
const fMaxX = new THREE.Box3().setFromObject(product.boards.F).max.x;
for (const id of ["hdmi", "dp", "lan1", "lan2", "usb1", "usb2", "dc"])
  if (product.spots[id][0] - 8 < fMaxX) throw Error(`Rear port ${id} is behind the hole board`);
for (const g of Object.values(product.routes))
  g.traverse((o) => {
    if (!o.isMesh || o.geometry.parameters?.path) return;
    const b = new THREE.Box3().setFromObject(o);
    if (b.max.z < -66 && b.min.x < fMaxX && b.max.z > -71) throw Error(`${o.name} cuts through the hole board`);
  });
// Capture device sits inside the left compartment (between left wall and divider).
const capBox = new THREE.Box3().setFromObject(product.capture);
if (capBox.min.x < -92 || capBox.max.x > divBox.min.x || capBox.min.z < -67 || capBox.max.y > 67) throw Error("Capture does not fit the left compartment");
// Cables must not cut through cardboard, the PC or the capture body.
const solids = [];
for (const k of ["A", "B", "C", "D", "F", "G"]) product.boards[k].traverse((o) => o.isMesh && solids.push(o));
product.pc.traverse((o) => o.isMesh && o.name === "Mini PC chassis" && solids.push(o));
product.capture.traverse((o) => o.isMesh && o.name === "Capture device body" && solids.push(o));
let checkedCables = 0;
for (const g of Object.values(product.routes))
  g.traverse((o) => {
    if (!o.isMesh || !o.geometry.parameters?.path) return;
    const { path, radius } = o.geometry.parameters;
    // Skip the plug-end samples; plugs are meant to touch their sockets.
    for (let i = 4; i <= 196; i++) {
      const p = path.getPoint(i / 200);
      for (const m of solids) {
        const b = new THREE.Box3().setFromObject(m).expandByScalar(-0.2);
        if (m.name.includes("rear board")) {
          const inBoard = p.z > -70 - radius && p.z < -67 + radius && p.x > b.min.x && p.x < b.max.x;
          if (inBoard && Math.hypot(p.x - hx, p.y - 35) + radius > cardboard.holeBoard.holeDiameter / 2 + 0.01) throw Error(`${o.name} clips the round hole`);
        } else if (b.distanceToPoint(p) < radius * 0.6) throw Error(`${o.name} cuts through ${m.name}`);
      }
    }
    checkedCables++;
  });

product.setDimensions(false);
const site = buildSite(product);
site.setRoute("all");
site.root.visible = true;
const clone = new THREE.Group();
clone.name = "ForHer V15 cardboard prototype beside ultrasound machine";
clone.add(site.root);
clone.scale.setScalar(0.001);
clone.updateMatrixWorld(true);
const glb = await new GLTFExporter().parseAsync(clone, { binary: true, onlyVisible: true });
const out = root + "dist/models/forher-recorder-v15-cardboard.glb";
fs.writeFileSync(out, Buffer.from(glb));
console.log(JSON.stringify({ outerMm: [s.x, s.z, s.y], holeOpen: true, pcFits: true, captureFits: true, cablesChecked: checkedCables, doorOpensLeft: true, glbBytes: glb.byteLength }));
