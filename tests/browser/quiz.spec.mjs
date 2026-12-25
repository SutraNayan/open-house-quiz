import { expect, test } from "@playwright/test";
import "../../quiz/agent.js";

const sampleChoices = [
  "Having coffee out back",
  "Use it as it is",
  "Give me the extra bedroom",
  "In the next 3 months",
  "Keep looking. That’s my limit.",
  "Ask about an offer. I have a letter from a lender."
];
const buyerType = "The “Coffee’s Out Back” Buyer";
const noteLabel = "Any other must-haves? (optional)";
const customMustHave = "Fenced yard & space for a <garden>";

async function finishQuiz(page) {
  await page.getByRole("button", { name: "Start the quiz" }).tap();
  for (const [index, choice] of sampleChoices.entries()) {
    const answer = page.getByRole("button", { name: choice, exact: true });
    await expect(answer).toBeInViewport();
    const quizFitting = await page.locator(".quiz-main").evaluate(main => (
      main.scrollHeight <= main.clientHeight + 1 && main.scrollWidth <= main.clientWidth + 1
    ));
    expect(quizFitting).toBe(true);
    await answer.tap();
    const next = index === sampleChoices.length - 1 ? "See my result" : "Next question";
    const advance = page.getByRole("button", { name: next, exact: true });
    const change = page.getByRole("button", { name: "Change answer", exact: true });
    await expect(advance).toBeInViewport({ ratio: 1 });
    await expect(change).toBeInViewport({ ratio: 1 });
    const [advanceBox, changeBox] = await Promise.all([advance.boundingBox(), change.boundingBox()]);
    expect(advanceBox.width).toBeCloseTo(changeBox.width, 0);
    expect(advanceBox.height).toBeCloseTo(changeBox.height, 0);
    expect(advanceBox.y).toBeCloseTo(changeBox.y, 0);
    expect(advanceBox.height).toBeGreaterThanOrEqual(48);
    await advance.tap();
  }
  await expect(page.getByRole("heading", { name: buyerType })).toBeVisible();
}

