# Closet

A small web app for an iPhone. You photograph the clothes you own, and it puts together the best outfit from them for work, a key meeting, dinner, the weekend, a formal event or the gym. It never suggests wearing something you have not added.

- No account, no AI service, no key and no cost.
- Photos and closet details are stored on the phone only. This repository holds only the app's code.
- The forecast comes from [Open-Meteo](https://open-meteo.com), which receives the coordinates of the city you pick.

## Put it online with GitHub Pages

1. **Settings › General › Danger Zone › Change visibility**: make the repository public. GitHub's free plan serves Pages only from public repositories.
2. **Settings › Pages**: under *Branch* choose `main` and `/ (root)`, then **Save**.
3. Wait a minute or two. The page shows the address, `https://<your-username>.github.io/<repository>/`.

## Set it up on the iPhone

1. Open the address in Safari, tap **Share**, then **Add to Home Screen**.
2. Open **Closet** from the Home Screen. Do this before adding clothes, because Safari and the Home Screen app keep separate storage.
3. Pick your city and preferences.
4. Add photos: one piece at a time, on a plain background, in daylight. You can choose many at once.
5. Label each photo with its type and colour.
6. Open **Dress**, pick an occasion and tap **Wear today** when you like a look.
7. Now and then, use **Settings › Back up** and save the file to iCloud Drive. A backup is the only copy outside the phone.

## How it chooses

`engine.js` scores every combination of suitable pieces: how formal they are for the occasion, how the colours sit together, belt against shoes, number of patterns, proportion, the day's weather, and what you wore recently. To change its taste, edit the numbers there.

| File | What it does |
| --- | --- |
| `engine.js` | Outfit and shopping rules |
| `app.js`, `styles.css`, `index.html` | Screens |
| `db.js` | Storage on the phone |
| `photo.js` | Shrinks photos and guesses the colour |
| `weather.js` | Forecast |
| `sw.js` | Lets the app open offline |

Run the rule tests with `npm test` (Node 22 or later). To try it on a computer, run `python3 -m http.server` in this folder and open `http://localhost:8000`.
