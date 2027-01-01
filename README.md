# ShelfLife

Use it before you lose it. ShelfLife is an expiry tracker for the pantry, fridge, medicine cabinet, cosmetics shelf and household cupboard. Most food waste is forgotten food, pushed to the back until the date passes. A visible countdown turns waste into dinner.

**Live web app:** coming soon

**Design:** [Figma file](https://www.figma.com/design/DknPgpDtSEMzIPFi8A3xr9)

## What it does

- Add an item with category (pantry food, fridge food, medicine, cosmetics, household), location, expiry date copied from the package, quantity, and an optional opened date.
- Five urgency bands sort everything for you: Expired, Use today, This week, This month, Fine for now. The use first list always puts the most urgent item on top.
- A big countdown ring shows the days to your nearest expiry, next to a waste saved counter that grows when you use items in time or donate them.
- Donate window: unopened shelf stable pantry food with 3 to 30 days left is flagged early enough for a food bank to pass it on.
- Plain words coach: what to cook or use first, storage tips, and donate window picks, from your own shelf.
- History of everything you added, used, donated, threw out, or asked the coach, with a clear history control.
- Three labelled, removable DEMO items show the bands in action on first open.
- Full accounts system: welcome gate with Google, create account, log in with forgot password, or continue without an account. Guest mode lasts for one visit only; signed in users stay signed in. Profile editing with picture, display name, sign in method, password reset, and sign out.

## Safety note

ShelfLife gives general guidance only. Always follow the dates and storage instructions printed on the package. When in doubt, throw it out. This is not medical advice and not food safety advice.

## Tech stack

- React Native + Expo SDK 58 + TypeScript, one codebase for Android, iOS and web
- Bricolage Grotesque display type, warm cream and deep tomato pantry identity, flat labeled bottom dock, jar lid pull to refresh
- Firebase Authentication and Firestore wiring (platform split modules, owner only security rules in `firestore.rules`); accounts activate once the Firebase project config is added, guest and local mode work today
- Google Gemini `gemini-3.5-flash-lite` coach, server side only: Vercel serverless `api/coach.js` for web, plus a Java Spring Boot service in `backend/`. Without a key, a clearly labelled DEMO coach answers on device.
- Responsive breakpoints for phones, foldables, tablets and desktop, with a two pane layout on wide screens

## Run it

```bash
npm install
npm run web        # web
npm run android    # Android via Expo
npm run ios        # iOS via Expo
npm test           # expiry engine tests
npm run typecheck
npm run lint
```

Backend (Java 17, Spring Boot):

```bash
cd backend
GEMINI_API_KEY=your_key ./mvnw spring-boot:run
# GET /api/health, POST /api/coach
```

The Gemini key lives server side only, in the `GEMINI_API_KEY` environment variable. It never ships in app code.

## License

MIT License. Copyright (c) 2027 Aryanmouli Cherupalli. See [LICENSE](LICENSE).
