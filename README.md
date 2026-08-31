# resource-booking-backend

Referensimplementation för **DV1677 HT26** — backend till ett bokningssystem för resurser.

> **OBS — läs detta först**
>
> Det här repot är ett *referensexempel*, inte en facit eller mall att kopiera.
> Det visar ett sätt att implementera flera av kursens projektkrav, men exakt
> hur ni löser dem i ert eget projekt är upp till er. Viss funktionalitet kan
> saknas, vara förenklad eller skilja sig från vad kursens krav specifikt efterfrågar.
>
> Krav 5 (notifieringar) är **inte implementerat** i det här repot.

## Projektkrav som demonstreras

| Krav | Vad visas | Var i koden |
|------|-----------|-------------|
| Krav 1 – Autentisering | JWT-baserad inloggning och registrering, roller (student/admin) | `routes/auth.js`, `middleware/auth.js` |
| Krav 2 – Realtid | Realtidsuppdatering av bokningskalendern via Socket.io | `socket/` |
| Krav 3 – CI och tester | GitHub Actions + Vitest | `.github/workflows/`, `tests/` |
| Krav 4 – Kommentarer | Kommentarer kopplade till bokningar | `routes/bookings.js` |
| Krav 5 – Notifieringar | **Ej implementerat** | — |
| Krav 6 – Proxmox API | **Ej implementerat** — kräver tillgång till Proxmox-instans | — |

## Kom igång

```bash
cp .env.example .env   # fyll i JWT_SECRET och eventuellt MONGODB_URI
npm install
npm run seed           # laddar in testdata
npm run dev
```

Med Docker:

```bash
docker compose up -d
```

## Testinloggningar (efter seed)

| E-post | Lösenord | Roll |
|--------|----------|------|
| student@example.com | password123 | student |
| admin@example.com | password123 | admin |

## Miljövariabler

| Variabel | Beskrivning |
|----------|-------------|
| `MONGODB_URI` | MongoDB-anslutning |
| `DB_NAME` | Databasnamn |
| `PORT` | Port (default 3002) |
| `JWT_SECRET` | Hemlig nyckel för JWT |
| `JWT_EXPIRES_IN` | Token-livslängd (default 7d) |
| `CORS_ORIGIN` | Tillåtna origins (kommaseparerade) |

## Tester

```bash
npm test
```

## API

```
POST   /api/auth/register
POST   /api/auth/login
GET    /api/resources
GET    /api/resources/:id
POST   /api/resources               (admin)
GET    /api/resources/:id/availability?date=YYYY-MM-DD
GET    /api/bookings                (auth)
POST   /api/bookings                (auth)
DELETE /api/bookings/:id            (auth)
GET    /api/bookings/:id/comments   (auth)
POST   /api/bookings/:id/comments   (auth)
GET    /api/health
```
