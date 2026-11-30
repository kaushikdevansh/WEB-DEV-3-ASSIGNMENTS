# Smart Utility Toolkit

A collection of mini backend utilities built with **only Node.js core modules**
(`process`, `http`, `fs`, `crypto`) — no external packages or frameworks.

## Project Structure

```
smart-utility-toolkit/
├── calculator.js        # CLI calculator (process.argv)
├── app.js                # Demonstrates custom module reuse
├── server.js              # HTTP server with routing (http module)
├── fileManager.js         # CRUD file operations (fs module)
├── dice.js                # Secure random dice roller (crypto module)
├── modules/
│   ├── isEven.js           # Custom module: checks even/odd
│   └── logger.js           # Custom module: timestamped logging
└── README.md
```

## 1. CLI Calculator

```bash
node calculator.js add 10 5
node calculator.js sub 10 5
node calculator.js mul 10 5
node calculator.js div 10 5
```

Handles invalid operations and division by zero gracefully.

## 2. Custom Module Reuse

```bash
node app.js
```

`app.js` imports `modules/isEven.js` and `modules/logger.js` with `require()`
and shows them working together.

## 3. HTTP Server

```bash
node server.js
```

Then visit (or `curl`):

| Route      | Response          |
|------------|-------------------|
| `/`        | Welcome message   |
| `/about`   | About page        |
| `/contact` | Contact page      |
| anything else | 404 Error Message |

## 4. File Manager (CRUD)

```bash
node fileManager.js
```

Creates `test.txt`, reads it, appends to it (update), reads it again, then
deletes it — logging each step and handling missing-file errors.

## 5. Dice Generator

```bash
node dice.js          # rolls once
node dice.js 5        # rolls 5 times
```

Uses `crypto.randomInt(1, 7)` for cryptographically secure randomness.

## Notes

- All console output is timestamped via the custom `logger` module.
- No external npm packages, Express, or databases are used — everything
  relies on Node's built-in modules only.
