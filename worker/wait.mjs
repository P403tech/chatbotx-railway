// The builder answers only after the tables exist, so wait for it.
const url = process.env.BUILDER_INTERNAL_URL
const deadline = Date.now() + 45 * 60_000
for (;;) {
  const ok = await fetch(`${url}/api/health`, { signal: AbortSignal.timeout(5000) })
    .then((r) => r.ok, () => false)
  if (ok) break
  if (Date.now() > deadline) {
    console.error("[wait] the builder did not become ready in 45 minutes")
    process.exit(1)
  }
  console.log("[wait] waiting for the builder to finish setup")
  await new Promise((r) => setTimeout(r, 5000))
}
