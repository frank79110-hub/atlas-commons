import {createHash} from 'node:crypto'
import {cpSync, copyFileSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs'
import {branches} from './branches.mjs'
import {join, dirname} from 'node:path'

const mathSource = 'https://raw.githubusercontent.com/xatlas-ai/xatlas-math/bf7e8926c61e72477a44e64763b0e25fa4acd7fd/'
const inventory = JSON.parse(readFileSync(new URL('frontends.json', import.meta.url)))

async function asset(source, file, local) {
  if (local) return readFileSync(join(local, file))
  const url = source + file
  for (let attempt = 1; ; attempt++) {
    try {
      const r = await fetch(url, {signal: AbortSignal.timeout(20000)})
      if (!r.ok) throw Error(url + ' HTTP ' + r.status)
      return Buffer.from(await r.arrayBuffer())
    } catch (error) {
      if (attempt === 3) throw error
      await new Promise(resolve => setTimeout(resolve, 750 * attempt))
    }
  }
}

// Only published browser files enter Pages. Never copy directories, databases or credentials.
async function publishMathFiles(mathPath) {
  await Promise.all(Object.entries(inventory.math).map(async ([file, digest]) => {
    const raw = await asset(mathSource, file, process.env.MATH_PUBLIC)
    const data = file.endsWith('.tgz') ? raw : raw.toString('utf8').replaceAll('\r\n', '\n')
    if (createHash('sha256').update(data).digest('hex') !== digest) throw Error('Verify frontend change: math/' + file)
    const dest = join(mathPath, file)
    mkdirSync(dirname(dest), {recursive:true})
    writeFileSync(dest, data)
  }))
}

export async function frontends(output) {
  const mathPath = join(output, 'math')
  await publishMathFiles(mathPath)
  cpSync(new URL('./math/', import.meta.url), mathPath, {recursive:true})
  for (const file of ['motion.js','motion.css','ocean.js']) {
    copyFileSync(new URL('../' + file, import.meta.url), join(mathPath, 'assets', file))
  }
  const downloads = await Promise.all(Object.entries(branches).map(async ([id,root]) => {
    const local = process.env[id.toUpperCase() + '_PUBLIC']
    const rows = JSON.parse(await asset(root, 'tasks.json', local))
    return [id, rows]
  }))
  const rows = Object.fromEntries(downloads)
  writeFileSync(join(mathPath,'tasks.json'),JSON.stringify(rows.math))
  return rows
}
