import { initWasm, Resvg } from "@resvg/resvg-wasm"
import wasm from "@resvg/resvg-wasm/index_bg.wasm"
import { readAvatar } from "../lib/config"
import { renderAvatar, notice } from "../lib/render"

let ready
async function png(svg) {
  ready ??= initWasm(wasm)
  await ready
  const renderer = new Resvg(svg, { fitTo: { mode: "width", value: 528 } })
  try {
    const image = renderer.render()
    try {
      return image.asPng()
    } finally {
      image.free()
    }
  } finally {
    renderer.free()
  }
}

const worker = {
  async fetch(request, env, ctx) {
    const url = new URL(request.url)
    if (!url.pathname.startsWith("/api/")) return env.ASSETS.fetch(request)
    const format = url.pathname.match(/^\/api\/(svg|png)\/?$/)?.[1]
    if (!format) return new Response("Not found", { status: 404 })
    if (!["GET", "HEAD"].includes(request.method))
      return new Response(null, {
        status: 405,
        headers: { Allow: "GET, HEAD" },
      })
    const avatar = readAvatar(url.search || "?avatarStyle=Circle")
    if (!avatar)
      return new Response("Invalid avatar code", {
        status: 400,
        headers: { "Access-Control-Allow-Origin": "*" },
      })
    const key = new Request(
      url.origin + "/api/" + format + "?paint=4&" + new URLSearchParams(avatar)
    )
    const cache = caches.default
    let response = await cache.match(key)
    if (!response) {
      const svg = renderAvatar(avatar)
      const raster = format === "png"
      response = new Response(
        raster ? await png(svg) : svg + "<!--" + notice + "-->",
        {
          headers: {
            "Content-Type": raster
              ? "image/png"
              : "image/svg+xml; charset=utf-8",
            "Access-Control-Allow-Origin": "*",
            "X-Content-Type-Options": "nosniff",
            "Cache-Control": "public, max-age=86400",
            "Content-Security-Policy":
              "default-src 'none'; style-src 'unsafe-inline'",
          },
        }
      )
      ctx.waitUntil(cache.put(key, response.clone()))
    }
    return request.method === "HEAD"
      ? new Response(null, { headers: response.headers })
      : response
  },
}

export default worker
