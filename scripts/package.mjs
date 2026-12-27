import {execFileSync} from 'node:child_process'
import {existsSync, readFileSync, rmSync, statSync} from 'node:fs'
import {dirname, resolve} from 'node:path'
import {fileURLToPath} from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const rootDir = resolve(__dirname, '..')
const distDir = resolve(rootDir, 'dist')

function parseArgs(argv) {
  let out = ''
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--out' && argv[i + 1]) {
      out = argv[++i]
    }
  }
  return {out}
}

function main() {
  const manifestPath = resolve(distDir, 'manifest.json')
  if (!existsSync(manifestPath)) {
    console.error('Error: dist/manifest.json not found.')
    process.exit(1)
  }

  const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'))
  if (!manifest.version || typeof manifest.version !== 'string') {
    console.error('Error: dist/manifest.json is missing a valid version string.')
    process.exit(1)
  }

  const requiredFiles = [
    'home/index.html',
    'popup/index.html',
    'main.js',
    '_locales/en/messages.json',
    '_locales/zh_CN/messages.json',
  ]
  for (const rel of requiredFiles) {
    if (!existsSync(resolve(distDir, rel))) {
      console.error(`Error: required file missing in dist/: ${rel}. Run "bun run build" first.`)
      process.exit(1)
    }
  }

  const {out} = parseArgs(process.argv.slice(2))
  const outPath = resolve(rootDir, out || `dove-${manifest.version}.zip`)

  if (existsSync(outPath)) {
    rmSync(outPath)
  }

  execFileSync(
    'zip',
    [
      '-r',
      '-q',
      outPath,
      '.',
      '-x',
      '*.DS_Store',
      '*/*.DS_Store',
      '__MACOSX/*',
      '*.map',
    ],
    {cwd: distDir, stdio: 'inherit'}
  )

  const sizeKb = (statSync(outPath).size / 1024).toFixed(1)
  console.log(`Packaged ${outPath} (${sizeKb} KB, v${manifest.version})`)
}

main()
