# ADR-0004 · Use the existing frontend for the first trial

- **Status** · Accepted
- **Recorded** · November 25, 2026
- **Decision owner** · Nayan
- **Proposed by** · AI implementation assistant

## Context

The prototype already runs the six questions, reveals, and result in the browser. A standalone release page, share controls, and real-device testing are still ahead.

## Options considered

- **Plain HTML, CSS, and JavaScript.** Carry the existing behavior forward. Gives the shortest path to testing the complete flow.
- **React, TypeScript, and Vite.** Convert screens to components and add code checks for the answer shapes. Adds a conversion and build step.
- **Next.js.** Provides structure for pages and server-backed features. Compare when the release has a concrete need for those features.

## Proposal and reason

Start the first trial with the existing frontend. It already proves the core interaction. The remaining work can show whether the agreed design, result, and sharing meet the requirements without making a framework choice for the portfolio alone.

## Owner decision

On November 27, 2026, Nayan chose to build and release the first trial on the plain HTML, CSS, and JavaScript quiz. He also had a React version built with a component library, and used it only for comparison.

## Consequences and evidence

Create one standalone entry point and compare it on the same phones with the mockup. Test a changed answer, restart, and both sharing paths. Record the result and any maintenance problem the current structure creates.

## Revisit if

A concrete change would benefit from reusable components, stronger checks on the answer model, or server-backed pages. State the benefit and how it would be verified before converting.
