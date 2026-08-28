'use client'

import { useState } from 'react'

export default function Home(){
  const [query,setQuery] = useState('접이식 멀티 수납 선반')
  const [loading,setLoading] = useState(false)
  const [items,setItems] = useState([])
  const [error,setError] = useState('')
  const [selected,setSelected] = useState([])
  const [preview,setPreview] = useState(null)

  async function search(){
    if(!query.trim()) return
    setLoading(true); setError(''); setSelected([])
    try{
      const res = await fetch(`/api/youtube?q=${encodeURIComponent(query)}`)
      const data = await res.json()
      if(!res.ok) throw new Error(data.error || '검색 실패')
      setItems(data.items || [])
    }catch(e){ setError(e.message) }
    finally{ setLoading(false) }
  }

  const toggle = id => setSelected(prev => prev.includes(id) ? prev.filter(x=>x!==id) : [...prev,id])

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

    {selected.length>0 && <section className="bottomBar">
      <div><b>{selected.length}개 레퍼런스 선택됨</b><span>다음 단계에서 이 영상들의 후킹/구조/대본 패턴을 분석합니다.</span></div>
      <button>선택 영상 분석하기 →</button>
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
