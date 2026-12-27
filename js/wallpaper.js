/* Wallpapers in the spirit of the Linux desktops of around 2008. All of them are drawn here,
   move very slowly, and can be changed from the start menu or the tray. */
(() => {
  const STORAGE_KEY = "jiidusoft-wallpaper";
  const FRAME_MS = 66; // about 15 frames a second is enough for such slow movement
  const RESIZE_DELAY_MS = 150;
  const MAX_PIXEL_RATIO = 2;
  const FULL_CIRCLE = Math.PI * 2;

  const canvas = document.getElementById("space");
  const ctx = canvas.getContext("2d");
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let width, height;

  /* ---------- drawing tools ---------- */

  /* The same "random" numbers on every visit, so a wallpaper always looks the same */
  function seededRandom(seed) {
    return () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };
  }

  function scatter(count, seed, make) {
    const random = seededRandom(seed);
    return Array.from({ length: count }, () => make(random));
  }

  function addStops(gradient, stops) {
    stops.forEach(([position, colour]) => gradient.addColorStop(position, colour));
    return gradient;
  }

  function fillScreen(gradient, stops) {
    ctx.fillStyle = addStops(gradient, stops);
    ctx.fillRect(0, 0, width, height);
  }

  function glow(x, y, radius, stops) {
    fillScreen(ctx.createRadialGradient(x, y, 0, x, y, radius), stops);
  }

  /* Draws with colours that add up like light */
  function withLight(draw) {
    ctx.globalCompositeOperation = "lighter";
    draw();
    ctx.globalCompositeOperation = "source-over";
  }

  /* Darkens the top a little so the windows stand out */
  function shadeTop(rgb) {
    fillScreen(ctx.createLinearGradient(0, 0, 0, height), [
      [0, `rgba(${rgb}, .45)`],
      [0.5, `rgba(${rgb}, 0)`],
    ]);
  }

  /* ---------- ribbons of light ---------- */

  // each ribbon: vertical position, thickness, waves, phase, speed and opacity
  const RIBBONS = [
    { y: 0.62, thickness: 0.16, waves: 1.1, phase: 0.4, speed: 0.06, alpha: 0.16 },
    { y: 0.7, thickness: 0.09, waves: 1.6, phase: 2.1, speed: -0.05, alpha: 0.22 },
    { y: 0.55, thickness: 0.05, waves: 2.0, phase: 4.0, speed: 0.08, alpha: 0.2 },
    { y: 0.78, thickness: 0.22, waves: 0.8, phase: 1.0, speed: -0.03, alpha: 0.12 },
    { y: 0.48, thickness: 0.12, waves: 0.9, phase: 5.2, speed: 0.04, alpha: 0.1 },
  ];

  function ribbonY(ribbon, x, time) {
    const u = x / width;
    const slow = Math.sin(u * Math.PI * ribbon.waves + ribbon.phase + time * ribbon.speed);
    const fast = Math.sin(u * Math.PI * ribbon.waves * 2.3 - ribbon.phase + time * ribbon.speed * 0.7);
    return height * (ribbon.y + 0.09 * slow + 0.05 * fast - 0.12 * u);
  }

  function traceRibbonEdge(ribbon, time, side) {
    const step = Math.max(8, width / 120);
    const half = (ribbon.thickness * height) / 2;
    const count = Math.ceil(width / step) + 1;
    for (let i = 0; i <= count; i++) {
      // the lower edge runs back from the right, so the two edges make a closed shape
      const x = (side < 0 ? i : count - i) * step;
      const swell = 0.4 + 0.6 * Math.sin((x / width) * Math.PI);
      ctx.lineTo(x, ribbonY(ribbon, x, time) + side * half * swell);
    }
  }

  function drawRibbons(time, colours) {
    RIBBONS.forEach((ribbon, i) => {
      const rgb = colours[i];
      const paint = addStops(ctx.createLinearGradient(0, 0, width, 0), [
        [0, `rgba(${rgb}, 0)`],
        [0.5, `rgba(${rgb}, ${ribbon.alpha})`],
        [1, `rgba(${rgb}, ${ribbon.alpha * 0.3})`],
      ]);
      ctx.beginPath();
      traceRibbonEdge(ribbon, time, -1);
      traceRibbonEdge(ribbon, time, 1);
      ctx.closePath();
      ctx.fillStyle = paint;
      ctx.fill();
      // a thin bright edge along the top of the ribbon
      ctx.beginPath();
      traceRibbonEdge(ribbon, time, -1);
      ctx.strokeStyle = paint;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    });
  }

  /* ---------- Ember: warm brown and orange ribbons ---------- */

  function drawEmber(time) {
    fillScreen(ctx.createLinearGradient(0, 0, width * 0.6, height * 1.1), [
      [0, "#1e0f08"],
      [0.45, "#4a2410"],
      [0.8, "#8a3f14"],
      [1, "#b5561c"],
    ]);
    const glowX = width * (0.72 + 0.03 * Math.sin(time * 0.01));
    glow(glowX, height * 0.62, Math.max(width, height) * 0.55, [
      [0, "rgba(255, 170, 90, .35)"],
      [0.4, "rgba(220, 110, 40, .12)"],
      [1, "rgba(0, 0, 0, 0)"],
    ]);
    withLight(() =>
      drawRibbons(time, ["255, 190, 120", "255, 214, 160", "255, 236, 200", "230, 120, 50", "255, 170, 90"])
    );
    shadeTop("10, 4, 2");
  }

  /* ---------- Bubbles: glossy blue with rising bubbles ---------- */

  const BUBBLES = scatter(34, 77, random => ({
    x: random(),
    y: random(),
    radius: 0.008 + 0.055 * random() ** 2.5,
    speed: 0.0003 + 0.0005 * random(),
    sway: random() * FULL_CIRCLE,
  }));

  function drawBubble(x, y, radius) {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, FULL_CIRCLE);
    ctx.fillStyle = addStops(ctx.createRadialGradient(x, y + radius * 0.3, radius * 0.2, x, y, radius), [
      [0, "rgba(190, 235, 255, .03)"],
      [0.75, "rgba(190, 235, 255, .1)"],
      [1, "rgba(225, 246, 255, .42)"],
    ]);
    ctx.fill();
    // the glossy reflection every icon had back then
    ctx.beginPath();
    ctx.ellipse(x, y - radius * 0.5, radius * 0.6, radius * 0.34, 0, 0, FULL_CIRCLE);
    ctx.fillStyle = addStops(ctx.createLinearGradient(0, y - radius * 0.85, 0, y - radius * 0.15), [
      [0, "rgba(255, 255, 255, .5)"],
      [1, "rgba(255, 255, 255, 0)"],
    ]);
    ctx.fill();
  }

  function drawBubbles(time) {
    fillScreen(ctx.createLinearGradient(0, 0, width * 0.25, height), [
      [0, "#04203f"],
      [0.5, "#0b5796"],
      [1, "#3fa6dc"],
    ]);
    glow(width * 0.3, height * 1.05, Math.max(width, height) * 0.6, [
      [0, "rgba(190, 240, 255, .5)"],
      [0.5, "rgba(90, 190, 240, .15)"],
      [1, "rgba(0, 0, 0, 0)"],
    ]);
    withLight(() =>
      drawRibbons(time, ["120, 200, 255", "170, 225, 255", "225, 245, 255", "60, 150, 230", "110, 190, 250"])
    );
    BUBBLES.forEach(bubble => {
      const radius = bubble.radius * height;
      // 1.2 screens, so a bubble is out of sight when it starts again from the bottom
      const rise = (((bubble.y - time * bubble.speed) % 1) + 1) % 1;
      const sway = Math.sin(time * 0.015 + bubble.sway) * 12;
      drawBubble(bubble.x * width + sway, (rise * 1.2 - 0.1) * height, radius);
    });
    shadeTop("1, 10, 24");
  }

  /* ---------- Meadow: fresh green, light rays and blades of grass ---------- */

  const RAYS = scatter(9, 5, random => ({
    angle: random(),
    spread: 0.02 + 0.05 * random(),
    phase: random() * FULL_CIRCLE,
  }));
  const BLADES = scatter(70, 41, random => ({
    x: random() * 1.1 - 0.05,
    length: 0.18 + 0.34 * random() ** 2,
    lean: random() * 0.5 - 0.12,
    thickness: 0.003 + 0.006 * random(),
    light: random(),
    phase: random() * FULL_CIRCLE,
  }));

  function drawRays(time, x, y) {
    const reach = Math.hypot(width, height) * 1.1;
    RAYS.forEach(ray => {
      const angle = Math.PI * (0.52 + 0.46 * ray.angle) + 0.01 * Math.sin(time * 0.01 + ray.phase);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + reach * Math.cos(angle - ray.spread), y + reach * Math.sin(angle - ray.spread));
      ctx.lineTo(x + reach * Math.cos(angle + ray.spread), y + reach * Math.sin(angle + ray.spread));
      ctx.closePath();
      ctx.fillStyle = addStops(ctx.createRadialGradient(x, y, 0, x, y, reach), [
        [0, "rgba(240, 255, 170, .16)"],
        [1, "rgba(240, 255, 170, 0)"],
      ]);
      ctx.fill();
    });
  }

  function drawBlade(blade, time) {
    const rootX = blade.x * width;
    const rootY = height * 1.02;
    const wind = 0.03 * Math.sin(time * 0.03 + blade.phase);
    const tipX = rootX + (blade.lean + wind) * height * blade.length * 1.6;
    const tipY = rootY - blade.length * height;
    const half = blade.thickness * height;
    const bendY = rootY - blade.length * height * 0.65;
    ctx.beginPath();
    ctx.moveTo(rootX - half, rootY);
    ctx.quadraticCurveTo(rootX - half * 0.6, bendY, tipX, tipY);
    ctx.quadraticCurveTo(rootX + half * 1.6, bendY, rootX + half, rootY);
    ctx.closePath();
    const hue = 82 + 18 * blade.light;
    ctx.fillStyle = addStops(ctx.createLinearGradient(0, rootY, 0, tipY), [
      [0, `hsl(${hue}, 70%, ${10 + 8 * blade.light}%)`],
      [1, `hsl(${hue}, 72%, ${32 + 26 * blade.light}%)`],
    ]);
    ctx.fill();
  }

  function drawMeadow(time) {
    fillScreen(ctx.createLinearGradient(width * 0.2, 0, width * 0.5, height), [
      [0, "#12350c"],
      [0.5, "#3c7a17"],
      [1, "#8dbf2e"],
    ]);
    const sunX = width * 0.85;
    const sunY = height * -0.05;
    glow(sunX, sunY, Math.max(width, height) * 0.8, [
      [0, "rgba(245, 255, 180, .6)"],
      [0.35, "rgba(190, 230, 80, .2)"],
      [1, "rgba(0, 0, 0, 0)"],
    ]);
    withLight(() => {
      drawRays(time, sunX, sunY);
      drawRibbons(time, ["170, 230, 90", "215, 250, 140", "240, 255, 200", "110, 190, 40", "190, 240, 100"]);
    });
    BLADES.forEach(blade => drawBlade(blade, time));
    shadeTop("4, 16, 2");
  }

  /* ---------- Orbit: sunrise over a blue planet ---------- */

  const STARS = scatter(220, 9, random => ({
    x: random(),
    y: random(),
    size: 0.4 + 1.1 * random() ** 3,
    phase: random() * FULL_CIRCLE,
  }));

  function drawStars(time) {
    ctx.fillStyle = "#dfeaff";
    STARS.forEach(star => {
      ctx.globalAlpha = 0.45 + 0.35 * Math.sin(time * 0.05 + star.phase);
      ctx.beginPath();
      ctx.arc(star.x * width, star.y * height, star.size, 0, FULL_CIRCLE);
      ctx.fill();
    });
    ctx.globalAlpha = 1;
  }

  function drawPlanet(x, y, radius) {
    // the atmosphere shines outside the edge of the planet
    const air = radius * 1.12;
    fillScreen(ctx.createRadialGradient(x, y, radius * 0.99, x, y, air), [
      [0, "rgba(120, 200, 255, .75)"],
      [0.25, "rgba(50, 130, 240, .3)"],
      [1, "rgba(20, 60, 160, 0)"],
    ]);
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, FULL_CIRCLE);
    ctx.fillStyle = addStops(ctx.createRadialGradient(x, y, radius * 0.8, x, y, radius), [
      [0, "#020817"],
      [0.7, "#06204d"],
      [0.95, "#1560b0"],
      [1, "#9fdcff"],
    ]);
    ctx.fill();
  }

  function drawOrbit(time) {
    fillScreen(ctx.createLinearGradient(0, 0, width * 0.3, height), [
      [0, "#01030a"],
      [0.6, "#051430"],
      [1, "#0a2a5c"],
    ]);
    drawStars(time);
    const radius = Math.max(width, height) * 0.95;
    const planetX = width * 0.42;
    const planetY = height * 0.7 + radius;
    drawPlanet(planetX, planetY, radius);
    // the sun comes up on the edge of the planet
    const sunX = width * 0.74;
    const sunY = planetY - Math.sqrt(radius ** 2 - (sunX - planetX) ** 2);
    const pulse = 1 + 0.04 * Math.sin(time * 0.03);
    withLight(() => {
      glow(sunX, sunY, height * 0.75 * pulse, [
        [0, "rgba(255, 255, 255, 1)"],
        [0.04, "rgba(215, 240, 255, .85)"],
        [0.2, "rgba(80, 160, 255, .3)"],
        [1, "rgba(0, 0, 0, 0)"],
      ]);
      // a wide and flat streak of light, like in a lens
      ctx.save();
      ctx.translate(sunX, sunY);
      ctx.scale(1, 0.012);
      ctx.fillStyle = addStops(ctx.createRadialGradient(0, 0, 0, 0, 0, width * 0.5 * pulse), [
        [0, "rgba(220, 240, 255, .9)"],
        [1, "rgba(60, 130, 255, 0)"],
      ]);
      ctx.beginPath();
      ctx.arc(0, 0, width * 0.5 * pulse, 0, FULL_CIRCLE);
      ctx.fill();
      ctx.restore();
    });
  }

  /* ---------- Lake: a Finnish summer night ---------- */

  const HORIZON = 0.64;
  // each shore from the farthest: height of the hills, waves, phase, tree size and colour
  const SHORES = [
    { hills: 0.09, waves: 2.2, phase: 0.6, tree: 0, colour: "#6b4a78" },
    { hills: 0.055, waves: 3.4, phase: 2.6, tree: 0.012, colour: "#43305c" },
    { hills: 0.03, waves: 1.5, phase: 4.4, tree: 0.035, colour: "#1d1a38" },
  ];
  const TREE_SIZES = scatter(97, 23, random => 0.45 + 0.55 * random());
  const GLINTS = scatter(90, 61, random => ({
    x: random() * 2 - 1,
    y: random(),
    phase: random() * FULL_CIRCLE,
  }));

  /* A whole pixel, or a thin line would show between the shore and the water */
  function horizonLine() {
    return Math.round(HORIZON * height);
  }

  function shoreHeight(shore, u) {
    const wave =
      Math.sin(u * Math.PI * shore.waves + shore.phase) + 0.4 * Math.sin(u * Math.PI * shore.waves * 2.7);
    return shore.hills * Math.max(0.08, 0.5 + 0.5 * wave) * height;
  }

  /* direction is -1 for the shore itself and 1 for its reflection in the water */
  function drawShore(shore, direction) {
    const horizonY = horizonLine();
    const step = shore.tree ? Math.max(3, shore.tree * height * 0.42) : 12;
    ctx.beginPath();
    ctx.moveTo(0, horizonY);
    for (let i = 0; i * step <= width + step; i++) {
      const x = i * step;
      const ground = shoreHeight(shore, x / width);
      const groundBetween = shoreHeight(shore, (x + step / 2) / width);
      const treeTop = shore.tree * height * TREE_SIZES[i % TREE_SIZES.length];
      ctx.lineTo(x, horizonY + direction * ground);
      ctx.lineTo(x + step / 2, horizonY + direction * (groundBetween + treeTop));
    }
    ctx.lineTo(width + step, horizonY);
    ctx.closePath();
    ctx.fillStyle = shore.colour;
    ctx.fill();
  }

  function drawGlints(time, sunX) {
    const horizonY = horizonLine();
    ctx.fillStyle = "#ffe2b0";
    GLINTS.forEach(glint => {
      // the path of the sun on the water gets wider towards the viewer
      const depth = glint.y ** 1.4;
      const spread = width * (0.025 + 0.11 * depth);
      const length = width * (0.006 + 0.03 * depth);
      ctx.globalAlpha = Math.max(0, 0.32 * Math.sin(time * 0.06 + glint.phase)) * (1 - 0.5 * depth);
      ctx.beginPath();
      ctx.ellipse(
        sunX + glint.x * spread,
        horizonY + 4 + depth * (height - horizonY),
        length,
        1 + 2 * depth,
        0,
        0,
        FULL_CIRCLE
      );
      ctx.fill();
    });
    ctx.globalAlpha = 1;
  }

  function drawLake(time) {
    const horizonY = horizonLine();
    const sunX = width * 0.66;
    const skyColours = [
      [0, "#141a44"],
      [0.45, "#5a3f86"],
      [0.78, "#d0688a"],
      [1, "#ffbf7a"],
    ];
    fillScreen(ctx.createLinearGradient(0, 0, 0, horizonY), skyColours);
    glow(sunX, horizonY - height * 0.07, height * 0.6, [
      [0, "rgba(255, 246, 210, 1)"],
      [0.05, "rgba(255, 236, 180, .9)"],
      [0.12, "rgba(255, 200, 120, .4)"],
      [1, "rgba(255, 140, 100, 0)"],
    ]);
    SHORES.forEach(shore => drawShore(shore, -1));

    // the water repeats the sky and the shores upside down, a little darker
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, horizonY, width, height - horizonY);
    ctx.clip();
    fillScreen(ctx.createLinearGradient(0, horizonY * 2, 0, horizonY), skyColours);
    glow(sunX, horizonY + height * 0.07, height * 0.45, [
      [0, "rgba(255, 220, 160, .7)"],
      [1, "rgba(255, 140, 100, 0)"],
    ]);
    SHORES.forEach(shore => drawShore(shore, 1));
    fillScreen(ctx.createLinearGradient(0, horizonY, 0, height), [
      [0, "rgba(24, 20, 60, .25)"],
      [1, "rgba(12, 12, 40, .7)"],
    ]);
    drawGlints(time, sunX);
    ctx.restore();
    shadeTop("8, 8, 30");
  }

  /* ---------- choosing and showing ---------- */

  // the first one is the default; "edge" shows behind the page when it is scrolled past its end
  const WALLPAPERS = [
    { id: "ember", name: "Ember", edge: "#2a140a", draw: drawEmber },
    { id: "bubbles", name: "Bubbles", edge: "#04203f", draw: drawBubbles },
    { id: "meadow", name: "Meadow", edge: "#12350c", draw: drawMeadow },
    { id: "orbit", name: "Orbit", edge: "#01030a", draw: drawOrbit },
    { id: "lake", name: "Summer night", edge: "#141a44", draw: drawLake },
  ];
  let current = WALLPAPERS[0];
  let time = 0;

  const menuItems = new Map();
  const nextButton = document.getElementById("next-wallpaper");

  /* The browser may block the storage; then the choice lasts until the page is closed */
  function savedId() {
    try {
      return localStorage.getItem(STORAGE_KEY);
    } catch {
      return null;
    }
  }

  function saveId(id) {
    try {
      localStorage.setItem(STORAGE_KEY, id);
    } catch {
      // nothing to do, see savedId
    }
  }

  function use(wallpaper) {
    current = wallpaper;
    document.documentElement.style.setProperty("--desk", wallpaper.edge);
    document.querySelector('meta[name="theme-color"]').content = wallpaper.edge;
    menuItems.forEach((item, id) => item.setAttribute("aria-checked", String(id === wallpaper.id)));
    nextButton.title = `Wallpaper: ${wallpaper.name}`;
    current.draw(time);
  }

  function choose(wallpaper) {
    use(wallpaper);
    saveId(wallpaper.id);
  }

  function buildMenu() {
    const heading = document.getElementById("wallpaper-menu");
    const rows = WALLPAPERS.map(wallpaper => {
      const row = document.createElement("li");
      const item = document.createElement("button");
      row.setAttribute("role", "presentation");
      item.type = "button";
      item.setAttribute("role", "menuitemradio");
      item.textContent = wallpaper.name;
      // the menu stays open, so the wallpapers can be tried one after another
      item.addEventListener("click", () => choose(wallpaper));
      menuItems.set(wallpaper.id, item);
      row.append(item);
      return row;
    });
    heading.after(...rows);
  }

  function resize() {
    const ratio = Math.min(devicePixelRatio || 1, MAX_PIXEL_RATIO);
    width = innerWidth;
    height = innerHeight;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  }

  function animate() {
    let lastDraw = 0;
    const loop = now => {
      if (now - lastDraw > FRAME_MS) {
        time++;
        current.draw(time);
        lastDraw = now;
      }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  nextButton.addEventListener("click", () => {
    choose(WALLPAPERS[(WALLPAPERS.indexOf(current) + 1) % WALLPAPERS.length]);
  });

  let resizeTimer;
  addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      resize();
      current.draw(time);
    }, RESIZE_DELAY_MS);
  });

  buildMenu();
  resize();
  use(WALLPAPERS.find(wallpaper => wallpaper.id === savedId()) || WALLPAPERS[0]);
  if (!still) animate();
})();
