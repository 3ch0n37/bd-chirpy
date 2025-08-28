# Chirpy

A Twitter clone that lets you create new posts and read another user's posts. A Boot.dev project.

## Getting Started

### Install Node.js

The recommended Node version is stored in .nvmrc and .node-version files. I recommend using fnm to manage node versions.
If not already, set fnm to use the version specified in .node-version.

```bash
fnm use
```

### Database

Chirpy uses Postgres, copy .env.example to .env and fill in the connection string. More info about the environment
variables below.

### Running

Install dependencies, run migrations and run the server.

```bash
npm install
npm run migrate
npm run start
```

## Environment Variables

| Name                 | Description                                    | Default           |
|----------------------|------------------------------------------------|-------------------|
| DB_URL               | Postgres connection string                     |                   |
| DB_MIGRATIONS_FOLDER | Path to migrations folder                      | src/db/migrations |
| PLATFORM             | dev or prod, prod disables the reset endpoint  | dev               |
| JWT_SECRET           | Secret used to sign JWT tokens                 |                   |
| JWT_EXP              | Expiration time for JWT tokens, in seconds     | 3600              |
| REFRESH_EXP          | Expiration time for refresh tokens, in seconds | 5184000           |
| POLKA_KEY            | Key for the polka server                       |                   |


## API

API provides the following endpoints:

- /admin
  - (POST) /reset: resets the database
- /api
  - (POST) /login: logs in a user
    - Body contains the email, access and refresh tokens
  - /refresh: refreshes a user's access token
    - Add the refresh token to the Authorization header
    - Body contains the new access token
  - /revoke: revokes a user's access token
    - Add the access token to the Authorization header
  - /users: Create and edit users
     - (POST): creates a user
       - Required body fields: email, password 
     - (PUT): edits a user
       - Required body fields: email, password 
- /chirps: Create, edit and delete chirps. All requests require a JWT token in the Authorization header.
  - (GET): gets all chirps
  - (POST): creates a chirp
    - Required body fields: body
  - /:id
    - (GET): gets a chirp
    - (DELETE): deletes a chirp

## WebHooks

Chirpy allows the payment service Polka to notify when a user has made a payment to upgrade to the Chirpy Red plan.
WebHook is sent to `/api/polka/webhooks`, and the body is:

```typescript
type request = {
    event: string;
    data: {
        userId: string;
    }
}
```

Only event handled by Chirpy is `user.upgraded`, for all other events, the success response (204) is sent.
