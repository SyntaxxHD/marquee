import { existsSync } from 'fs'
import { join } from 'path'

export interface Bins {
  ffmpeg: string
  ffprobe: string
  ytDlp: string
  atvremote: string
}

const IS_WIN = process.platform === 'win32'

let resolved: Bins | null = null

function resolveVendor(): Bins {
  const base = import.meta.dirname
  const direct = join(base, '..', '..', 'vendor')
  const bundled = join(base, '..', '..', 'app', 'vendor')
  const vendorDir = existsSync(join(direct, IS_WIN ? 'yt-dlp.exe' : 'yt-dlp'))
    ? direct
    : bundled
  return {
    ffmpeg: join(vendorDir, 'ffmpeg'),
    ffprobe: join(vendorDir, 'ffprobe'),
    ytDlp: join(vendorDir, 'yt-dlp'),
    atvremote: join(vendorDir, 'atvremote')
  }
}

export function resolveBinaries(): Bins {
  if (resolved) {
    return resolved
  }
  resolved = resolveVendor()
  return resolved
}
