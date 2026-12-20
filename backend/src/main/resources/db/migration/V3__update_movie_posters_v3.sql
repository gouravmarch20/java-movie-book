-- V3 Migration: Update movie poster URLs for version 3 cities (Bengaluru, Hyderabad, Chennai)
-- Updates posters for Pathan, Kantara, Leo, Salaar, and Jawan movies

-- Pathan: Update to new Unsplash image for all cities
UPDATE movies 
SET poster_url = 'https://images.unsplash.com/photo-1526779259212-939e64788e3c?fm=jpg&q=60&w=3000&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D'
WHERE title = 'Pathaan';

-- Kantara: Update to new Unsplash image
UPDATE movies 
SET poster_url = 'https://images.unsplash.com/photo-1738273553389-ff3b62673635?q=80&w=687&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D'
WHERE title = 'Kantara';

-- Leo: Update to new Unsplash image
UPDATE movies 
SET poster_url = 'https://images.unsplash.com/photo-1614027164847-1b28cfe1df60?w=400&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D'
WHERE title = 'Leo';

-- Salaar: Update to new Unsplash image
UPDATE movies 
SET poster_url = 'https://images.unsplash.com/photo-1606894436761-7a742916220a?w=400&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D'
WHERE title = 'Salaar';

-- Jawan: Update to new Unsplash image
UPDATE movies 
SET poster_url = 'https://images.unsplash.com/photo-1489875347897-49f64b51c1f8?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D'
WHERE title = 'Jawan';
