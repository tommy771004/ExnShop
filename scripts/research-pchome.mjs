import { mkdir, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'

const sourceUrl = process.argv[2] ?? 'https://24h.pchome.com.tw/onsale/'
const executablePath = process.env.BROWSER_PATH ?? 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'
const outputUrl = new URL('../src/data/pchome-playwright-snapshot.json', import.meta.url)
const screenshotUrl = new URL('../research/pchome-playwright-source.png', import.meta.url)
const productScreenshotUrl = new URL('../research/pchome-playwright-product.png', import.meta.url)
const searchQuery = 'site:24h.pchome.com.tw/prod PChome 限時特價 618'

function uniqueProducts(products) {
  const seen = new Set()
  return products.filter((product) => {
    const key = product.url || product.name
    if (!key || seen.has(key)) return false
    seen.add(key)
    return product.name.length >= 4
  }).slice(0, 24)
}

const browser = await chromium.launch({ headless: true, executablePath })

try {
  const context = await browser.newContext({
    locale: 'zh-TW',
    timezoneId: 'Asia/Taipei',
    viewport: { width: 1440, height: 1000 },
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126 Safari/537.36',
  })
  const page = await context.newPage()
  const startedAt = new Date().toISOString()
  let sourceStatus = null
  let sourceTitle = ''
  let sourceBody = ''
  let sourceFinalUrl = sourceUrl
  let directProducts = []
  let sourceError = null

  try {
    const response = await page.goto(sourceUrl, { waitUntil: 'domcontentloaded', timeout: 45_000 })
    sourceStatus = response?.status() ?? null
    await page.waitForTimeout(2500)
    sourceFinalUrl = page.url()
    sourceTitle = await page.title()
    sourceBody = (await page.locator('body').innerText().catch(() => '')).slice(0, 5000)
    directProducts = uniqueProducts(await page.locator('a[href*="/prod/"]').evaluateAll((anchors) => anchors.map((anchor) => {
      const image = anchor.querySelector('img')
      return {
        name: (anchor.textContent || image?.alt || '').replace(/\s+/g, ' ').trim(),
        url: anchor.href,
        imageAlt: image?.alt?.trim() || '',
      }
    })))
    await mkdir(fileURLToPath(new URL('../research/', import.meta.url)), { recursive: true })
    await page.screenshot({ path: fileURLToPath(screenshotUrl), fullPage: true })
  } catch (error) {
    sourceError = error instanceof Error ? error.message : String(error)
  }

  const blockSignals = [sourceStatus && sourceStatus >= 400, /429|too many requests|access denied|驗證|challenge/i.test(`${sourceTitle} ${sourceBody}`)]
  const directAccess = directProducts.length > 0 && !blockSignals.some(Boolean)
  let indexedProducts = []
  let indexStatus = 'not-needed'
  let indexError = null

  if (!directAccess) {
    try {
      const query = encodeURIComponent(searchQuery)
      const response = await page.goto(`https://html.duckduckgo.com/html/?q=${query}`, { waitUntil: 'domcontentloaded', timeout: 45_000 })
      indexStatus = response?.status() === 200 ? 'accessible' : `http-${response?.status() ?? 'unknown'}`
      indexedProducts = uniqueProducts(await page.locator('.result').evaluateAll((results) => results.map((result) => {
        const link = result.querySelector('.result__a')
        const snippet = result.querySelector('.result__snippet')
        if (!link) return null
        const rawUrl = link.getAttribute('href') || ''
        const decoded = (() => {
          try {
            const redirect = new URL(rawUrl, 'https://duckduckgo.com')
            return redirect.searchParams.get('uddg') || redirect.href
          } catch {
            return rawUrl
          }
        })()
        return {
          name: (link.textContent || '').replace(/\s+/g, ' ').trim(),
          url: decoded,
          snippet: (snippet?.textContent || '').replace(/\s+/g, ' ').trim(),
        }
      }).filter(Boolean)))
    } catch (error) {
      indexStatus = 'failed'
      indexError = error instanceof Error ? error.message : String(error)
    }
  }

  const products = directAccess ? directProducts : indexedProducts
  const selectedProduct = products[0] ?? null
  let productPage = null
  const indexedResearch = {}

  if (selectedProduct?.url) {
    try {
      const response = await page.goto(selectedProduct.url, { waitUntil: 'domcontentloaded', timeout: 45_000 })
      await page.waitForTimeout(2200)
      const body = (await page.locator('body').innerText().catch(() => '')).replace(/\s+/g, ' ').trim()
      productPage = {
        httpStatus: response?.status() ?? null,
        finalUrl: page.url(),
        title: await page.title(),
        textExcerpt: body.slice(0, 7000),
      }
      await page.screenshot({ path: fileURLToPath(productScreenshotUrl), fullPage: true })
    } catch (error) {
      productPage = { error: error instanceof Error ? error.message : String(error) }
    }

    const productName = selectedProduct.imageAlt || selectedProduct.name
    const queries = {
      competitors: `${productName} Anker UGREEN Baseus 65W GaN 比較`,
      ads: `${productName} 廣告 開箱 充電器`,
      reviews: `${productName} 評價 缺點 過熱`,
      tiktok: `TikTok 67W GaN charger 3 port review`,
      amazon: `Amazon 65W 67W GaN charger reviews common complaints`,
      reddit: `site:reddit.com 65W GaN charger heat multi port review`,
    }

    for (const [key, query] of Object.entries(queries)) {
      try {
        const response = await page.goto(`https://html.duckduckgo.com/html/?q=${encodeURIComponent(query)}`, { waitUntil: 'domcontentloaded', timeout: 45_000 })
        const results = await page.locator('.result').evaluateAll((nodes) => nodes.slice(0, 6).map((result) => {
          const link = result.querySelector('.result__a')
          const snippet = result.querySelector('.result__snippet')
          if (!link) return null
          const rawUrl = link.getAttribute('href') || ''
          const decoded = (() => {
            try {
              const redirect = new URL(rawUrl, 'https://duckduckgo.com')
              return redirect.searchParams.get('uddg') || redirect.href
            } catch {
              return rawUrl
            }
          })()
          return {
            title: (link.textContent || '').replace(/\s+/g, ' ').trim(),
            url: decoded,
            snippet: (snippet?.textContent || '').replace(/\s+/g, ' ').trim(),
          }
        }).filter(Boolean))
        indexedResearch[key] = { query, httpStatus: response?.status() ?? null, results }
      } catch (error) {
        indexedResearch[key] = { query, error: error instanceof Error ? error.message : String(error), results: [] }
      }
    }
  }

  const snapshot = {
    schemaVersion: 1,
    method: 'Playwright + Microsoft Edge',
    startedAt,
    completedAt: new Date().toISOString(),
    source: {
      requestedUrl: sourceUrl,
      finalUrl: sourceFinalUrl,
      httpStatus: sourceStatus,
      title: sourceTitle,
      access: directAccess ? 'direct' : 'blocked',
      limitation: directAccess ? null : 'PChome did not expose product cards to this automated session; the fallback uses a public search index and is not live price or inventory data.',
      error: sourceError,
    },
    fallbackIndex: {
      query: searchQuery,
      status: indexStatus,
      error: indexError,
    },
    evidence: {
      productCount: products.length,
      selectedProduct,
      products,
      productPage,
      indexedResearch,
    },
  }

  await writeFile(outputUrl, `${JSON.stringify(snapshot, null, 2)}\n`, 'utf8')
  console.log(`Playwright research snapshot written: ${fileURLToPath(outputUrl)}`)
  console.log(`source_access=${snapshot.source.access} source_status=${sourceStatus ?? 'none'} fallback=${indexStatus} products=${products.length}`)
  if (selectedProduct) console.log(`selected_product=${selectedProduct.name}`)
} finally {
  await browser.close()
}
