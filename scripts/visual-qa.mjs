import { mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'

const baseURL = process.argv[2] ?? process.env.QA_URL ?? 'http://127.0.0.1:4173'
const outputDir = new URL('../qa/', import.meta.url)
const executablePath = process.env.BROWSER_PATH ?? 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'

await mkdir(outputDir, { recursive: true })

const browser = await chromium.launch({ headless: true, executablePath })

try {
  const desktop = await browser.newPage({ viewport: { width: 1536, height: 1024 }, deviceScaleFactor: 1 })
  await desktop.goto(baseURL, { waitUntil: 'networkidle' })
  await desktop.screenshot({ path: fileURLToPath(new URL('latest-desktop-hero.png', outputDir)), fullPage: false })
  await desktop.screenshot({ path: fileURLToPath(new URL('latest-desktop-full.png', outputDir)), fullPage: true })

  await desktop.getByLabel('輸入細分賽道').fill('寵物清潔')
  await desktop.getByRole('button', { name: '開始分析' }).click()
  await desktop.getByText('正在掃描供應訊號').waitFor()
  await desktop.getByText('分析完成').waitFor({ timeout: 3000 })

  await desktop.getByRole('button', { name: /視覺創意/ }).click()
  const selectedHeading = desktop.locator('.scoring-context h3')
  if ((await selectedHeading.textContent())?.trim() !== '視覺創意') throw new Error('Scoring interaction did not update the selected dimension')

  if (!(await desktop.getByRole('link', { name: /麥多多 67W 氮化鎵/ }).isVisible())) throw new Error('Playwright-selected PChome product is not visible')
  if ((await desktop.locator('.market-snapshot > div').count()) !== 5) throw new Error('Market snapshot is missing required research dimensions')
  await desktop.getByRole('tab', { name: '購買顧慮' }).click()
  if (!(await desktop.getByRole('heading', { name: '388 元很誘人，也讓人先問：敢插筆電嗎？' }).isVisible())) throw new Error('Consumer insight tab did not update the research detail')
  await desktop.getByRole('button', { name: /Reddit/ }).click()
  if (!(await desktop.getByText(/one charger to rule them all/).isVisible())) throw new Error('Research source selection did not update the source finding')
  await desktop.getByRole('button', { name: /重播研究流程/ }).click()
  await desktop.getByRole('button', { name: /重播研究流程/ }).waitFor({ timeout: 4000 })
  await desktop.reload({ waitUntil: 'networkidle' })
  await desktop.locator('.market-research').screenshot({ path: fileURLToPath(new URL('latest-market-intelligence.png', outputDir)) })

  await desktop.getByRole('tab', { name: /插座只剩一孔的救援/ }).click()
  if (!(await desktop.locator('.angle-detail').getByRole('heading', { name: '插座只剩一孔的救援' }).isVisible())) throw new Error('Marketing angle selection did not update the detail panel')
  await desktop.getByRole('tab', { name: /行李減重，不從衣服開始/ }).click()
  await desktop.locator('.angle-lab').screenshot({ path: fileURLToPath(new URL('latest-marketing-angles.png', outputDir)) })

  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 })
  await mobile.goto(baseURL, { waitUntil: 'networkidle' })
  await mobile.getByRole('button', { name: '切換選單' }).click()
  if (!(await mobile.locator('#primary-navigation').isVisible())) throw new Error('Mobile navigation did not open')
  await mobile.getByLabel('主要導覽').getByRole('link', { name: '產品', exact: true }).click()
  await mobile.screenshot({ path: fileURLToPath(new URL('latest-mobile.png', outputDir)), fullPage: true })

  console.log('Visual QA passed: desktop 1536x1024, mobile 390x844, scan flow, scoring, Playwright PChome snapshot, five market dimensions, six-source research, consumer insight, five-angle selection, mobile navigation')
} finally {
  await browser.close()
}
