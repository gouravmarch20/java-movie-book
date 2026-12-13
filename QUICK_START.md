# 🚀 Quick Start Guide - Movie Booking App

## ✅ What's Been Implemented

### Task 9 - CORS & Frontend-Backend Integration (Movie API)

The complete integration infrastructure is ready:

- ✅ **CORS Configuration** - Backend accepts requests from localhost:3000
- ✅ **Axios Client** - Configured with interceptors for logging and error handling
- ✅ **TypeScript Types** - Type-safe Movie interfaces
- ✅ **Service Layer** - movieService with GET all, GET by id, POST operations
- ✅ **React Hook** - useMovies with automatic state management
- ✅ **UI** - Movie grid with loading, error, and empty states

---

## 🎯 Start the Application

### Step 1: Start Backend
```bash
cd backend
./mvnw spring-boot:run
```
Wait for: `Started BookApplication in X seconds`

### Step 2: Start Frontend (new terminal)
```bash
cd frontend
npm run dev
```
Wait for: `Ready in Xms`

### Step 3: Open Browser
```
http://localhost:3000
```

---

## 🎬 Add Sample Movies (Optional)

If database is empty, run:
```bash
./add-sample-movies.sh
```
This adds 6 sample movies (Inception, The Dark Knight, etc.)

---

## 🧪 Test Integration

Run the test script:
```bash
./test-integration.sh
```

Or manually test:
```bash
# Check backend
curl http://localhost:8080/api/v1/movies

# Test CORS
curl -I -X OPTIONS \
  -H "Origin: http://localhost:3000" \
  -H "Access-Control-Request-Method: GET" \
  http://localhost:8080/api/v1/movies

# Add a movie
curl -X POST http://localhost:8080/api/v1/movies \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Test Movie",
    "language": "English",
    "genre": "Action",
    "durationMinutes": 120,
    "certificate": "PG-13",
    "description": "A test movie",
    "posterUrl": "",
    "trailerUrl": ""
  }'
```

---

## 📋 What to Check

### In Browser (http://localhost:3000)
- [ ] Movies display in a grid layout
- [ ] Loading spinner shows while fetching
- [ ] Error message if backend is down
- [ ] "No movies" message if database is empty

### In Browser Console (F12 → Console)
- [ ] Request logs: `[timestamp] GET /movies`
- [ ] Response logs: `[timestamp] Response 200 from /movies`
- [ ] Error logs if backend fails

### Backend Logs
- [ ] No CORS errors in Spring Boot logs
- [ ] SQL queries visible (spring.jpa.show-sql=true)

---

## 🏗️ Architecture Overview

```
Frontend (localhost:3000)
    │
    └─► axios client (src/lib/api/client.ts)
         │  ├─ Request Interceptor: Logs requests
         │  └─ Response Interceptor: Logs responses, transforms errors
         │
         └─► movieService (src/services/movieService.ts)
              │  ├─ getAllMovies()
              │  ├─ getMovieById(id)
              │  └─ createMovie(data)
              │
              └─► useMovies hook (src/hooks/useMovies.ts)
                   │  ├─ State: movies, loading, error
                   │  ├─ fetchMovies()
                   │  ├─ fetchMovie(id)
                   │  └─ addMovie(data)
                   │
                   └─► UI Component (src/pages/index.tsx)
                        └─ Movie Grid with Cards

                              ↓ HTTP Request
                              ↓ http://localhost:8080/api/v1/movies

Backend (localhost:8080)
    │
    └─► WebConfig (CORS)
         └─► MovieController
              └─► MovieService
                   └─► MovieRepository
                        └─► MySQL Database
```

---

## 🔍 Key Files

### Backend
- `backend/src/main/java/com/movie/book/config/WebConfig.java` - CORS config
- `backend/src/main/java/com/movie/book/controller/MovieController.java` - API endpoints

### Frontend
- `frontend/src/lib/api/client.ts` - Axios instance with interceptors
- `frontend/src/types/movie.ts` - TypeScript interfaces
- `frontend/src/services/movieService.ts` - API calls
- `frontend/src/hooks/useMovies.ts` - React hook with state management
- `frontend/src/pages/index.tsx` - Movie grid UI

---

## 🎨 UI Features

### Loading State
- Animated spinner
- "Loading movies..." message

### Error State
- Red alert box
- Error icon
- "Try Again" button

### Movie Cards
- Poster image (or placeholder)
- Title, language, genre, certificate badges
- Description (truncated to 3 lines)
- Duration
- "Book Now" button (UI only)

### Empty State
- Film icon
- "No Movies Available" message

### Responsive Design
- Mobile: 1 column
- Tablet: 2 columns
- Desktop: 3 columns

---

## 🧩 Extending to Other APIs

This Movie API implementation serves as a template. To add Theatre, Show, or Customer APIs:

1. **Copy the pattern**:
   - Create `src/types/theatre.ts`
   - Create `src/services/theatreService.ts`
   - Create `src/hooks/useTheatres.ts`

2. **Use the same structure**:
   ```typescript
   // Service
   export const getAllTheatres = () => apiClient.get('/theatres');
   
   // Hook
   export const useTheatres = () => {
     const [theatres, setTheatres] = useState([]);
     const [loading, setLoading] = useState(false);
     const [error, setError] = useState(null);
     // ... rest follows useMovies pattern
   };
   ```

3. **Reuse axios client** - No need to recreate interceptors

---

## 🐛 Troubleshooting

### "CORS Error" in Browser Console
- ✅ Check `WebConfig.java` has `allowedOrigins("http://localhost:3000")`
- ✅ Restart backend after CORS changes
- ✅ Clear browser cache

### "Network Error" in Frontend
- ✅ Check backend is running on port 8080
- ✅ Verify URL in `client.ts`: `http://localhost:8080/api/v1`
- ✅ Check MySQL is running

### "No Movies" Displayed
- ✅ Run `./add-sample-movies.sh` to add test data
- ✅ Check database: `curl http://localhost:8080/api/v1/movies`
- ✅ Verify database connection in `application.properties`

### TypeScript Errors
- ✅ Run `cd frontend && npm install` to ensure dependencies
- ✅ Check `tsconfig.json` has correct paths
- ✅ Restart VS Code TypeScript server

---

## 📚 Next Steps

1. **Add Booking Functionality**
   - Create booking service and hooks
   - Add booking form UI
   - Connect to Show and Theatre APIs

2. **Extend to Other Entities**
   - Implement Theatre API integration
   - Implement Show API integration
   - Implement Customer API integration

3. **Enhance UI**
   - Add filters (genre, language, city)
   - Add search functionality
   - Add movie detail page
   - Add seat selection UI

4. **Production Setup**
   - Update CORS for production domain
   - Add environment variables
   - Set up deployment pipelines

---

## 📞 Support

For detailed documentation:
- **Integration Guide**: `INTEGRATION.md`
- **Test Script**: `./test-integration.sh`
- **Sample Data**: `./add-sample-movies.sh`

Backend API: http://localhost:8080/api/v1/movies
Frontend UI: http://localhost:3000
