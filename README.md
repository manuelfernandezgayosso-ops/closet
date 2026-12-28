# Closet

A small web app for an iPhone. You photograph the clothes you own, and it puts together the best outfit from them for work, a key meeting, dinner, the weekend, a formal event or the gym. It never suggests wearing something you have not added.

- No account, no key and no cost.
- Photo recognition suggests what each piece is. It runs on the phone, so photos are never uploaded. It can be switched off in Settings.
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
5. Check the suggested type and colour of each photo, and correct them if needed. The first time, the recogniser downloads about 41 MB.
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
| `recognise.js`, `ai/` | On-phone photo recognition |
| `sw.js` | Lets the app open offline |

Run the rule tests with `npm test` (Node 22 or later). To try it on a computer, run `python3 -m http.server` in this folder and open `http://localhost:8000`.

## Photo recognition

`ai/garments.onnx` is the image half of Microsoft's [TinyCLIP](https://github.com/wkcn/TinyCLIP) (ViT-22M/32, MIT licence), compressed to 8 bits, with descriptions of the app's garment types built in. It runs with [ONNX Runtime Web](https://github.com/microsoft/onnxruntime) (MIT licence).

On 550 photos from the public [clothing dataset](https://github.com/alexeygrigorev/clothing-dataset), averaged over 11 broad kinds of garment, the first suggestion was right 85% of the time and one of the three suggestions 96%. Blazers are the weak point: the first suggestion was right 44% of the time. Finer distinctions, such as dress shirt or casual shirt, and accessories were not measured.
