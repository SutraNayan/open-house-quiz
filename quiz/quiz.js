/* global quizDemo, quizShareCard */
/* exported mustHavesSummary, selectedMustHaves */

const quiz = [
  {
    question: "You’ve been in the house for ten seconds. What are you already doing in your head?",
    fact: "Picturing yourself using something can change how much you like it.",
    source: "https://academic.oup.com/jcr/article/38/6/988/1793417",
    answers: [
      { label: "Having coffee out back", shareId: "coffee-out-back", reveal: "Ten seconds in, and you already know where you’d leave your coffee to get cold.", title: "The “Coffee’s Out Back” Buyer", summary: "You want a spot outside for your morning coffee.", punch: "You’ve already picked your coffee spot. The house tour is just getting started." },
      { label: "Taking a work call with the door closed", shareId: "finally-a-door", reveal: "You saw a room with a door and pictured saying “I’m on a call” just once.", title: "The “Finally, a Door” Buyer", summary: "You want a quiet room where you can take a work call.", punch: "You’ve already taken your first work call there. The door did a great job." },
      { label: "Getting ready without waiting for the bathroom", shareId: "two-bathrooms", reveal: "In the morning you just pictured, nobody’s yelling, “Are you almost done?”", title: "The “Two Bathrooms, Please” Buyer", summary: "You’d like another bathroom so getting ready is easier.", punch: "You can already picture a morning where nobody yells through a door." },
      { label: "Making dinner while everyone hangs out nearby", shareId: "stay-for-dinner", reveal: "Somehow the best part of the story always happens while you’re at the stove.", title: "The “Stay for Dinner” Buyer", summary: "You want a kitchen where you can cook and still talk to everyone.", punch: "You’d like to make dinner and hear the good part of the story." },
      { label: "We just met. At least offer me a cookie.", shareId: "we-just-met", reveal: "Fair. The cookie was supposed to be in question two.", title: "The “We Just Met” Buyer", punch: "Fair enough. This quiz did get personal before offering you a cookie." }
    ]
  },
  {
    question: "The kitchen works. It just thinks it’s still 1994. What would you do?",
    fact: "In experiments, people often guessed their own projects would take less time than they actually did.",
    source: "https://bear.warrington.ufl.edu/brenner/mar7588/Papers/buehler-et-al-1994.pdf",
    answers: [
      { label: "Use it as it is", reveal: "You’d keep it. Pancakes don’t care what year the cabinets are from.", summary: "You’re fine with an older kitchen that works." },
      { label: "Get a price before I decide", reveal: "You can picture new cabinets. You’d also like to picture some money left in the bank.", summary: "You’d price out a kitchen remodel before deciding." },
      { label: "Redo it", reveal: "In your head, someone’s already at the door asking where to put the new fridge.", summary: "You’re up for redoing the kitchen." },
      { label: "Keep looking for one that’s already done", reveal: "You’d like your first kitchen job to be breakfast.", summary: "You’d look for a kitchen that’s already done." }
    ]
  },
  {
    question: "Same price. One home has an extra bedroom. The other is closer to the places you go every week. Which would you pick?",
    fact: "In a study of workers in England, people with longer trips to work tended to be less happy with the free time they had.",
    source: "https://link.springer.com/article/10.1007/s11116-019-09983-9",
    answers: [
      { label: "Give me the extra bedroom", reveal: "You’d take the extra room. The dining table might finally get to be a dining table.", summary: "You’d take an extra bedroom over a shorter drive." },
      { label: "Give me the shorter drive", reveal: "You’d take the shorter drive. It’d be nice to finish a podcast on the couch once in a while.", summary: "You’d take a shorter drive over an extra bedroom." },
      { label: "I’d try both drives first", reveal: "You want to see how the drive feels on a regular day. You’re taking the house for a test drive.", summary: "You’d try both drives before choosing." }
    ]
  },
  {
    question: "When would you like to move?",
    answers: [
      { label: "In the next 3 months", reveal: "You’d like to move soon. The moving boxes might actually get used this time.", summary: "You’re hoping to move in the next three months." },
      { label: "In about 4–6 months", reveal: "You’re thinking a few months ahead. You’ve got time to see what’s out there.", summary: "You’re hoping to move in about four to six months." },
      { label: "More than 6 months from now", reveal: "You’re looking ahead. Today can help you figure out what you’d want when the time comes.", summary: "You’re thinking more than six months ahead." },
      { label: "I’m just looking today", reveal: "An open house is a perfectly good Saturday plan.", summary: "You’re just looking for now." }
    ]
  },
  {
    question: "You love the house. Then you see the price. It’s more than you planned. What do you do?",
    answers: [
      { label: "Keep looking. That’s my limit.", reveal: "You’d stick to your budget. The house can flirt all it wants.", summary: "If the price goes over your budget, you’d keep looking." },
      { label: "Ask if the seller would take less", reveal: "You like the house. You’d like the price to meet you halfway.", summary: "If the price is high, you’d ask if the seller would take less." },
      { label: "See what it would cost me each month", reveal: "The house looked great on the tour. Now it has to get along with your grocery bill.", summary: "If a place costs more than planned, you’d check what it would cost each month." },
      { label: "I’m still figuring out what I can spend", reveal: "For now, your number is “Let me get back to you.”", summary: "You’re still figuring out what you’re comfortable spending." },
      { label: "My wallet would like to speak to its lawyer.", reveal: "Fair. Your wallet declines to comment." }
    ]
  },
  {
    question: "You walk out thinking, “I could buy that house.” What’s your first move?",
    answers: [
      { label: "Ask about an offer. I have a letter from a lender.", reveal: "You’ve got your lender’s letter. “I’m just looking” lasted right up until the kitchen.", summary: "You have a letter from a lender and would ask about making an offer." },
      { label: "Call the lender I’ve been talking to", reveal: "That house just moved the call from “sometime this week” to “got a minute?”", summary: "You’d check in with the lender you’re already talking to." },
      { label: "Find a lender and ask where to start", reveal: "Your first question can be, “Hi. What’s my first question?”", summary: "Your next step would be to talk to a lender." },
      { label: "Ask about making a cash offer", reveal: "You’d go straight to talking price. The house was hoping you’d say something nice about the kitchen first.", summary: "You’d ask about making a cash offer." }
    ]
  }
];

