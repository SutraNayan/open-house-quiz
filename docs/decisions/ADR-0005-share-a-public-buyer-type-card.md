# ADR-0005 · Share a public buyer-type card

- **Status** · Public links accepted. Share button behavior superseded by ADR-0012.
- **Recorded** · November 25, 2026
- **Decision owner** · Nayan
- **Proposed by** · AI implementation assistant

## Context

Nayan wants visitors to be able to share what they get at the end. A share link must work for someone opening it on a different phone.

## Options considered

- Share the quiz’s entry link. Easy to open, but it leaves out the buyer type.
- Share a public card for the visitor’s buyer type. Shows the result title and prewritten joke, and gives the recipient a way to play.
- Generate a unique, saved result for each person. Could share more detail and would require a separate decision about what information may be shared or stored.

## Decision and reason

Use a public link for each buyer type. Give visitors **Share result** on browsers with a share menu and **Copy link** on every browser. The link contains only the buyer-type ID. The card uses the buyer title and fixed joke and gives the recipient a way to start their own quiz.

[ADR-0012](ADR-0012-generate-a-share-image-from-the-buyer-type.md) changes **Share result** to generate an image. The public web card and **Copy link** still work as described here.

## Consequences and evidence

Nayan asked to add sharing on November 28, 2026. The implementation uses the proposed buyer card.

## Revisit if

Trial participants want to share a specific preference and can choose exactly what they want to make public.
