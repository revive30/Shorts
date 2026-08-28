'use client'

import { useMemo, useState } from 'react'

const refs = [
  {id:'r1', platform:'YouTube Shorts', creator:'집꾸미기연구소', views:'238만', likes:'4.8만', duration:'31s', hook:'이거 하나로 수납공간이 두 배 됩니다', style:'문제→반전→제품', score:96, tone:'빠른 후킹', bg:'linear-gradient(145deg,#7d86ff,#25283b)'},
  {id:'r2', platform:'TikTok', creator:'살림템추천', views:'118만', likes:'2.6만', duration:'27s', hook:'좁은 집이면 이거 무조건 보세요', style:'타겟→사용장면→CTA', score:92, tone:'생활밀착', bg:'linear-gradient(145deg,#ef7ca2,#3c2331)'},
  {id:'r3', platform:'Instagram Reels', creator:'roompick', views:'84만', likes:'1.9만', duration:'34s', hook:'왜 진작 안 샀는지 모르겠어요', style:'후기→비포애프터', score:89, tone:'리뷰형', bg:'linear-gradient(145deg,#70c9a7,#20362f)'},
  {id:'r4', platform:'YouTube Shorts', creator:'생활의발견', views:'63만', likes:'1.2만', duration:'29s', hook:'접었다 펴는 순간 공간이 생깁니다', style:'제품시연→장점3개', score:86, tone:'정보형', bg:'linear-gradient(145deg,#dfa86b,#3b2f23)'},
  {id:'r5', platform:'TikTok', creator:'오늘의꿀템', views:'51만', likes:'9.8천', duration:'24s', hook:'3만원대로 정리 스트레스 끝', style:'가격후킹→기능→CTA', score:83, tone:'가성비', bg:'linear-gradient(145deg,#b27cff,#30203d)'},
  {id:'r6', platform:'Instagram Reels', creator:'smallhome', views:'37만', likes:'7.1천', duration:'36s', hook:'원룸 사는 분들 이거 꼭 보세요', style:'타겟→불편→해결', score:79, tone:'공감형', bg:'linear-gradient(145deg,#6fb0d8,#223540)'}
]

const baseScenes = [
  {id:1, label:'HOOK', time:'0–3s', text:'좁은 공간 때문에 매번 정리 포기하셨죠?', source:'s3', duration:3},
  {id:2, label:'PROBLEM', time:'3–8s', text:'선반 하나 놓으려 해도 자리부터 걱정됩니다.', source:'s1', duration:5},
  {id:3, label:'SOLUTION', time:'8–16s', text:'이건 필요할 때 펼치고 안 쓸 때 접어둘 수 있어요.', source:'s4', duration:8},
  {id:4, label:'PROOF', time:'16–24s', text:'주방, 욕실, 책상 옆까지 공간만 있으면 바로 활용됩니다.', source:'s2', duration:8},
  {id:5, label:'CTA', time:'24–30s', text:'수납 때문에 스트레스였다면 이 제품은 한번 볼 만합니다.', source:'s5', duration:6},
]

const sources = [
  {id:'s1', label:'Source 01', type:'제품 시연', match:94, note:'펼치기/접기 동작', bg:'linear-gradient(145deg,#48556d,#171b25)'},
  {id:'s2', label:'Source 02', type:'활용 장면', match:91, note:'주방/욕실 사용', bg:'linear-gradient(145deg,#66543f,#1c1916)'},
  {id:'s3', label:'Source 03', type:'문제 상황', match:88, note:'좁은 수납 공간', bg:'linear-gradient(145deg,#5a4a62,#1e1822)'},
  {id:'s4', label:'Source 04', type:'제품 클로즈업', match:86, note:'접이 구조 강조', bg:'linear-gradient(145deg,#3c665d,#15201d)'},
  {id:'s5', label:'Source 05', type:'완성 장면', match:82, note:'정리된 결과', bg:'linear-gradient(145deg,#5f6372,#202229)'},
]

