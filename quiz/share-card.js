/* exported quizShareCard */

const quizShareCard = (() => {
  const width = 1080;
  const height = 1350;
  const navy = "#14213d";
  const ivory = "#faf7f0";
  const gold = "#dbc08b";
  const serif = '"Cormorant Garamond", Georgia, serif';
  const sans = 'Manrope, Arial, sans-serif';
  const maxTitleSize = 110;
  const wordmarkFont = "italic 500 82px " + serif;
  const titleFont = "600 " + maxTitleSize + "px " + serif;
  const bodyFont = "400 43px " + sans;
  const creditFont = "600 38px " + sans;
  const brokerageFont = "600 54px " + serif;
  const agent = globalThis.quizAgent;
  const credit = "An open house quiz from " + agent.name;

  const dialog = document.getElementById("result-card");
  const status = dialog.querySelector("[data-card-status]");
  const preview = dialog.querySelector("img");
  const shareButton = dialog.querySelector("[data-share-image]");
  const saveLink = dialog.querySelector("[data-save-image]");
  const equalHousing = document.querySelector(".quiz-footer-eho");
  let currentCard;

  function wrapText(context, text, maxWidth) {
    const lines = [];
    let line = "";
    for (const word of text.split(" ")) {
      const next = line ? line + " " + word : word;
      if (line && context.measureText(next).width > maxWidth) {
        lines.push(line);
        line = word;
      } else {
        line = next;
      }
    }
    lines.push(line);
    return lines;
  }

  function layoutTitle(context, title, maxWidth) {
    const words = title.replace("” Buyer", "”\u00a0Buyer").split(" ");
    context.font = titleFont;
    let lines = [title];
    let widestLine = context.measureText(title).width;

    // Keep "The" with the name and keep "Buyer" with the closing quote.
    for (let split = 2; split < words.length; split++) {
      const first = words.slice(0, split).join(" ");
      const second = words.slice(split).join(" ");
      const wider = Math.max(context.measureText(first).width, context.measureText(second).width);
      if (wider < widestLine) {
        lines = [first, second];
        widestLine = wider;
      }
    }
    return { lines, size: Math.min(maxTitleSize, Math.floor(maxTitleSize * maxWidth / widestLine)) };
  }

  async function makeImage({ title, punch }) {
    await Promise.all([
      document.fonts.load(wordmarkFont),
      document.fonts.load(titleFont),
      document.fonts.load(bodyFont),
      document.fonts.load(creditFont),
      equalHousing.decode()
    ]);

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    const left = 100;
    const inset = 30;
    const footerTop = 1000;
    const textWidth = width - 2 * left;

    context.fillStyle = navy;
    context.fillRect(0, 0, width, height);
    context.fillStyle = "#fffefb";
    context.fillRect(inset, footerTop, width - 2 * inset, height - footerTop - inset);
    context.strokeStyle = gold;
    context.lineWidth = 2;
    context.strokeRect(inset, inset, width - 2 * inset, height - 2 * inset);

    context.font = wordmarkFont;
    context.fillStyle = ivory;
    context.fillText("OH", left, 155);
    context.fillStyle = gold;
    context.fillText("!", left + context.measureText("OH").width, 155);
    context.fillRect(left, 205, textWidth, 2);
    context.fillRect(inset, footerTop, width - 2 * inset, 2);

    const { lines: titleLines, size: titleSize } = layoutTitle(context, title, textWidth);
    context.font = bodyFont;
    const jokeLines = wrapText(context, punch, textWidth);
    const jokeStep = 60;
    const blockHeight = titleLines.length * titleSize + 35 + jokeLines.length * jokeStep;
    const blockTop = 237 + (645 - blockHeight) / 2;

    context.fillStyle = ivory;
    context.font = "600 " + titleSize + "px " + serif;
    titleLines.forEach((line, index) => context.fillText(line, left, blockTop + titleSize * 0.8 + index * titleSize));
    context.fillStyle = "#eee6d9";
    context.font = bodyFont;
    const jokeBaseline = blockTop + titleLines.length * titleSize + 76;
    jokeLines.forEach((line, index) => context.fillText(line, left, jokeBaseline + index * jokeStep));

    context.font = creditFont;
    context.fillStyle = gold;
    context.fillText(agent.quizAddress, left, 935);

    const housingHeight = 117;
    const housingWidth = housingHeight * equalHousing.naturalWidth / equalHousing.naturalHeight;
    context.fillStyle = navy;
    context.font = brokerageFont;
    context.fillText(agent.brokerage, left, 1106, textWidth - housingWidth - 40);
    context.drawImage(equalHousing, width - left - housingWidth, 1090 - housingHeight / 2, housingWidth, housingHeight);
    context.fillStyle = "#ddd8ce";
    context.fillRect(left, 1167, textWidth, 2);
    context.fillStyle = navy;
    context.font = creditFont;
    context.fillText(credit, left, 1222, textWidth);
    context.font = "400 28px " + sans;
    context.fillText(agent.disclosure, left, 1270, textWidth);

    return new Promise((resolve, reject) => {
      canvas.toBlob(blob => {
        if (blob) resolve(blob);
        else reject(new Error("The card image was empty."));
      }, "image/png");
    });
  }

  function clearCard() {
    if (currentCard?.url) URL.revokeObjectURL(currentCard.url);
    currentCard = null;
    preview.removeAttribute("src");
    preview.hidden = true;
    saveLink.removeAttribute("href");
    saveLink.hidden = true;
    shareButton.hidden = true;
    shareButton.disabled = false;
  }

  async function open(buyer) {
    if (dialog.open) return;
    clearCard();
    const card = {};
    currentCard = card;
    status.textContent = "Making your card…";
    dialog.showModal();

    try {
      const blob = await makeImage(buyer);
      if (currentCard !== card || !dialog.open) return;

      const filename = "oh-" + buyer.shareId + ".png";
      card.url = URL.createObjectURL(blob);
      card.shareData = { files: [new File([blob], filename, { type: "image/png" })] };
      preview.alt = "OH! " + buyer.title + ". " + buyer.punch + " " + credit + ".";
      preview.src = card.url;
      preview.hidden = false;
      saveLink.href = card.url;
      saveLink.download = filename;
      saveLink.hidden = false;
      status.textContent = "";
      shareButton.hidden = !(navigator.share && navigator.canShare?.(card.shareData));
    } catch {
      if (currentCard !== card || !dialog.open) return;
      status.textContent = "The card couldn’t load. Close it and try again, or use Copy link.";
    }
  }

  shareButton.addEventListener("click", async () => {
    if (!currentCard?.shareData) return;
    const card = currentCard;
    shareButton.disabled = true;
    status.textContent = "";
    try {
      await navigator.share(card.shareData);
    } catch (error) {
      if (currentCard === card && dialog.open && error.name !== "AbortError") {
        status.textContent = "You can use Save image to share the card.";
      }
    } finally {
      if (currentCard === card) shareButton.disabled = false;
    }
  });
  dialog.addEventListener("close", () => {
    if (!dialog.open) clearCard();
  });

  return { open };
})();
