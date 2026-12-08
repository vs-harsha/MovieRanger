# 🎬 MovieRanger - Premium Movie Website UI

A modern, high-quality Netflix-style movie website UI built with React, Vite, and Tailwind CSS. Showcases Blu-ray ISO, REMUX, and WEB-DL movie formats with full multi-language support.

![MovieRanger](https://img.shields.io/badge/MovieRanger-Premium%20Movie%20Hub-ff6b20?style=flat-square)
![React](https://img.shields.io/badge/React-18.2.0-61dafb?style=flat-square)
![Vite](https://img.shields.io/badge/Vite-5.0.8-646cff?style=flat-square)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-3.3.6-38bdf8?style=flat-square)

---

## ✨ Features

### 🎯 Pages & Sections

- **Home Page**
  - Stunning hero banner with featured movie
  - Trending movies carousel
  - Latest releases section
  - Blu-ray collection showcase
  - WEB-DL collection showcase
  - Browse all movies grid

- **Movie Details Page**
  - Cinematic poster and banner
  - Complete movie information (title, year, genre, rating)
  - Full description
  - Format selection (ISO, REMUX, WEB-DL)
  - Quality options (4K, 1080p)
  - Language support (EN, HI, TE)
  - Audio information (Dolby Atmos, DTS-HD MA, etc.)
  - Add to favorites functionality
  - Share button
  - Similar movies carousel

- **Search Page**
  - Real-time search across all movies
  - Filter by language
  - Filter by quality
  - Filter by format
  - Dynamic result display

### 💿 Supported Formats

- **Blu-ray Collections**
  - Untouched Blu-ray ISO
  - Blu-ray REMUX
  - UHD 2160p ISO

- **Streaming Formats**
  - WEB-DL 4K (2160p)
  - WEB-DL 1080p
  - 1080p ISO

### 🌍 Language Support

- 🇬🇧 English (EN)
- 🇮🇳 Hindi (HI)
- 🇮🇳 Telugu (TE)

### 🎨 UI/UX Features

- **Dark Cinematic Theme** - Netflix-style design with premium aesthetics
- **Glassmorphism Effects** - Modern frosted glass UI elements
- **Gradient Cards** - Beautiful gradient borders and backgrounds
- **Smooth Animations** - Fade-in, slide-up, and hover effects
- **Horizontal Scrolling Carousels** - Smooth, playable movie carousels
- **Sticky Navigation** - Always-accessible navbar with search
- **Responsive Design** - Fully responsive on mobile, tablet, and desktop
- **Skeleton Loading** - Animated loading states
- **Interactive Hover Effects** - Engaging UI interactions
- **Premium Branding** - MovieRanger logo and gradient accents

### 🔊 Audio Information

- Dolby Atmos
- DTS-HD MA
- TrueHD
- 5.1 Audio

---

## 🛠️ Tech Stack

- **Frontend Framework**: React 18.2.0
- **Build Tool**: Vite 5.0.8
- **Styling**: Tailwind CSS 3.3.6
- **Routing**: React Router DOM 6.20.0
- **Icons**: Lucide React 0.292.0
- **Language**: JavaScript (ES6+)

---

## 📦 Project Structure

```
MovieRanger/
├── public/                          # Static assets
├── src/
│   ├── components/
│   │   ├── Navbar.jsx              # Navigation bar with search
│   │   ├── MovieCard.jsx           # Reusable movie card component
│   │   ├── Carousel.jsx            # Horizontal scrolling carousel
│   │   ├── HeroBanner.jsx          # Hero section with featured movie
│   │   ├── SkeletonLoader.jsx      # Loading skeleton UI
│   │   └── FormatButton.jsx        # Format selection button
│   ├── pages/
│   │   ├── HomePage.jsx            # Home page with all sections
│   │   ├── MovieDetailsPage.jsx    # Detailed movie information
│   │   └── SearchPage.jsx          # Search and filtering
│   ├── data/
│   │   └── movies.json             # Mock movie data
│   ├── utils/
│   │   └── movieUtils.js           # Movie filtering and search utilities
│   ├── App.jsx                     # Main app with routing
│   ├── main.jsx                    # React entry point
│   └── index.css                   # Global styles
├── index.html                       # HTML entry point
├── package.json                     # Project dependencies
├── vite.config.js                  # Vite configuration
├── tailwind.config.js              # Tailwind CSS configuration
├── postcss.config.js               # PostCSS configuration
└── README.md                        # This file
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** 16.0.0 or higher
- **npm** 7.0.0 or higher (or yarn/pnpm)

### Installation

1. **Clone or extract the project**
   ```bash
   cd d:\Projects\MovieRanger
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start development server**
   ```bash
   npm run dev
   ```

4. **Open in browser**
   - The app will automatically open at `http://localhost:3000`
   - If not, manually navigate to the URL shown in terminal

### Build for Production

```bash
npm run build
```

Output files will be in the `dist/` directory.

### Preview Production Build

```bash
npm run preview
```

---

## 📄 Movie Data Format

Movies are stored in `src/data/movies.json` with the following structure:

```json
{
  "id": 1,
  "title": "Movie Title",
  "year": 2024,
  "genre": ["Action", "Drama"],
  "rating": "8.5",
  "description": "Movie description...",
  "poster": "https://image-url.com/poster.jpg",
  "banner": "https://image-url.com/banner.jpg",
  "formats": [
    { "name": "UHD 2160p ISO", "quality": "4K", "type": "ISO" },
    { "name": "Blu-ray REMUX", "quality": "1080p", "type": "REMUX" }
  ],
  "languages": ["EN", "HI"],
  "audio": ["Dolby Atmos", "5.1 Audio"],
  "isTrending": true,
  "isLatest": true,
  "isBluray": true,
  "isWebdl": true
}
```

### Add Your Own Movies

Simply add new movie objects to `src/data/movies.json`:

1. Update movie information (title, year, genres, etc.)
2. Add poster and banner image URLs (can use image hosting services)
3. Define available formats and languages
4. Set trending/latest/bluray/webdl flags

---

## 🎨 Customization

### Colors & Theme

Edit `tailwind.config.js` to customize:
- Primary colors
- Dark theme colors
- Gradients
- Custom animations

### Navigation Links

Edit `src/components/Navbar.jsx` to add more navigation items

### Formats & Languages

Edit `src/data/movies.json` to add:
- New format types
- Additional languages
- Audio options

### Movie Poster Images

Replace image URLs in `movies.json` with your own image hosting service:
- Unsplash (free)
- Pexels (free)
- Pixabay (free)
- Your own CDN

---

## 🎯 Component Overview

### Navbar.jsx
- Sticky navigation bar
- Logo and branding
- Search functionality
- Mobile menu support
- Responsive design

### MovieCard.jsx
- Poster image display
- Movie title and year
- Quality badges (4K, 1080p, etc.)
- Language badges (EN, HI, TE)
- Rating display
- Format count
- Two variants: default and compact
- Hover effects with play button

### Carousel.jsx
- Horizontal scrolling container
- Left/right navigation arrows
- Smooth scroll animation
- Responsive item sizes
- Reusable for any collection

### HeroBanner.jsx
- Full-screen featured movie section
- Cinematic background image
- Movie information overlay
- Format and language badges
- Call-to-action buttons
- Gradient overlays

### SkeletonLoader.jsx
- Loading placeholder UI
- Animated pulse effects
- Multiple variants (banner, detail, grid)
- Improved UX during data loading

### FormatButton.jsx
- Interactive format selection
- Visual feedback for selected format
- Download icon indicator
- Quality-based coloring
- Smooth transitions

---

## 🔍 Search & Filter Features

### Search Functionality
- Real-time search across movie titles
- Genre search support
- Description search support
- Instant result filtering

### Filter Options
- **Language**: EN, HI, TE
- **Quality**: 4K (2160p), 1080p
- **Format**: ISO, REMUX, WEB-DL

### Utility Functions (movieUtils.js)

```javascript
// Get all movies
getMovies()

// Get specific collections
getTrendingMovies()
getLatestReleases()
getBlurayCollection()
getWebdlCollection()

// Get single movie
getMovieById(id)

// Search and filter
searchMovies(query)
filterByLanguage(movies, language)
filterByQuality(movies, quality)
filterByFormat(movies, format)
```

---

## 📱 Responsive Breakpoints

- **Mobile**: 320px - 640px
- **Tablet**: 641px - 1024px
- **Desktop**: 1025px+

All components are fully responsive and optimized for all screen sizes.

---

## ⚡ Performance Tips

- Images are lazy-loaded
- Smooth animations use GPU acceleration
- CSS is optimized and minified
- Component re-renders are optimized
- Carousel scrolling is smooth and performant

---

## 🔐 Data Privacy

This is a **frontend-only** demo. No data is collected or sent to any server. All operations are performed locally in your browser.

---

## 📝 Notes

- This is a **UI demo only** - no actual data is downloaded
- Search uses static data stored in `movies.json`
- All filters are applied client-side
- Perfect for showcasing UI/UX design without backend setup

---

## 🎓 Learning Resources

This project demonstrates:
- React component composition
- React Router navigation
- Tailwind CSS utility-first styling
- Responsive web design
- Modern UI/UX patterns
- State management with hooks
- Carousel implementation
- Search and filtering logic

---

## 🤝 Contributing

Feel free to:
- Add more movies to `movies.json`
- Customize colors in `tailwind.config.js`
- Create new components
- Improve responsive design
- Add new features (favorites, watchlist, etc.)

---

## 📄 License

This project is open source and available for educational and personal use.

---

## 🎬 MovieRanger - Premium Movie Hub

Created with ❤️ for movie enthusiasts.

**Frontend Demo Only** | No Backend | No API | No Database

---

## 📞 Support

For issues or questions:
1. Check the project structure
2. Review component props
3. Ensure all dependencies are installed
4. Clear browser cache if styles don't load

---

## ✅ Checklist - Getting Started

- [ ] Install Node.js and npm
- [ ] Navigate to project directory
- [ ] Run `npm install`
- [ ] Run `npm run dev`
- [ ] Open http://localhost:3000 in browser
- [ ] Explore all pages and features
- [ ] Customize with your own movie data
- [ ] Build for production with `npm run build`

---

**Happy browsing! 🍿**
