// shared/utils/img.ts
const IMG_HOST = 'https://img.kram-agency.com'

/** URL redimensionnée par Cloudflare (AVIF/WebP automatique) */
export function cfImg(src: string, width: number, quality = 75) {
  const path = src.startsWith('http') ? new URL(src).pathname : `/${src.replace(/^\/+/, '')}`
  return `${IMG_HOST}/cdn-cgi/image/width=${width},quality=${quality},format=auto,fit=scale-down${path}`
}

export function cfSrcset(src: string, widths = [640]) {
  return widths.map((w) => `${cfImg(src, w)} ${w}w`).join(', ')
}