const agent = globalThis.quizAgent;
const agentName = escapeHtml(agent.name);
const app = document.getElementById("quiz-app");
const main = app.querySelector(".quiz-main");
const quizScreen = document.getElementById("quiz-screen");
const progress = document.getElementById("quiz-progress");
const quizBack = document.getElementById("quiz-back");
const announcement = document.getElementById("quiz-announcement");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const picks = Array(quiz.length).fill(null);
const contact = { name: "", email: "", phone: "", consent: false, customMustHave: "" };
const housingOptions = Object.entries(globalThis.quizHousingOptions);
const selectedMustHaves = new Set();
const letters = "abcdefgh";
const check = '<svg class="answer-check" viewBox="0 0 24 24" aria-hidden="true">' +
  '<circle cx="12" cy="12" r="11" fill="#c29a4e"/><path d="M7 12.5l3.2 3.2L17 9" fill="none" stroke="#14213d" ' +
  'stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

// Shorter wording, used only when the full question and all answers don't fit on the screen.
const compactQuestions = [
  "You walk in. What are you already picturing?",
  "The kitchen works. It’s stuck in 1994. What now?",
  "Same price. An extra bedroom or a shorter drive?",
  "When would you like to move?",
  "Love the house. It’s over budget. What now?",
  "You’d buy this house. What’s your first move?"
];

const sharedResultId = new URLSearchParams(window.location.search).get("result");
const sharedBuyer = quiz[0].answers.find(answer => answer.shareId === sharedResultId);

let step = 0;
let view = sharedBuyer ? "shared-result" : "welcome";
let fit = "full";
let revealTimer = null;
let sending = false;
let signupError = "";
let signedUpName = "";
let inboxReturnView = "welcome";
document.getElementById("demo-indicator").hidden = !quizDemo.enabled;

