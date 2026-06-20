import { useEffect, useRef, useState } from 'react'
import foldingBoardImage from './assets/folding-board.png'
import organizerImage from './assets/modular-organizer.png'
import MarketIntelligence from './components/MarketIntelligence'

const scoringDimensions = [
  { name: '停止滑動力', score: 82, description: '前三秒就能理解摺疊後的空間差異，天然適合前後對比素材。' },
  { name: '情緒購買', score: 76, description: '把雜亂帶來的焦躁，轉成一個立即可見、容易想像的改善。' },
  { name: '問題解決', score: 91, description: '收納痛點明確，產品使用前後的差異不需要額外教育市場。' },
  { name: '視覺創意', score: 88, description: '展開、摺疊、裝入衣物都能形成節奏快速的短影片鏡頭。' },
  { name: '受眾廣度', score: 79, description: '租屋族、小家庭與整理愛好者都有清楚且重疊的使用情境。' },
  { name: '利潤空間', score: 73, description: '體積與感知價值之間有定價空間，也適合用組合包提高客單。' },
]

const analysisSteps = [
  { number: '01', title: '掃描供應', copy: '同步 Zendrop 商品與成本' },
  { number: '02', title: '評估訊號', copy: '用 19 個維度交叉評分' },
  { number: '03', title: '生成策略', copy: '輸出 Hook、UGC 角度與投放方式' },
]

function ArrowIcon({ direction = 'right' }) {
  return (
    <svg className={direction === 'down' ? 'icon icon-down' : 'icon'} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  )
}

function ScanIcon() {
  return (
    <svg className="step-icon" viewBox="0 0 40 40" aria-hidden="true">
      <path d="M5 14V6h8M27 6h8v8M35 26v8h-8M13 34H5v-8M11 20h18" />
    </svg>
  )
}

function SignalIcon() {
  return (
    <svg className="step-icon" viewBox="0 0 40 40" aria-hidden="true">
      <circle cx="20" cy="20" r="14" /><path d="M8 20h7l3-7 4 14 3-7h7" />
    </svg>
  )
}

function TargetIcon() {
  return (
    <svg className="step-icon" viewBox="0 0 40 40" aria-hidden="true">
      <circle cx="20" cy="20" r="12" /><circle cx="20" cy="20" r="4" /><path d="M20 4v7M20 29v7M4 20h7M29 20h7" />
    </svg>
  )
}

function Logo() {
  return <a className="logo" href="#top" aria-label="ScaleLens 首頁">Scale<span>Lens</span></a>
}

function Header() {
  const [isOpen, setIsOpen] = useState(false)
  return (
    <header className="site-header">
      <div className="container header-inner">
        <Logo />
        <button className="menu-button" type="button" aria-expanded={isOpen} aria-controls="primary-navigation" onClick={() => setIsOpen((value) => !value)}>
          <span /><span />
          <span className="sr-only">切換選單</span>
        </button>
        <nav id="primary-navigation" className={isOpen ? 'nav nav-open' : 'nav'} aria-label="主要導覽">
          <a href="#product" onClick={() => setIsOpen(false)}>產品</a>
          <a href="#model" onClick={() => setIsOpen(false)}>評分模型</a>
          <a href="#market-intelligence" onClick={() => setIsOpen(false)}>市場洞察</a>
          <a href="#workflow" onClick={() => setIsOpen(false)}>工作流程</a>
        </nav>
        <div className="header-actions">
          <a className="login-link" href="#footer">登入</a>
          <a className="button button-small button-lime" href="#product">開始研究</a>
        </div>
      </div>
    </header>
  )
}

function ScoreBar({ label, value, tone = 'lime' }) {
  return (
    <div className="mini-score">
      <div className="mini-score-label"><span>{label}</span><strong>{value.toFixed(1)}</strong></div>
      <div className="mini-score-track"><span className={`mini-score-fill fill-${tone}`} style={{ width: `${value * 10}%` }} /></div>
    </div>
  )
}

function Sparkline() {
  return (
    <svg className="sparkline" viewBox="0 0 560 100" role="img" aria-label="產品機會訊號呈上升趨勢">
      <g className="grid-lines"><path d="M0 20H560M0 50H560M0 80H560" /></g>
      <path className="trend-line" d="M4 77 28 70 50 76 74 63 98 67 122 60 146 64 170 53 194 55 218 46 242 50 266 40 290 43 314 29 338 34 362 25 386 37 410 35 434 44 458 38 482 41 506 30 532 33 556 26" />
      <g className="trend-points">
        {[4, 98, 194, 290, 386, 482, 556].map((x, index) => <circle key={x} cx={x} cy={[77, 67, 55, 43, 37, 41, 26][index]} r="3" />)}
      </g>
    </svg>
  )
}

