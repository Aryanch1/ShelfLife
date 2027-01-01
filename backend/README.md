# ShelfLife backend

Java 17 Spring Boot service for ShelfLife.

- `GET /api/health` returns status, app name, and whether the coach is live or demo.
- `POST /api/coach` takes `{ kind, items, note }` where kind is `use-first`, `storage`, or `donate`. With `GEMINI_API_KEY` set it answers through Google Gemini `gemini-3.5-flash-lite` (server side only). Without a key, or on any failure, it returns the labelled DEMO coach from the expiry engine, `source: "demo"`.

The expiry engine mirrors the app rules: five urgency bands, use first sorting, and the donate window for unopened shelf stable pantry food with 3 to 30 days left.

## Run

```bash
export JAVA_HOME=$HOME/.jdk21   # or any JDK 17+
GEMINI_API_KEY=your_key ./mvnw spring-boot:run
```

## Test

```bash
./mvnw test
```

Copyright (c) 2027 Aryanmouli Cherupalli. MIT License, see the root LICENSE file.
