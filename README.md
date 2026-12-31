![Node Login & Registration architecture banner](docs/assets/banner.svg)

# Node Login & Registration

A server-rendered authentication exercise using Express, EJS and MySQL.

[Source](https://github.com/pratyushsetu28/node) · [Portfolio](https://pratyushsetu28.github.io/pratyushsetu28/)

## What you can explore

A visitor can register with a name, email and password, sign in, see their name on the home page, and sign out. Express handles routing and form parsing; EJS renders HTML; MySQL stores users. Passwords are hashed with bcrypt (cost 12), while `cookie-session` keeps signed session state in a browser cookie.

This is a legacy learning project. Its authentication flow is useful to read, but it needs dependency updates and the hardening described below before deployment.

## Architecture

```mermaid
flowchart LR
  Browser["HTML forms"] --> Express["Express routes + validators"]
  Express --> Hash["bcrypt hash / compare"]
  Express --> DB["mysql2 promise pool / users table"]
  Express --> Session["Signed cookie session"]
  Express --> EJS["EJS views"] --> Browser
```

| File | Responsibility |
| --- | --- |
| `index.js` | Registration, login/logout, validators, cookie-session and view rendering |
| `database.js` | MySQL connection pool configured from environment variables |
| `views/` | Login/registration and authenticated home templates |
| `package.json` | Express, EJS, mysql2, bcryptjs, cookie-session and validator dependencies |

## Run locally

Use Node.js 22+ with npm and your own local MySQL instance. Compatibility with the old dependency ranges has not been revalidated.

```sh
git clone https://github.com/pratyushsetu28/node.git
cd node
npm install
cp .env.example .env
```

Set `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` and `SESSION_KEYS` in `.env`. `SESSION_KEYS` must contain at least two comma-separated independent random strings, each 32+ characters. Generate each locally with `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`. Keep the output private. `PORT` defaults to 8000.

Create a separate empty database and a local-only table matching the queries:

```sql
CREATE TABLE users (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL
);
```

This is a minimal schema inferred from the source queries, not a supplied migration. Then start with Node's environment-file support:

```sh
node --env-file=.env index.js
```

Open `http://localhost:8000`. The original `npm start` invokes `node index.js`, so it requires the variables already exported by your shell.

## Request flow and manual check

| Route | Behavior |
| --- | --- |
| `GET /` | Login form when signed out; home template when signed in |
| `POST /register` | Validate email/name/password, check uniqueness, hash password and insert user |
| `POST /` | Look up user and compare bcrypt password; set session on success |
| `GET /logout` | Clear session and redirect to `/` |

Use a synthetic account: register, try a wrong password, sign in correctly, refresh `/`, then log out. The signed-in redirect middleware points to `/home`, but the implemented home route is `/`; correct that mismatch before treating repeated sign-in/register navigation as complete.

## Status, security and next work

The documentation update checked route and configuration source; the environment changes passed `node --check`. It did not start MySQL or perform an authentication integration test. `npm test` is a placeholder that exits unsuccessfully.

Hardcoded database credentials have been removed from the current source. **Previously committed database credentials must be revoked or rotated; older Git commits still contain them.** Session signing now requires operator-provided keys. Before hosting, add CSRF protection, rate limiting, secure cookie settings, error handling, HTTPS and current supported dependencies. Signed cookie-session contents are readable by the client; do not place secrets in them.

## References

- [Express routing](https://expressjs.com/en/guide/routing.html) — request handlers and middleware.
- [cookie-session](https://expressjs.com/en/resources/middleware/cookie-session.html) — signed client-side session behavior.
- [mysql2](https://sidorares.github.io/node-mysql2/docs) — parameterized queries and promise pools.
- [OWASP Authentication Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html) — deployment requirements beyond this exercise.