test("a buyer can answer all six questions and send an optional sign-up", async ({ page }) => {
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  const signups = [];
  await page.route("**/api/signup", async route => {
    signups.push(route.request().postDataJSON());
    if (signups.length === 1) {
      await route.fulfill({ status: 429, json: { ok: false, error: "Too many tries. Give it a minute and try again." } });
      return;
    }
    await route.fulfill({ status: 201, json: { ok: true } });
  });
  await page.goto("/");
  await expect(page).toHaveTitle("OH! | Open House Buyer Quiz");
  await expect(page.getByText("An open house quiz from " + globalThis.quizAgent.name)).toBeVisible();
  await finishQuiz(page);
  await page.getByRole("button", { name: "See my buying plan" }).tap();
  await page.getByRole("button", { name: "Yes, I’d like help" }).tap();
  await expect(page.getByRole("heading", { name: "Any must-haves?" })).toBeVisible();
  await page.getByRole("checkbox", { name: "Home office" }).check();
  await page.getByRole("checkbox", { name: "Outdoor space" }).check();
  await page.getByRole("checkbox", { name: "Laundry room" }).check();
  await page.getByRole("checkbox", { name: "Air conditioning" }).check();
  const note = page.getByRole("textbox", { name: noteLabel, exact: true });
  await expect(note).toHaveAttribute("maxlength", "200");
  await note.fill(customMustHave);
  await page.getByRole("button", { name: "Continue" }).tap();
  await expect(page.getByText("Home office, Outdoor space, Laundry room, Air conditioning")).toBeVisible();
  await expect(page.getByText(customMustHave, { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Edit must-haves" }).tap();
  await expect(page.getByRole("checkbox", { name: "Home office" })).toBeChecked();
  await expect(page.getByRole("checkbox", { name: "Outdoor space" })).toBeChecked();
  await expect(page.getByRole("checkbox", { name: "Laundry room" })).toBeChecked();
  await expect(page.getByRole("checkbox", { name: "Air conditioning" })).toBeChecked();
  await expect(note).toHaveValue(customMustHave);
  await page.getByRole("button", { name: "Continue" }).tap();
  await test.step("check the gold actions and the contact footer at two phone widths", async () => {
    const viewport = page.viewportSize();
    const badge = page.locator(".brokerage-badge");
    const edit = page.getByRole("button", { name: "Edit must-haves", exact: true });
    const send = page.getByRole("button", { name: "Send my details", exact: true });
    await expect(badge).toBeVisible();
    await expect(edit).toHaveCSS("border-top-color", "rgb(150, 116, 65)");
    await expect(send).toHaveCSS("border-top-color", "rgb(194, 154, 78)");
    await expect(edit).toHaveCSS("border-top-width", "1px");
    await expect(send).toHaveCSS("border-top-width", "1px");
    await badge.evaluate(footer => footer.ownerDocument.fonts.ready.then(() => undefined));
    for (const size of [viewport, { width: 320, height: 510 }]) {
      await page.setViewportSize(size);
      const layout = await badge.evaluate(footer => {
        const [identity, contacts] = footer.querySelectorAll(".footer-identity, .brokerage-contacts");
        const [left, right] = [identity.getBoundingClientRect(), contacts.getBoundingClientRect()];
        const logos = [...footer.querySelectorAll(".brokerage-logos > div")];
        const phoneLinks = [...contacts.querySelectorAll("a")];
        return {
          widths: [left.width, right.width],
          dividerOffset: logos[1].getBoundingClientRect().left - right.left,
          logoOffsets: logos.map(cell => {
            const { left, width } = cell.getBoundingClientRect();
            const logo = cell.firstElementChild.getBoundingClientRect();
            return logo.left + logo.width / 2 - (left + width / 2);
          }),
          phoneFits: phoneLinks.every(link => {
            const number = link.querySelector("strong").getBoundingClientRect();
            const label = link.querySelector("span").getBoundingClientRect();
            return label.right <= number.left && Math.abs(label.y - number.y) <= 5
              && number.right <= link.getBoundingClientRect().right + 1;
          })
        };
      });
      expect(layout.widths[0]).toBeCloseTo(layout.widths[1], 0);
      expect(Math.abs(layout.dividerOffset)).toBeLessThanOrEqual(1);
      for (const offset of layout.logoOffsets) expect(Math.abs(offset)).toBeLessThanOrEqual(1);
      expect(layout.phoneFits).toBe(true);
    }
    await page.setViewportSize(viewport);
  });
  await page.getByRole("textbox", { name: "Name", exact: true }).fill("Jordan Lee");
  await page.getByRole("textbox", { name: "Email", exact: true }).fill("jordan@example.com");
  await page.getByRole("checkbox", { name: /may contact me/ }).check();
  await page.getByRole("button", { name: "Send my details" }).tap();
  await expect(page.getByRole("alert")).toHaveText("Too many tries. Give it a minute and try again.");
  await expect(page.getByRole("textbox", { name: "Email", exact: true })).toHaveValue("jordan@example.com");
  await expect(page.getByText(customMustHave, { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Send my details" }).tap();

  await expect(page.getByRole("heading", { name: "You're signed up" })).toBeVisible();
  const expectedSignup = {
    name: "Jordan Lee",
    email: "jordan@example.com",
    phone: "",
    buyerType,
    mustHaves: ["office", "outdoors", "laundry", "air-conditioning"],
    customMustHave,
    consent: true,
    website: ""
  };
  expect(signups).toEqual([expectedSignup, expectedSignup]);
  await page.getByRole("button", { name: "Play again" }).tap();
  await expect(page.getByRole("button", { name: sampleChoices[0], exact: true })).toBeVisible();
  expect(errors).toEqual([]);
});

test("a buyer can download their share card and open its public link", async ({ page, context, baseURL }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", { value: undefined });
  });
  await page.goto("/");
  await finishQuiz(page);
  await page.getByRole("button", { name: "Share result" }).tap();

  const card = page.getByRole("dialog", { name: "Your share card" });
  const image = card.getByRole("img", { name: /^OH!.*Coffee’s Out Back/ });
  await expect(image).toBeVisible();
  await expect.poll(() => image.evaluate(img => [img.naturalWidth, img.naturalHeight])).toEqual([1080, 1350]);
  const saveImage = card.getByRole("link", { name: "Save image" });
  await expect(saveImage).toBeInViewport();
  const downloaded = page.waitForEvent("download");
  await saveImage.tap();
  const download = await downloaded;
  expect(download.suggestedFilename()).toBe("oh-coffee-out-back.png");
  expect(await download.failure()).toBeNull();

  await card.getByRole("button", { name: "Close share card" }).tap();
  const copyLink = page.getByRole("button", { name: "Copy link" });
  await copyLink.tap();
  const copyDialog = page.getByRole("dialog", { name: "Copy result link" });
  const link = copyDialog.getByLabel("Result link");
  await expect(link).toHaveValue(baseURL + "/?result=coffee-out-back");
  const resultUrl = await link.inputValue();
  await copyDialog.getByRole("button", { name: "Done" }).tap();
  await expect(copyLink).toBeFocused();

  const recipient = await context.newPage();
  await recipient.goto(resultUrl);
  await expect(recipient.getByRole("heading", { name: buyerType })).toBeVisible();
  await recipient.getByRole("button", { name: "Take the quiz" }).tap();
  await expect(recipient).toHaveURL(baseURL + "/");
  await expect(recipient.getByRole("button", { name: sampleChoices[0], exact: true })).toBeVisible();
});

test("the phone demo keeps a sample checklist and inbox alert in the tab", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 510 });
  const signups = [];
  await page.route("**/api/signup", async route => {
    signups.push(route.request().method());
    await route.abort();
  });
  await page.goto("/?demo=1");
  await finishQuiz(page);
  await page.getByRole("button", { name: "See my buying plan" }).tap();
  await page.getByRole("button", { name: "I’m good for now" }).tap();

  const heading = page.getByRole("heading", { name: "Thanks for playing" });
  const back = page.getByRole("button", { name: "Back to my result" });
  const replay = page.getByRole("button", { name: "Play again" });
  await expect(heading).toBeInViewport({ ratio: 1 });
  await expect(back).toBeInViewport({ ratio: 1 });
  await expect(replay).toBeInViewport({ ratio: 1 });
  const [titleBox, backBox, replayBox, mainBox] = await Promise.all([
    heading.boundingBox(),
    back.boundingBox(),
    replay.boundingBox(),
    page.locator(".quiz-main").boundingBox()
  ]);
  expect(backBox.width).toBeCloseTo(replayBox.width);
  expect(backBox.height).toBeCloseTo(replayBox.height);
  expect(backBox.y - titleBox.y - titleBox.height).toBeGreaterThanOrEqual(23);
  const contentCenter = (titleBox.y + backBox.y + backBox.height) / 2;
  expect(Math.abs(contentCenter - (mainBox.y + mainBox.height / 2))).toBeLessThan(1);

  await back.tap();
  await page.getByRole("button", { name: "See my buying plan" }).tap();
  await page.getByRole("button", { name: "Yes, I’d like help" }).tap();
  await expect(page.getByRole("checkbox")).toHaveCount(10);
  await expect(page.locator(".must-have-grid")).toHaveCSS("border-top-color", "rgb(150, 116, 65)");
  for (const height of [510, 511, 545, 546, 590, 591]) {
    await page.setViewportSize({ width: 320, height });
    expect(await page.locator("html").evaluate(root => root.scrollHeight)).toBe(height);
  }
  await page.setViewportSize({ width: 320, height: 510 });
  await page.getByRole("checkbox", { name: "Laundry room" }).check();
  await page.getByRole("checkbox", { name: "Air conditioning" }).check();
  await page.getByRole("textbox", { name: noteLabel, exact: true }).fill("Fenced yard");
  await page.getByRole("button", { name: "Continue" }).tap();
  const saveRequest = page.getByRole("button", { name: "Save sample request" });
  await saveRequest.tap();
  await expect(saveRequest).toBeVisible();
  await page.getByRole("checkbox", { name: /agree to use these sample details/ }).check();
  await saveRequest.tap();
  await expect(page.getByRole("heading", { name: "Your request is saved" })).toBeVisible();
  await page.getByRole("button", { name: "See demo alert" }).tap();
  await expect(page.getByRole("heading", { name: "Demo inbox" })).toBeVisible();
  const alert = page.getByRole("article", { name: "Sample sign-up alert" });
  await expect(alert).toContainText("Jordan Lee");
  await expect(alert).toContainText(buyerType);
  await expect(alert).toContainText("Laundry room, Air conditioning");
  await expect(alert).toContainText("Fenced yard");
  await page.reload();
  await page.getByRole("button", { name: "Open demo inbox" }).tap();
  await expect(alert).toContainText("Laundry room, Air conditioning");
  await expect(alert).toContainText("Fenced yard");
  expect(signups).toEqual([]);
});
