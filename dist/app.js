import * as THREE from "three";
import { OrbitControls } from "./vendor/OrbitControls.js";
import { buildProducts, cardboard } from "./model.js";
import { buildSite } from "./site-view.js";

const MODEL_FILE = "forher-recorder-v15-cardboard.glb";
const stage = document.getElementById("stage");
try {
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, window.innerWidth < 750 ? 1.25 : 1.5));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  renderer.domElement.setAttribute("aria-label", "19 × 14 × 7 公分紙箱原型與小主機的 3D 模型");
  renderer.domElement.setAttribute("role", "img");
  stage.prepend(renderer.domElement);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#f1edf5");
  const camera = new THREE.PerspectiveCamera(34, 1, 1, 12000);
  camera.position.set(330, 260, 380);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(0, 35, 0);
  // Scrolling belongs to the page; explicit buttons control model zoom.
  controls.enableZoom = false;
  controls.touches.ONE = -1;
  controls.touches.TWO = -1;
  renderer.domElement.style.touchAction = "pan-y";
  const touchUi = window.matchMedia("(pointer: coarse), (max-width: 750px)");
  function setTouchMode(active = false) {
    controls.touches.ONE = active ? THREE.TOUCH.ROTATE : -1;
    controls.touches.TWO = active ? THREE.TOUCH.DOLLY_PAN : -1;
    renderer.domElement.style.touchAction = active ? "none" : "pan-y";
    stage.classList.toggle("touch-interaction-active", active);
    const button = document.getElementById("touch-mode");
    button.setAttribute("aria-pressed", String(active));
    button.textContent = active ? "返回滑頁" : "觸控旋轉";
    document.getElementById("interaction-hint").textContent = active
      ? "拖曳旋轉 · 點「返回滑頁」繼續閱讀"
      : touchUi.matches
        ? "上下滑頁 · 點「觸控旋轉」操作模型"
        : "拖曳旋轉 · ＋／−縮放 · 滾輪捲頁";
  }
  document
    .getElementById("touch-mode")
    .addEventListener("click", () =>
      setTouchMode(document.getElementById("touch-mode").getAttribute("aria-pressed") !== "true"),
    );
  touchUi.addEventListener("change", () => setTouchMode(false));
  setTouchMode(false);
  controls.enableDamping = true;
  controls.dampingFactor = 0.075;
  controls.minDistance = 120;
  controls.maxDistance = 4000;
  controls.maxPolarAngle = Math.PI * 0.49;
  scene.add(new THREE.HemisphereLight("#fff9e9", "#a3aca0", 2.2));
  const key = new THREE.DirectionalLight("#fff1d6", 3);
  key.position.set(-250, 420, 300);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, { left: -900, right: 900, top: 1400, bottom: -700, near: 10, far: 3000 });
  key.shadow.normalBias = 1;
  key.shadow.bias = -0.0002;
  key.shadow.radius = 4;
  scene.add(key);
  const fill = new THREE.DirectionalLight("#e0eaf0", 1.5);
  fill.position.set(300, 200, -300);
  scene.add(fill);
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(4000, 4000),
    new THREE.ShadowMaterial({ color: "#5c6755", opacity: 0.16 }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.5;
  ground.receiveShadow = true;
  scene.add(ground);
  let thickness = cardboard.thickness;
  let product = buildProducts(thickness);
  scene.add(product.root);
  let site = buildSite(product);
  scene.add(site.root);

  let view = "wiring",
    transition = null;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let renderRequest = 0,
    stageVisible = true;
  function requestRender() {
    if (!renderRequest && stageVisible && !document.hidden) renderRequest = requestAnimationFrame(animate);
  }
  function invalidateGeometry() {
    renderer.shadowMap.needsUpdate = true;
    requestRender();
  }
  // Wiring comes first: the teacher should first see where the box sits beside the machine.
  const VIEWS = ["wiring", "overview", "back", "inside"];
  const presets = {
    overview: {
      camera: [300, 230, 360],
      target: [0, 30, 0],
      caption: "02 / 外觀尺寸",
      title: "19 × 14 × 7 cm",
      copy: "等大紙箱，先確認尺寸。",
      specs: [
        ["圓洞板・隔板", "各 8 × 7 cm"],
        ["前側門", "左端開，孔對齊背面"],
      ],
      door: 0,
      explode: 0,
      scale: "外觀 190 × 140 × 70 mm",
    },
    back: {
      camera: [-150, 170, -290],
      target: [15, 30, -60],
      caption: "03 / 背面孔位",
      title: "背面孔位",
      copy: "擷取器 USB 走圓洞，其餘線從開口插主機。",
      specs: [
        ["圓洞", "擷取器 USB"],
        ["USB ×2", "擷取器・讀卡機"],
        ["網路孔", "網路線"],
        ["DC", "電源（靠圓洞）"],
      ],
      door: 0,
      explode: 0,
      scale: "主機 HDMI／DP 是輸出，不接",
    },
    wiring: {
      camera: [-1350, 1050, 750],
      target: [-250, 640, -120],
      caption: "01 / 放置位置與連線",
      title: "放在超音波機左側",
      copy: "背面朝機身，門朝外。",
      specs: [
        ["位置", "機身左側・操作台下"],
      ],
      door: 0,
      explode: 0,
      xray: true,
      site: true,
      scale: "機器外形與放置位置為示意",
    },
    inside: {
      camera: [420, 360, 420],
      target: [0, 30, -50],
      caption: "04 / 紙板拆解",
      title: "七片紙板 A–G",
      copy: "各 1 片。",
      specs: [
        ["上下 A・B", "19 × 14 cm"],
        ["左右 C・D", "14 × 7 cm"],
        ["門 E", "19 × 7 cm"],
        ["F・G", "8 × 7 cm"],
      ],
      door: 0,
      explode: 100,
      scale: "板厚 3 mm・外觀不變",
    },
  };
  const routeSpecs = {
    all: null,
    video: [["HDMI", "超音波 → 前孔 → 擷取器"], ["USB", "擷取器 → 後孔 → 主機背面"]],
    reader: [["USB", "讀卡機 → 往後沿機器 → 主機背面"]],
    power: [["DC", "插座 → 變壓器 → 主機背面"]],
    network: [["網路", "牆上網路孔 → 主機背面"]],
  };
  let route = "all";
  // Camera per cable in the ultrasound scene.
  const routeCameras = {
    video: { camera: [-650, 1050, -950], target: [-330, 700, -200] },
    reader: { camera: [-1300, 1500, 450], target: [-300, 820, -60] },
    power: { camera: [-2150, 950, -300], target: [-440, 360, -290] },
    network: { camera: [-1900, 1000, 300], target: [-450, 420, -330] },
  };

  const hotspotRoot = document.getElementById("hotspots");
  let hotspots = [];
  function addHotspot(text, owner, point, views, routeKey = null, detail = false) {
    const el = document.createElement("span");
    el.className = routeKey ? `hotspot route-${routeKey}` : "hotspot";
    el.textContent = text;
    hotspotRoot.appendChild(el);
    hotspots.push({ el, owner, point: new THREE.Vector3(...point), projected: new THREE.Vector3(), views, route: routeKey, detail });
  }
  const { length: L, depth: D, height: H } = cardboard.outer;
  // Labels are tied to the current model objects, so they are rebuilt with the model.
  function registerHotspots() {
  hotspotRoot.replaceChildren();
  hotspots = [];
  const S = product.spots,
    R = product.root;
  const up = ([x, y, z], dy, dz = 0) => [x, y + dy, z + dz];
  addHotspot("長 19 cm", R, [0, 0, D / 2 + 34], ["overview"]);
  addHotspot("深 14 cm", R, [L / 2 + 36, 0, 0], ["overview"]);
  addHotspot("高 7 cm", R, [-L / 2 - 30, H / 2, D / 2], ["overview"]);
  addHotspot("前孔：HDMI 線穿入", R, up(S.frontHole, 50, 4), ["overview"]);

  addHotspot("圓洞 ← 擷取器 USB", R, up(S.hole, 52, -6), ["back"]);
  addHotspot("HDMI／DP（不接）", R, up(S.hdmi, 62, -4), ["back"]);
  addHotspot("網路孔 ← 網路線", R, up(S.lan1, -46, -4), ["back"]);
  addHotspot("USB ← 讀卡機", R, up(S.usb1, 40, -4), ["back"]);
  addHotspot("USB ← 擷取器", R, up(S.usb2, -38, -4), ["back"]);
  addHotspot("DC ← 變壓器", R, up(S.dc, -50, -4), ["back"]);
  const T = site.spots;
  addHotspot("超音波機（示意）", site.root, T.machine, ["wiring"]);
  addHotspot("紙箱（固定方式待定）", site.root, T.box, ["wiring"]);
  // Wiring labels are coloured per cable. Start/end labels show in "all"; detail labels per cable.
  addHotspot("① 超音波 HDMI 輸出", site.root, T.ultrasound, ["wiring"], "video");
  addHotspot("HDMI 線 → 前孔", site.root, T.hole, ["wiring"], "video", true);
  addHotspot("擷取器 → 後孔 → 主機背面 USB", site.root, T.capture, ["wiring"], "video", true);
  addHotspot("② USB 讀卡機（機器上方）", site.root, T.reader, ["wiring"], "reader");
  addHotspot("主機背面 USB", site.root, T.usb, ["wiring"], "reader", true);
  addHotspot("變壓器（盒外）", site.root, T.adapter, ["wiring"], "power", true);
  addHotspot("③ 插座", site.root, T.outlet, ["wiring"], "power");
  addHotspot("主機 DC", site.root, T.dc, ["wiring"], "power", true);
  addHotspot("④ 牆上網路孔", site.root, T.jack, ["wiring"], "network");
  addHotspot("主機網路孔", site.root, T.lan, ["wiring"], "network", true);
  const boardNames = { A: "上板", B: "底板", C: "左板", D: "右板", E: "前側門", F: "圓洞板", G: "隔板" };
  const boardPoints = {
    A: [0, H, 0],
    B: [0, 0, D / 2],
    C: [-L / 2, H / 2 + 10, 0],
    D: [L / 2, H / 2 + 10, 0],
    E: [92, H / 2, 4],
    F: [-55, H + 4, -70],
    G: [-40, H + 4, -30],
  };
  for (const [id, point] of Object.entries(boardPoints))
    addHotspot(`${id} ${boardNames[id]}`, product.boards[id], point, ["inside"]);
  }
  registerHotspots();

  // Board thickness: rebuild the box (outer size fixed) and report whether the PC still fits.
  const PC_NEEDS = cardboard.pc.height + 2; // PC on its feet
  function disposeTree(o) {
    o.traverse((m) => {
      if (m.isMesh) {
        m.geometry.dispose();
        if (m.userData.originalMaterial && m.material !== m.userData.originalMaterial) m.material.dispose();
      }
    });
  }
  function setThickness(t) {
    thickness = t;
    const door = product.getDoor(),
      explode = product.getExplode();
    scene.remove(product.root, site.root);
    disposeTree(product.root);
    disposeTree(site.root);
    product = buildProducts(t);
    site = buildSite(product);
    scene.add(product.root, site.root);
    registerHotspots();
    showThicknessStatus(t);
    presets.inside.scale = `板厚 ${t} mm・外觀不變`;
    setView(view);
    setExplode(Math.round(explode * 100));
    setDoor(door);
  }
  function showThicknessStatus(t) {
    const inner = H - 2 * t,
      spare = Math.round((inner - PC_NEEDS) * 10) / 10;
    const status = document.getElementById("thickness-status");
    status.textContent =
      spare >= 0
        ? `盒內高 ${inner} mm，主機放得下（餘 ${spare} mm）`
        : `盒內高 ${inner} mm，主機放不下（差 ${-spare} mm）`;
    status.classList.toggle("bad", spare < 0);
  }

  function updateHotspots() {
    const enabled = document.getElementById("labels").checked;
    hotspots.forEach((h) => {
      const p = h.owner.localToWorld(h.projected.copy(h.point)).project(camera);
      const visible =
        enabled && h.views.includes(view) && (!h.route || route === h.route || (!h.detail && route === "all")) && p.z < 1 && p.z > -1 && Math.abs(p.x) < 0.94 && Math.abs(p.y) < 0.86;
      h.el.hidden = !visible;
      if (visible) {
        h.el.style.left = `${(p.x * 0.5 + 0.5) * stage.clientWidth}px`;
        h.el.style.top = `${(-p.y * 0.5 + 0.5) * stage.clientHeight}px`;
      }
    });
  }
  function setDoor(degrees) {
    product.setDoor(degrees);
    const b = document.getElementById("door-toggle");
    b.setAttribute("aria-pressed", String(degrees > 0));
    b.textContent = degrees > 0 ? "關上側門" : "打開側門";
    invalidateGeometry();
  }
  function setExplode(value) {
    if (Number(value) > 0) setDoor(0);
    product.setExplode(Number(value) / 100);
    document.getElementById("explode").value = String(value);
    document.getElementById("explode-value").textContent = `${value}%`;
    invalidateGeometry();
  }
  function frame() {
    const w = stage.clientWidth,
      h = stage.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const p = view === "wiring" && routeCameras[route] ? { ...presets.wiring, ...routeCameras[route] } : presets[view];
    const pos = new THREE.Vector3(...p.camera),
      target = new THREE.Vector3(...p.target);
    if (w / h < 1.1) pos.sub(target).multiplyScalar(1.45).add(target);
    if (reduced) {
      camera.position.copy(pos);
      controls.target.copy(target);
    } else
      transition = {
        start: performance.now(),
        from: camera.position.clone(),
        to: pos,
        fromTarget: controls.target.clone(),
        toTarget: target,
      };
    requestRender();
  }
  function setView(v) {
    setTouchMode(false);
    view = v;
    const p = presets[v];
    product.setDimensions(v === "overview");
    product.root.visible = !p.site;
    site.root.visible = !!p.site;
    site.setRoute(route);
    product.setXray(!!p.xray);
    product.setRoute("all");
    document.getElementById("route-controls").hidden = v !== "wiring";
    document.querySelectorAll("[data-route]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.route === route)));
    document
      .getElementById("route-switch")
      .style.setProperty("--route-index", String(["all", "video", "reader", "power", "network"].indexOf(route)));
    setExplode(p.explode);
    setDoor(p.door);
    product.selectBoard(v === "inside" ? document.querySelector("[data-board][aria-pressed=true]")?.dataset.board : null);
    document.querySelectorAll("[data-view]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.view === v)));
    document.getElementById("view-switch").style.setProperty("--view-index", String(VIEWS.indexOf(v)));
    document.getElementById("view-caption").textContent = p.caption;
    document.getElementById("detail-index").textContent = p.caption.slice(0, 2);
    document.getElementById("detail-title").textContent = p.title;
    document.getElementById("detail-copy").textContent = p.copy;
    document.getElementById("specs").replaceChildren(
      ...((v === "wiring" && routeSpecs[route]) || p.specs).map(([a, b]) => {
        const row = document.createElement("div"),
          dt = document.createElement("dt"),
          dd = document.createElement("dd");
        dt.textContent = a;
        dd.textContent = b;
        row.append(dt, dd);
        return row;
      }),
    );
    document.getElementById("scale-caption").textContent = p.scale;
    frame();
  }
  document.querySelectorAll("[data-view]").forEach((b) => b.addEventListener("click", () => setView(b.dataset.view)));
  const viewButtons = [...document.querySelectorAll("[data-view]")];
  document.getElementById("view-switch").addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const current = viewButtons.indexOf(document.activeElement);
    if (current < 0) return;
    let next;
    if (e.key === "ArrowRight") next = (current + 1) % viewButtons.length;
    else if (e.key === "ArrowLeft") next = (current + viewButtons.length - 1) % viewButtons.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = viewButtons.length - 1;
    else return;
    e.preventDefault();
    viewButtons[next].focus();
    setView(viewButtons[next].dataset.view);
  });
  document.querySelectorAll("[data-route]").forEach((b) =>
    b.addEventListener("click", () => {
      route = b.dataset.route;
      setView("wiring");
    }),
  );
  function toggleDoor() {
    if (product.getDoor() > 0) setDoor(0);
    else {
      if (product.getExplode() > 0) setExplode(0);
      setDoor(105);
    }
  }
  document.getElementById("door-toggle").addEventListener("click", toggleDoor);
  // A click (not a drag) on the door in the 3D view opens or closes it.
  const raycaster = new THREE.Raycaster(),
    pointer = new THREE.Vector2();
  let downAt = null;
  function hitsDoor(e) {
    const r = renderer.domElement.getBoundingClientRect();
    pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    raycaster.setFromCamera(pointer, camera);
    let o = raycaster.intersectObject(product.main, true)[0]?.object;
    while (o && o !== product.door) o = o.parent;
    return !!o;
  }
  renderer.domElement.addEventListener("pointerdown", (e) => (downAt = [e.clientX, e.clientY]));
  renderer.domElement.addEventListener("pointerup", (e) => {
    const start = downAt;
    downAt = null;
    if (!start || Math.hypot(e.clientX - start[0], e.clientY - start[1]) > 6) return;
    if (product.root.visible && product.getExplode() === 0 && hitsDoor(e)) toggleDoor();
  });
  renderer.domElement.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse" || e.buttons) return;
    renderer.domElement.style.cursor = product.root.visible && product.getExplode() === 0 && hitsDoor(e) ? "pointer" : "";
  });
  document.getElementById("explode").addEventListener("input", (e) => {
    if (view !== "inside") setView("inside");
    setExplode(e.target.value);
  });
  function zoomModel(factor) {
    transition = null;
    const offset = camera.position.clone().sub(controls.target),
      distance = offset.length();
    const next = THREE.MathUtils.clamp(distance * factor, controls.minDistance, controls.maxDistance);
    camera.position.copy(controls.target).add(offset.setLength(next));
    controls.update();
    requestRender();
    document.getElementById("zoom-status").textContent =
      next === distance ? "已到縮放範圍" : factor < 1 ? "已放大模型" : "已縮小模型";
  }
  document.getElementById("zoom-in").addEventListener("click", () => zoomModel(1 / 1.18));
  document.getElementById("zoom-out").addEventListener("click", () => zoomModel(1.18));
  document.getElementById("reset").addEventListener("click", () => {
    setTouchMode(false);
    frame();
    document.getElementById("zoom-status").textContent = "已重設視角";
  });
  controls.addEventListener("start", () => {
    transition = null;
    requestRender();
  });
  controls.addEventListener("change", requestRender);
  document.getElementById("labels").addEventListener("change", requestRender);
  async function exportModel() {
    const { GLTFExporter } = await import("./vendor/GLTFExporter.js");
    const prev = product.getExplode(),
      prevDoor = product.getDoor(),
      dimsVisible = product.dims.visible;
    product.setExplode(0);
    product.setDoor(0);
    product.setDimensions(false);
    product.setXray(false);
    const clone = product.root.clone(true);
    clone.scale.setScalar(0.001);
    clone.updateMatrixWorld(true);
    product.setExplode(prev);
    product.setDoor(prevDoor);
    product.setDimensions(dimsVisible);
    return new GLTFExporter().parseAsync(clone, { binary: true, onlyVisible: true });
  }
  // The model is pre-exported so downloads do not rebuild geometry on the visitor's device.
  document.getElementById("download").addEventListener("click", () => {
    const a = document.createElement("a");
    a.href = `./models/${MODEL_FILE}`;
    a.download = MODEL_FILE;
    a.click();
  });
  new ResizeObserver(frame).observe(stage);
  document.getElementById("loading").hidden = true;
    // e.g. #wiring/video opens the ultrasound scene with only the video cable.
  const [initialView, initialRoute] = location.hash.slice(1).split("/");
  if (initialRoute in routeSpecs) route = initialRoute;
  setView(VIEWS.includes(initialView) ? initialView : "wiring");
  const thicknessInput = document.getElementById("thickness");
  thicknessInput.addEventListener("change", () => {
    const t = Number(thicknessInput.value);
    if (!(t >= 2 && t <= 15)) {
      thicknessInput.value = String(thickness);
      return;
    }
    setThickness(t);
  });
  // Browsers may restore a previous value on reload; only rebuild when it differs.
  const startT = Number(thicknessInput.value);
  if (startT >= 2 && startT <= 15 && startT !== thickness) setThickness(startT);
  else {
    thicknessInput.value = String(thickness);
    showThicknessStatus(thickness);
  }
  function animate(time) {
    renderRequest = 0;
    if (!stageVisible || document.hidden) return;
    if (transition) {
      const f = Math.min(1, (time - transition.start) / 650),
        t = 1 - Math.pow(1 - f, 3);
      // Orbit around the target instead of moving in a straight line through the box.
      controls.target.lerpVectors(transition.fromTarget, transition.toTarget, t);
      const a = new THREE.Spherical().setFromVector3(transition.from.clone().sub(transition.fromTarget)),
        b = new THREE.Spherical().setFromVector3(transition.to.clone().sub(transition.toTarget));
      let dTheta = b.theta - a.theta;
      if (dTheta > Math.PI) dTheta -= 2 * Math.PI;
      if (dTheta < -Math.PI) dTheta += 2 * Math.PI;
      const step = new THREE.Spherical(
        THREE.MathUtils.lerp(a.radius, b.radius, t),
        THREE.MathUtils.lerp(a.phi, b.phi, t),
        a.theta + dTheta * t,
      );
      camera.position.setFromSpherical(step).add(controls.target);
      if (f === 1) transition = null;
    }
    const moving = controls.update();
    updateHotspots();
    renderer.render(scene, camera);
    if (transition || moving) requestRender();
  }
  new IntersectionObserver(
    (entries) => {
      stageVisible = entries[0].isIntersecting;
      if (stageVisible) requestRender();
      else if (renderRequest) {
        cancelAnimationFrame(renderRequest);
        renderRequest = 0;
      }
    },
    { rootMargin: "100px" },
  ).observe(stage);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && renderRequest) {
      cancelAnimationFrame(renderRequest);
      renderRequest = 0;
    } else requestRender();
  });
  requestRender();
  // Local QA and source portability: no backend, accounts or patient data are used.
  window.recorderDesign = {
    setView,
    setExplode,
    setDoor,
    exportModel,
    renderer,
    scene,
    setThickness,
    get product() {
      return product;
    },
    get view() {
      return view;
    },
  };
} catch (error) {
  console.error(error);
  document.getElementById("loading").hidden = true;
  document.getElementById("error").hidden = false;
}
