import { chromium } from 'playwright-core'

/** The Chrome of this computer, with its video card: the eclipse needs a real one. */
export const openChrome = () => chromium.launch({ channel: 'chrome', args: ['--ignore-gpu-blocklist', ...(process.platform === 'win32' ? ['--use-angle=d3d11'] : [])] })
export const DEV = process.env.SITE_URL ?? 'http://localhost:4321'
