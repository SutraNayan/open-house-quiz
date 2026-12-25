# Put your own quiz online

You need a free [Cloudflare account](https://dash.cloudflare.com/sign-up) and the project running on your computer ([README](../README.md#try-it-on-your-computer)).

## 1. Add your details

Edit `quiz/agent.js`. Everything in that file is public, so use business contact details only.

## 2. Create the database

```sh
cd worker
npx wrangler@4 login
npx wrangler@4 d1 create open-house-quiz-signups
```

Copy the ID it prints into `database_id` in `worker/wrangler.jsonc`. Then create the tables:

```sh
npx wrangler@4 d1 migrations apply open-house-quiz-signups --remote
```

## 3. Try the sign-up on your computer

```sh
npx wrangler@4 d1 migrations apply open-house-quiz-signups --local
npx wrangler@4 dev --local --port 8787
```

Leave that window open, paste `http://127.0.0.1:8787` into your browser and send a test sign-up. It goes to a local test database and never reaches the live one.

## 4. Publish

```sh
npx wrangler@4 deploy
```

The core tests run first, and a failed test stops the release. Wrangler then prints your public address. To use your own domain, add it to the same Cloudflare account and uncomment `routes` in `wrangler.jsonc`.

Put the final address in `quizAddress` in `quiz/agent.js`, publish again, and make your QR code from that address.

## 5. Turn on lead emails (optional)

Without this step, sign-ups are still saved, but nobody is emailed.

1. In Cloudflare's [Email Service](https://developers.cloudflare.com/email-service/), verify the inbox that should receive leads and set up a sending subdomain, such as `alerts.yourdomain.com`.
2. In `worker/wrangler.jsonc`, uncomment `send_email` and `vars`, and use your sender address in both.
3. Save the receiving inbox as a secret so it stays out of your code:

   ```sh
   npx wrangler@4 secret put SIGNUP_ALERT_TO
   ```

4. Publish again and send yourself a test sign-up.

## 6. See or delete sign-ups

```sh
npx wrangler@4 d1 execute open-house-quiz-signups --remote --command "SELECT * FROM signups ORDER BY id DESC"
npx wrangler@4 d1 execute open-house-quiz-signups --remote --command "DELETE FROM signups WHERE email = 'person@example.com'"
```

Deleting is permanent, so check the email address first. Emails already sent to your inbox need to be deleted separately.

## Before a real open house

- Ask your broker to review the branding, disclosures and consent wording.
- Decide how long you'll keep sign-ups, and who can see them.
- Delete your test sign-ups.
- Scan the printed QR code with an iPhone and an Android phone.
