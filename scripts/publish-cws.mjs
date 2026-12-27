import {createSign} from 'node:crypto'
import {existsSync, readFileSync} from 'node:fs'
import {dirname, resolve} from 'node:path'
import {fileURLToPath} from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const rootDir = resolve(__dirname, '..')
const OAUTH_TOKEN_URL = 'https://oauth2.googleapis.com/token'
const CWS_SCOPE = 'https://www.googleapis.com/auth/chromewebstore'

function parseArgs(argv) {
  let zip = ''
  let publishType = 'DEFAULT_PUBLISH'
  let uploadOnly = false

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]
    if (arg === '--zip' && argv[i + 1]) {
      zip = argv[++i]
    } else if (arg === '--publish-type' && argv[i + 1]) {
      publishType = argv[++i]
    } else if (arg === '--upload-only') {
      uploadOnly = true
    }
  }

  if (publishType !== 'DEFAULT_PUBLISH' && publishType !== 'STAGED_PUBLISH') {
    throw new Error(`Invalid --publish-type: ${publishType}. Use DEFAULT_PUBLISH or STAGED_PUBLISH.`)
  }

  return {zip, publishType, uploadOnly}
}

function base64Url(input) {
  return Buffer.from(input)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
}

async function readErrorSummary(res) {
  try {
    const data = await res.json()
    const err = data?.error
    if (err && typeof err === 'object') {
      const code = err.code ?? res.status
      const status = err.status ? ` (${err.status})` : ''
      const message = typeof err.message === 'string' ? err.message : 'Request failed'
      return `HTTP ${code}${status}: ${message}`
    }
    if (typeof err === 'string') {
      const desc = typeof data?.error_description === 'string' ? `: ${data.error_description}` : ''
      return `HTTP ${res.status} (${err})${desc}`
    }
  } catch {
    // ignore non-JSON body
  }
  return `HTTP ${res.status}`
}

async function getAccessTokenFromServiceAccount(rawJson) {
  let creds
  try {
    creds = JSON.parse(rawJson)
  } catch {
    throw new Error('CWS_SERVICE_ACCOUNT_JSON is not valid JSON.')
  }

  const email = creds?.client_email
  const privateKey = creds?.private_key
  if (!email || !privateKey) {
    throw new Error('CWS_SERVICE_ACCOUNT_JSON must contain client_email and private_key.')
  }

  const now = Math.floor(Date.now() / 1000)
  const header = base64Url(JSON.stringify({alg: 'RS256', typ: 'JWT'}))
  const claim = base64Url(
    JSON.stringify({
      iss: email,
      scope: CWS_SCOPE,
      aud: OAUTH_TOKEN_URL,
      iat: now,
      exp: now + 3600,
    })
  )
  const signingInput = `${header}.${claim}`
  const signer = createSign('RSA-SHA256')
  signer.update(signingInput)
  signer.end()
  const signature = signer
    .sign(privateKey, 'base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')

  const assertion = `${signingInput}.${signature}`
  const res = await fetch(OAUTH_TOKEN_URL, {
    method: 'POST',
    headers: {'Content-Type': 'application/x-www-form-urlencoded'},
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion,
    }),
  })

  if (!res.ok) {
    throw new Error(`Service account token exchange failed: ${await readErrorSummary(res)}`)
  }
  const data = await res.json()
  if (!data?.access_token) {
    throw new Error('OAuth token response did not include an access_token.')
  }
  return data.access_token
}

async function getAccessTokenFromRefreshToken(clientId, clientSecret, refreshToken) {
  const res = await fetch(OAUTH_TOKEN_URL, {
    method: 'POST',
    headers: {'Content-Type': 'application/x-www-form-urlencoded'},
    body: new URLSearchParams({
      grant_type: 'refresh_token',
      client_id: clientId,
      client_secret: clientSecret,
      refresh_token: refreshToken,
    }),
  })

  if (!res.ok) {
    throw new Error(`Refresh token exchange failed: ${await readErrorSummary(res)}`)
  }
  const data = await res.json()
  if (!data?.access_token) {
    throw new Error('OAuth token response did not include an access_token.')
  }
  return data.access_token
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms))
}

