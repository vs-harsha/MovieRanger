# MovieRanger Component Index

## Core Components

### Navigation
- **Navbar.jsx** - Sticky navigation with search, logo, and mobile menu

### Movie Display
- **MovieCard.jsx** - Reusable movie card with poster, info, and badges
- **HeroBanner.jsx** - Featured movie hero section with full-screen display
- **Carousel.jsx** - Horizontal scrolling carousel with arrow controls

### UI Elements
- **FormatButton.jsx** - Interactive format selection button
- **SkeletonLoader.jsx** - Animated loading placeholder

## Pages

### HomePage
- Featured hero banner
- Trending movies section
- Latest releases section
- Blu-ray collection section
- WEB-DL collection section
- Browse all movies grid
- Footer with links

### MovieDetailsPage
- Back navigation
- Large poster/banner
- Movie metadata (year, rating, genres)
- Format selection panel
- Language selection
- Audio information display
- Add to favorites feature
- Share functionality
- Similar movies carousel

### SearchPage
- Search query from navbar
- Filter by language dropdown
- Filter by quality dropdown
- Filter by format dropdown
- Dynamic results grid
- Empty state handling
- Result count display

## Utilities

### movieUtils.js
Functions for movie data manipulation:
- getMovies() - Get all movies
- getTrendingMovies() - Get trending movies
- getLatestReleases() - Get latest releases
- getBlurayCollection() - Get Blu-ray movies
- getWebdlCollection() - Get WEB-DL movies
- getMovieById(id) - Get single movie by ID
- searchMovies(query) - Search movies by title/genre/description
- filterByLanguage(movies, lang) - Filter by language
- filterByQuality(movies, quality) - Filter by quality (4K/1080p)
- filterByFormat(movies, format) - Filter by format (ISO/REMUX/WEB-DL)

## Styling

### Global Styles (index.css)
- Custom scrollbar styling
- Selection colors
- Smooth scrolling
- Focus styles
- Animation keyframes
- Hover effects
- Custom utilities

### Tailwind Configuration
- Custom dark color palette
- Extended animations
- Backdrop blur filters
- Custom color scheme for MovieRanger branding

## Assets & Data

### movies.json
Mock data file containing:
- 10 preloaded movies
- Format information (ISO, REMUX, WEB-DL)
- Language support (EN, HI, TE)
- Audio track information
- Poster and banner URLs
- Metadata (year, genre, rating, description)
- Category flags (trending, latest, bluray, webdl)
