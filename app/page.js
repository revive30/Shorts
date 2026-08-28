'use client'

import { useState } from 'react'

export default function Home(){
  const [query,setQuery] = useState('접이식 멀티 수납 선반')
  const [loading,setLoading] = useState(false)
  const [items,setItems] = useState([])
  const [error,setError] = useState('')
  const [selected,setSelected] = useState([])
  const [preview,setPreview] = useState(null)
  const [analyzing,setAnalyzing] = useState(false)
  const [analyses,setAnalyses] = useState([])
  const [summary,setSummary] = useState(null)
  const [analysisError,setAnalysisError] = useState('')
  const [draft,setDraft] = useState(null)

  async function search(){
    if(!query.trim()) return
    setLoading(true); setError(''); setSelected([]); setAnalyses([]); setSummary(null); setDraft(null); setAnalysisError('')
    try{
      const res = await fetch(`/api/youtube?q=${encodeURIComponent(query)}`)
      const data = await res.json()
      if(!res.ok) throw new Error(data.error || '검색 실패')
      setItems(data.items || [])
    }catch(e){ setError(e.message) }
    finally{ setLoading(false) }
  }

  const toggle = id => setSelected(prev => prev.includes(id) ? prev.filter(x=>x!==id) : [...prev,id])

  async function analyze(){
    if(!selected.length || analyzing) return
    setAnalyzing(true); setAnalysisError(''); setDraft(null)
    try{
      const res = await fetch('/api/youtube/analyze', {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({videoIds:selected})})
      const data = await res.json()
      if(!res.ok) throw new Error(data.error || '분석 실패')
      setAnalyses(data.analyses || []); setSummary(data.summary || null)
      requestAnimationFrame(()=>document.getElementById('analysis-results')?.scrollIntoView({behavior:'smooth',block:'start'}))
    }catch(e){ setAnalysisError(e.message) }
    finally{ setAnalyzing(false) }
  }

  function makeDraft(){
    if(!summary) return
    const product = query.trim() || '이 상품'
    const hook = summary.commonHooks[0]?.name || '핵심 이익 제시형'
    const keyword = summary.commonKeywords.slice(0,3).join(' · ') || product
    const cta = summary.commonCtas[0]?.name || '사용 유도'
    const targetDuration = Math.max(20,summary.avgDuration)
    setDraft([
      {scene:'SCENE 01 · HOOK',time:'0–3초',copy:hook==='질문형'?`${product}, 아직도 이렇게 쓰고 계신가요?`:`${product}의 숨은 장점, 30초 안에 보여드릴게요.`,sourceHint:'제품의 문제 상황 또는 가장 강한 결과 컷'},
      {scene:'SCENE 02 · PROBLEM',time:'3–8초',copy:`불편했던 순간을 짧고 구체적으로 보여줍니다. 핵심 주제: ${keyword}`,sourceHint:'사용 전 불편함이 드러나는 별도 소스'},
      {scene:'SCENE 03 · SOLUTION',time:`8–${targetDuration-5}초`,copy:`${product}의 핵심 기능을 사용 장면과 함께 2~3개 포인트로 설명합니다.`,sourceHint:'기능별로 서로 다른 제품 시연 소스'},
      {scene:'SCENE 04 · CTA',time:`${targetDuration-5}–${targetDuration}초`,copy:cta==='구매 전환'?'자세한 정보는 링크에서 바로 확인해보세요.':'필요할 때 다시 볼 수 있게 저장해두세요.',sourceHint:'완성 결과 또는 제품 클로즈업 소스'}
    ])
    requestAnimationFrame(()=>document.getElementById('script-draft')?.scrollIntoView({behavior:'smooth',block:'center'}))
  }

  return <main className="shell">
    <header className="top">
      <div className="brand"><span>✦</span> SHORTORY <em>YT</em></div>
      <div className="title">YouTube Shopping Shorts Reference Finder</div>
      <div className="count">{selected.length} selected</div>
    </header>

    <section className="hero">
      <span className="eyebrow">REAL YOUTUBE SEARCH</span>
      <h1>상품을 입력하면<br/><strong>실제 유튜브 레퍼런스를 찾습니다.</strong></h1>
      <p>유튜브 실제 검색 결과에서 짧은 영상만 추려 조회수 순으로 보여줍니다.</p>
      <div className="searchBox">
        <input value={query} onChange={e=>setQuery(e.target.value)} onKeyDown={e=>e.key==='Enter'&&search()} placeholder="상품명 또는 키워드"/>
        <button onClick={search} disabled={loading}>{loading?'검색 중...':'YouTube 검색 →'}</button>
      </div>
      {error && <div className="error">{error}</div>}
    </section>

    <section className="results">
      <div className="resultsHead">
        <div><span className="eyebrow">REFERENCE RESULTS</span><h2>실제 YouTube 영상</h2></div>
        <span>{items.length} results</span>
      </div>

      {!items.length && !loading && !error && <div className="empty">
        <b>아직 검색하지 않았습니다.</b>
        <p>위에서 상품명을 입력하고 YouTube 검색을 눌러보세요.</p>
      </div>}

      <div className="grid">
        {items.map(v=><article key={v.id} className={`card ${selected.includes(v.id)?'selected':''}`}>
          <button className="thumbBtn" onClick={()=>setPreview(v)}>
            <img src={v.thumbnail} alt={v.title}/>
            <span className="play">▶</span>
            <span className="duration">{v.durationText}</span>
          </button>
          <div className="body">
            <div className="meta"><span>{v.channel}</span><b>{v.viewsText} 조회</b></div>
            <h3>{v.title}</h3>
            <div className="actions">
              <button className="watch" onClick={()=>setPreview(v)}>미리보기</button>
              <button className={`select ${selected.includes(v.id)?'on':''}`} onClick={()=>toggle(v.id)}>
                {selected.includes(v.id)?'✓ 선택됨':'+ 레퍼런스 선택'}
              </button>
            </div>
          </div>
        </article>)}
      </div>
    </section>

    {(analyses.length>0 || analysisError || analyzing) && <section className="analysis" id="analysis-results" aria-live="polite">
      <div className="analysisHead"><div><span className="eyebrow">REFERENCE ANALYSIS</span><h2>선택 영상 분석</h2></div><span>{analyzing?'분석 중…':`${analyses.length} videos analyzed`}</span></div>
      {analysisError && <div className="error">{analysisError}</div>}
      {analyzing && <div className="analysisLoading"><i></i><b>영상 정보와 공개 자막을 읽고 있습니다.</b><p>공개 자막이 없으면 메타데이터로 분석합니다.</p></div>}
      {!analyzing && summary && <div className="summaryPanel">
        <div className="summaryTop"><div><label>COMMON PATTERN</label><h3>{analyses.length}개 레퍼런스의 공통 성공 패턴</h3><p>공개 자막 {summary.captionCount}개 · 메타데이터 {analyses.length-summary.captionCount}개 · 평균 {summary.avgDuration}초</p></div><button onClick={makeDraft}>이 패턴으로 대본 초안 만들기 →</button></div>
        <div className="summaryGrid"><div><label>후킹 패턴</label>{summary.commonHooks.map(h=><p key={h.name}><b>{h.name}</b><span>{h.count}/{analyses.length}</span></p>)}</div><div><label>공통 키워드</label><div className="chips">{summary.commonKeywords.map(k=><span key={k}>#{k}</span>)}</div></div><div><label>CTA 패턴</label>{summary.commonCtas.length?summary.commonCtas.map(c=><p key={c.name}><b>{c.name}</b><span>{c.count}/{analyses.length}</span></p>):<p className="muted">명시적 공통 CTA 없음</p>}</div><div><label>공통 구조</label><p><b>Hook → 문제/효용 → 시연 → CTA</b></p></div></div>
      </div>}
      {!analyzing && analyses.map((a,index)=><article className="report" key={a.id}>
        <div className="reportTitle"><span>{String(index+1).padStart(2,'0')}</span><div><h3>{a.title}</h3><p>{a.viewsText}회 조회 · {a.durationText} · <b>{a.analysisSource}</b></p></div></div>
        <p className="videoSummary">{a.summary}</p>
        <div className="reportGrid"><div className="insight"><label>HOOKING · {a.hook.type}</label><blockquote>“{a.hook.quote}”</blockquote><p>{a.hook.insight}</p></div><div className="insight"><label>CORE KEYWORDS</label><div className="chips">{a.keywords.map(k=><span key={k}>#{k}</span>)}</div></div><div className="insight"><label>CTA · {a.cta.strength}</label><p>{a.cta.text}</p><div className="chips">{a.cta.types.map(c=><span key={c}>{c}</span>)}</div></div><div className="insight structure"><label>VIDEO STRUCTURE</label>{a.structure.map(s=><div className="step" key={s.label}><b>{s.label}</b><small>{s.range}</small><span>{s.detail}</span></div>)}</div></div>
        {a.transcriptExcerpt&&<details><summary>분석에 사용한 공개 자막 일부 보기</summary><p>{a.transcriptExcerpt}</p></details>}
      </article>)}
      {draft && <div className="draft" id="script-draft"><span className="eyebrow">SCRIPT DRAFT</span><h2>{query} 쇼츠 대본 초안</h2><p className="draftNote">각 씬은 이후 서로 다른 sourceId / startTime / endTime으로 매칭할 수 있도록 분리했습니다.</p>{draft.map((s,i)=><div className="draftScene" key={s.scene}><div><b>{s.scene}</b><span>{s.time}</span></div><p>{s.copy}</p><small>SOURCE {i+1} · {s.sourceHint}</small></div>)}</div>}
    </section>}

    {selected.length>0 && <section className="bottomBar">
      <div><b>{selected.length}개 레퍼런스 선택됨</b><span>최대 6개 영상의 후킹/키워드/CTA/구조를 분석합니다.</span></div>
      <button onClick={analyze} disabled={analyzing}>{analyzing?'분석 중…':'선택 영상 분석하기 →'}</button>
    </section>}

    {preview && <div className="modalBg" onClick={()=>setPreview(null)}>
      <div className="modal" onClick={e=>e.stopPropagation()}>
        <button className="close" onClick={()=>setPreview(null)}>×</button>
        <div className="playerWrap">
          <iframe src={`${preview.embedUrl}?autoplay=1`} title={preview.title} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen/>
        </div>
        <h3>{preview.title}</h3>
        <p>{preview.channel} · {preview.viewsText} 조회 · {preview.durationText}</p>
        <a href={preview.url} target="_blank" rel="noreferrer">YouTube에서 열기 ↗</a>
      </div>
    </div>}
  </main>
}
