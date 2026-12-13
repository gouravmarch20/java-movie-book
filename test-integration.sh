#!/bin/bash

echo "🧪 Testing Frontend-Backend Integration"
echo "========================================"
echo ""

# Check if backend is running
echo "1️⃣ Checking if backend is running on port 8080..."
if curl -s http://localhost:8080/api/v1/movies > /dev/null 2>&1; then
    echo "✅ Backend is running"
else
    echo "❌ Backend is not running. Start it with: cd backend && ./mvnw spring-boot:run"
    exit 1
fi

echo ""
echo "2️⃣ Testing CORS headers..."
CORS_RESPONSE=$(curl -s -I -X OPTIONS \
  -H "Origin: http://localhost:3000" \
  -H "Access-Control-Request-Method: GET" \
  http://localhost:8080/api/v1/movies | grep -i "access-control-allow-origin")

if [ ! -z "$CORS_RESPONSE" ]; then
    echo "✅ CORS is configured correctly"
    echo "   $CORS_RESPONSE"
else
    echo "⚠️  CORS headers not found in response"
fi

echo ""
echo "3️⃣ Fetching movies from backend..."
MOVIES=$(curl -s http://localhost:8080/api/v1/movies)
MOVIE_COUNT=$(echo $MOVIES | grep -o '"id"' | wc -l | tr -d ' ')

echo "✅ Found $MOVIE_COUNT movie(s) in database"

if [ $MOVIE_COUNT -eq 0 ]; then
    echo ""
    echo "💡 No movies in database. You can add one with:"
    echo "   curl -X POST http://localhost:8080/api/v1/movies \\"
    echo "     -H 'Content-Type: application/json' \\"
    echo "     -d '{
      \"title\": \"Inception\",
      \"language\": \"English\",
      \"genre\": \"Sci-Fi\",
      \"durationMinutes\": 148,
      \"certificate\": \"PG-13\",
      \"description\": \"A thief who steals corporate secrets through dream-sharing technology.\",
      \"posterUrl\": \"https://image.tmdb.org/t/p/w500/9gk7adHYeDvHkCSEqAvQNLV5Uge.jpg\",
      \"trailerUrl\": \"https://www.youtube.com/watch?v=YoHD9XEInc0\"
    }'"
fi

echo ""
echo "4️⃣ Checking if frontend is running on port 3000..."
if curl -s http://localhost:3000 > /dev/null 2>&1; then
    echo "✅ Frontend is running"
    echo ""
    echo "🎉 Integration test complete!"
    echo "   Open http://localhost:3000 in your browser to see movies"
else
    echo "❌ Frontend is not running. Start it with: cd frontend && npm run dev"
    echo ""
    echo "⚠️  After starting frontend, it will automatically fetch movies from backend"
fi

echo ""
echo "📋 Summary:"
echo "   - Backend: http://localhost:8080/api/v1/movies"
echo "   - Frontend: http://localhost:3000"
echo "   - Check browser console for axios interceptor logs"
