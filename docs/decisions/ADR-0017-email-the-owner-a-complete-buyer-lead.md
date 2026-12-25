# ADR-0017 · Email the owner a complete buyer lead

- **Status** · Accepted
- **Date** · 2026-11-28
- **Decided by** · Nayan requested a formatted email with the buyer's name, email, buyer type and housing preferences. He asked to finish and verify the change.

## Context

An earlier version of the email had only the buyer type, time and signup ID. It helps identify a signup and points to D1. Nayan wants enough information to respond from his inbox. D1 holds the structured record for a future dashboard or CRM.

## Options considered

- Keep the short email with a link to the record. This makes each follow-up a trip to Cloudflare.
- Send a complete lead to the existing owner inbox. This makes the details immediately actionable and creates an inbox copy to manage.
- Build a dashboard or connect a CRM now. Those are later choices.

## Decision

Offer the optional housing checklist in the live quiz after the buying plan. Save the selected option IDs with the consented signup in D1. After the save, send one formatted email to the existing verified owner inbox with the buyer's name, tappable email, buyer type and selected housing must-haves. Provide equivalent plain text. Include the saved ID, timestamp and database link for reference.

## Why

The owner can see what the buyer is looking for and contact them from the email. Stable checklist IDs give the next dashboard or CRM a predictable field to map.

## Consequences and evidence

The form explains the email and requires follow-up consent. Phone numbers supplied on the form are available in D1. Quiz answers stay in the browser. The demo generates its own sample alert in the browser. The additive migration gives older signup rows an empty checklist. Existing delivery errors are logged without the message contents. Include owner inbox copies in the eventual retention decision.

[Email Sending Workers API](https://developers.cloudflare.com/email-service/api/send-emails/workers-api/)
