# ADR-0020 · Limit signups and accept a custom must-have

- **Status** · Accepted
- **Date** · 2026-11-29
- **Decided by** · Nayan asked to apply the proposed signup limit and add a box for a must-have that is missing from the list.

## Context

Every successful signup writes to D1 and can send Nayan an email. The signup form already verifies consent and has a hidden field for bots. The Worker had no way to slow down repeated attempts. Buyers also needed a way to tell Nayan about a feature the checklist missed.

## Options considered

- Limit the signup route inside the existing Worker. The rule lives with the form code and works before validation, storage and email. It uses Cloudflare's built-in binding with no separate service to maintain.
- Configure an edge rate rule in the zone. This could reject requests earlier. Available rate rules and settings depend on the zone plan.
- Use a lower threshold or add a challenge. A lower threshold affects visitors sharing open-house Wi-Fi, and a challenge adds a step to sending the form.

## Decision

Set the Workers rate limit to 15 signup attempts per public IP per 60 seconds. Add an optional 200-character box beneath the must-haves list. Let visitors review and edit the note before they consent and send. Save it with the private D1 record and show it with the checklist in the owner email and sample inbox.

Check the limit before reading the body, writing to D1 or scheduling an email. When the limiter refuses an attempt, reply with 429 and a one-minute retry message. Keep the entries in the visitor's form. If the limiter is unavailable, reply with a temporary error.

## Why

The threshold leaves room for several visitors on the same Wi-Fi while protecting the database and inbox from repeated submissions. A short write-in keeps the list easy to scan and lets the buyer specify something like a fenced yard without waiting for a new checklist option.

## Consequences and evidence

Cloudflare counts requests per location, so the threshold is approximate. The rate limit uses the IP for its counter. The app does not store it on the signup record. The migration starts earlier rows with an empty note. The public share card continues to use only the quiz's buyer type and joke. Revisit the threshold if the shared Wi-Fi trial shows normal use is blocked.

[Cloudflare Workers Rate Limiting](https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/)