function ProductScanner() {
  const [query, setQuery] = useState('居家收納')
  const [status, setStatus] = useState('ready')
  const timerRef = useRef(null)

  useEffect(() => () => clearTimeout(timerRef.current), [])

  function runAnalysis(event) {
    event.preventDefault()
    if (!query.trim() || status === 'scanning') return
    setStatus('scanning')
    clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => setStatus('complete'), 1500)
  }

  return (
    <div className={`scanner ${status === 'scanning' ? 'is-scanning' : ''}`}>
      <div className="orbit orbit-one" aria-hidden="true" />
      <div className="orbit orbit-two" aria-hidden="true" />
      <div className="dimension-rail" aria-label="19 個評分維度">
        {['01', '02', '03', '04', '05', '06', '07', '08', '09'].map((item, index) => <span className={index === 0 ? 'active' : ''} key={item}>{item}</span>)}
        <i />
        <span>19</span>
      </div>
      <div className="scanner-content">
        <form className="scanner-form" onSubmit={runAnalysis}>
          <label htmlFor="niche">輸入細分賽道</label>
          <div className="search-row">
            <input id="niche" value={query} onChange={(event) => setQuery(event.target.value)} />
            <button className="button button-lime" type="submit" disabled={!query.trim() || status === 'scanning'}>
              {status === 'scanning' ? '分析中…' : '開始分析'}
            </button>
          </div>
        </form>
        <div className="result-panel" aria-live="polite">
          <div className="result-topline"><span>01</span><small>{status === 'complete' ? '分析完成' : status === 'scanning' ? '正在掃描供應訊號' : '推薦產品'}</small></div>
          <div className="result-head">
            <img className="result-product-image" src={foldingBoardImage} alt="摺疊式衣物整理板" />
            <div><p>居家收納</p><h3>摺疊式衣物整理板</h3></div>
            <div className="total-score"><small>綜合得分</small><strong>8.9</strong></div>
          </div>
          <div className="score-row">
            <ScoreBar label="放量潛力" value={8.7} />
            <ScoreBar label="UGC 適配" value={8.6} />
            <ScoreBar label="市場飽和度" value={3.2} tone="coral" />
          </div>
          <div className="chart-wrap"><Sparkline /><div className="chart-caption"><span>機會訊號</span><span>近 45 天</span></div></div>
        </div>
      </div>
      <div className="scan-beam" aria-hidden="true" />
    </div>
  )
}

function Hero() {
  return (
    <section className="hero" id="top">
      <div className="container hero-grid">
        <div className="hero-copy">
          <h1>別再猜下一<br />個爆品<span>。</span></h1>
          <p>連接 Zendrop，從 19 個投放維度評估產品潛力，把選品、Hook 與放量策略整理成一份可執行的研究報告。</p>
          <div className="hero-actions">
            <a className="button button-lime" href="#product">開始免費研究 <ArrowIcon /></a>
            <a className="button button-outline" href="#strategy">查看分析範例 <ArrowIcon /></a>
          </div>
        </div>
        <ProductScanner />
      </div>
      <a className="scroll-cue" href="#workflow" aria-label="前往工作流程"><span>探索評分流程</span><ArrowIcon direction="down" /></a>
    </section>
  )
}

function Workflow() {
  return (
    <section className="workflow section-light" id="workflow">
      <div className="container">
        <div className="section-heading-row">
          <div><span className="section-index">01 / 03</span><h2>從賽道，<br />到第一輪廣告測試<span>。</span></h2></div>
          <p>把研究拆成三個可驗證的決策，而不是一堆漂亮但無法行動的數字。</p>
        </div>
        <div className="steps" role="list">
          {analysisSteps.map((step, index) => (
            <div className="step" role="listitem" key={step.number}>
              <div className="step-number">{step.number}</div>
              {index === 0 ? <ScanIcon /> : index === 1 ? <SignalIcon /> : <TargetIcon />}
              <h3>{step.title}</h3><p>{step.copy}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function ScoringModel() {
  const [selected, setSelected] = useState(2)
  const current = scoringDimensions[selected]
  return (
    <section className="scoring section-light" id="model">
      <div className="container scoring-shell">
        <aside className="scoring-context">
          <span className="context-label">已選維度</span>
          <h3>{current.name}</h3>
          <i />
          <p>{current.description}</p>
          <span className="score-legend">{current.score} / 100</span>
        </aside>
        <div className="dimension-grid">
          {scoringDimensions.map((item, index) => (
            <button type="button" className={selected === index ? 'dimension active' : 'dimension'} key={item.name} onClick={() => setSelected(index)}>
              <span className="dimension-name">{item.name}</span>
              <span className="dimension-track"><i style={{ width: `${item.score}%` }} /></span>
              <strong>{item.score}</strong>
            </button>
          ))}
        </div>
      </div>
      <div className="model-footnote"><span>0 = 低機會</span><span>50 = 中等機會</span><span>100 = 高機會</span></div>
    </section>
  )
}

function Strategy() {
  const rows = [
    ['Hook 開頭', '衣櫃永遠少一格？3 秒展開多一倍空間。'],
    ['UGC 拍攝角度', '前後對比＋真實收納流程'],
    ['投放方式', '廣泛定向'],
    ['店鋪模式', '品牌型垂直細分店'],
  ]
  return (
    <section className="strategy" id="strategy">
      <div className="container strategy-grid">
        <div className="strategy-copy">
          <span className="section-index section-index-dark">03 / 03</span>
          <h2>每個產品，<br />都帶著下一步<span>。</span></h2>
          <p className="strategy-intro">不只告訴你值不值得測，還直接整理第一輪創意與投放假設。</p>
          <dl className="strategy-list">
            {rows.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
          </dl>
        </div>
        <div className="product-frame"><img src={organizerImage} alt="模組化衣櫃收納系統" /></div>
      </div>
    </section>
  )
}

function FinalCta() {
  return (
    <section className="final-cta" id="product">
      <div className="container final-cta-inner">
        <h2>把廣告預算，<br className="mobile-only" />留給更有機會的產品。</h2>
        <a className="button button-dark" href="#top">建立第一份研究 <ArrowIcon /></a>
      </div>
    </section>
  )
}

function Footer() {
  return (
    <footer id="footer">
      <div className="container footer-inner">
        <Logo />
        <nav aria-label="頁尾導覽"><a href="#product">產品</a><a href="#model">評分模型</a><a href="#footer">隱私</a><a href="#footer">條款</a></nav>
        <p>© 2026 ScaleLens</p>
      </div>
    </footer>
  )
}

export default function App() {
  return <><Header /><main><Hero /><Workflow /><ScoringModel /><MarketIntelligence /><Strategy /><FinalCta /></main><Footer /></>
}
