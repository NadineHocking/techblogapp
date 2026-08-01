# Tech Blog App

A full stack blogging platform.  **Read** blog articles and filter them by categories; - **Register** and log in to manage their content - **Create, update, and delete** their own blog posts.

**Stack:** Node.js, Express, Sequelize, MySQL, JWT auth (Bearer token stored
in `localStorage`), vanilla JS front-end.

Render: https://techblogapp-3sc0.onrender.com/

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/NadineHocking/techblogapp.git
cd techblogapp
```

### 2. Set up your environment file

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Then fill in your own values:

```
DB_DATABASE=posts_db
DB_USERNAME=root
DB_PASSWORD=
DB_HOST=localhost
DB_DIALECT=mysql
DB_PORT=3306
```

Notes:
- Leave `DB_PASSWORD` blank if your local MySQL root user has no password.
- `DB_PASSWORD` must **not** be left as the literal placeholder `ChangeMe!` —
  `config/connection.js` deliberately exits with an error if it detects that
  value, as a safeguard against deploying with the example password.
- If you're connecting via a hosted MySQL provider that gives you a single
  connection string (e.g. JawsDB on Heroku), set `JAWSDB_URL` instead and the
  individual `DB_*` variables will be ignored.

### 3. Create the database

The easiest way is to run the included schema file, which drops (if it
exists) and recreates an empty `posts_db` database:

```bash
mysql -u root -p < db/schema.sql
```

(Omit `-p` if your root user has no password.)

### 4. Install dependencies

```bash
npm install
```

### 5. Seed the database

```bash
npm run seed
```

This runs `seeds/seed.js`, which:
- Drops and recreates all tables (`category`, `user`, `post`)
- Creates 2 sample users
- Creates 3 sample categories
- Creates 4 sample posts linked to those users and categories

**This wipes all existing data** — every time you run `npm run seed`, all
current users, posts, and categories are deleted and replaced with the
contents of `seeds/userData.json`, `seeds/categoryData.json`, and
`seeds/postData.json`. Only run it when you're OK starting fresh (e.g. once,
before real use).

Sample login credentials after seeding:
- `ada@example.com` / `password123`
- `grace@example.com` / `password123`

### 6. Run the app

```bash
npm start
```

You should see `Now listening` in the terminal once the server is up.

### 7. Visit it in your browser

```
http://localhost:3001
```

### Authentication

Login and registration return a JWT:

```json
{ "token": "...", "userData": { "id": 1, "username": "ada_lovelace", "email": "ada@example.com" } }
```

Protected routes expect this token in an `Authorisation` header:


## Project Structure

```
config/connection.js   Sequelize database connection (reads DB_* / JAWSDB_URL)
db/schema.sql           Drops/creates the posts_db database
models/                 User, Category, Post models + associations (models/index.js)
routes/                 Express routers for users, posts, categories
utils/auth.js           JWT signing + auth middleware
seeds/                  Sample data (userData.json, categoryData.json, postData.json) + seed.js runner
public/index.htm         Front-end markup
public/assets/script.js  Front-end logic (calls the API, manages the token)
public/assets/style.css  Front-end styling
server.js                App entry point
```

### Data model notes

- `Post` belongs to one `User` (`userId`) and optionally one `Category`
  (`categoryId`). Deleting a user cascades and deletes their posts. Deleting
  a category sets `categoryId` to `null` on any posts in it rather than
  deleting the posts.
- `Category` uses a `category_name` field (not `name`).
- Passwords are hashed with bcrypt before being saved (`models/user.js`
  hooks) and are excluded from user-listing API responses.

## Deploying to Render

1. Push your repo to GitHub, fully up to date.
2. Provision a MySQL database reachable from Render — either Render's own
   managed MySQL, or an external provider like PlanetScale or ClearDB (via
   Heroku).
3. On [Render](https://render.com), create a **Web Service** and connect
   your GitHub repo.
   - Build command: `npm install`
   - Start command: `npm start`
4. In the Render dashboard, under **Environment**, add the same variables
   from your local `.env` (`DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD`,
   `DB_HOST`, `DB_DIALECT`, `DB_PORT`), pointing at your hosted database — or
   set `JAWSDB_URL` if your provider gives you a single connection string.
5. Deploy, and watch the build/deploy logs for errors.
6. Once live, run `npm run seed` once via Render's **Shell** tab if you want
   sample data — remember this wipes any existing data, so only do this
   before the app has real users.
7. Visit your Render URL and re-run through the testing checklist below
   against the live deployment.

## Testing Checklist

- [ ] Register a new user
- [ ] Log in with a seeded or newly registered user
- [ ] Log out, and confirm the app returns to the login screen
- [ ] Refresh the page while logged in — session should persist
- [ ] Filter posts by category
- [ ] Create a post
- [ ] Edit your own post
- [ ] Delete your own post
- [ ] Confirm you **cannot** see edit/delete controls on another user's posts
- [ ] Confirm the API rejects post creation without a valid token (400)

