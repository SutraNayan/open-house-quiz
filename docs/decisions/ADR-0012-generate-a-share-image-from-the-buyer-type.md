# ADR-0012 · Generate a share image from the buyer type

- **Status** · Accepted for implementation.
- **Date** · 2026-11-28
- **Decision owner** · Nayan requested a Share button that makes a card automatically. The assistant chose to generate a PNG in the browser.

## Context

Nayan approved the complete sample demo and asked for one more step. Tapping **Share result** should give the visitor a ready-to-share image of what they got. The quiz already has a public link for each of the five buyer types.

## Options considered

- Share the existing link alone. This opens the buyer's card in a browser, but gives the sender no image to attach.
- Create five fixed images in advance. This would give the visitor a file quickly, with a separate asset to update for every copy or design change.
- Use the browser to draw the selected buyer type and turn it into a PNG. This uses the quiz's existing buyer copy, fonts, and brokerage artwork. The phone can save the image or share it through the device menu when available.

## Decision

Always show **Share result**. It generates and previews a branded portrait PNG from the buyer-type title and its fixed joke. The preview offers **Save image** and, when the browser supports sharing the PNG file, **Share image**. **Copy link** still opens the public web card for the same buyer type.

## Why

The visitor sees the exact image they can send. The PNG lets them share it anywhere that accepts an image. The browser can make it using the existing frontend, without an image service or a database. Generated cards use only the buyer-type copy, the quiz address, and the existing public branding. The visitor's selected preferences, individual answers and contact details stay outside the file and link.

## Consequences and evidence

The browser draws the image with Canvas and passes the PNG file to the Web Share API when the device can accept it. The last active image is released when the preview closes. Use **Save image** for an HTTP Wi-Fi preview or where image sharing is unavailable. [Canvas PNG export](https://developer.mozilla.org/en-US/docs/Web/API/HTMLCanvasElement/toBlob) · [Web Share standard](https://www.w3.org/TR/web-share/)

## Revisit if

The phone trial shows that visitors mainly want a link or that their usual destination cannot take an image. Review link previews separately if social apps need to display an image when a link is pasted.
