# OH! Open House Buyer Quiz

Six quick questions that tell open house visitors what kind of buyer they are, with a few laughs along the way.

**[Try the live quiz](https://quiz.sutradharrealty.com/?demo=1)** · **[Watch the walkthrough](https://nayansutradhar.com/projects/open-house-qr/#walkthrough)** · **[Read the case study](https://nayansutradhar.com/projects/open-house-qr/)**

![Three phone screens from the quiz: a multiple-choice question, a funny reveal, and the “Coffee’s Out Back” Buyer result](docs/images/screens.png)

*The live link opens in demo mode, so it uses a sample contact and sends nothing. The screenshots use placeholder agent details; the live quiz shows mine.*

## Why I built it

Open houses still run on paper sign-in sheets, and a sign-in sheet tells me very little about what someone wants in a home.

I'm a REALTOR® in Atlanta. I wanted something visitors could enjoy on their phones at the door, that helps them notice what matters to them and still lets the ones who want help reach me.

## What it does

- **Opens from a QR code.** There's no app to install and no account to create.
- **Gives each answer a short, funny reveal.** Some questions link to the research behind them.
- **Shows the result first.** Visitors get their buyer type before anyone asks for contact details.
- **Makes a card to share.** The phone draws the image itself, and it never includes personal details.
- **Takes an optional sign-up.** Visitors who want help pick their must-haves and send their details. The agent gets a readable email.

<details>
<summary><strong>See the whole quiz in 23 seconds</strong></summary>
<br>
<img src="docs/images/demo.gif" width="320" alt="Animated run through all six questions, the result and the share card">
</details>

## How it works

```mermaid
flowchart TB
    QR[QR code] --> Quiz[Quiz on the phone]
    Quiz --> Result[Buyer type and share card]
    Quiz -. only if they sign up .-> Worker[Cloudflare Worker]
    Worker --> DB[(D1 database)]
    Worker --> Email[Email to the agent]
```

The quiz runs entirely on the visitor's phone. The server is used only when someone chooses to sign up. It checks the form, saves it, and then sends the email, so a failed email never loses a lead. [More about the architecture](docs/architecture.md)

## Tech stack

| Tool | What it does here | Why I chose it |
| --- | --- | --- |
| HTML, CSS and JavaScript | The whole quiz | The first version already worked, so a framework would have added work without helping visitors |
| Cloudflare Workers | Hosts the quiz and handles sign-ups | My domain was already there, and it fits the free plan |
| Cloudflare D1 | Stores sign-ups | Keeps quiz leads separate from my website's data |
| Cloudflare Email | Sends the lead to the agent | I can follow up from my inbox |
| Playwright and Node's test runner | Play the quiz at phone size and test the sign-up code | Every change gets the same checks |
| ESLint and GitHub Actions | Catch mistakes on every pull request | Problems show up before visitors see them |

## Try it on your computer

Just want to play it? Use the [live demo](https://quiz.sutradharrealty.com/?demo=1). To run your own copy, you need [Node.js](https://nodejs.org/) 22.13 or later and Python 3.

```sh
git clone https://github.com/SutraNayan/open-house-quiz.git
cd open-house-quiz
npm ci
npm start
```

Leave that window open and paste this address into your browser: `http://127.0.0.1:8001/?demo=1`. It works only on your computer, and only while `npm start` is running. Demo mode uses a sample contact and sends nothing.

To run the tests:

```sh
npm run verify
npx playwright install chromium
npm run test:browser
```

## Make it yours

1. Put your name, license, brokerage and phone numbers in [`quiz/agent.js`](quiz/agent.js).
2. Change the questions and jokes in [`quiz/quiz.js`](quiz/quiz.js).
3. Follow the [setup guide](docs/setup.md) to put it online.

Before using it at an open house, ask your broker to review the branding, disclosures and consent wording. Rules differ by state and brokerage.

## What's inside

```text
quiz/        The quiz: page, styles, questions and share card
worker/      The sign-up server, database tables and Cloudflare settings
tests/       Sign-up tests and phone-sized browser tests
docs/        Architecture, setup guide and decision records
```

## One thing I learned

My first layout hid some answers behind a **More choices** button on short phones. During review, a multiple-choice question looked like it had only one or two answers.

I compared four layouts and picked the one that keeps every answer on one screen. When space runs out, the quiz switches to a shorter question and tighter spacing instead of hiding a choice. I wrote more about it in [Designing a multiple-choice quiz for short phone screens](https://nayansutradhar.com/guides/quiz-on-short-phone-screens/).

## My role, and how AI helped

I was the product owner. I wrote the proposal, the requirements, and every question and joke before any code. I made the design and technology calls and signed off on each release.

Claude Code wrote the code, compared options for me and ran the checks. I kept a written record of each big choice, with the options and my reason. [Ten of them are here](docs/decisions/README.md).

This is a cleaned-up copy of my working project, with my private settings and business details removed.

## Let's connect

If you try it at an open house, I'd love to hear how it went. If you see something I could do better, please open an issue. You can also find me on [LinkedIn](https://www.linkedin.com/in/nayansutradharatl/) or at [nayansutradhar.com](https://nayansutradhar.com/).

## License

The code is available under the [MIT License](LICENSE). The [Cormorant Garamond](quiz/assets/cormorant-garamond-OFL.txt) and [Manrope](quiz/assets/manrope-OFL.txt) fonts have their own open licenses.
