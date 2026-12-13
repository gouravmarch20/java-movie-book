# Movie Booking

A movie ticket booking project split into a Java backend and a Next.js frontend.

## Layout

| Folder  | Stack                                                    |
| ------- | -------------------------------------------------------- |
| backend/  | Spring Boot 4, Java 21, Maven, MySQL (REST API on :8080) |
| frontend/ | Next.js (Pages Router), TypeScript, Tailwind CSS (dev on :3000) |

## Run the backend

Requires MySQL running locally (connection settings in
`backend/src/main/resources/application.properties`).

```bash
cd backend
./mvnw spring-boot:run
```

## Run the frontend

```bash
cd frontend
npm install   # already done if node_modules exists
npm run dev
```

Then open http://localhost:3000.

## Status

The frontend is a standalone scaffold for now. Wiring it to the backend API
(including CORS on the backend) is planned for the next phase. See
`backend/cfs_str.md` for the overall backend build plan and
`backend/pending.js` for remaining backend tasks.
