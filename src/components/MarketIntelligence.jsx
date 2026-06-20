import { useEffect, useMemo, useRef, useState } from 'react'
import {
  consumerInsights,
  firstTestRecommendation,
  marketingAngles,
  marketSnapshot,
  productContext,
  researchSources,
  topAngles,
} from '../data/marketInsights'

function CheckIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 12 4 4 8-8" /></svg>
}

function ArrowIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
}

function MarketResearch() {
  const [url, setUrl] = useState(productContext.sourceUrl)
  const [activeSource, setActiveSource] = useState(0)
  const [activeInsight, setActiveInsight] = useState(0)
  const [completedSources, setCompletedSources] = useState(researchSources.length)
  const [status, setStatus] = useState('complete')
  const timerRef = useRef(null)
  const insight = consumerInsights[activeInsight]
  const source = researchSources[activeSource]

  useEffect(() => () => clearInterval(timerRef.current), [])

  function runResearch(event) {
    event.preventDefault()
    if (!url.trim() || status === 'running') return
    clearInterval(timerRef.current)
    setCompletedSources(0)
    setStatus('running')
    let progress = 0
    timerRef.current = setInterval(() => {
      progress += 1
      setCompletedSources(progress)
      setActiveSource(Math.min(progress - 1, researchSources.length - 1))
      if (progress === researchSources.length) {
        clearInterval(timerRef.current)
        setStatus('complete')
      }
    }, 260)
  }

  return (
    <section className="market-research" id="market-intelligence">
      <div className="market-command">
        <div className="container command-grid">
          <div className="command-heading">
            <span className="market-index">研究 / 01</span>
            <h2>把市場說過的話，<br />變成可投放的洞察<span>。</span></h2>
          </div>
          <p>競品、評論與社群討論一起看，找出真正推動下單的情緒。</p>
          <form className="research-form" onSubmit={runResearch}>
            <label htmlFor="research-source">研究來源</label>
            <div>
              <input id="research-source" type="url" value={url} onChange={(event) => setUrl(event.target.value)} />
              <button type="submit" disabled={status === 'running' || !url.trim()}>
                {status === 'running' ? `重播中 ${completedSources}/${researchSources.length}` : status === 'complete' ? '重播研究流程' : '重播研究流程'}
                <ArrowIcon />
              </button>
            </div>
            <small>真實快照由 Playwright 指令產生；此按鈕只重播前端研究流程。</small>
          </form>
        </div>
      </div>

      <div className="market-canvas">
        <div className="container market-canvas-grid">
          <aside className="source-rail" aria-label="研究來源">
            <h3>研究來源</h3>
            <div className="source-list">
              {researchSources.map((source, index) => (
                <button className={activeSource === index ? 'source-item active' : 'source-item'} type="button" key={source.name} onClick={() => setActiveSource(index)}>
                  <span className="source-number">{String(index + 1).padStart(2, '0')}</span>
                  <span><strong>{source.name}</strong><small>{source.detail}</small></span>
                  <i className={index < completedSources ? 'source-check complete' : 'source-check'}>{index < completedSources && <CheckIcon />}</i>
                </button>
              ))}
            </div>
            <div className="research-progress">
              <span><strong>{completedSources}</strong> / {researchSources.length} 來源已完成</span>
              <i><b style={{ width: `${(completedSources / researchSources.length) * 100}%` }} /></i>
            </div>
            <div className="source-finding" aria-live="polite">
              <span>{source.name}重點</span>
              <p>{source.finding}</p>
            </div>
          </aside>

          <div className="insight-workspace">
            <div className="product-brief">
              <div>
                <span>案例商品 / {productContext.sourceLabel}</span>
                <h3><a href={productContext.productUrl} target="_blank" rel="noreferrer">{productContext.name}</a></h3>
                <p>{productContext.variant}</p>
              </div>
              <dl>
                <div><dt>研究日期</dt><dd>{productContext.researchDate}</dd></div>
                <div><dt>研究方法</dt><dd>{productContext.method}</dd></div>
                <div><dt>資料邊界</dt><dd>{productContext.evidenceStatus}</dd></div>
              </dl>
            </div>

            <div className="market-snapshot" aria-label="市場狀態快照">
              {marketSnapshot.map(([label, value]) => (
                <div key={label}><span>{label}</span><p>{value}</p></div>
              ))}
            </div>

            <div className="insight-tabs" role="tablist" aria-label="消費者洞察維度">
              {consumerInsights.map((item, index) => (
                <button type="button" role="tab" aria-selected={activeInsight === index} className={activeInsight === index ? 'active' : ''} key={item.name} onClick={() => setActiveInsight(index)}>{item.name}</button>
              ))}
            </div>
            <div className="insight-detail" role="tabpanel">
              <span>主要洞察</span>
              <h3>{insight.headline}</h3>
              <p>{insight.summary}</p>
              <div className="evidence-rail">
                <h4>消費者自然語言模式（跨來源摘要，非逐字引文）</h4>
                {insight.quotes.map(([quote, source]) => (
                  <blockquote key={quote}><p>「{quote}」</p><cite>{source}</cite></blockquote>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

const detailRows = [
  ['核心情緒', 'emotion'], ['主要痛點', 'pain'], ['目標顧客', 'persona'], ['為何適合 Meta', 'metaFit'],
  ['開頭畫面', 'opening'], ['UGC 創作者', 'creator'], ['廣告風格', 'style'], ['落地頁方向', 'landing'],
  ['購買顧慮', 'objection'], ['化解方式', 'resolution'], ['核心利益', 'benefit'], ['推薦 CTA', 'cta'],
]

function MarketingAngleLab() {
  const [selectedId, setSelectedId] = useState(marketingAngles[0].id)
  const selected = useMemo(() => marketingAngles.find((angle) => angle.id === selectedId), [selectedId])
  const ranked = topAngles.map((id) => marketingAngles.find((angle) => angle.id === id))

  return (
    <section className="angle-lab" id="angle-lab">
      <div className="container angle-heading">
        <span className="market-index">策略 / 02</span>
        <h2>不是換一句 Hook，<br />是換一個購買理由<span>。</span></h2>
        <p>五個角度，五種不同的心理入口。每個角度都連到素材、顧慮與轉換策略。</p>
      </div>

      <div className="container angle-workspace">
        <div className="angle-list" role="tablist" aria-label="行銷角度">
          {marketingAngles.map((angle, index) => (
            <button type="button" role="tab" aria-selected={angle.id === selectedId} className={angle.id === selectedId ? 'active' : ''} key={angle.id} onClick={() => setSelectedId(angle.id)}>
              <span>{String(index + 1).padStart(2, '0')}</span>
              <strong>{angle.name}</strong>
              <em>{angle.score.toFixed(1)}</em>
              <ArrowIcon />
            </button>
          ))}
        </div>

        <div className="angle-detail" role="tabpanel">
          <div className="angle-detail-head"><div><span>已選角度</span><h3>{selected.name}</h3></div><strong>{selected.score.toFixed(1)}</strong></div>
          <div className="angle-hooks">
            <h4>推薦 Hook 變體</h4>
            <ol>{selected.hooks.map((hook) => <li key={hook}>{hook}</li>)}</ol>
          </div>
          <dl className="angle-detail-grid">
            {detailRows.map(([label, key]) => <div key={key}><dt>{label}</dt><dd>{selected[key]}</dd></div>)}
          </dl>
        </div>
      </div>

      <div className="top-angles">
        <div className="container top-angles-grid">
          <div className="ranking-table">
            <h3>Top 3 角度強度排名</h3>
            {ranked.map((angle, index) => (
              <button type="button" key={angle.id} onClick={() => { setSelectedId(angle.id); document.querySelector('.angle-workspace')?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }}>
                <span>#{index + 1}</span><strong>{angle.name}</strong><em>{angle.score.toFixed(1)}</em>
              </button>
            ))}
          </div>
          <div className="first-test">
            <h3>第一輪測試建議</h3>
            <dl>{firstTestRecommendation.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
          </div>
        </div>
      </div>
    </section>
  )
}

export default function MarketIntelligence() {
  return <><MarketResearch /><MarketingAngleLab /></>
}
