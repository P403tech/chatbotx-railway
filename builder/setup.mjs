// First-run setup. Safe to run on every deploy.
//   wait: wait for the database and file storage
//   init: create the storage bucket and the first admin
import { createHash, createHmac, randomBytes, scryptSync } from "node:crypto"
import { createRequire } from "node:module"

const require = createRequire(
  process.env.PG_MODULE_BASE ?? "/app/seed-runner/package.json",
)
const { Client } = require("pg")

const need = (name) => {
  const value = process.env[name]?.trim()
  if (!value) {
    console.error(`[setup] ${name} is not set.`)
    process.exit(1)
  }
  return value
}
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

const withDb = async (fn) => {
  const client = new Client({ connectionString: need("DATABASE_URL") })
  await client.connect()
  try {
    return await fn(client)
  } finally {
    await client.end()
  }
}

const retry = async (label, fn) => {
  const deadline = Date.now() + 14 * 60_000
  for (;;) {
    try {
      return await fn()
    } catch (error) {
      if (Date.now() > deadline) throw error
      console.log(`[setup] waiting for ${label}: ${error.message || error.code}`)
      await sleep(3000)
    }
  }
}

// Minimal AWS Signature V4, enough for bucket administration.
const s3 = async (method, query = "", body = "") => {
  const base = new URL(need("STORAGE_INTERNAL_URL"))
  const region = need("S3_REGION")
  const path = `/${need("S3_BUCKET")}`
  const sha = (v) => createHash("sha256").update(v).digest("hex")
  const mac = (k, v) => createHmac("sha256", k).update(v).digest()
  const amzDate = new Date().toISOString().replace(/[-:]|\.\d{3}/g, "")
  const day = amzDate.slice(0, 8)
  const hash = sha(body)
  const signed = "host;x-amz-content-sha256;x-amz-date"
  const canonical = [
    method, path, query,
    `host:${base.host}\nx-amz-content-sha256:${hash}\nx-amz-date:${amzDate}\n`,
    signed, hash,
  ].join("\n")
  const scope = `${day}/${region}/s3/aws4_request`
  const toSign = ["AWS4-HMAC-SHA256", amzDate, scope, sha(canonical)].join("\n")
  const key = [region, "s3", "aws4_request"].reduce(
    mac, mac(`AWS4${need("S3_SECRET_ACCESS_KEY")}`, day),
  )
  const signature = createHmac("sha256", key).update(toSign).digest("hex")
  return fetch(new URL(path + (query ? `?${query}` : ""), base), {
    method,
    headers: {
      "x-amz-date": amzDate,
      "x-amz-content-sha256": hash,
      authorization: `AWS4-HMAC-SHA256 Credential=${need("S3_ACCESS_KEY_ID")}/${scope}, SignedHeaders=${signed}, Signature=${signature}`,
    },
    body: body || undefined,
    signal: AbortSignal.timeout(10_000),
  })
}

const ensureBucket = async () => {
  const bucket = need("S3_BUCKET")
  const head = await s3("HEAD")
  if (head.status === 404) {
    const made = await s3("PUT")
    if (!made.ok && made.status !== 409) {
      throw new Error(`bucket not created (${made.status}): ${await made.text()}`)
    }
    console.log("[setup] storage bucket created")
  } else if (!head.ok) {
    throw new Error(`storage refused the credentials (${head.status})`)
  }
  // Anyone may read public/*. Everything else needs a signed link.
  const policy = JSON.stringify({
    Version: "2012-10-17",
    Statement: [{
      Effect: "Allow",
      Principal: { AWS: ["*"] },
      Action: ["s3:GetObject"],
      Resource: [`arn:aws:s3:::${bucket}/public/*`],
    }],
  })
  const put = await s3("PUT", "policy=", policy)
  if (!put.ok) {
    throw new Error(`public media rule not saved (${put.status}): ${await put.text()}`)
  }
}

// Same layout as ChatbotX ids: time since 2004-02-01 << 14 | place << 10 | sequence.
let sequence = 0
const newId = () =>
  (
    (BigInt(Date.now() - Date.parse("2004-02-01")) << 14n) |
    BigInt(sequence++ % 1024)
  ).toString()

// better-auth's default password format: scrypt, "<salt>:<key>", both hex.
export const hashPassword = (password) => {
  const salt = randomBytes(16).toString("hex")
  const key = scryptSync(password.normalize("NFKC"), salt, 64, {
    N: 16384, r: 16, p: 1, maxmem: 128 * 16384 * 16 * 2,
  })
  return `${salt}:${key.toString("hex")}`
}

const ensureAdmin = async () => {
  const email = need("PLATFORM_ADMIN_EMAIL").toLowerCase()
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    console.error("[setup] PLATFORM_ADMIN_EMAIL is not an email address.")
    process.exit(1)
  }
  const password = need("INITIAL_ADMIN_PASSWORD")
  if (password.length < 12) {
    console.error("[setup] INITIAL_ADMIN_PASSWORD needs at least 12 characters.")
    process.exit(1)
  }
  await withDb(async (db) => {
    await db.query("BEGIN")
    try {
      await db.query("SELECT pg_advisory_xact_lock(hashtext('railway:first-admin'))")
      // Only on an empty install: never resets a password or adds a second admin.
      const { rowCount } = await db.query('SELECT 1 FROM "User" LIMIT 1')
      if (rowCount) {
        await db.query("COMMIT")
        console.log("[setup] users already exist, first admin not created")
        return
      }
      const userId = newId()
      await db.query(
        'INSERT INTO "User" (id, email, name, "emailVerified") VALUES ($1, $2, $3, true)',
        [userId, email, "Admin"],
      )
      await db.query(
        'INSERT INTO "Account" (id, "accountId", "providerId", password, "userId") VALUES ($1, $2::text, $3, $4, $2::text::bigint)',
        [newId(), userId, "credential", hashPassword(password)],
      )
      await db.query("COMMIT")
      console.log(`[setup] first admin created: ${email}`)
      console.log("[setup] its password is the INITIAL_ADMIN_PASSWORD variable")
    } catch (error) {
      await db.query("ROLLBACK")
      throw error
    }
  })
}

const command = process.argv[2]
try {
  if (command === "wait") {
    await retry("database", () => withDb((db) => db.query("SELECT 1")))
    await retry("file storage", async () => {
      const res = await s3("HEAD")
      if (res.status >= 500) throw new Error(`status ${res.status}`)
    })
  } else if (command === "init") {
    await retry("bucket setup", ensureBucket)
    await ensureAdmin()
  } else if (command) {
    throw new Error(`unknown command ${command}`)
  }
} catch (error) {
  console.error("[setup] failed:", error.message)
  process.exit(1)
}
