# NezStartup — Where Ideas Become Reality

A full-stack website for NezStartup, the platform bringing together talent, experience, and resources.

---

## Project Structure

```
nezstartup/
├── server.js            ← Express backend (API + static server)
├── package.json         ← Dependencies and scripts
├── .env.example         ← Environment variable template
├── README.md            ← This file
├── data/                ← Auto-created JSON data store
│   ├── subscribers.json
│   └── contacts.json
└── public/              ← Frontend files (served by Express)
    ├── index.html
    ├── styles.css
    └── script.js
```

---

## Quick Start

### 1. Install dependencies

```bash
npm install
```

### 2. Set up environment

```bash
cp .env.example .env
# Edit .env and set your ADMIN_API_KEY
```

### 3. Move frontend files into /public

```bash
mkdir -p public
mv index.html styles.css script.js public/
```

### 4. Start the server

```bash
# Production
npm start

# Development (auto-restarts on changes)
npm run dev
```

### 5. Open in browser

```
http://localhost:3000
```

---

## API Endpoints

| Method | Endpoint                  | Description                     |
|--------|---------------------------|---------------------------------|
| POST   | `/api/subscribe`          | Email signup (newsletter)       |
| POST   | `/api/contact`            | Contact form submission         |
| GET    | `/api/stats`              | Public subscriber/contact count |
| GET    | `/api/admin/subscribers`  | List all subscribers (protected)|
| GET    | `/api/admin/contacts`     | List all contacts (protected)   |

### Example: Subscribe

```bash
curl -X POST http://localhost:3000/api/subscribe \
  -H "Content-Type: application/json" \
  -d '{"email": "hello@example.com"}'
```

### Example: Contact

```bash
curl -X POST http://localhost:3000/api/contact \
  -H "Content-Type: application/json" \
  -d '{"name": "Jane", "email": "jane@example.com", "role": "Entrepreneur", "message": "Excited to join!"}'
```

### Admin routes (requires API key)

```bash
curl http://localhost:3000/api/admin/subscribers \
  -H "x-api-key: your-secret-admin-key-here"
```

---

## Production Notes

- **Database**: The JSON file store works for getting started. For production, swap in MongoDB, PostgreSQL, or any database of your choice.
- **Authentication**: Admin routes use a simple API key. Add proper auth (JWT, OAuth, etc.) before going live.
- **Email service**: Integrate Mailchimp, SendGrid, or Resend to send confirmation emails to new subscribers.
- **Hosting**: Deploy to Render, Railway, Vercel, DigitalOcean, or any Node.js host.
- **HTTPS**: Always use HTTPS in production. Most hosting platforms handle this automatically.

---

## Static-Only Mode

If you don't need a backend, simply open `public/index.html` in a browser. The form gracefully falls back to a client-side animation when no backend is detected.
