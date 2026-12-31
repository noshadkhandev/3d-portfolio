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
    const page = await browser.newPage();
    const errors = [];
    page.on("pageerror", (e) => {
      console.log(e.message);
      errors.push(e.message);
    });
    page.on("console", (m) => {
      if (m.type() === "error") console.log(m.text().slice(0, 250));
    });
    const base = process.env.BASE_URL || "http://localhost:3123";
    await page.goto(base, { waitUntil: "domcontentloaded", timeout: 90000 });
    await page
      .locator(".stage canvas[data-engine]")
      .waitFor({ timeout: 60000 });
    await page.waitForTimeout(2500);
    for (const [width, height] of [
      [1920, 1080],
      [1440, 900],
      [1024, 768],
      [768, 1024],
      [390, 844],
      [360, 780],
      [320, 640],
    ]) {
      await page.setViewportSize({ width, height });
      await page.waitForTimeout(700);
      await page
        .waitForFunction(
          () => document.documentElement.scrollWidth <= innerWidth,
          null,
          { timeout: 6000 },
        )
        .catch(async () =>
          console.log(
            await page.evaluate(() =>
              [...document.querySelectorAll("body *")]
                .filter((e) => e.getBoundingClientRect().right > innerWidth)
                .slice(0, 15)
                .map((e) => [
                  e.tagName,
                  e.className,
                  e.getBoundingClientRect().right,
                ]),
            ),
          ),
        );
      console.log(
        width,
        await page.evaluate(() => [
          document.body.scrollWidth,
          document.querySelector("h1").getBoundingClientRect().right,
          document.querySelector(".stage canvas")?.width,
        ]),
      );
      await page.screenshot({
        path: ".test/" + width + ".jpg",
        quality: 80,
        timeout: 60000,
      });
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
      if (width === 1440) {
        assert.equal(await page.locator(".controls button").count(), 0);
        assert.equal(await page.locator("#About img").count(), 0);
        const device = await page.locator(".stage").boundingBox();
        for (const side of [0.05, 0.95]) {
          await page.mouse.move(
            device.x + device.width * side,
            device.y + device.height * side,
          );
          await page.waitForTimeout(600);
          await page.screenshot({ path: ".test/tilt-" + side + ".jpg" });
        }
        await page.locator('nav a[href="#About"]').click();
        await page.waitForTimeout(2300);
        await page.screenshot({ path: ".test/about.jpg" });
        await page.locator('nav a[href="#Home"]').click();
        await page.waitForTimeout(2000);
        await page.locator('.actions a[href="#Projects"]').click();
        await page.waitForTimeout(7000);
        await page.screenshot({
          path: ".test/gallery.jpg",
          quality: 80,
          timeout: 60000,
        });
        await page.locator('nav a[href="#Home"]').click();
        await page.waitForTimeout(3000);
      }
    }
    await page.locator(".menu").click();
    await page.locator('nav a[href="#Projects"]').click();
    await page.waitForTimeout(1700);
    await page.getByText("Mobile Applications", { exact: true }).click();
    await page.getByText(/No published/).waitFor();
    await page.getByText("All Projects").click();
    await page.locator("article button").first().click();
    await page.keyboard.press("Escape");
    await page.locator(".frame").first().focus();
    await page.keyboard.press("Enter");
    await page.keyboard.press("ArrowRight");
    await page.getByLabel("Zoom in").click();
    await page
      .getByText("150%", { exact: false })
      .waitFor({ timeout: 3000 })
      .catch(() => {});
    assert.match(await page.locator(".tools").innerText(), /150/);
    await page.keyboard.press("Escape");
    assert.equal(
      (await page.request.post(base + "/api/contact", { data: {} })).status(),
      422,
    );
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.addInitScript(() => {
      const original = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (kind, ...args) {
        if (kind === "webgl2") return null;
        return original.call(this, kind, ...args);
      };
    });
    await page.goto(base);
    await page.waitForSelector("#Home h1");
    assert.equal(await page.locator(".loader").count(), 0);
    await page.locator(".stage .fallback").waitFor();
    await page.waitForFunction(() =>
      Array.from(document.querySelectorAll(".stage .fallback canvas")).every(
        (c) =>
          c.getContext("2d").getImageData(c.width / 2, c.height / 2, 1, 1)
            .data[3] === 255,
      ),
    );
    await page.screenshot({ path: ".test/portrait-fallback.jpg" });
    await page.locator("#Services button").first().click();
    assert.equal(
      await page
        .locator("#Services button")
        .first()
        .getAttribute("aria-expanded"),
      "true",
    );
    assert.equal(
      await page.locator("form").evaluate((form) => form.checkValidity()),
      false,
    );
    assert.deepEqual(errors, []);
    console.log("Passed");
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
