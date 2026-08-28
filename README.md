# resource-booking-backend

Referensimplementation backend — DV1677 HT26

## Stack

Node.js 22, Express, MongoDB (native driver), Socket.io, JWT, Vitest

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

## Miljövariabler

| Variabel | Beskrivning |
|----------|-------------|
| `MONGODB_URI` | MongoDB-anslutning |
| `DB_NAME` | Databasnamn |
| `PORT` | Port (default 3002) |
| `JWT_SECRET` | Hemlig nyckel för JWT |
| `JWT_EXPIRES_IN` | Token-livslängd (default 7d) |
| `CORS_ORIGIN` | Tillåtna origins (kommaseparerade) |

## Datamodell

MongoDB-collections som referensimplementationen använder. Studentprojekt kan använda
samma modell som utgångspunkt och anpassa efter behov.

| Collection | Fält |
|------------|------|
| `users` | `email`, `passwordHash`, `role` ('student'\|'admin'), `createdAt` |
| `resources` | `name`, `type` ('proxmox'\|'maas'\|'openstack'), `description`, `active`, `createdAt` |
| `bookings` | `resourceId`, `bookedBy` (userId), `startsAt`, `endsAt`, `status` ('confirmed'\|'cancelled'), `createdAt` |
| `comments` | `bookingId`, `userId`, `userEmail`, `text`, `createdAt` |

Relationer hanteras via ID-referenser (inte inbäddning) — en bokning har ett `resourceId` som
pekar på en resurs, en kommentar har ett `bookingId` som pekar på en bokning.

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

## Testinloggningar (efter seed)

| E-post | Lösenord | Roll |
|--------|----------|------|
| student@example.com | password123 | student |
| admin@example.com | password123 | admin |
