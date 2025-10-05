## Ayurvarta Backend

Express + MySQL + Sequelize starter.

### Setup

1. Copy env file:
   ```bash
   cp .env.example .env
   ```
2. Update `.env` with your MySQL credentials.
3. Ensure a database exists matching `DB_NAME`.

### Scripts

- `npm run dev`: start with nodemon
- `npm start`: start with node

### API

- `GET /health` → `{ status: 'ok' }`
- `GET /api/users` list users
- `POST /api/users` create user `{ name, email }`
- `GET /api/users/:id` fetch user
- `PUT /api/users/:id` update user
- `DELETE /api/users/:id` delete user

