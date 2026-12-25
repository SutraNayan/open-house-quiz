const subject = "New OH! buyer signup";
const entities = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, character => entities[character]);
}

export function buildLeadEmail({ name, email, buyerType, mustHaves, customMustHave = "", id, createdAt, timeZone, dashboardUrl }) {
  const receivedAt = new Intl.DateTimeFormat("en-US", {
    timeZone, year: "numeric", month: "short", day: "numeric", hour: "numeric", minute: "2-digit", timeZoneName: "short"
  }).format(new Date(createdAt));
  const mailto = "mailto:" + encodeURIComponent(email.toWellFormed()).replace("%40", "@");
  const choices = mustHaves.length || customMustHave ? mustHaves : ["Open to suggestions."];
  const text = [
    "New buyer signup · OH! Open House Buyer Quiz",
    "",
    "Name · " + name,
    "Email · " + email,
    "Buyer type · " + buyerType,
    "",
    "Housing must-haves",
    ...choices.map(choice => "- " + choice),
    ...(customMustHave ? ["", "Custom must-have", customMustHave] : []),
    "",
    "Signed up · " + receivedAt,
    "Signup ID · " + id,
    "Open the signups table in your database",
    dashboardUrl
  ].join("\n");

  const labelStyle = "margin:0 0 3px;color:#665422;font-size:14px;font-weight:bold;line-height:1.4";
  const valueStyle = "margin:0 0 14px;font-size:16px;line-height:1.5;overflow-wrap:anywhere;word-break:break-word";
  const html = `<!doctype html>
<html lang="en" dir="ltr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>New OH! buyer signup</title>
</head>
<body style="margin:0;padding:0;background:#f4f1ea;color:#14213d;font-family:Arial,sans-serif">
  <table lang="en" dir="ltr" role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#f4f1ea">
    <tr><td align="center" style="padding:20px 12px">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#fffdf9" style="max-width:560px;border:1px solid #ded5c5;border-radius:14px;overflow:hidden;text-align:left;color:#14213d">
        <tr><td bgcolor="#14213d" style="padding:21px 24px;color:#fffdf9">
          <p style="margin:0 0 8px;font-family:Georgia,serif;font-style:italic;font-size:19px">OH<span style="color:#e6c892">!</span> <span style="font-size:14px">Open House Buyer Quiz</span></p>
          <h1 style="margin:0;font-family:Georgia,serif;font-size:29px;font-weight:normal;line-height:1.2">New buyer signup</h1>
        </td></tr>
        <tr><td style="padding:20px 24px">
          <dl style="margin:0">
            <dt style="${labelStyle}">Name</dt>
            <dd dir="auto" style="${valueStyle}">${escapeHtml(name)}</dd>
            <dt style="${labelStyle}">Email</dt>
            <dd style="${valueStyle}"><a href="${escapeHtml(mailto)}" style="color:#1b4b6f;text-decoration:underline">${escapeHtml(email)}</a></dd>
            <dt style="${labelStyle}">Buyer type</dt>
            <dd style="${valueStyle}">${escapeHtml(buyerType)}</dd>
          </dl>
          <div style="margin-top:18px;padding:15px 16px;background:#f3eee3;border:1px solid #ded5c5;border-radius:10px">
            <h2 style="margin:0 0 8px;font-family:Georgia,serif;font-size:20px;line-height:1.3">Housing must-haves</h2>
            ${choices.length ? `<ul style="margin:0;padding-left:21px;font-size:16px;line-height:1.55">
              ${choices.map(choice => `<li>${escapeHtml(choice)}</li>`).join("")}
            </ul>` : ""}
            ${customMustHave ? `<p style="margin:8px 0 0;font-size:16px;line-height:1.5;overflow-wrap:anywhere;word-break:break-word">
              <strong>Custom must-have</strong><br>${escapeHtml(customMustHave).replace(/\r\n?|\n/g, "<br>")}</p>` : ""}
          </div>
        </td></tr>
        <tr><td style="padding:14px 24px 17px;border-top:1px solid #ded5c5;color:#514d46;font-size:14px;line-height:1.5">
          <p style="margin:0 0 5px">Signup #${escapeHtml(id)} &middot; ${escapeHtml(receivedAt)}</p>
          <a href="${escapeHtml(dashboardUrl)}" style="color:#1b4b6f;text-decoration:underline">Open signup database</a>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
  return { subject, text, html };
}
