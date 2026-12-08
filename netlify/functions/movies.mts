import type { Config, Context } from '@netlify/functions'
import { getDatabase } from '@netlify/database'
import moviesData from '../../src/data/movies.json'

let dbInstance: ReturnType<typeof getDatabase> | null = null
const getDb = () => {
  if (!dbInstance) dbInstance = getDatabase()
  return dbInstance
}

interface MovieRow {
  id: number
  title: string
  year: number
  genre: string[]
  rating: string
  description: string
  poster: string
  banner: string
  trailer: string
  studio: string
  duration: string
  rated: string
  copyright: string
  formats: Array<{ name: string; quality: string; type: string }>
  languages: string[]
  audio: string[]
  is_trending: boolean
  is_latest: boolean
  is_bluray: boolean
  is_webdl: boolean
  is_60fps: boolean
  download_links: Record<string, string>
  badges: Record<string, boolean>
}

const rowToMovie = (row: MovieRow) => ({
  id: row.id,
  title: row.title,
  year: row.year,
  genre: row.genre ?? [],
  rating: row.rating ?? '',
  description: row.description ?? '',
  poster: row.poster ?? '',
  banner: row.banner ?? '',
  trailer: row.trailer ?? '',
  studio: row.studio ?? '',
  duration: row.duration ?? '',
  rated: row.rated ?? '',
  copyright: row.copyright ?? '',
  formats: row.formats ?? [],
  languages: row.languages ?? [],
  audio: row.audio ?? [],
  isTrending: Boolean(row.is_trending),
  isLatest: Boolean(row.is_latest),
  isBluray: Boolean(row.is_bluray),
  isWebdl: Boolean(row.is_webdl),
  is60FPS: Boolean(row.is_60fps),
  downloadLinks: row.download_links ?? {},
  badges: row.badges ?? {},
})

let seededChecked = false

const ensureMoviesSeeded = async () => {
  if (seededChecked) return

  const [{ count }] = await getDb().sql<{ count: number }>`SELECT COUNT(*)::int AS count FROM movies`
  if (count > 0) {
    seededChecked = true
    return
  }

  const client = await getDb().pool.connect()
  try {
    await client.query('BEGIN')
    for (const m of moviesData as Array<Record<string, unknown>>) {
      await client.query(
        `INSERT INTO movies (
          id, title, year, genre, rating, description, poster, banner, trailer,
          studio, duration, rated, copyright, formats, languages, audio,
          is_trending, is_latest, is_bluray, is_webdl, is_60fps, download_links, badges
        ) VALUES (
          $1, $2, $3, $4::jsonb, $5, $6, $7, $8, $9,
          $10, $11, $12, $13, $14::jsonb, $15::jsonb, $16::jsonb,
          $17, $18, $19, $20, $21, $22::jsonb, $23::jsonb
        ) ON CONFLICT (id) DO NOTHING`,
        [
          m.id,
          m.title ?? '',
          Number(m.year) || new Date().getFullYear(),
          JSON.stringify(m.genre ?? []),
          String(m.rating ?? ''),
          String(m.description ?? ''),
          String(m.poster ?? ''),
          String(m.banner ?? ''),
          String(m.trailer ?? ''),
          String(m.studio ?? ''),
          String(m.duration ?? ''),
          String(m.rated ?? ''),
          String(m.copyright ?? ''),
          JSON.stringify(m.formats ?? []),
          JSON.stringify(m.languages ?? []),
          JSON.stringify(m.audio ?? []),
          Boolean(m.isTrending),
          Boolean(m.isLatest),
          Boolean(m.isBluray),
          Boolean(m.isWebdl),
          Boolean(m.is60FPS),
          JSON.stringify(m.downloadLinks ?? {}),
          JSON.stringify(m.badges ?? {}),
        ]
      )
    }
    await client.query(
      `SELECT setval(pg_get_serial_sequence('movies', 'id'), COALESCE((SELECT MAX(id) FROM movies), 1), true)`
    )
    await client.query('COMMIT')
    seededChecked = true
  } catch (err) {
    await client.query('ROLLBACK')
    throw err
  } finally {
    client.release()
  }
}