async function main() {
  const {zip, publishType, uploadOnly} = parseArgs(process.argv.slice(2))

  const publisherId = process.env.CWS_PUBLISHER_ID?.trim()
  const extensionId = process.env.CWS_EXTENSION_ID?.trim()
  const serviceAccountJson = process.env.CWS_SERVICE_ACCOUNT_JSON?.trim()
  const clientId = process.env.CWS_CLIENT_ID?.trim()
  const clientSecret = process.env.CWS_CLIENT_SECRET?.trim()
  const refreshToken = process.env.CWS_REFRESH_TOKEN?.trim()

  const missing = []
  if (!publisherId) missing.push('CWS_PUBLISHER_ID')
  if (!extensionId) missing.push('CWS_EXTENSION_ID')
  if (!serviceAccountJson && !(clientId && clientSecret && refreshToken)) {
    missing.push('CWS_SERVICE_ACCOUNT_JSON (or CWS_CLIENT_ID + CWS_CLIENT_SECRET + CWS_REFRESH_TOKEN)')
  }
  if (missing.length > 0) {
    console.error(`Missing required environment variables:\n- ${missing.join('\n- ')}`)
    process.exit(1)
  }

  let zipPath = zip ? resolve(rootDir, zip) : ''
  if (!zipPath) {
    const manifest = JSON.parse(readFileSync(resolve(rootDir, 'dist/manifest.json'), 'utf8'))
    zipPath = resolve(rootDir, `dove-${manifest.version}.zip`)
  }
  if (!existsSync(zipPath)) {
    console.error(`Error: zip archive not found at ${zipPath}. Run "bun run package" first.`)
    process.exit(1)
  }

  const accessToken = serviceAccountJson
    ? await getAccessTokenFromServiceAccount(serviceAccountJson)
    : await getAccessTokenFromRefreshToken(clientId, clientSecret, refreshToken)

  const baseApi = `https://chromewebstore.googleapis.com/v2/publishers/${encodeURIComponent(publisherId)}/items/${encodeURIComponent(extensionId)}`
  const uploadUrl = `https://chromewebstore.googleapis.com/upload/v2/publishers/${encodeURIComponent(publisherId)}/items/${encodeURIComponent(extensionId)}:upload`

  console.log(`Uploading package: ${zipPath}`)
  const payload = readFileSync(zipPath)
  const uploadRes = await fetch(uploadUrl, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/zip',
    },
    body: payload,
  })

  if (!uploadRes.ok) {
    throw new Error(`Upload failed: ${await readErrorSummary(uploadRes)}`)
  }

  const uploadData = await uploadRes.json()
  let uploadState = uploadData?.uploadState || 'UPLOAD_STATE_UNSPECIFIED'
  console.log(`Upload response state: ${uploadState} (crxVersion: ${uploadData?.crxVersion ?? 'n/a'})`)

  if (uploadState === 'IN_PROGRESS') {
    const maxAttempts = 24
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      await sleep(5000)
      const statusRes = await fetch(`${baseApi}:fetchStatus`, {
        method: 'GET',
        headers: {Authorization: `Bearer ${accessToken}`},
      })
      if (!statusRes.ok) {
        throw new Error(`Status check failed: ${await readErrorSummary(statusRes)}`)
      }
      const statusData = await statusRes.json()
      uploadState = statusData?.lastAsyncUploadState || 'UPLOAD_STATE_UNSPECIFIED'
      console.log(`Polling upload status (${attempt}/${maxAttempts}): ${uploadState}`)
      if (uploadState === 'SUCCEEDED' || uploadState === 'FAILED') {
        break
      }
    }
  }

  if (uploadState !== 'SUCCEEDED') {
    throw new Error(`Upload did not succeed (final state: ${uploadState}).`)
  }

  if (uploadOnly) {
    console.log('Upload completed (--upload-only enabled; skipping publish).')
    return
  }

  console.log(`Submitting publish request (${publishType})...`)
  const publishRes = await fetch(`${baseApi}:publish`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({publishType}),
  })

  if (!publishRes.ok) {
    throw new Error(`Publish failed: ${await readErrorSummary(publishRes)}`)
  }

  const publishData = await publishRes.json()
  console.log(
    JSON.stringify({
      name: publishData?.name ?? null,
      itemId: publishData?.itemId ?? extensionId,
      state: publishData?.state ?? null,
    })
  )
}

main().catch(err => {
  console.error(err instanceof Error ? err.message : 'Publish failed.')
  process.exit(1)
})
