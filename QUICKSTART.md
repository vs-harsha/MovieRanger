# 🚀 MovieRanger Quick Start Guide

## Installation & Setup (5 minutes)

### Step 1: Install Dependencies
```bash
npm install
```
This installs React, Vite, Tailwind CSS, and all required packages.

---

## 🗄️ Database Setup (Required)

### Option A: Automated Setup (Windows PowerShell)

1. Open PowerShell in the project directory
2. Run the setup script:
   ```bash
   powershell -ExecutionPolicy Bypass -File setup-mysql-windows.ps1
   ```

The script will:
- ✅ Check if MySQL is installed
- ✅ Start MySQL service
- ✅ Create the movieRanger database
- ✅ Create the users table
- ✅ Test the connection

### Option B: Manual Setup

**If MySQL is not installed:**
1. Download: https://dev.mysql.com/downloads/installer/
2. Run installer and follow setup (use default settings)
3. During configuration:
   - Port: `3306`
   - Root password: `password` (must match `.env`)

**Create database and tables:**
```bash
mysql -u root -ppassword < database-setup.sql
```

Or use MySQL Workbench/DBeaver GUI to execute `database-setup.sql`

**Test connection:**
```bash
node test-db.js
```

Expected output:
```
✅ MySQL Connected Successfully!
📊 Users in database: 0
```

---

## ⚙️ Environment Configuration

The `.env` file is pre-configured for local development:

```env
MYSQL_HOST=localhost
MYSQL_USER=root
MYSQL_PASSWORD=password      # Must match your MySQL setup
MYSQL_DATABASE=movieRanger
```

**If you used a different password during MySQL setup:**
- Edit `.env` and update `MYSQL_PASSWORD`

---

## Running the Application

### Development Mode
```bash
npm run dev
```
- Starts frontend on http://localhost:3000
- Starts backend on http://localhost:5000
- Hot reload enabled (changes update instantly)
- Database auto-initializes on startup

### Production Build
```bash
npm run build
```
Creates optimized production files in `dist/` folder.

### Preview Production Build
```bash
npm run preview
```
Serves the production build locally for testing.

---

## Accessing Features

### 🏠 Home Page (Default)
- **URL**: http://localhost:3000/
- View featured movie
- Browse all sections (Trending, Latest, Blu-ray, WEB-DL)
- See all available movies

### 🎬 Movie Details
- **Click** any movie card to view full details
- See all available formats
- Select language and quality
- View audio information
- Add to favorites
- See similar movies

### 🔍 Search
- **Click** search bar in navbar
- **Type** movie title, genre, or keyword
- **View** filtered results instantly
- **Use** filters to narrow down by:
  - Language (EN, HI, TE)
  - Quality (4K, 1080p)
  - Format (ISO, REMUX, WEB-DL)

---

## 👤 Authentication (Requires Email Setup)

### Sign Up
1. Go to http://localhost:3000/login
2. Fill in account details
3. You'll get an OTP email (requires Gmail setup in `.env`)

### Sign In
1. Go to http://localhost:3000/signin
2. Enter credentials
3. Access profile and settings

**To enable OTP emails:**
1. Enable 2-Step Verification: https://myaccount.google.com/security
2. Generate App Password: https://myaccount.google.com/apppasswords
3. Update `.env`:
   ```env
   GMAIL_USER=your-email@gmail.com
   GMAIL_PASS=your-16-char-app-password
   ```

---

## Project Structure Overview

```
MovieRanger/
├── src/
│   ├── components/      # Reusable UI components
│   ├── pages/          # Page components
│   ├── data/           # Static movie data
│   ├── utils/          # Helper functions
│   ├── App.jsx         # Main app component
│   ├── main.jsx        # React entry point
│   └── index.css       # Global styles
├── public/             # Static files
├── config/
│   └── database.js     # MySQL connection config
├── models/
│   └── User.js         # MongoDB user model
├── database-setup.sql  # SQL initialization script
├── server.js           # Express backend
├── package.json        # Dependencies
├── .env                # Local environment variables
├── vite.config.js      # Vite config
├── tailwind.config.js  # Tailwind config
├── LOCAL_SETUP.md      # Detailed setup guide
└── README.md          # Full documentation
```

---

## 🐛 Troubleshooting

### "Can't connect to MySQL"
```bash
# Start MySQL service
net start MySQL80
```

### "MySQL is not recognized"
- MySQL not installed
- Download: https://dev.mysql.com/downloads/installer/

### "Access denied for user 'root'"
- Check password in `.env` matches your MySQL setup
- Reset MySQL password if needed

### "Unknown database 'movieRanger'"
```bash
mysql -u root -ppassword < database-setup.sql
```

For detailed troubleshooting: See `LOCAL_SETUP.md`

---

## Customization Tips