function escapeHtml(value) {
  const span = document.createElement("span");
  span.textContent = value;
  return span.innerHTML;
}

// Fill the footer from agent.js so the page itself holds nobody's details.
function fillAgentDetails() {
  for (const element of app.querySelectorAll("[data-agent]")) element.textContent = agent[element.dataset.agent];
  for (const link of app.querySelectorAll("[data-agent-phone]")) {
    link.href = "tel:+1" + agent[link.dataset.agentPhone].replace(/\D/g, "");
  }
  app.querySelector("[data-agent-privacy]").href = agent.privacyUrl;
}

function button(label, action, appearance = "") {
  return '<button type="button" class="action ' + appearance +
    '" data-action="' + action + '">' + label + '</button>';
}

function actions(content) {
  return '<div class="actions">' + content + '</div>';
}

function content(markup) {
  return '<div class="screen-body">' + markup + '</div>';
}

function heading(text, attrs = "", extraClass = "") {
  return '<h1 class="heading' + (extraClass ? " " + extraClass : "") + '" ' + attrs + '>' + text + '</h1>';
}

// Alignment follows the content: a paragraph long enough to run about three lines on a
// phone is justified; a sentence or two stays start-aligned so its word gaps don't stretch.
const JUSTIFY_FROM = 120;
function prose(text, className) {
  return '<p class="' + className + (text.length >= JUSTIFY_FROM ? " justify" : "") + '">' + text + '</p>';
}

// Story screens (reveal, research, result, plan) are a column of sections with the same
// space before, between and after them. Each section enters in turn (--s sets its delay).
// A section passed as {static: markup} doesn't animate, e.g. the answer card that glides in.
function story(...sections) {
  let order = 0;
  return '<div class="screen-body story-body">' + sections.filter(Boolean).map(section =>
    typeof section === "object"
      ? '<div class="story-section is-static">' + section.static + '</div>'
      : '<div class="story-section" style="--s: ' + order++ + '">' + section + '</div>'
  ).join("") + '</div>';
}


// The reveal is the back of the answer card: the tapped card flips over to show it.
// A quiet "You said" line above it keeps the answer in view without looking tappable.
function youSaid(label) {
  return '<p class="you-said"><span class="you-said-label">You said</span>' +
    '<span class="you-said-quote">“' + label + '”</span></p>';
}

function revealCard(text) {
  return '<div class="reveal-card">' + heading(text, "", "reveal-heading") + '</div>';
}

// The first screen after scanning: what this is, how long it takes, and what happens to answers.
function welcomeScreen() {
  return story(
    heading("What kind of buyer are you?", "", "story-heading welcome-heading") +
      '<p class="welcome-copy">Six quick questions, one honest result. It takes about a minute.</p>',
    '<button type="button" class="start-button" data-action="start">Start the quiz</button>',
    quizDemo.enabled
      ? '<p class="welcome-note">Try the full quiz with sample contact details.</p>' +
        (quizDemo.hasAlert() ? button("Open demo inbox", "demo-inbox", "text-action") : "")
      : '<p class="welcome-note">Your answers stay on your phone. At the end, you can choose to send your details to ' + agentName + '.</p>');
}

function questionScreen() {
  const { question, answers } = quiz[step];
  const choices = answers.map((answer, index) =>
    '<button type="button" class="answer" style="--n: ' + index + '" data-answer="' + index + '" aria-pressed="' + (picks[step] === index) + '">' +
    '<span class="answer-letter" aria-hidden="true">' + letters[index] + '</span>' +
    '<span class="answer-label">' + answer.label + '</span>' + check + '</button>'
  ).join("");
  return '<div class="screen-body question-body">' +
    heading(fit === "full" ? question : compactQuestions[step], 'id="question-title"') +
    '<div class="answers" role="group" aria-labelledby="question-title" style="--count: ' + answers.length + '">' +
    choices + '</div></div>';
}