export default async (req: Request, context: Context) => {
  try {
    await ensureMoviesSeeded()

    if (req.method === 'GET' && !context.params.id) {
      const rows = await getDb().sql<MovieRow>`SELECT * FROM movies ORDER BY id ASC`
      return Response.json(rows.map(rowToMovie))
    }

    if (req.method === 'POST' && !context.params.id) {
      const body = (await req.json()) as Record<string, unknown>
      const rows = await getDb().sql<MovieRow>`
        INSERT INTO movies (
          title, year, genre, rating, description, poster, banner, trailer,
          studio, duration, rated, copyright, formats, languages, audio,
          is_trending, is_latest, is_bluray, is_webdl, is_60fps, download_links, badges
        ) VALUES (
          ${String(body.title ?? '')},
          ${Number(body.year) || new Date().getFullYear()},
          ${JSON.stringify(body.genre ?? [])}::jsonb,
          ${String(body.rating ?? '')},
          ${String(body.description ?? '')},
          ${String(body.poster ?? '')},
          ${String(body.banner ?? '')},
          ${String(body.trailer ?? '')},
          ${String(body.studio ?? '')},
          ${String(body.duration ?? '')},
          ${String(body.rated ?? '')},
          ${String(body.copyright ?? '')},
          ${JSON.stringify(body.formats ?? [])}::jsonb,
          ${JSON.stringify(body.languages ?? [])}::jsonb,
          ${JSON.stringify(body.audio ?? [])}::jsonb,
          ${Boolean(body.isTrending)},
          ${Boolean(body.isLatest)},
          ${Boolean(body.isBluray)},
          ${Boolean(body.isWebdl)},
          ${Boolean(body.is60FPS)},
          ${JSON.stringify(body.downloadLinks ?? {})}::jsonb,
          ${JSON.stringify(body.badges ?? {})}::jsonb
        )
        RETURNING *
      `
      return Response.json(rowToMovie(rows[0]))
    }

    const movieId = context.params.id ? parseInt(context.params.id, 10) : NaN
    if (Number.isNaN(movieId)) {
      return Response.json({ error: 'Invalid movie ID' }, { status: 400 })
    }

    if (req.method === 'PUT') {
      const existingRows = await getDb().sql<MovieRow>`SELECT * FROM movies WHERE id = ${movieId} LIMIT 1`
      if (existingRows.length === 0) {
        return Response.json({ error: 'Movie not found' }, { status: 404 })
      }
      const existing = rowToMovie(existingRows[0])
      const body = (await req.json()) as Record<string, unknown>
      const merged = { ...existing, ...body, id: movieId }

      const updatedRows = await getDb().sql<MovieRow>`
        UPDATE movies SET
          title = ${String(merged.title ?? '')},
          year = ${Number(merged.year) || existing.year},
          genre = ${JSON.stringify(merged.genre ?? [])}::jsonb,
          rating = ${String(merged.rating ?? '')},
          description = ${String(merged.description ?? '')},
          poster = ${String(merged.poster ?? '')},
          banner = ${String(merged.banner ?? '')},
          trailer = ${String(merged.trailer ?? '')},
          studio = ${String(merged.studio ?? '')},
          duration = ${String(merged.duration ?? '')},
          rated = ${String(merged.rated ?? '')},
          copyright = ${String(merged.copyright ?? '')},
          formats = ${JSON.stringify(merged.formats ?? [])}::jsonb,
          languages = ${JSON.stringify(merged.languages ?? [])}::jsonb,
          audio = ${JSON.stringify(merged.audio ?? [])}::jsonb,
          is_trending = ${Boolean(merged.isTrending)},
          is_latest = ${Boolean(merged.isLatest)},
          is_bluray = ${Boolean(merged.isBluray)},
          is_webdl = ${Boolean(merged.isWebdl)},
          is_60fps = ${Boolean(merged.is60FPS)},
          download_links = ${JSON.stringify(merged.downloadLinks ?? {})}::jsonb,
          badges = ${JSON.stringify(merged.badges ?? {})}::jsonb
        WHERE id = ${movieId}
        RETURNING *
      `
      return Response.json(rowToMovie(updatedRows[0]))
    }

    if (req.method === 'DELETE') {
      const deleted = await getDb().sql<{ id: number }>`
        DELETE FROM movies WHERE id = ${movieId} RETURNING id
      `
      if (deleted.length === 0) {
        return Response.json({ error: 'Movie not found' }, { status: 404 })
      }
      return Response.json({ success: true })
    }

    return Response.json({ error: 'Method not allowed' }, { status: 405 })
  } catch (err) {
    console.error('Movies API error:', err)
    return Response.json({ error: 'Failed to process movies request' }, { status: 500 })
  }
}

export const config: Config = {
  path: ['/api/movies', '/api/movies/:id'],
}
