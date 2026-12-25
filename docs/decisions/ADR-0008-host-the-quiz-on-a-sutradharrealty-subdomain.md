# ADR-0008 · Host the quiz on a Sutradhar Realty subdomain with Cloudflare

- **Status** · Accepted
- **Date** · 2026-11-27
- **Decided by** · Nayan

## Context

The QR sign needs a stable HTTPS address that works anywhere, not only on the Mac's Wi-Fi. Nayan wants the quiz under the existing website domain, with no Cloudflare-branded address showing. That domain already uses Cloudflare, and the website itself runs as a separate Worker. The quiz is static files: HTML, CSS, JavaScript, fonts and logos.

## Options considered

- **Cloudflare Workers with static assets and a Custom Domain.** The domain is already a Cloudflare zone, so Cloudflare creates the DNS record and certificate for the subdomain. Static asset requests are free and unlimited on the Workers Free plan.
- **Cloudflare Pages with a CNAME.** Also free, and suited to a domain whose DNS is elsewhere. That's not needed here.
- **A `workers.dev` or `pages.dev` address.** Free, but it shows a Cloudflare domain. Nayan ruled it out.
- **A path on the existing website,** such as `/quiz`. This would tie quiz releases to the website's Worker and deployments.

## Decision

Serve the quiz at `https://quiz.sutradharrealty.com` from its own Worker, using static assets and a Custom Domain. Turn off the `workers.dev` address and preview URLs, so the subdomain is the only public address. Deploy with Wrangler, which publishes only the quiz page, its script and styles, the fonts with their licenses, and the logos it uses. The mockups, QR sign and docs stay out. The website itself is not changed.

## Why

Nayan chose `quiz.sutradharrealty.com`: short, easy to type from a sign, and clearly part of Sutradhar Realty. A separate Worker keeps quiz releases independent of the website. The setup is free and uses tools already in the project's technology map.

## Consequences and evidence

The printed QR code can point to one address that never changes. Analytics, answer statistics and the follow-up form are separate decisions.

## Revisit if

The quiz needs server code (stats or the form), traffic approaches the Free plan limits for Worker invocations, or the website moves off Cloudflare.