function revealScreen() {
  const answer = quiz[step].answers[picks[step]];
  const research = quiz[step].fact && answer.summary
    ? button("Why we ask", "research", "text-action") : "";
  return story(youSaid(answer.label), { static: revealCard(answer.reveal) }, research,
    actions(button("Change answer", "change", "secondary") +
      button(step === quiz.length - 1 ? "See my result" : "Next question", "next", "primary")));
}

function researchScreen() {
  const { fact, source } = quiz[step];
  return story(heading("Why we ask", "", "story-heading"), prose(fact, "research-copy"),
    '<a class="research-source" href="' + source + '" target="_blank" rel="noopener noreferrer">Read the study</a>',
    actions(button("Back to my answer", "reveal", "primary")));
}

function resultScreen() {
  const answers = quiz.map((question, index) => question.answers[picks[index]]);
  const punchline = answers[0].summary && picks[1] === 0 && picks[2] === 1
    ? "The kitchen can stay in 1994. You’d just like to get home in time to use it."
    : answers[0].punch;
  const preferences = answers.slice(0, 3).flatMap(answer => answer.summary ?? []).join(" ");
  return story(heading(answers[0].title, "", "result-heading story-heading") + '<p class="result-reveal">' + punchline + '</p>',
    prose(preferences, "result-detail"),
    '<div class="result-actions">' + resultSharingControls() +
      actions(button("Review answers", "review", "secondary") +
        button("See my buying plan", "plan", "primary")) + '</div>');
}

function resultSharingControls() {
  return '<div class="result-sharing">' +
    '<div class="actions share-buttons" role="group" aria-label="Share your buyer type">' +
      button("Share result", "share-result", "text-action") +
      button("Copy link", "copy-result", "text-action") + '</div>' +
    '<p class="share-status" role="status"></p>' +
    '<dialog class="share-dialog" aria-label="Copy result link">' +
      '<label class="field">Result link<input type="url" readonly autofocus></label>' +
      '<form class="actions" method="dialog"><button class="action primary">Done</button></form>' +
    '</dialog></div>';
}

function quizPageUrl() {
  const url = new URL(window.location.href);
  url.search = "";
  url.hash = "";
  if (quizDemo.enabled) url.searchParams.set("demo", "1");
  return url;
}

async function copyBuyerType(control) {
  const buyer = quiz[0].answers[picks[0]];
  const url = quizPageUrl();
  url.searchParams.set("result", buyer.shareId);
  const controls = control.closest(".result-sharing");
  const status = controls.querySelector(".share-status");
  const fallback = controls.querySelector(".share-dialog");
  status.textContent = "";

  try {
    await navigator.clipboard.writeText(url.href);
    status.textContent = "Result link copied.";
  } catch {
    if (!fallback.isConnected) return;
    const field = fallback.querySelector("input");
    field.value = url.href;
    fallback.showModal();
    field.select();
  }
}

function sharedResultScreen() {
  return story(
    heading(sharedBuyer.title, "", "result-heading story-heading") +
      '<p class="result-reveal">' + sharedBuyer.punch + '</p>',
    actions(button("Take the quiz", "start", "primary")));
}

function planScreen() {
  const readiness = quiz.slice(3).flatMap((question, index) => question.answers[picks[index + 3]].summary ?? []).join(" ");
  return story(heading("Your buying plan", "", "story-heading"), prose(readiness, "result-detail"),
    button("Back to my result", "result", "text-action"),
    actions(button("I’m good for now", "decline", "secondary") +
      button("Yes, I’d like help", "checklist", "primary")));
}

function mustHavesSummary(ids, customMustHave = "") {
  const labels = housingOptions.filter(([id]) => ids.has(id)).map(([, label]) => label);
  const selection = labels.join(", ");
  const note = customMustHave.trim();
  if (!note) return selection || "Open to suggestions.";
  const copy = document.createElement("span");
  copy.className = "must-have-note";
  copy.textContent = note;
  return selection ? selection + "<br>" + copy.outerHTML : copy.outerHTML;
}

