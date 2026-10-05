import {
  ApplicationMenu,
  BrowserWindow,
  Updater,
  defineElectrobunRPC
} from 'electrobun/main'

import type { MarqueeRPC } from '../shared/rpc-schema.ts'

import { lightsHandlers } from './rpc/lights.ts'
import { setupHandlers } from './rpc/setup.ts'
import { showControlHandlers } from './rpc/show-control.ts'
import { initFromConfig } from './show.ts'
import { pushState, registerElectrobunBroadcaster } from './state.ts'
import type { StateBroadcaster } from './state.ts'

const DEV_SERVER_URL = 'http://localhost:5173'

ApplicationMenu.setApplicationMenu([
  {
    label: 'marquee',
    submenu: [
      { role: 'about' },
      { type: 'separator' },
      { role: 'hide' },
      { role: 'hideOthers' },
      { role: 'showAll' },
      { type: 'separator' },
      { role: 'quit' }
    ]
  },
  {
    label: 'Edit',
    submenu: [
      { role: 'undo' },
      { role: 'redo' },
      { type: 'separator' },
      { role: 'cut' },
      { role: 'copy' },
      { role: 'paste' },
      { role: 'delete' },
      { role: 'selectAll' }
    ]
  },
  {
    label: 'Window',
    submenu: [
      { role: 'minimize' },
      { role: 'zoom' },
      { type: 'separator' },
      { role: 'bringAllToFront' }
    ]
  }
])

async function getMainViewUrl(): Promise<string> {
  const channel = await Updater.localInfo.channel()
  if (channel === 'dev') {
    try {
      await fetch(DEV_SERVER_URL, { method: 'HEAD' })
      return DEV_SERVER_URL
    } catch {
      console.log('Vite server not running, use bundled build.')
    }
  }
  return 'views://mainview/index.html'
}

const url = await getMainViewUrl()

const allHandlers = {
  ...setupHandlers,
  ...showControlHandlers,
  ...lightsHandlers
}

const rpc = defineElectrobunRPC<MarqueeRPC>('bun', {
  maxRequestTime: 120_000,
  handlers: { requests: allHandlers }
})

const w = new BrowserWindow({
  title: 'marquee',
  url,
  frame: { width: 1180, height: 820, x: 160, y: 120 },
  rpc
})

registerElectrobunBroadcaster(rpc.send as unknown as StateBroadcaster)

w.on('dom-ready', () => {
  pushState()
  initFromConfig().catch(console.error)
})
