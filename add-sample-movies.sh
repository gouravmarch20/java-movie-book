#!/bin/bash

echo "🎬 Adding Sample Movies to Database"
echo "===================================="
echo ""

BASE_URL="http://localhost:8080/api/v1/movies"

# Check if backend is running
if ! curl -s $BASE_URL > /dev/null 2>&1; then
    echo "❌ Backend is not running on port 8080"
    echo "   Start it with: cd backend && ./mvnw spring-boot:run"
    exit 1
fi

echo "Adding sample movies..."
echo ""

# Movie 1: Inception
echo "1️⃣ Adding Inception..."
curl -s -X POST $BASE_URL \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Inception",
    "language": "English",
    "genre": "Sci-Fi",
    "durationMinutes": 148,
    "certificate": "PG-13",
    "description": "A thief who steals corporate secrets through dream-sharing technology is given the inverse task of planting an idea into the mind of a C.E.O.",
    "posterUrl": "https://image.tmdb.org/t/p/w500/9gk7adHYeDvHkCSEqAvQNLV5Uge.jpg",
    "trailerUrl": "https://www.youtube.com/watch?v=YoHD9XEInc0"
  }' > /dev/null && echo "✅ Inception added"

# Movie 2: The Dark Knight
echo "2️⃣ Adding The Dark Knight..."
curl -s -X POST $BASE_URL \
  -H "Content-Type: application/json" \
  -d '{
    "title": "The Dark Knight",
    "language": "English",
    "genre": "Action",
    "durationMinutes": 152,
    "certificate": "PG-13",
    "description": "When the menace known as the Joker wreaks havoc and chaos on the people of Gotham, Batman must accept one of the greatest psychological and physical tests.",
    "posterUrl": "https://image.tmdb.org/t/p/w500/qJ2tW6WMUDux911r6m7haRef0WH.jpg",
    "trailerUrl": "https://www.youtube.com/watch?v=EXeTwQWrcwY"
  }' > /dev/null && echo "✅ The Dark Knight added"

# Movie 3: Interstellar
echo "3️⃣ Adding Interstellar..."
curl -s -X POST $BASE_URL \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Interstellar",
    "language": "English",
    "genre": "Sci-Fi",
    "durationMinutes": 169,
    "certificate": "PG-13",
    "description": "A team of explorers travel through a wormhole in space in an attempt to ensure humanity survival.",
    "posterUrl": "https://image.tmdb.org/t/p/w500/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg",
    "trailerUrl": "https://www.youtube.com/watch?v=zSWdZVtXT7E"
  }' > /dev/null && echo "✅ Interstellar added"

# Movie 4: The Shawshank Redemption
echo "4️⃣ Adding The Shawshank Redemption..."
curl -s -X POST $BASE_URL \
  -H "Content-Type: application/json" \
  -d '{
    "title": "The Shawshank Redemption",
    "language": "English",
    "genre": "Drama",
    "durationMinutes": 142,
    "certificate": "R",
    "description": "Two imprisoned men bond over a number of years, finding solace and eventual redemption through acts of common decency.",
    "posterUrl": "https://image.tmdb.org/t/p/w500/q6y0Go1tsGEsmtFryDOJo3dEmqu.jpg",
    "trailerUrl": "https://www.youtube.com/watch?v=6hB3S9bIaco"
  }' > /dev/null && echo "✅ The Shawshank Redemption added"

# Movie 5: Pulp Fiction
echo "5️⃣ Adding Pulp Fiction..."
curl -s -X POST $BASE_URL \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Pulp Fiction",
    "language": "English",
    "genre": "Crime",
    "durationMinutes": 154,
    "certificate": "R",
    "description": "The lives of two mob hitmen, a boxer, a gangster and his wife intertwine in four tales of violence and redemption.",
    "posterUrl": "https://image.tmdb.org/t/p/w500/d5iIlFn5s0ImszYzBPb8JPIfbXD.jpg",
    "trailerUrl": "https://www.youtube.com/watch?v=s7EdQ4FqbhY"
  }' > /dev/null && echo "✅ Pulp Fiction added"

# Movie 6: Dangal (Bollywood)
echo "6️⃣ Adding Dangal..."
curl -s -X POST $BASE_URL \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Dangal",
    "language": "Hindi",
    "genre": "Sports",
    "durationMinutes": 161,
    "certificate": "PG",
    "description": "Former wrestler Mahavir Singh Phogat trains his daughters Geeta and Babita to become world-class wrestlers.",
    "posterUrl": "https://image.tmdb.org/t/p/w500/lNkDYKmrVem4S9hDbBd3LJGKGPY.jpg",
    "trailerUrl": "https://www.youtube.com/watch?v=x_7YlGv9u1g"
  }' > /dev/null && echo "✅ Dangal added"

echo ""
echo "🎉 Successfully added 6 sample movies!"
echo ""
echo "📋 You can now:"
echo "   1. Open http://localhost:3000 to see movies in the frontend"
echo "   2. Check all movies: curl http://localhost:8080/api/v1/movies"
echo "   3. Get specific movie: curl http://localhost:8080/api/v1/movies/1"
