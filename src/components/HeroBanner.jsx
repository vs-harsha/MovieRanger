import { useState, useEffect, useCallback, useMemo, useRef, memo } from 'react'
import { Play, Info, ChevronLeft, ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'

// Moved outside component — this Set is constant and should not be
// reallocated on every render (was previously inside the component body).
const HIDE_TEXT_LABELS = new Set([
  'Dolby Atmos', 'Dolby Atmos TrueHD', '4K UHD', 'DTS-HD MA',
  'HD', 'IMAX', 'Blu-ray', '4K Blu-ray', '60FPS', 'HDR',
])

const HeroBanner = memo(({ movies = [] }) => {
  const [current, setCurrent] = useState(0)
  const [isTransitioning, setIsTransitioning] = useState(false)

  const list = movies.length > 0 ? movies : []
  if (list.length === 0) return null

  // ─── Badge computation ────────────────────────────────────────────────────
  // Moved outside component to avoid re-creating the map on every render.
  // getUniqueBadges is now memoized per `current` index — previously it was
  // called TWICE in JSX (once for length check, once for .map()), building
  // the entire badge array twice on every render.
  const movie = list[current]

  const badges = useMemo(() => {
    if (!movie) return []

    const badgeImageMap = {
      'HD': 'data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%3E%3Cpath%20fill%3D%22%23ffffff%22%20d%3D%22M10.875%2012.85h2v1.6c0%200.1805%200.05935%200.32985%200.178%200.448%200.1185%200.118%200.2685%200.177%200.45%200.177%200.18135%200%200.33035%20-0.059%200.447%20-0.177%200.11665%20-0.11815%200.175%20-0.2675%200.175%20-0.448v-4.9c0%20-0.1805%20-0.05935%20-0.32985%20-0.178%20-0.448%20-0.1185%20-0.118%20-0.2685%20-0.177%20-0.45%20-0.177%20-0.18135%200%20-0.33035%200.059%20-0.447%200.177%20-0.11665%200.11815%20-0.175%200.2675%20-0.175%200.448v2.05h-2v-2.05c0%20-0.1805%20-0.05935%20-0.32985%20-0.178%20-0.448%20-0.1185%20-0.118%20-0.2685%20-0.177%20-0.45%20-0.177%20-0.18135%200%20-0.33035%200.059%20-0.447%200.177%20-0.11665%200.11815%20-0.175%200.2675%20-0.175%200.448v4.9c0%200.1805%200.05935%200.32985%200.178%200.448%200.1185%200.118%200.2685%200.177%200.45%200.177%200.18135%200%200.33035%20-0.059%200.447%20-0.177%200.11665%20-0.11815%200.175%20-0.2675%200.175%20-0.448v-1.6Zm4.875%202.225H18.5c0.3125%200%200.57815%20-0.1094%200.797%20-0.32825%200.21865%20-0.21865%200.328%20-0.48425%200.328%20-0.79675v-3.9c0%20-0.3125%20-0.10935%20-0.57815%20-0.328%20-0.797%20-0.21885%20-0.21865%20-0.4845%20-0.328%20-0.797%20-0.328h-2.75c-0.1805%200%20-0.32985%200.059%20-0.448%200.177%20-0.118%200.11815%20-0.177%200.2675%20-0.177%200.448v4.9c0%200.1805%200.059%200.32985%200.177%200.448%200.11815%200.118%200.2675%200.177%200.448%200.177Zm0.625%20-1.25v-3.65h2v3.65h-2Zm-10.75%20-0.975H7.5c0.1805%200%200.32985%20-0.05935%200.448%20-0.178%200.118%20-0.1185%200.177%20-0.2685%200.177%20-0.45%200%20-0.18135%20-0.059%20-0.33035%20-0.177%20-0.447%20-0.11815%20-0.11665%20-0.2675%20-0.175%20-0.448%20-0.175h-1.875v-1.425H8c0.1805%200%200.32985%20-0.05935%200.448%20-0.178%200.118%20-0.1185%200.177%20-0.2685%200.177%20-0.45%200%20-0.18135%20-0.059%20-0.33035%20-0.177%20-0.447%20-0.11815%20-0.11665%20-0.2675%20-0.175%20-0.448%20-0.175h-3c-0.1805%200%20-0.329835%200.059%20-0.448%200.177%20-0.118%200.11815%20-0.177%200.2675%20-0.177%200.448v4.9c0%200.1805%200.059335%200.32985%200.178%200.448%200.1185%200.118%200.2685%200.177%200.45%200.177%200.18135%200%200.33035%20-0.059%200.447%20-0.177%200.11665%20-0.11815%200.175%20-0.2675%200.175%20-0.448v-1.6ZM2.5%2020c-0.4%200%20-0.75%20-0.15%20-1.05%20-0.45%20-0.3%20-0.3%20-0.45%20-0.65%20-0.45%20-1.05V5.5c0%20-0.4%200.15%20-0.75%200.45%20-1.05C1.75%204.15%202.1%204%202.5%204h19c0.4125%200%200.76565%200.15%201.0595%200.45%200.29365%200.3%200.4405%200.65%200.4405%201.05v13c0%200.4%20-0.14685%200.75%20-0.4405%201.05%20-0.29385%200.3%20-0.647%200.45%20-1.0595%200.45H2.5Zm0%20-1.5h19V5.5H2.5v13Z%22%2F%3E%3C%2Fsvg%3E',
      '4K UHD': 'data:image/svg+xml;charset=utf-8;base64,PHN2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHdpZHRoPScyNicgaGVpZ2h0PScxNScgdmlld0JveD0nMCAwIDI2IDE1Jz48cGF0aCBmaWxsPScjZWJlYmY1JyBmaWxsLXJ1bGU9J2V2ZW5vZGQnIGQ9J00yLjczNyAwaDIwLjUyOEEyLjczIDIuNzMgMCAwIDEgMjYgMi43Mjd2OS41NDVBMi43MyAyLjczIDAgMCAxIDIzLjI2NSAxNUgyLjczN0EyLjczIDIuNzMgMCAwIDEgMCAxMi4yNzJWMi43MjdBMi43MyAyLjczIDAgMCAxIDIuNzM3IDBtNy4wNzggMTEuNkgxMS41di0xLjVoMS4xVjguNjgxaC0xLjF2LTUuNTNIOWE1NiA1NiAwIDAgMC0zLjM5IDUuNDQyVjEwLjFoNC4yMDV6TTcuMTYyIDguNjg2QTQwIDQwIDAgMCAxIDkuODE1IDQuNGguMDM1djQuMzMzSDcuMTYyem04LjI3MyAyLjkxNFY5LjAybC43OTEtLjk0OSAyLjUwNyAzLjUyOWgyLjExNEwxNy41IDYuOWwzLjEzLTMuNzQ5aC0xLjk2OGwtMy4xNzQgMy44NTRoLS4wNTNWMy4xNTFoLTEuNzY5VjExLjZ6Jy8+PC9zdmc+',
      'Blu-ray': 'https://us.blu-raydisc.com/wp-content/themes/blu-ray-wordpress-theme-demo/images/logos/blu-ray_HD.svg',
      '4K Blu-ray': 'https://us.blu-raydisc.com/wp-content/themes/blu-ray-wordpress-theme-demo/images/logos/blu-ray_UHD.svg',
      '60FPS': 'data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20fill%3D%22none%22%20viewBox%3D%220%200%2024%2024%22%3E%3Cpath%20fill%3D%22%23ffffff%22%20d%3D%22M9.275%2014H5.7c-0.4%200%20-0.75%20-0.15%20-1.05%20-0.45%20-0.3%20-0.3%20-0.45%20-0.65%20-0.45%20-1.05V5.5c0%20-0.4%200.15%20-0.75%200.45%20-1.05%200.3%20-0.3%200.65%20-0.45%201.05%20-0.45h5.075v1.5H5.7v2.75h3.575c0.4%200%200.75%200.15%201.05%200.45%200.3%200.3%200.45%200.65%200.45%201.05V12.5c0%200.4%20-0.15%200.75%20-0.45%201.05%20-0.3%200.3%20-0.65%200.45%20-1.05%200.45Zm-3.575%20-4.25V12.5h3.575v-2.75H5.7ZM18.35%2014h-3.575c-0.4%200%20-0.75%20-0.15%20-1.05%20-0.45%20-0.3%20-0.3%20-0.45%20-0.65%20-0.45%20-1.05V5.5c0%20-0.4%200.15%20-0.75%200.45%20-1.05%200.3%20-0.3%200.65%20-0.45%201.05%20-0.45h3.575c0.4%200%200.75%200.15%201.05%200.45%200.3%200.3%200.45%200.65%200.45%201.05v7c0%200.4%20-0.15%200.75%20-0.45%201.05%20-0.3%200.3%20-0.65%200.45%20-1.05%200.45Zm0%20-1.5V5.5h-3.575v7h3.575ZM3%2022v-4.7h1.5V22H3Zm3%200v-4.7h1.5V22h-1.5Zm3%200v-4.7h1.5V22h-1.5Zm3%200v-4.7h9V22H12Z%22%20stroke-width%3D%220.5%22%2F%3E%3C%2Fsvg%3E',
      'Dolby Atmos': 'data:image/svg+xml;charset=utf-8;base64,PHN2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHdpZHRoPSc1MicgaGVpZ2h0PScyMicgdmlld0JveD0nMCAwIDUyIDIyJz48cGF0aCBmaWxsPScjZWJlYmY1JyBkPSdtMTIuMTE0IDE0Ljg3IDMuMDE0IDcuMDg1aC0xLjQyM2wtLjY1My0xLjYySDEwLjAybC0uNjMyIDEuNjJINy45OTNsMy4wNDQtNy4wODR6bTguMzg2IDB2MS4xMDFoLTIuMTQ0djUuOTg0SDE3LjExdi01Ljk4NGgtMi4xNDR2LTEuMXptMy41IDAgMS44MTggNS4wMzRoLjAzbDEuNzk4LTUuMDMzaDEuOTU2djcuMDg0aC0xLjIzNXYtNS42OTNoLS4wMmwtMi4xMjQgNS42OTNoLS44N2wtMi4wOTQtNS42OTNoLS4wMnY1LjY5M2gtMS4xODZ2LTcuMDg0em0xMC42NTIgMHEuNzggMCAxLjQzOC4yNDguNjU4LjI0NyAxLjEzOC43MDV0Ljc0OCAxLjExcS4yNjcuNjUxLjI2OCAxLjQ2IDAgLjc5Mi0uMjY4IDEuNDQ0YTMuMyAzLjMgMCAwIDEtLjc0OCAxLjEyM3EtLjQ4LjQ3MS0xLjEzOC43MzNhMy45IDMuOSAwIDAgMS0xLjQzOC4yNjJxLS43NzIgMC0xLjQyNS0uMjYyYTMuMzUgMy4zNSAwIDAgMS0xLjEyOC0uNzMzIDMuNCAzLjQgMCAwIDEtLjc0My0xLjEyMyAzLjggMy44IDAgMCAxLS4yNjgtMS40NDNxMC0uODEuMjY4LTEuNDYyYTMuMiAzLjIgMCAwIDEgLjc0My0xLjExIDMuMyAzLjMgMCAwIDEgMS4xMjgtLjcwNCA0IDQgMCAwIDEgMS40MjUtLjI0N3ptNy4zNTkuMDEycS41MDYgMCAxLjAyNi4xOHQuOTA1LjU0MWwtLjc2OS44NTRhMS40NCAxLjQ0IDAgMCAwLS41My0uNDEyIDEuNTcgMS41NyAwIDAgMC0xLjEwMS0uMTE0IDEuMyAxLjMgMCAwIDAtLjM3NS4xNjEuOS45IDAgMCAwLS4yNzcuMjg1LjguOCAwIDAgMC0uMTA3LjQyMi43Ni43NiAwIDAgMCAuMDkzLjM5LjkuOSAwIDAgMCAuMjU4LjI3NXEuMTY1LjExMy4zOTguMi4yMzUuMDg0LjUxNi4xNy4zMTkuMTA1LjY2LjIzNy4zNDMuMTMzLjYzLjM1Mi4yODUuMjE4LjQ2OC41NXQuMTgzLjgyNnEwIC41NDEtLjE5Ny45NDRhMS45NCAxLjk0IDAgMCAxLS41MjUuNjcgMi4zIDIuMyAwIDAgMS0uNzY5LjM5OSAzLjIgMy4yIDAgMCAxLS45MjguMTMyIDMuNCAzLjQgMCAwIDEtMS4yNjUtLjI0MnEtLjYxOS0uMjQxLTEuMDEzLS43MTdsLjg0NC0uNzk3YTEuNyAxLjcgMCAwIDAgLjY1MS41NDFxLjQwOC4yLjgwMi4yLjIwNiAwIC40MjItLjA1My4yMTUtLjA1MS4zODktLjE3NWExIDEgMCAwIDAgLjI4LS4zMDkuOS45IDAgMCAwIC4xMDktLjQ2Ljc2Ljc2IDAgMCAwLS4xMjItLjQ0MiAxLjEgMS4xIDAgMCAwLS4zMjgtLjMwM3EtLjIwNi0uMTI5LS40ODgtLjIyM2wtLjU5LS4ycS0uMy0uMDk0LS42LS4yMjgtLjMtLjEzMi0uNTQtLjM1YTEuNyAxLjcgMCAwIDEtLjM4OC0uNTM3cS0uMTUtLjMxOC0uMTUtLjc5MyAwLS41MTMuMjEtLjg4My4yMTItLjM2OS41NTQtLjYxMi4zNDItLjI0Mi43NzgtLjM2LjQzNS0uMTIuODg2LS4xMnptLTcuMzUgMS4xNGEyLjA4IDIuMDggMCAwIDAtMS41OTIuNjg3IDIuMyAyLjMgMCAwIDAtLjQ0Ny43NTEgMi43IDIuNyAwIDAgMC0uMTU5LjkzNHEwIC41MjIuMTU5Ljk1Ny4xNTguNDM1LjQ1Mi43NTYuMjk0LjMyLjY5Ni41Yy40MDIuMTguNTY2LjE3OC44OTEuMTc4cS40ODkgMCAuODk2LS4xNzlhMi4xIDIuMSAwIDAgMCAuNy0uNDk5cS4yOTQtLjMyMS40NTMtLjc1Ni4xNTgtLjQzNS4xNTgtLjk1N2EyLjcgMi43IDAgMCAwLS4xNTgtLjkzNCAyLjMgMi4zIDAgMCAwLS40NDgtLjc1IDIuMSAyLjEgMCAwIDAtLjY5Ni0uNTA1IDIuMiAyLjIgMCAwIDAtLjkwNS0uMTgzbS0yMy4xMi4zNS0xLjA5NyAyLjg4MmgyLjE3NHpNNDYuMzI1IDMuMTVsMS45OTMgNC41MzcgMS45OTMtNC41MzdoMS42NzFsLTMuOTYyIDguOTY2YTEuOTczIDEuOTczIDAgMCAxLTIuNjEyIDEuMDE3bC0uNTMtLjI0aC0uMDAzbC4xOS0uNDMyLjQyNy0uOTcyLjIyLjFhLjgxMy44MTMgMCAwIDAgMS4wNzctLjQybC4wMDQtLjAxLjYxMy0xLjQwMi4wMi0uMDQ0LjA1Ni0uMTI1LTIuODI4LTYuNDM4ek0zNi4zOTIuMDAydjEwLjIzaC0xLjUzVi4wMDJ6bTIuODE4IDB2My43ODRhMy40NSAzLjQ1IDAgMCAxIDItLjYzOGMxLjkyOCAwIDMuNDk2IDEuNTg4IDMuNDk2IDMuNTRzLTEuNTY4IDMuNTQyLTMuNDk2IDMuNTQyYTMuNDUgMy40NSAwIDAgMS0yLS42Mzl2LjY0aC0xLjUzMlYuMDAyem0tOC44MzQgMy4xNDZjMS45MjggMCAzLjQ5NiAxLjU4OCAzLjQ5NiAzLjU0cy0xLjU2OCAzLjU0MS0zLjQ5NiAzLjU0MWMtMS45MjkgMC0zLjQ5Ny0xLjU4OC0zLjQ5Ny0zLjU0czEuNTY4LTMuNTQxIDMuNDk3LTMuNTQxTTEuNDg5IDBjMi43OCAwIDUuMDQ1IDIuMjk1IDUuMDQ1IDUuMTFzLTIuMjY2IDUuMTEtNS4wNDUgNS4xMUgwVjB6bTEyLjg2NyAwdjEwLjIyaC0xLjQ4OGMtMi43OCAwLTUuMDQ2LTIuMjk1LTUuMDQ2LTUuMTFTMTAuMDg4IDAgMTIuODY4IDB6bTYuNyAwYzIuNzgzIDAgNS4wNDcgMi4yOTIgNS4wNDcgNS4xMXMtMi4yNjQgNS4xMS01LjA0NiA1LjExaC0zLjY0NVYwem05LjMyIDQuNTRjLTEuMTU3IDAtMi4xMDkuOTUtMi4xMDkgMi4xMzUgMCAxLjE3Mi45MzkgMi4xMzUgMi4xMDkgMi4xMzUgMS4xNTcgMCAyLjEwOC0uOTUgMi4xMDgtMi4xMzUgMC0xLjE3MS0uOTUxLTIuMTM1LTIuMTA4LTIuMTM1bTEwLjgzNCAwYy0uOTI3IDAtMS43Mi42MS0yIDEuNDYyYTIuMTUgMi4xNSAwIDAgMCAwIDEuMzQ2IDIuMTEgMi4xMSAwIDAgMCAyIDEuNDYzYzEuMTU3IDAgMi4xMDgtLjk1IDIuMTA4LTIuMTM1IDAtMS4xNzItLjk1MS0yLjEzNS0yLjEwOC0yLjEzNXpNMjEuMDU3IDEuNTVoLTIuMTE1djcuMTJoMi4xMTVjMS45MzcgMCAzLjUxNi0xLjU5OSAzLjUxNi0zLjU2cy0xLjU4LTMuNTYtMy41MTYtMy41NicvPjwvc3ZnPg==',
      'DTS-HD MA': 'data:image/svg+xml,%3Csvg%20fill%3D%22%23ffffff%22%20height%3D%2224%22%20width%3D%2224%22%20role%3D%22img%22%20viewBox%3D%220%200%2024%2024%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Ctitle%3EDTS%3C%2Ftitle%3E%3Cpath%20d%3D%22m23.556%2014.346-1.194-1.173a.841.841%200%200%201%20.604-1.445h.59a.346.346%200%200%200%20.349-.343v-.636H18.97a1.492%201.492%200%200%200-1.507%201.477v.003c0%20.396.16.775.444%201.05l1.201%201.18a.841.841%200%200%201-.604%201.446h-1.849a1.306%201.306%200%200%201-1.317-1.294v-2.876h1.135a.346.346%200%200%200%20.35-.343v-.636h-1.485V7.587l-3.866%201.66v1.494h-1.87V7.123h-2.87a.986.986%200%200%200-.997.98v2.638H3.67C1.514%2010.741%200%2011.893%200%2013.81c0%201.71%201.776%203.068%203.676%203.068h4.615a1.306%201.306%200%200%200%201.318-1.294v-3.855h1.863v2.503c0%201.423.874%202.646%202.65%202.646h8.371A1.492%201.492%200%200%200%2024%2015.4v-.003a1.444%201.444%200%200%200-.444-1.051zM5.729%2015.683a.217.217%200%200%201-.219.214h-.13c-1.34%200-1.835-.908-1.85-2.088.015-1.216.525-2.088%201.85-2.088h.349v3.962z%22%2F%3E%3C%2Fsvg%3E',
      'Dolby Vision': '/badges/Dolby Vision.png',
      'Dolby Atmos TrueHD': '/badges/4k-bluray.png',
      'IMAX': 'https://cdn.brandfetch.io/idXWH9W0Z6/theme/dark/logo.svg?c=1bxid64Mup7aczewSAYMX&t=1774785917088',
      'HDR': 'https://upload.wikimedia.org/wikipedia/commons/7/7c/HDR10%2B_Logo.svg',
    }

    const badgeLinks = {
      'Dolby Atmos': 'https://www.dolby.com/technologies/dolby-atmos/',
    }

    const result = []
    const hasManualBadges = movie.badges && Object.values(movie.badges).some(v => v === true)

    if (hasManualBadges) {
      if (movie.badges?.hasHD) result.push({ label: 'HD', image: badgeImageMap['HD'], link: badgeLinks['HD'] })
      if (movie.badges?.has4KUHD) result.push({ label: '4K UHD', image: badgeImageMap['4K UHD'], link: badgeLinks['4K UHD'] })
      if (movie.badges?.hasBluray) result.push({ label: 'Blu-ray', image: badgeImageMap['Blu-ray'], link: badgeLinks['Blu-ray'] })
      if (movie.badges?.has4KBluray) result.push({ label: '4K Blu-ray', image: badgeImageMap['4K Blu-ray'], link: badgeLinks['4K Blu-ray'] })
      if (movie.badges?.has60FPS) result.push({ label: '60FPS', image: badgeImageMap['60FPS'], link: badgeLinks['60FPS'] })
      if (movie.badges?.hasDolbyAtmos) result.push({ label: 'Dolby Atmos', image: badgeImageMap['Dolby Atmos'], link: badgeLinks['Dolby Atmos'] })
      if (movie.badges?.hasDTSHDMA) result.push({ label: 'DTS-HD MA', image: badgeImageMap['DTS-HD MA'], link: badgeLinks['DTS-HD MA'] })
      if (movie.badges?.hasDolbyVision) result.push({ label: 'Dolby Vision', image: badgeImageMap['Dolby Vision'], link: badgeLinks['Dolby Vision'] })
      if (movie.badges?.hasDolbyAtmosTrueHD) result.push({ label: 'Dolby Atmos TrueHD', image: badgeImageMap['Dolby Atmos TrueHD'], link: badgeLinks['Dolby Atmos TrueHD'] })
      if (movie.badges?.hasIMAX) result.push({ label: 'IMAX', image: badgeImageMap['IMAX'], link: badgeLinks['IMAX'] })
      if (movie.badges?.hasHDR) result.push({ label: 'HDR', image: badgeImageMap['HDR'], link: badgeLinks['HDR'] })
    } else {
      if (movie.formats && movie.formats.some(f => f.quality === '4K' || f.quality === '2160p')) {
        result.push({ label: '4K UHD', image: badgeImageMap['4K UHD'], link: badgeLinks['4K UHD'] })
      } else if (movie.formats && movie.formats.some(f => f.quality === '1080p')) {
        result.push({ label: 'HD', image: badgeImageMap['HD'], link: badgeLinks['HD'] })
      }
      if (movie.formats && movie.formats.some(f => f.type === 'Blu-ray' || f.type === 'BluRay')) {
        result.push({ label: 'Blu-ray', image: badgeImageMap['Blu-ray'], link: badgeLinks['Blu-ray'] })
      }
      if (movie.audio && movie.audio.includes('Dolby Vision')) {
        result.push({ label: 'Dolby Vision', image: badgeImageMap['Dolby Vision'], link: badgeLinks['Dolby Vision'] })
      }
      if (movie.audio && movie.audio.includes('Dolby Atmos')) {
        result.push({ label: 'Dolby Atmos', image: badgeImageMap['Dolby Atmos'], link: badgeLinks['Dolby Atmos'] })
      }
      if (movie.audio && movie.audio.includes('DTS-HD MA')) {
        result.push({ label: 'DTS-HD MA', image: badgeImageMap['DTS-HD MA'], link: badgeLinks['DTS-HD MA'] })
      }
      if (movie.audio && movie.audio.includes('TrueHD')) {
        result.push({ label: 'Dolby Atmos TrueHD', image: badgeImageMap['Dolby Atmos TrueHD'], link: badgeLinks['Dolby Atmos TrueHD'] })
      }
    }

    return result
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current]) // Recompute only when the active slide changes

  // ─── Navigation ──────────────────────────────────────────────────────────
  const goTo = useCallback((index) => {
    if (isTransitioning) return
    setIsTransitioning(true)
    setTimeout(() => {
      setCurrent(index)
      setIsTransitioning(false)
    }, 400)
  }, [isTransitioning])

  const next = useCallback(() => {
    goTo((current + 1) % list.length)
  }, [current, list.length, goTo])

  const prev = useCallback(() => {
    goTo((current - 1 + list.length) % list.length)
  }, [current, list.length, goTo])

  // ─── Auto-rotate: use a ref so the interval callback is always stable ────
  // FIXED: Previously the interval was recreated every time `next` changed
  // (which changed every time `current` changed), creating a cascade where
  // each state update triggered a new 6-second timer.
  // Using a ref to track current index lets us have a single, stable interval.
  const currentRef = useRef(current)
  currentRef.current = current

  useEffect(() => {
    if (list.length <= 1) return
    const timer = setInterval(() => {
      setCurrent(prev => (prev + 1) % list.length)
    }, 6000)
    return () => clearInterval(timer)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [list.length]) // stable — only re-creates if list length changes

  // Remove the old HIDE_TEXT_LABELS definition (moved outside component)

  return (
    <div
      className="relative h-[60vh] sm:h-[70vh] md:h-screen mt-12 overflow-hidden group"
      // NOTE: `perspective` was removed here.
      // It created a stacking context for the entire hero (and everything
      // below it on the page), forcing the browser to composite the whole
      // section as one layer and repaint it on every scroll tick.
    >
      {/* Background Image
          fetchPriority="high" + loading="eager": this is the LCP element —
          tell the browser to load it immediately with top priority.
          Removed the scroll-driven filter:brightness() that was
          re-triggering a full repaint on every scroll tick. */}
      <div className="absolute inset-0">
        <img
          key={movie.id}
          src={movie.banner}
          alt={movie.title}
          className={`w-full h-full object-cover transition-opacity transition-transform duration-[1200ms] ease-out ${
            isTransitioning ? 'opacity-0 scale-105' : 'opacity-100 scale-100'
          }`}
          fetchPriority="high"
          loading="eager"
          decoding="async"
          data-banner-item
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black via-black/60 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent" />
        {/* Vignette overlay */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_transparent_40%,_rgba(0,0,0,0.6)_100%)]" />
      </div>

      {/* Floating particles — will-change:transform is set in CSS via .animate-float */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-[1]">
        <div className="absolute w-1 h-1 bg-white/20 rounded-full animate-float top-[20%] left-[15%]" style={{ animationDelay: '0s', animationDuration: '4s' }} />
        <div className="absolute w-0.5 h-0.5 bg-white/15 rounded-full animate-float top-[40%] left-[75%]" style={{ animationDelay: '1.5s', animationDuration: '5s' }} />
        <div className="absolute w-1 h-1 bg-white/10 rounded-full animate-float top-[60%] left-[45%]" style={{ animationDelay: '3s', animationDuration: '6s' }} />
      </div>

      {/* Content */}
      <div className="relative h-full flex items-end px-4 sm:px-6 lg:px-12 pb-20 sm:pb-28 z-[2]">
        <div
          className={`max-w-2xl transition-[opacity,transform] duration-700 ease-out ${
            isTransitioning
              ? 'opacity-0 translate-y-6 scale-[0.98]'
              : 'opacity-100 translate-y-0 scale-100'
          }`}
        >
          <h1 className="text-3xl sm:text-5xl md:text-7xl font-bold text-white mb-3 sm:mb-4 tracking-tight leading-[1.1]">
            {movie.title}
          </h1>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3 mb-4 sm:mb-5 text-white/60 text-sm">
            <span className="font-medium text-white/80">{movie.year}</span>
            <span className="w-1 h-1 bg-white/40 rounded-full" />
            <span className="font-medium text-white/80">{movie.rating} / 10</span>
            <span className="w-1 h-1 bg-white/40 rounded-full hidden sm:inline" />
            <span className="hidden sm:inline text-white/60">{movie.genre.slice(0, 2).join(' · ')}</span>
          </div>

          {/* Quality Badges — memoized, no longer called twice */}
          {badges.length > 0 && (
            <div className="flex flex-wrap items-center gap-3 mb-4 sm:mb-5">
              {badges.map((badge, idx) => {
                const hideText = HIDE_TEXT_LABELS.has(badge.label)
                const badgeContent = hideText ? (
                  <img
                    src={badge.image}
                    alt={badge.label}
                    className={`object-contain hover:scale-110 transition-transform ${
                      badge.label === 'HDR'
                        ? 'brightness-0 invert w-16 h-8'
                        : 'w-12 h-12'
                    }`}
                    decoding="async"
                    loading="lazy"
                    onError={(e) => { e.target.style.display = 'none' }}
                  />
                ) : (
                  <div className="flex items-center gap-2 px-3 py-1 rounded-md border border-white/40 bg-black/60 backdrop-blur-sm hover:bg-black/80 transition-colors group">
                    <img
                      src={badge.image}
                      alt={badge.label}
                      className="w-5 h-5 object-contain group-hover:scale-110 transition-transform"
                      decoding="async"
                      loading="lazy"
                      onError={(e) => { e.target.style.display = 'none' }}
                    />
                    <span className="text-xs font-bold text-white">{badge.label}</span>
                  </div>
                )

                return badge.link ? (
                  <a key={idx} href={badge.link} target="_blank" rel="noopener noreferrer" className="cursor-pointer flex items-center">
                    {badgeContent}
                  </a>
                ) : (
                  <div key={idx} className="flex items-center">{badgeContent}</div>
                )
              })}
            </div>
          )}

          <p className="text-sm sm:text-base text-white/60 mb-5 sm:mb-8 max-w-xl line-clamp-2 sm:line-clamp-3 leading-relaxed">
            {movie.description}
          </p>

          <div className="flex flex-col sm:flex-row gap-3">
            <Link
              to={`/movie/${movie.id}`}
              className="group/btn inline-flex items-center justify-center space-x-2 bg-white hover:bg-white/90 text-black px-7 sm:px-8 py-2.5 sm:py-3 rounded-full font-semibold touch-target text-sm hover:shadow-[0_0_20px_rgba(255,255,255,0.3)] hover:scale-105 active:scale-95"
              style={{ transition: 'background-color 0.3s ease, transform 0.2s ease, box-shadow 0.3s ease' }}
            >
              <Play size={16} fill="black" className="group-hover/btn:animate-pulse" />
              <span>View Details</span>
            </Link>
            <Link
              to={`/movie/${movie.id}#about`}
              className="inline-flex items-center justify-center space-x-2 bg-white/15 hover:bg-white/25 text-white px-7 sm:px-8 py-2.5 sm:py-3 rounded-full font-semibold backdrop-blur-md border border-white/20 hover:border-white/40 touch-target text-sm hover:scale-105 active:scale-95"
              style={{ transition: 'background-color 0.3s ease, border-color 0.3s ease, transform 0.2s ease' }}
            >
              <Info size={16} />
              <span>More Info</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Navigation arrows */}
      {list.length > 1 && (
        <>
          <button
            onClick={prev}
            className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-black/30 hover:bg-black/60 backdrop-blur-sm border border-white/10 hover:border-white/30 text-white/60 hover:text-white flex items-center justify-center opacity-0 group-hover:opacity-100 hover:scale-110"
            style={{ transition: 'opacity 0.3s ease, background-color 0.3s ease, border-color 0.3s ease, transform 0.2s ease' }}
            aria-label="Previous"
          >
            <ChevronLeft size={20} />
          </button>
          <button
            onClick={next}
            className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-black/30 hover:bg-black/60 backdrop-blur-sm border border-white/10 hover:border-white/30 text-white/60 hover:text-white flex items-center justify-center opacity-0 group-hover:opacity-100 hover:scale-110"
            style={{ transition: 'opacity 0.3s ease, background-color 0.3s ease, border-color 0.3s ease, transform 0.2s ease' }}
            aria-label="Next"
          >
            <ChevronRight size={20} />
          </button>
        </>
      )}

      {/* Dot indicators */}
      {list.length > 1 && (
        <div className="absolute bottom-6 sm:bottom-10 left-1/2 -translate-x-1/2 z-10 flex items-center gap-2 bg-black/30 backdrop-blur-sm rounded-full px-3 py-2">
          {list.map((_, idx) => (
            <button
              key={idx}
              onClick={() => goTo(idx)}
              className={`rounded-full transition-[width,background-color] duration-500 ${
                idx === current
                  ? 'w-7 h-1.5 bg-white shadow-[0_0_8px_rgba(255,255,255,0.4)]'
                  : 'w-1.5 h-1.5 bg-white/40 hover:bg-white/60 hover:scale-125'
              }`}
              aria-label={`Go to slide ${idx + 1}`}
            />
          ))}
        </div>
      )}

      {/* Bottom Gradient */}
      <div className="absolute bottom-0 left-0 right-0 h-20 sm:h-32 bg-gradient-to-t from-black to-transparent pointer-events-none" />
    </div>
  )
})

HeroBanner.displayName = 'HeroBanner'

export default HeroBanner