export default function Home(){
  const [product, setProduct] = useState('접이식 멀티 수납 선반')
  const [url, setUrl] = useState('')
  const [searched, setSearched] = useState(false)
  const [selectedRefs, setSelectedRefs] = useState(['r1','r2','r3'])
  const [analyzed, setAnalyzed] = useState(false)
  const [scripted, setScripted] = useState(false)
  const [scenes, setScenes] = useState(baseScenes)
  const [selectedScene, setSelectedScene] = useState(1)
  const [activeStep, setActiveStep] = useState(1)
  const [exportOpen, setExportOpen] = useState(false)

  const total = useMemo(()=>scenes.reduce((a,b)=>a+b.duration,0),[scenes])
  const current = scenes.find(s=>s.id===selectedScene) || scenes[0]
  const currentSource = sources.find(s=>s.id===current.source) || sources[0]

  const toggleRef = id => setSelectedRefs(prev => prev.includes(id) ? prev.filter(x=>x!==id) : [...prev,id])
  const searchRefs = () => { setSearched(true); setActiveStep(2) }
  const analyzeRefs = () => { setAnalyzed(true); setActiveStep(3) }
  const generate = () => {
    setScripted(true)
    setActiveStep(4)
    setScenes(baseScenes.map((s,i)=>({...s,text:[
      `${product}, 좁은 공간 때문에 고민이라면 이건 한번 보세요.`,
      `선반을 놓고 싶어도 자리부터 부족한 게 제일 문제죠.`,
      `이 제품은 필요할 때 펼치고, 안 쓸 때 접어두는 구조라 공간을 거의 안 먹습니다.`,
      `주방이나 욕실처럼 애매하게 남는 공간에 두면 활용도가 꽤 좋습니다.`,
      `수납 때문에 스트레스였다면 ${product} 한번 확인해보세요.`
    ][i]})))
  }
  const updateScene = v => setScenes(prev=>prev.map(s=>s.id===selectedScene?{...s,text:v}:s))

  const stepNames = ['상품','레퍼런스','분석','대본','자동편집','Export']

  return <main className="shell">
    <header className="top">
      <div className="brand"><span>✦</span> SHORTORY <em>v2</em></div>
      <div className="title">AI Shopping Shorts Studio</div>
      <button className="export" onClick={()=>setExportOpen(true)}>Export ↗</button>
    </header>

    <nav className="steps">
      {stepNames.map((s,i)=><button key={s} className={activeStep===i+1?'active':activeStep>i+1?'done':''} onClick={()=>setActiveStep(i+1)}>
        <b>{activeStep>i+1?'✓':String(i+1).padStart(2,'0')}</b>{s}
      </button>)}
    </nav>

    <section className="hero">
      <div>
        <span className="eyebrow">END-TO-END SHOPPING SHORTS</span>
        <h1>상품만 넣으면<br/><strong>잘 된 쇼츠부터 찾습니다.</strong></h1>
        <p>레퍼런스 검색 → 구조 분석 → 대본 생성 → 소스 수집 → 자동 매칭까지 한 흐름으로.</p>
      </div>
      <div className="inputCard">
        <label>상품명</label>
        <input value={product} onChange={e=>setProduct(e.target.value)} placeholder="상품명을 입력하세요"/>
        <label>상품 URL <span>선택</span></label>
        <input value={url} onChange={e=>setUrl(e.target.value)} placeholder="쿠팡 / 스마트스토어 / 자사몰 URL"/>
        <button className="primary" onClick={searchRefs}>레퍼런스 찾기 <span>→</span></button>
        <small>※ v2는 검색/분석 UX 프로토타입입니다. 실제 YouTube/TikTok 검색 API는 다음 단계에서 연결합니다.</small>
      </div>
    </section>

    {searched && <section className="block">
      <div className="blockHead">
        <div><span className="eyebrow">STEP 02 · REFERENCE DISCOVERY</span><h2>관련 쇼츠 레퍼런스</h2><p>조회수와 상품 유사도를 기준으로 우선 추천합니다.</p></div>
        <div className="summary">{selectedRefs.length}개 선택</div>
      </div>
      <div className="refGrid">
        {refs.map(r=><button key={r.id} className={`refCard ${selectedRefs.includes(r.id)?'selected':''}`} onClick={()=>toggleRef(r.id)}>
          <div className="thumb" style={{background:r.bg}}><span className="platform">{r.platform}</span><span className="play">▶</span><span className="duration">{r.duration}</span></div>
          <div className="refBody">
            <div className="creator">{r.creator}<span>유사도 {r.score}%</span></div>
            <h3>{r.hook}</h3>
            <div className="stats"><span>조회수 <b>{r.views}</b></span><span>좋아요 <b>{r.likes}</b></span></div>
            <div className="tags"><span>{r.style}</span><span>{r.tone}</span></div>
          </div>
          <div className="check">{selectedRefs.includes(r.id)?'✓':'+'}</div>
        </button>)}
      </div>
      <div className="actionRow"><button className="primary wide" disabled={!selectedRefs.length} onClick={analyzeRefs}>선택한 {selectedRefs.length}개 레퍼런스 분석하기 →</button></div>
    </section>}

    {analyzed && <section className="block insightBlock">
      <div className="blockHead"><div><span className="eyebrow">STEP 03 · AI ANALYSIS</span><h2>잘 된 영상의 공통 패턴</h2></div></div>
      <div className="insights">
        <article><span>01</span><b>첫 2초에 문제를 찌름</b><p>“좁은 집”, “수납 부족”처럼 타겟이 바로 반응하는 문장으로 시작.</p></article>
        <article><span>02</span><b>제품 설명보다 사용 장면</b><p>스펙 나열보다 펼치기·접기·정리 전후 장면을 빠르게 보여줌.</p></article>
        <article><span>03</span><b>컷 길이 1.5~2.5초</b><p>장면이 오래 머물지 않고 핵심 동작을 연속으로 전환.</p></article>
        <article><span>04</span><b>CTA는 약하게</b><p>“한번 확인해보세요” 정도로 마무리해 광고 느낌을 줄임.</p></article>
      </div>
      <div className="analysisPanel">
        <div><span>추천 포맷</span><strong>문제 제기 → 사용 장면 → 핵심 장점 → 결과 → CTA</strong></div>
        <div><span>추천 길이</span><strong>28–32초</strong></div>
        <div><span>추천 톤</span><strong>빠른 후킹 + 생활밀착형</strong></div>
      </div>
      <button className="primary wide" onClick={generate}>이 패턴으로 AI 대본 만들기 →</button>
    </section>}

    {scripted && <section className="studio">
      <aside className="sceneList">
        <div className="sideHead"><span className="eyebrow">STEP 04 · SCRIPT</span><h2>대본 / 씬</h2></div>
        {scenes.map(s=><button key={s.id} className={`sceneBtn ${selectedScene===s.id?'active':''}`} onClick={()=>setSelectedScene(s.id)}>
          <span>{String(s.id).padStart(2,'0')}</span><div><b>{s.label}</b><p>{s.text}</p></div><em>{s.duration}s</em>
        </button>)}
      </aside>

      <section className="previewArea">
        <div className="previewToolbar"><span>9:16 Preview</span><span className="ready">● Auto Match Ready</span></div>
        <div className="phone">
          <div className="videoMock" style={{background:currentSource.bg}}>
            <div className="mockLabel">{currentSource.type}</div>
            <div className="mockIcon">▶</div>
          </div>
          <div className="caption">{current.text}</div>
          <div className="productPill"><span>추천 상품</span><b>{product}</b></div>
        </div>
        <div className="timeline">
          {scenes.map(s=><button key={s.id} style={{flex:s.duration}} className={selectedScene===s.id?'active':''} onClick={()=>setSelectedScene(s.id)}>
            <small>{s.label}</small><b>{s.duration}s</b>
          </button>)}
        </div>
      </section>

      <aside className="sourcePanel">
        <div className="sideHead"><span className="eyebrow">STEP 05 · AUTO EDIT</span><h2>자동 소스 매칭</h2></div>
        <div className="matchCurrent">
          <span>현재 씬</span><b>{current.label}</b>
          <textarea value={current.text} onChange={e=>updateScene(e.target.value)}/>
        </div>
        <label className="smallLabel">추천 소스</label>
        <div className="sourceList">
          {sources.map(s=><button key={s.id} className={current.source===s.id?'active':''} onClick={()=>setScenes(prev=>prev.map(x=>x.id===selectedScene?{...x,source:s.id}:x))}>
            <span className="sourceThumb" style={{background:s.bg}}></span>
            <div><b>{s.label}</b><small>{s.type} · {s.note}</small></div>
            <em>{s.match}%</em>
          </button>)}
        </div>
        <button className="secondary">+ 내 소스 추가 <small>보조 기능</small></button>
      </aside>
    </section>}

    {scripted && <section className="finish">
      <div><span className="eyebrow">READY TO RENDER</span><h2>{total}초 쇼핑 쇼츠 초안이 준비됐습니다.</h2><p>현재는 UI/UX 프로토타입. 다음 단계에서 실제 레퍼런스 검색 API, 영상 분석, TTS, 렌더링을 연결합니다.</p></div>
      <button className="primary" onClick={()=>setExportOpen(true)}>Export 설정 →</button>
    </section>}

    {exportOpen && <div className="modalBg" onClick={()=>setExportOpen(false)}>
      <div className="modal" onClick={e=>e.stopPropagation()}>
        <span className="modalIcon">↗</span><h2>Export</h2><p>1080×1920 · MP4 H.264 · {total}s</p>
        <div className="exportInfo"><span>영상 <b>5 Scenes</b></span><span>자막 <b>Auto</b></span><span>음성 <b>AI Voice</b></span></div>
        <button className="primary">렌더 API 연결 예정</button>
        <button className="close" onClick={()=>setExportOpen(false)}>닫기</button>
      </div>
    </div>}
  </main>
}