function checklistScreen() {
  const choices = housingOptions.map(([id, label]) =>
    '<label class="must-have"><input type="checkbox" data-preference="' + id + '"' +
    (selectedMustHaves.has(id) ? " checked" : "") + '><span>' + label + '</span></label>'
  ).join("");
  return '<div class="screen-body demo-body">' +
    heading("Any must-haves?", 'tabindex="-1"', "demo-heading") +
    '<fieldset class="must-have-grid"><legend class="sr-only">Housing must-haves (optional)</legend>' + choices + '</fieldset>' +
    '<label class="field">Any other must-haves? (optional)' +
    '<textarea data-field="customMustHave" rows="2" maxlength="' + globalThis.quizCustomMustHaveLimit +
    '" placeholder="Write in a missing must-have."></textarea></label>' +
    actions(button("Back to plan", "plan", "secondary") +
      button("Continue", quizDemo.enabled ? "demo-contact" : "contact", "primary")) +
    '</div>';
}

// Sign-up sends the selected must-haves with the visitor's contact details.
function contactScreen() {
  const error = signupError ? '<p class="form-error" role="alert" data-signup-error></p>' : "";
  return content(heading("Find a place like this") +
    '<p class="contact-note"><strong>Must-haves</strong> · ' + mustHavesSummary(selectedMustHaves, contact.customMustHave) + '</p>' +
    '<div class="field-list" role="group" aria-label="Your contact details">' +
    '<label class="field">Name<input data-field="name" autocomplete="name" maxlength="100" required></label>' +
    '<label class="field">Email<input data-field="email" type="email" autocomplete="email" maxlength="254" required></label>' +
    '<label class="field">Phone (optional)<input data-field="phone" type="tel" autocomplete="tel" maxlength="30"></label>' +
    '<label class="consent"><input data-field="consent" type="checkbox" required> ' + agentName + ' may contact me about homes by email or phone.</label>' +
    '<label class="hp" aria-hidden="true">Website<input data-hp tabindex="-1" autocomplete="off"></label></div>' +
    '<p class="privacy-note">We save this request for follow-up and email ' + agentName + ' your name, email, buyer type, must-haves and any note you add.</p>' +
    error +
    actions(button("Edit must-haves", "checklist", "secondary") +
      '<button type="button" class="action primary" data-action="send-signup"' + (sending ? ' disabled aria-busy="true">Sending…' : '>Send my details') + '</button>'));
}

function submittedScreen() {
  return story(heading("You're signed up", "", "story-heading"),
    '<p class="contact-note"><span data-signup-thanks></span> ' + agentName + ' will be in touch soon about homes that fit your buyer type.</p>',
    actions(button("Back to my result", "result", "secondary") + button("Play again", "restart", "primary")));
}

async function sendSignup() {
  if (sending) return;
  const honeypot = quizScreen.querySelector("[data-hp]")?.value || "";
  const name = contact.name.trim();
  sending = true;
  signupError = "";
  render('[data-action="send-signup"]');
  try {
    const response = await fetch("/api/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: contact.name, email: contact.email, phone: contact.phone, consent: contact.consent,
        buyerType: quiz[0].answers[picks[0]]?.title || "",
        mustHaves: [...selectedMustHaves], customMustHave: contact.customMustHave, website: honeypot
      })
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok || !result.ok) throw new Error(result.error || "not saved");
    signedUpName = name;
    selectedMustHaves.clear();
    Object.assign(contact, { name: "", email: "", phone: "", consent: false, customMustHave: "" });
    sending = false;
    view = "submitted";
    navigate();
  } catch (error) {
    sending = false;
    signupError = error.message && error.message !== "not saved" && !/fetch|network|load/i.test(error.message)
      ? error.message
      : "We couldn't send your details. Check your connection and try again.";
    render('[data-action="send-signup"]');
  }
}

const screens = {
  welcome: welcomeScreen,
  question: questionScreen,
  reveal: revealScreen,
  research: researchScreen,
  result: resultScreen,
  "shared-result": sharedResultScreen,
  plan: planScreen,
  checklist: checklistScreen,
  contact: contactScreen,
  "demo-contact": () => quizDemo.contactScreen(contact.customMustHave),
  "demo-saved": quizDemo.confirmationScreen,
  "demo-inbox": () => quizDemo.inboxScreen(inboxReturnView === "demo-saved"),
  submitted: submittedScreen,
  declined: () => content(heading("Thanks for playing") +
    actions(button("Back to my result", "result", "secondary") + button("Play again", "restart", "primary")))
};

