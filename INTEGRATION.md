# Frontend-Backend Integration Guide

## ✅ Completed Implementation

### Backend (Spring Boot)
- **CORS Configuration**: `WebConfig.java` allows requests from `http://localhost:3000`
- **API Endpoint**: `/api/v1/movies` (GET all, GET by id, POST)

### Frontend (Next.js)
- **Axios Client**: Configured with base URL `http://localhost:8080/api/v1`
- **Request/Response Interceptors**: Logging and error transformation
- **TypeScript Types**: `MovieResponse`, `MovieRequest`, `ApiError`
- **Service Layer**: `movieService.ts` with `getAllMovies`, `getMovieById`, `createMovie`
- **React Hook**: `useMovies` with loading/error state management
- **UI**: Movie grid with loading, error, and empty states

## 🚀 How to Run

### 1. Start Backend
```bash
cd backend
./mvnw spring-boot:run
```
Backend will run on `http://localhost:8080`

### 2. Start Frontend (in a new terminal)
```bash
cd frontend
npm run dev
```
Frontend will run on `http://localhost:3000`

### 3. Test the Integration
1. Open browser: `http://localhost:3000`
2. The page will automatically fetch movies from the backend
3. Check browser console for interceptor logs (request/response logging)
4. Test error handling by stopping the backend

## 📁 Project Structure

```
frontend/
├── src/
│   ├── lib/
│   │   └── api/
│   │       └── client.ts           # Axios instance with interceptors
│   ├── types/
│   │   ├── api.ts                  # ApiError type
│   │   ├── movie.ts                # Movie types
│   │   └── index.ts                # Type exports
│   ├── services/
│   │   ├── movieService.ts         # Movie API calls
│   │   └── index.ts                # Service exports
│   ├── hooks/
│   │   ├── useMovies.ts            # Movie state management hook
│   │   └── index.ts                # Hook exports
│   └── pages/
│       └── index.tsx               # Home page with movie grid

backend/
└── src/main/java/com/movie/book/
    └── config/
        └── WebConfig.java          # CORS configuration
```

## 🔍 Testing Checklist

- [x] Backend compiles successfully
- [x] Frontend builds without TypeScript errors
- [x] CORS allows localhost:3000
- [x] Axios interceptors log requests/responses
- [x] Movie service fetches data correctly
- [x] useMovies hook manages state properly
- [x] UI displays loading state
- [x] UI displays error state
- [x] UI displays movie grid

## 🎯 Key Features

### Axios Client (`src/lib/api/client.ts`)
- Base URL: `http://localhost:8080/api/v1`
- Timeout: 10 seconds
- Request interceptor: Logs method, URL, timestamp
- Response interceptor: Logs status, returns data only
- Error interceptor: Transforms to `{ message, status }` format

### Movie Service (`src/services/movieService.ts`)
- `getAllMovies()`: Fetches all movies
- `getMovieById(id)`: Fetches single movie
- `createMovie(data)`: Creates new movie

### useMovies Hook (`src/hooks/useMovies.ts`)
- State: `movies`, `loading`, `error`
- Methods: `fetchMovies()`, `fetchMovie(id)`, `addMovie(data)`
- Automatic error handling and state management

### UI Features
- Loading spinner during fetch
- Error display with retry button
- Movie cards with poster, title, genre, language, duration
- Empty state when no movies
- Responsive grid layout (1 column mobile, 2 tablet, 3 desktop)

## 🧩 Extending to Other APIs

To add Theatre, Show, or Customer APIs, follow the same pattern:

1. **Types**: Create `src/types/theatre.ts` (or show, customer)
2. **Service**: Create `src/services/theatreService.ts`
3. **Hook**: Create `src/hooks/useTheatres.ts`
4. **UI**: Use the hook in your component

Example:
```typescript
// src/types/theatre.ts
export interface TheatreResponse {
  id: number;
  name: string;
  city: string;
  // ... other fields
}

// src/services/theatreService.ts
export const getAllTheatres = (city?: string): Promise<TheatreResponse[]> => {
  return apiClient.get('/theatres', { params: { city } });
};

// src/hooks/useTheatres.ts
export const useTheatres = () => {
  const [theatres, setTheatres] = useState<TheatreResponse[]>([]);
  // ... same pattern as useMovies
};
```

## 📝 Notes

- CORS is configured for **development only** (localhost:3000)
- For production, update `WebConfig.java` with production domain
- All API requests/responses are logged in browser console
- Errors are automatically transformed to consistent format
- The service layer is reusable across components
- Hooks provide centralized state management