### Add More Movies
Edit `src/data/movies.json`:
```json
{
  "id": 11,
  "title": "Your Movie Title",
  "year": 2024,
  "genre": ["Action", "Drama"],
  "rating": "8.5",
  "description": "Movie description here...",
  "poster": "https://image-url-here.jpg",
  "banner": "https://banner-url-here.jpg",
  "formats": [
    { "name": "UHD 2160p ISO", "quality": "4K", "type": "ISO" },
    { "name": "WEB-DL 4K", "quality": "4K", "type": "WEB-DL" }
  ],
  "languages": ["EN", "HI"],
  "audio": ["Dolby Atmos", "5.1 Audio"],
  "isTrending": false,
  "isLatest": true,
  "isBluray": true,
  "isWebdl": true
}
```

### Change Colors & Theme
Edit `tailwind.config.js`:
```javascript
theme: {
  extend: {
    colors: {
      'dark': '#0f0f0f',    // Main background
      'darker': '#050505',   // Darker background
      'card': '#1a1a1a',     // Card background
      'border': '#2a2a2a',   // Border color
    },
  },
}
```

### Update Images
Replace image URLs in `src/data/movies.json` with:
- Free options: Unsplash, Pexels, Pixabay
- Paid options: Shutterstock, Getty Images
- Your own: Upload to Cloudinary, Imgur, or similar

---

## Browser Support

- ✅ Chrome 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Edge 90+
- ✅ Mobile browsers (iOS Safari, Chrome Mobile)

---

## Common Issues & Solutions

### Port 3000 Already in Use
```bash
# Kill the process using port 3000, or use a different port
npm run dev -- --port 3001
```

### Styles Not Loading
- Clear browser cache (Ctrl+Shift+Delete)
- Restart development server
- Check that Tailwind CSS is properly configured

### Movies Not Showing
- Verify `src/data/movies.json` exists
- Check browser console for errors
- Ensure image URLs are accessible

### Search Not Working
- Check that movie data is loaded
- Verify search query is valid
- Review `movieUtils.js` search function

---

## File Size & Performance

After production build:
- HTML: ~6 KB
- CSS: ~45 KB (with Tailwind)
- JavaScript: ~180 KB (React + Router)
- Total: ~230 KB (uncompressed)

---

## Next Steps

1. **Explore** - Click through all pages and features
2. **Customize** - Add your own movie data
3. **Develop** - Extend features as needed
4. **Deploy** - Use Vercel, Netlify, or GitHub Pages

---

## Useful Commands

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Clean node_modules and reinstall
rm -rf node_modules && npm install
```

---

## File Organization

```
MovieRanger/
├── 📁 src/
│   ├── 📁 components/
│   │   ├── Navbar.jsx
│   │   ├── MovieCard.jsx
│   │   ├── Carousel.jsx
│   │   ├── HeroBanner.jsx
│   │   ├── SkeletonLoader.jsx
│   │   └── FormatButton.jsx
│   ├── 📁 pages/
│   │   ├── HomePage.jsx
│   │   ├── MovieDetailsPage.jsx
│   │   └── SearchPage.jsx
│   ├── 📁 data/
│   │   └── movies.json
│   ├── 📁 utils/
│   │   └── movieUtils.js
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── 📁 public/
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
└── postcss.config.js
```

---

## Testing the Features

### Homepage Testing
- [ ] Hero banner displays featured movie
- [ ] Trending carousel scrolls horizontally
- [ ] Latest releases section shows recent movies
- [ ] Blu-ray collection displays only Blu-ray movies
- [ ] WEB-DL section shows web content
- [ ] All browse grid displays all movies

### Search Testing
- [ ] Search bar accepts input
- [ ] Results update dynamically
- [ ] Language filter works
- [ ] Quality filter works
- [ ] Format filter works
- [ ] Clear filters button works

### Movie Details Testing
- [ ] Movie page loads with back button
- [ ] Format buttons are interactive
- [ ] Language selector works
- [ ] Audio information displays
- [ ] Add to favorites toggles
- [ ] Share button is clickable
- [ ] Similar movies carousel shows

### Responsive Testing
- [ ] Page works on mobile (320px)
- [ ] Page works on tablet (768px)
- [ ] Page works on desktop (1024px+)
- [ ] Navigation works on all sizes
- [ ] Images scale properly

---

## What's Included

✅ Complete React + Vite setup
✅ Tailwind CSS with custom theme
✅ React Router for navigation
✅ 10 pre-loaded movies with full data
✅ Search and filtering functionality
✅ Responsive design
✅ Dark cinematic theme
✅ Smooth animations
✅ Component-based architecture
✅ Utility functions
✅ Skeleton loading UI
✅ Full documentation

---

## What's NOT Included

❌ Backend server
❌ API endpoints
❌ Database
❌ User authentication
❌ Payment processing
❌ Analytics

---

## Perfect For

✅ Portfolio projects
✅ Learning React
✅ UI/UX showcases
✅ Frontend demos
✅ Prototyping
✅ Learning Vite & Tailwind

---

## Get Help

1. **Check README.md** - Full documentation
2. **Review COMPONENTS.md** - Component reference
3. **Check console errors** - Browser DevTools
4. **Verify file paths** - Ensure files exist
5. **Test with sample data** - movies.json has examples

---

## You're All Set! 🎉

Your MovieRanger frontend is ready to use. Start the development server and begin exploring!

```bash
npm run dev
```

Happy coding! 🚀
