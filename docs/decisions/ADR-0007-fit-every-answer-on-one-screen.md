# ADR-0007 · Fit every answer on one screen

- **Status** · Accepted for the prototype
- **Date** · 2026-11-27
- **Decided by** · Nayan

## Context

On short phones the prototype split a question's answers across screens behind **More choices**. In the simulator the answers seemed to arrive one or two at a time, which doesn't read like multiple choice. The paging also had a bug: the number of answers per screen was measured once and not rechecked when the screen changed size. Nayan asked for every answer on one screen, with no scrolling, on small and large phones. Nayan also asked for a centered header with a progress bar, less space between the header and the question, and a clear highlight on the chosen answer.

## Options considered

The mockups compared four layouts in the brand colors at 375 × 553 (iPhone SE in Safari) and 430 × 739 (Pro Max):

- **Snug stack.** Question under the header. Answer cards share the remaining height.
- **Poster and sheet.** Question on navy, answers in a sheet at the bottom.
- **Front door.** Question inside a gold doorway outline.
- **Card deck.** Question and answers on a card over navy.

Keeping **More choices** was ruled out because it hides answers.

## Decision

Use the snug stack on question screens. The navy header carries the centered wordmark and a six-part progress bar, with a Back arrow from question 2. The question sits right under the header, and the answer cards grow to fill the space above the footer. Each card shows a letter, the answer, and a check when it's chosen. A tapped answer gets a navy outline, a filled letter, a gold check, and bold text. It stays on screen for about a third of a second before the reveal, and it's still highlighted when the visitor returns to change it.

Quiz screens (questions, reveals, and “Why we ask”) use the slim footer from ADR-0002: the KW and Equal Housing marks above the navy “A little chaos by Nayan Sutradhar” stripe. The result and every screen after it show the full contact footer.

If the full question and answers don't fit, the quiz switches to the shorter question wording and then to tighter spacing. It doesn't hide answers. Scrolling inside the quiz area is the last resort, for example with very large text settings.

## Why

Nayan chose the snug stack from the mockups. Nayan also confirmed the footer split from ADR-0002: the large footer had been showing on every screen and made the quiz look cluttered. Showing every answer at once makes the quiz read as multiple choice, and the highlight confirms the tap before the reveal changes the screen. The rest of ADR-0002 stands: the short navy header, the brokerage marks, and the creator credit.

## Consequences and evidence

The question screen fills the viewport height and refits when the screen size changes. With the slim footer, every question fits on screens down to 320 × 454 (the 2016 iPhone SE).

## Revisit if

The real-phone trial shows visitors miss the highlight or find the delay slow, or the broker review requires more on the quiz-screen footer.
