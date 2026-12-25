# ADR-0009 · Save quiz sign-ups in a separate D1 database

- **Status** · Accepted
- **Date** · 2026-11-27
- **Decided by** · Nayan

## Context

The sign-up at the end of the quiz was a preview that saved nothing. Nayan wants a complete demo: friends scan the QR, take the quiz, sign up, and the details are visibly saved. The website already has its own database in the same Cloudflare account. Nayan also asked for a welcome page before the first question and for the sign-up to fit on one page.

## Options considered

- **A separate Cloudflare D1 database, written by the quiz's own Worker.** It's private to the Cloudflare account, free at this volume, and isolated from the website.
- **The website's existing database.** It's one less database, but quiz data would mix with website data, and a quiz bug could reach website records.
- **Google Sheets.** Familiar, but harder to keep private and to validate.
- **Email only.** Simplest, but there's no list to search, and a missed email loses a lead.

## Decision

Save sign-ups in a new D1 database, bound only to the quiz Worker. The Worker serves `POST /api/signup`. Only `/api/*` runs Worker code; every page, image and font is still served as a static asset. Each sign-up saves the name, email, the phone if given, the buyer type (the result title), the consent and the time. No IP addresses, tracking or quiz answers are saved. The sign-up is one page: name, email, optional phone, a required consent box ("Nayan Sutradhar may contact me about homes by email or phone."), a short privacy note, and **Send my details**. The quiz now opens on a welcome page with one centered **Start the quiz** button.

## Why

Nayan chose a separate database so quiz sign-ups stay apart from the website's data and can be viewed, exported or deleted on their own. Everything stays inside the Cloudflare account that already hosts the quiz, at no cost.

## Consequences and evidence

The Worker validates every field, accepts only same-site JSON requests, caps the body size, and quietly drops submissions that fill a hidden bot-trap field. There is no public way to read sign-ups.

## Revisit if

Sign-ups should also go to a CRM or arrive by email, a retention period is set that needs automatic deletion, or spam gets past the current checks.
