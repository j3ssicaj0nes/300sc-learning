# 300sc-learning

A practice site for the SC-300 exam (Microsoft Identity and Access Administrator).

- **Learn:** see each question with the answer and explanation, in sets of 25
- **Explanations:** short and in simple Dutch, with the exam terms in English; the questions stay in English
- **Read aloud:** in Learn, listen to the question, answer and explanation at up to 2x speed; it continues with the next question by itself
- **Practice:** sessions of 10, 20, 25, 30 or 50 questions, with shuffled answers
- **Progress:** score, session history, streak and most missed questions
- Light, dark and system theme, for desktop and mobile

## Run locally

You need [Node.js](https://nodejs.org) 18 or later. There are no packages to install.

```
npm start
```

The site opens at http://localhost:8300. Press `Ctrl+C` to stop.

## Questions

The questions live in `data/questions.js`. `.gitignore` keeps that folder out of Git. Locally, the site reads the file directly.

The online site loads `questions.enc`, an encrypted copy. Open your private link once on each device and the questions load by themselves from then on.

- Changed the questions? Run `npm run lock` and push `questions.enc`.
- Shared the link by accident? Run `npm run lock -- --new-key` and push. The old link then stops working for new downloads of the site.

The key is stored in `data/key.txt`. Never commit it.

## GitHub Pages

The workflow in `.github/workflows/pages.yml` publishes the site on every push to `main`. It only uploads `index.html`, `app.js`, `style.css` and `questions.enc`.

1. Go to **Settings > Pages** and set **Source** to **GitHub Actions**. You do this once.
2. Push to `main`, or run the workflow by hand from the **Actions** tab.
3. Open your private link.

Progress is saved per browser and per address, so your phone and laptop each keep their own.
