/* exported quizDemo */
/* global actions, agentName, button, heading, mustHavesSummary, quiz, selectedMustHaves */

const quizDemo = (() => {
  const enabled = new URLSearchParams(window.location.search).get("demo") === "1";
  const storageKey = "open-house-quiz-demo-request";
  const sample = { name: "Jordan Lee", email: "jordan@example.com" };
  let latest = enabled ? readLatest() : null;

  function readLatest() {
    try {
      const record = JSON.parse(window.sessionStorage.getItem(storageKey));
      if (typeof record?.buyerId !== "string" || !Array.isArray(record.mustHaves)) return null;
      return {
        buyerId: record.buyerId,
        mustHaves: record.mustHaves,
        customMustHave: typeof record.customMustHave === "string"
          ? record.customMustHave.slice(0, globalThis.quizCustomMustHaveLimit) : ""
      };
    } catch {
      return null;
    }
  }

  function saveRequest(buyerId, customMustHave) {
    latest = { buyerId, mustHaves: [...selectedMustHaves], customMustHave: customMustHave.trim() };
    try {
      window.sessionStorage.setItem(storageKey, JSON.stringify(latest));
    } catch {
      // The demo can finish in memory when browser storage is unavailable.
    }
  }

  function demoPage(title, ...sections) {
    return '<div class="screen-body demo-body">' +
      heading(title, 'tabindex="-1"', "demo-heading") + sections.join("") + "</div>";
  }

  function contactScreen(customMustHave) {
    return demoPage("Send a sample request",
      '<p class="demo-note">Try the sign-up with the sample contact below.</p>',
      '<dl class="demo-details">' +
        '<div><dt>Sample contact</dt><dd>' + sample.name + '<br>' + sample.email + '</dd></div>' +
        '<div><dt>Must-haves</dt><dd>' + mustHavesSummary(selectedMustHaves, customMustHave) + '</dd></div></dl>',
      '<label class="consent"><input data-field="consent" type="checkbox" required> I agree to use these sample details for the demo.</label>',
      actions(button("Edit must-haves", "checklist", "secondary") +
        button("Save sample request", "save-demo", "primary")));
  }

  function confirmationScreen() {
    return demoPage("Your request is saved",
      '<p class="demo-note">Your sample request created a new alert in the demo inbox.</p>',
      '<dl class="demo-details"><div><dt>Must-haves on your request</dt><dd>' +
        mustHavesSummary(new Set(latest.mustHaves), latest.customMustHave) + '</dd></div></dl>',
      actions(button("Play again", "restart", "secondary") +
        button("See demo alert", "demo-inbox", "primary")));
  }

  function inboxScreen(fromConfirmation) {
    const buyer = quiz[0].answers.find(answer => answer.shareId === latest?.buyerId);
    const close = button(fromConfirmation ? "Back to request" : "Back to demo", "close-demo-inbox", "primary");
    if (!buyer) return demoPage("Demo inbox",
      '<p class="demo-note">Finish a sample request to see an alert here.</p>', actions(close));

    return demoPage("Demo inbox",
      '<article class="demo-email" aria-label="Sample sign-up alert">' +
        '<header><p><span>To ' + agentName + '</span><span>Email preview</span></p>' +
          '<h2>New OH! buyer signup</h2></header>' +
        '<dl class="demo-details">' +
          '<div><dt>Sample contact</dt><dd>' + sample.name + '<br>' + sample.email + '</dd></div>' +
          '<div><dt>Buyer type</dt><dd>' + buyer.title + '</dd></div>' +
          '<div><dt>Must-haves</dt><dd>' + mustHavesSummary(new Set(latest.mustHaves), latest.customMustHave) + '</dd></div>' +
        '</dl></article>',
      actions(close));
  }

  return {
    enabled, saveRequest, contactScreen,
    confirmationScreen, inboxScreen,
    hasAlert: () => latest !== null
  };
})();
