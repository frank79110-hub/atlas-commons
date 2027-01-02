import {readFile} from 'node:fs/promises'
import {join} from 'node:path'
import {branches} from '../branches.mjs'

const cacheDuration = 10 * 60 * 1000

// Each catalog has its own cache and in-flight request. Local previews always read the file.
export function catalogReader(file, index, description) {
  const feed = branches.robotics + file
  let cache
  let pending

  async function fetchCatalog() {
    const response = await fetch(feed, {redirect: 'error', signal: AbortSignal.timeout(25000)})
    if (!response.ok) throw Error('Catalog unavailable')
    const catalog = index(await response.json())
    cache = {catalog, expires: Date.now() + cacheDuration}
    return catalog
  }

  return async function loadCatalog() {
    const local = process.env.ROBOTICS_PUBLIC
    try {
      if (local) return index(JSON.parse(await readFile(join(local, file), 'utf8')))
      if (cache?.expires > Date.now()) return cache.catalog
      if (!pending) pending = fetchCatalog().finally(() => { pending = undefined })
      return await pending
    } catch {
      const source = local ? 'ROBOTICS_PUBLIC/' + file : feed
      return {error: 'Unable to read the Robotics Atlas ' + description + '.', source}
    }
  }
}

export function exactFilters(fields) {
  const filters = Object.entries(fields)
    .filter(([, value]) => value)
    .map(([key, value]) => [key, value.trim().toLowerCase()])
  return item => filters.every(([key, value]) => item[key]?.toLowerCase() === value)
}
