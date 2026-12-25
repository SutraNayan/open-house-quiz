# Architecture

The quiz has two parts: static files that run on the visitor's phone, and a small server that wakes up only for sign-ups.

## Playing the quiz

```mermaid
sequenceDiagram
    actor Visitor
    participant Phone as Quiz on the phone
    participant Host as Cloudflare static files
    Visitor->>Host: Scans the QR code
    Host-->>Phone: Page, styles, questions and fonts
    Visitor->>Phone: Answers six questions
    Phone-->>Visitor: Reveals, buyer type and buying plan
    Visitor->>Phone: Taps Share result
    Phone-->>Visitor: Draws a PNG card on the phone
```

Answers stay in the phone's memory. They aren't saved or sent anywhere during the quiz.

## Signing up

```mermaid
sequenceDiagram
    actor Visitor
    participant Phone as Quiz on the phone
    participant Worker as Cloudflare Worker
    participant DB as D1 database
    participant Agent as Agent's inbox
    Visitor->>Phone: Picks must-haves, adds contact details, agrees to be contacted
    Phone->>Worker: POST /api/signup
    Worker->>Worker: Rate limit, then check every field and consent
    Worker->>DB: Save the sign-up
    DB-->>Worker: ID and time
    Worker-->>Phone: Confirmed
    Worker->>Agent: Email the lead
```

## How sign-ups are protected

- **Consent is required.** The server and the database both refuse a sign-up without it.
- **15 tries a minute.** The limit counts by internet address, so it leaves room for several visitors on the same Wi-Fi. The address isn't saved.
- **Every field is checked on the server**, and requests from other websites are refused.
- **A hidden field catches simple bots.** They get a normal reply, and nothing is saved.
- **Nobody can read sign-ups through the website.** They're visible only in the owner's Cloudflare account and the lead email.
- **An email problem never loses a lead**, because the sign-up is saved first.

## Where to find things

| File | Job |
| --- | --- |
| `quiz/agent.js` | The agent's public details |
| `quiz/quiz.js` | Questions, answers, screens and navigation |
| `quiz/share-card.js` | Draws the share image |
| `quiz/demo.js` | Demo mode with a sample contact |
| `quiz/housing-options.js` | The must-haves list, shared by the quiz and the server |
| `worker/src/worker.js` | Checks and saves a sign-up |
| `worker/src/lead-email.js` | Builds the lead email |
| `worker/wrangler.jsonc` | Cloudflare settings |