function stepLabel() {
  return "Question " + (step + 1) + " of " + quiz.length;
}

// Show every answer on one screen. If the full question and answers overflow,
// switch to the shorter question, then to tighter spacing. Scrolling is only a
// last resort, for example with very large text settings.
function fitQuestion() {
  const overflows = () => main.scrollHeight > main.clientHeight + 1;
  for (const level of ["full", "compact", "tight"]) {
    fit = level;
    app.dataset.fit = level;
    quizScreen.innerHTML = questionScreen();
    if (!overflows()) return;
  }
}

function render(focusSelector) {
  app.dataset.view = view;
  const inQuiz = ["question", "reveal", "research"].includes(view);
  const compactFooter = inQuiz || view === "welcome" || view === "checklist" || view.startsWith("demo-");
  app.dataset.footer = compactFooter ? "slim" : "full";
  progress.hidden = !inQuiz;
  quizBack.hidden = !inQuiz || view === "research" || step === 0;
  if (inQuiz) {
    progress.setAttribute("aria-valuenow", step + 1);
    progress.setAttribute("aria-valuetext", stepLabel());
    [...progress.children].forEach((bar, index) => {
      bar.classList.toggle("passed", index < step);
      bar.classList.toggle("current", index === step);
    });
  }
  if (view === "question") fitQuestion();
  else {
    delete app.dataset.fit;
    quizScreen.innerHTML = screens[view]();
  }
  quizScreen.querySelectorAll("[data-field]").forEach(input => {
    if (input.type === "checkbox") input.checked = contact[input.dataset.field];
    else input.value = contact[input.dataset.field];
  });
  const error = quizScreen.querySelector("[data-signup-error]");
  if (error) error.textContent = signupError;
  const thanks = quizScreen.querySelector("[data-signup-thanks]");
  if (thanks) thanks.textContent = signedUpName ? "Thanks, " + signedUpName.split(" ")[0] + "." : "Thanks.";
  if (focusSelector) quizScreen.querySelector(focusSelector)?.focus({ preventScroll: true });
  shown = { step, view };
}

// Screen changes animate with the View Transitions API where the browser has it (Safari 18+,
// Chrome 111+) and reduced motion is off. Elsewhere the screen simply swaps.
// The motion follows the direction: within a question the next screen rises, between
// questions it slides, and going back reverses either one.
const VIEW_ORDER = { welcome: -1, question: 0, reveal: 1, research: 2, result: 10, "shared-result": 10, plan: 11, checklist: 12, contact: 13, "demo-contact": 13, submitted: 14, "demo-saved": 14, declined: 14, "demo-inbox": 15 };
let shown = { step: 0, view };

function position(atStep, atView) {
  const order = VIEW_ORDER[atView];
  return order >= 10 ? 100 + order : atStep * 3 + order;
}

function navigate(focusSelector = "button", motion) {
  const from = position(shown.step, shown.view);
  const to = position(step, view);
  const sameQuestion = shown.step === step && from < 100 && to < 100;
  motion ??= sameQuestion ? (to >= from ? "rise" : "settle") : (to >= from ? "forward" : "back");
  const update = () => {
    render(focusSelector);
    window.scrollTo(0, 0);
    announcement.textContent = (progress.hidden ? "" : stepLabel() + ". ") +
      quizScreen.querySelector("h1").textContent;
  };
  if (!document.startViewTransition || reducedMotion.matches) {
    update();
    return;
  }
  document.documentElement.dataset.motion = motion;
  document.startViewTransition(update);
}

function fieldsValid() {
  return [...quizScreen.querySelectorAll("input")].every(input => input.reportValidity());
}

