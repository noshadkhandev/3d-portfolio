const { chromium } = require("playwright"),
  assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({
    executablePath:
      process.env.BROWSER_PATH ||
      "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    const base = process.env.BASE_URL || "http://localhost:3123";
    const errors = [];
    async function create(reduced = false) {
      const page = await browser.newPage({
        viewport: { width: 1366, height: 820 },
        reducedMotion: reduced ? "reduce" : "no-preference",
        hasTouch: reduced,
      });
      page.on("pageerror", (e) => {
        console.log(e.message);
        errors.push(e.message);
      });
      page.on("console", (m) => {
        if (m.type() === "error") {
          console.log(m.text().slice(0, 200));
          errors.push(m.text().slice(0, 90));
        }
      });
      if (reduced)
        await page.addInitScript(() => {
          const old = HTMLCanvasElement.prototype.getContext;
          HTMLCanvasElement.prototype.getContext = function (kind, ...args) {
            return kind === "webgl2" ? null : old.call(this, kind, ...args);
          };
        });
      await page.goto(base, { waitUntil: "domcontentloaded", timeout: 90000 });
      await page.waitForSelector("#Home h1");
      assert.equal(await page.locator(".loader").count(), 0);
      return page;
    }
    const p = await create(true);
    const check = async () =>
      p.evaluate(() =>
        [...document.querySelectorAll("section")].map((s) => [
          s.id,
          Math.round(s.getBoundingClientRect().height),
          [
            ...s.querySelectorAll(
              "h1,h2,h3,button,a,select,textarea,input,summary,.headline span",
            ),
          ]
            .filter((e) => {
              const r = e.getBoundingClientRect();
              return (
                r.width > 0 &&
                (r.right > innerWidth + 1 ||
                  r.left < -1 ||
                  (e.matches("h1,h2,h3,.headline span") &&
                    e.scrollWidth > e.clientWidth + 2))
              );
            })
            .map((e) => e.innerText.slice(0, 19)),
        ]),
      );
    for (const [width, height] of [
      [360, 780],
      [390, 844],
      [430, 932],
      [768, 1024],
      [1024, 768],
      [1366, 768],
      [1440, 900],
      [1920, 1080],
    ]) {
      await p.setViewportSize({ width, height });
      await p.waitForTimeout(260);
      for (let i = 0; i < 5; i++) {
        await p.locator(".headline button").click();
        await p.waitForTimeout(50);
        const clip = await p.evaluate(() =>
          [...document.querySelectorAll(".headline span")].some(
            (s) => s.scrollWidth > s.clientWidth + 1,
          ),
        );
        assert(!clip, "headline clipped at " + width);
      }
      const issues = (await check()).filter((s) => s[2].length);
      console.log(
        width,
        JSON.stringify(issues),
        await p.evaluate(() => document.documentElement.scrollWidth),
      );
      assert.equal(
        await p.evaluate(() => document.documentElement.scrollWidth),
        width,
      );
      assert.deepEqual(issues, []);
      if (width === 360 || width === 768 || width === 1440)
        await p.screenshot({
          path: ".test/layout" + width + ".jpg",
          fullPage: true,
          quality: 75,
        });
    }
    await p.setViewportSize({ width: 390, height: 844 });
    await p.locator(".theme").tap();
    await p.locator(".menu").tap();
    await p.locator('nav a[href="#Services"]').tap();
    await p.waitForTimeout(300);
    const rows = p.locator("#Services .rows button"),
      demo = p.locator(".demo");
    for (const i of [0, 1, 2, 3, 4, 5, 6, 7]) {
      await rows.nth(i).click();
      if (i === 0 || i === 7) {
        await demo.getByText("Mobile", { exact: true }).click();
        if (i === 0) await demo.getByText("Build website").click();
        await demo.getByText("Explore").click();
        await demo.getByText("Back").click();
      } else if (i === 1) {
        await demo.getByText("Mark complete").click();
        await demo.getByText("Stats").click();
        assert.match(await demo.innerText(), /1 of 1/);
      } else if (i === 3) {
        await demo.locator("input").fill("77");
      } else if (i === 4) {
        await demo.getByText(/Add to cart/).click();
        await demo.getByLabel("Add Studio headphones").click();
        await demo.getByText(/178/).click();
        await demo.getByText("Shop again").click();
      } else {
        await demo.locator("select").selectOption("1");
        await demo.locator("button").click();
        await p.waitForTimeout(1050);
        assert.match(
          await demo.locator("pre").innerText(),
          /200 OK|broken link/,
        );
      }
    }
    await p.locator(".demoArea a").click();
    assert.equal(
      await p.locator("#Contact select").inputValue(),
      "Responsive Web Design",
    );
    for (let i = 0; i < 6; i++)
      await p.locator("#Process .rows button").nth(i).click();
    await p.locator(".frame").first().tap();
    await p.getByLabel("Zoom in").click();
    await p.locator("dialog .close").tap();
    await p.locator("#Skills .btn").click();
    assert.equal(await p.locator("#Skills .choices button").count(), 18);
    await p.locator(".groupTabs button").last().tap();
    await p.locator("#Projects .ribbon").focus();
    await p.keyboard.press("ArrowRight");
    assert.equal(
      await p
        .locator(".projectInfo h3")
        .innerText()
        .then((s) => s.toLowerCase()),
      "weathernow",
    );
    await p.getByText("Case study").click();
    await p.locator("dialog .close").tap();
    await p.close();
    const q = await create();
    await q.waitForTimeout(3000);
    for (const section of [
      "Home",
      "About",
      "Skills",
      "Projects",
      "Certificates",
      "Services",
      "Process",
      "Contact",
    ]) {
      await q.locator("#" + section).evaluate((el) => el.scrollIntoView());
      await q.waitForTimeout(1400);
      if (section === "Skills") {
        for (let n = 0; n < 18; n++) {
          await q.locator(".holo").press("ArrowRight");
          await q.waitForTimeout(180);
        }
        await q.getByLabel("Next skill").click();
        await q.waitForTimeout(1450);
        assert.equal(await q.locator(".skillCount").count(),1)
        await q
          .locator(".holo")
          .evaluate((el) => el.scrollIntoView({ block: "center" }));
      }
      if (section === "Projects") {
        await q.locator(".ribbon").scrollIntoViewIfNeeded();
        const rect = await q.locator(".ribbon").boundingBox();
        await q.mouse.move(
          rect.x + rect.width * 0.58,
          rect.y + rect.height * 0.5,
        );
        await q.mouse.down();
        await q.mouse.move(
          rect.x + rect.width * 0.32,
          rect.y + rect.height * 0.5,
          { steps: 6 },
        );
        await q.mouse.up();
        assert.match(
          await q.locator(".projectInfo h3").innerText(),
          /weather/i,
        );
        await q.waitForTimeout(1250);
        await q
          .locator(".ribbon")
          .evaluate((el) => el.scrollIntoView({ block: "center" }));
      }
      await q.screenshot({
        path: ".test/new" + section + ".jpg",
        quality: 85,
        timeout: 60000,
      });
      console.log(section, await q.locator("#" + section + " canvas").count());
    }
    await q.locator(".theme").click();
    await q.evaluate(() => scrollTo(0, 0));
    await q.waitForTimeout(2000);
    await q.screenshot({ path: ".test/light.jpg" });
    assert.deepEqual(errors, []);
    console.log("passed");
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