app.addEventListener("input", event => {
  if (view === "checklist" && event.target.dataset.preference) {
    const option = event.target.dataset.preference;
    if (event.target.checked) selectedMustHaves.add(option);
    else selectedMustHaves.delete(option);
    return;
  }
  if (!event.target.dataset.field) return;
  const { field } = event.target.dataset;
  contact[field] = event.target.type === "checkbox" ? event.target.checked : event.target.value;
});

app.addEventListener("click", event => {
  const control = event.target.closest("button");
  if (!control || !app.contains(control) || sending) return;
  if (control.dataset.answer !== undefined) {
    // Highlight the tapped answer and hold it briefly so the choice visibly registers.
    if (revealTimer) return;
    picks[step] = Number(control.dataset.answer);
    const group = control.parentElement;
    group.querySelectorAll(".answer").forEach(answer => answer.setAttribute("aria-pressed", answer === control));
    group.dataset.locked = "";
    revealTimer = setTimeout(() => {
      revealTimer = null;
      view = "reveal";
      navigate('[data-action="next"]');
    }, reducedMotion.matches ? 150 : 300);
    return;
  }
  clearTimeout(revealTimer);
  revealTimer = null;
  let motion;
  switch (control.dataset.action) {
    case "back":
      step--;
      view = picks[step] === null ? "question" : "reveal";
      break;
    case "change":
      view = "question";
      break;
    case "next":
      if (step === quiz.length - 1) view = "result";
      else {
        step++;
        view = picks[step] === null ? "question" : "reveal";
      }
      break;
    case "review":
      step = quiz.length - 1;
      view = "reveal";
      break;
    case "start":
      if (sharedResultId !== null) window.history.replaceState(window.history.state, "", quizPageUrl());
      step = 0;
      view = "question";
      break;
    case "share-result":
      quizShareCard.open(quiz[0].answers[picks[0]]);
      return;
    case "copy-result":
      copyBuyerType(control);
      return;
    case "send-signup":
      if (quizDemo.enabled || !fieldsValid()) return;
      sendSignup();
      return;
    case "demo-contact":
      if (!quizDemo.enabled) return;
      view = control.dataset.action;
      break;
    case "save-demo":
      if (!quizDemo.enabled || view !== "demo-contact" || !fieldsValid()) return;
      quizDemo.saveRequest(quiz[0].answers[picks[0]].shareId, contact.customMustHave);
      contact.consent = false;
      view = "demo-saved";
      break;
    case "demo-inbox":
      if (!quizDemo.enabled) return;
      inboxReturnView = view === "demo-saved" ? view : "welcome";
      view = "demo-inbox";
      break;
    case "close-demo-inbox":
      view = inboxReturnView;
      break;
    case "restart":
      picks.fill(null);
      selectedMustHaves.clear();
      Object.assign(contact, { name: "", email: "", phone: "", consent: false, customMustHave: "" });
      view = "question";
      step = 0;
      motion = "forward";
      break;
    default:
      if (!["research", "reveal", "plan", "decline", "checklist", "contact", "result"].includes(control.dataset.action)) return;
      view = control.dataset.action === "decline" ? "declined" : control.dataset.action;
  }
  navigate(view === "checklist" || view.startsWith("demo-") ? "h1" : "button", motion);
});

app.addEventListener("keydown", event => {
  if (view !== "contact" || event.key !== "Enter" || !event.target.matches('input:not([type="checkbox"])')) return;
  event.preventDefault();
  quizScreen.querySelector('[data-action="send-signup"]')?.click();
});

// Refit whenever the screen changes size: rotation, Safari's toolbar, fonts loading.
function refitFirstChoices() {
  if (view !== "question" || revealTimer) return;
  const focused = document.activeElement?.dataset.answer;
  fitQuestion();
  if (focused !== undefined) quizScreen.querySelector('[data-answer="' + focused + '"]')?.focus({ preventScroll: true });
}

let resizeFrame = 0;
window.addEventListener("resize", () => {
  cancelAnimationFrame(resizeFrame);
  resizeFrame = requestAnimationFrame(refitFirstChoices);
});
document.fonts.ready.then(refitFirstChoices);

fillAgentDetails();
render();
