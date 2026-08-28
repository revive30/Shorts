'use client'

import { useMemo, useRef, useState } from 'react'

const steps = [
  ['01', '상품'], ['02', '레퍼런스'], ['03', '대본'], ['04', '소스'], ['05', '편집'], ['06', 'Export']
]

const defaultScenes = [
  { id: 1, time: '0–3s', label: 'HOOK', text: '이거 하나면 좁은 공간도 바로 정리됩니다.', source: 'Source 01', duration: 3 },
  { id: 2, time: '3–8s', label: 'PROBLEM', text: '물건은 많은데 수납 공간이 늘 부족하셨죠?', source: 'Source 03', duration: 5 },
  { id: 3, time: '8–16s', label: 'BENEFIT', text: '접었다 펴는 구조라 필요할 때만 꺼내 쓰면 됩니다.', source: 'Source 02', duration: 8 },
  { id: 4, time: '16–24s', label: 'PROOF', text: '주방, 욕실, 책상 어디든 활용도가 꽤 좋습니다.', source: 'Source 04', duration: 8 },
  { id: 5, time: '24–30s', label: 'CTA', text: '공간이 늘 부족했다면 한 번 확인해보세요.', source: 'Source 01', duration: 6 }
]

function Icon({ name }) {
  const icons = {
    spark: '✦', upload: '↑', play: '▶', plus: '+', magic: '✧', chevron: '›', export: '↗', undo: '↶', redo: '↷'
  }
  return <span aria-hidden>{icons[name] || '•'}</span>
}

export default function Home() {
  const [step, setStep] = useState(1)
  const [productName, setProductName] = useState('접이식 멀티 수납 선반')
  const [productUrl, setProductUrl] = useState('')
  const [tone, setTone] = useState('후킹형')
  const [scenes, setScenes] = useState(defaultScenes)
  const [selectedScene, setSelectedScene] = useState(1)
  const [videoUrl, setVideoUrl] = useState('')
  const fileRef = useRef(null)

  const total = useMemo(() => scenes.reduce((a, b) => a + b.duration, 0), [scenes])
  const current = scenes.find(s => s.id === selectedScene) || scenes[0]

  const generateScript = () => {
    const name = productName || '이 제품'
    const variants = {
      '후킹형': [
        `${name}, 처음엔 별거 아닌 줄 알았습니다.`,
        '그런데 매번 거슬리던 공간 문제가 딱 정리되더라고요.',
        '필요할 때 펼치고 안 쓸 때 접어두는 방식이라 공간을 거의 안 먹습니다.',
        '작은 집이나 자취방처럼 수납이 애매한 곳에서 특히 쓸모가 큽니다.',
        '공간 때문에 스트레스였다면 이건 한번 볼 만합니다.'
      ],
      '리뷰형': [
        `${name} 직접 써보니 제일 좋았던 건 공간 활용이었습니다.`,
        '처음엔 구조가 단순해서 큰 차이가 있을까 싶었는데요.',
        '꺼내 쓰고 바로 접을 수 있어서 동선이 확실히 깔끔해집니다.',
        '특히 자주 쓰는 물건을 한 번에 정리하기 좋았습니다.',
        '복잡한 수납 싫어하시면 꽤 잘 맞을 제품입니다.'
      ],
      '정보형': [
        `${name}은 좁은 공간을 효율적으로 쓰기 위한 수납 제품입니다.`,
        '핵심은 고정형 선반과 달리 사용하지 않을 때 부피를 줄일 수 있다는 점입니다.',
        '설치 위치를 크게 가리지 않고 여러 공간에서 활용할 수 있습니다.',
        '구매 전에는 크기와 하중, 설치 방식을 확인하는 게 좋습니다.',
        '공간 효율을 우선한다면 비교해볼 만한 선택지입니다.'
      ]
    }
    setScenes(prev => prev.map((s, i) => ({ ...s, text: variants[tone][i] })))
    setStep(Math.max(step, 3))
  }

  const onVideo = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (videoUrl) URL.revokeObjectURL(videoUrl)
    setVideoUrl(URL.createObjectURL(file))
    setStep(Math.max(step, 4))
  }

  const updateScene = (value) => setScenes(prev => prev.map(s => s.id === selectedScene ? { ...s, text: value } : s))

  return (
    <main className="appShell">
      <header className="topbar">
        <div className="brand"><span className="brandMark"><Icon name="spark" /></span><span>SHORTORY</span><em>beta</em></div>
        <div className="projectTitle"><span className="statusDot" /> Untitled shopping short <span className="muted">· saved</span></div>
        <div className="topActions"><button className="ghost"><Icon name="undo" /></button><button className="ghost"><Icon name="redo" /></button><button className="exportBtn" onClick={() => setStep(6)}><Icon name="export" /> Export</button></div>
      </header>

      <section className="stepbar">
        {steps.map(([n, label], idx) => {
          const num = idx + 1
          return <button key={label} onClick={() => setStep(num)} className={`step ${step === num ? 'active' : ''} ${step > num ? 'done' : ''}`}><span>{step > num ? '✓' : n}</span>{label}</button>
        })}
      </section>

      <div className="workspace">
        <aside className="leftPanel">
          <div className="panelHeading"><div><span className="eyebrow">PROJECT INPUT</span><h2>쇼츠 만들기</h2></div><span className="badge">{total}s</span></div>

          <label className="fieldLabel">상품명</label>
          <input value={productName} onChange={e => setProductName(e.target.value)} className="textInput" placeholder="상품명을 입력하세요" />
          <label className="fieldLabel">상품 URL <span>선택</span></label>
          <div className="urlRow"><input value={productUrl} onChange={e => setProductUrl(e.target.value)} className="textInput" placeholder="https://..."/><button className="miniBtn">분석</button></div>

          <div className="productCard">
            <img src="/sample-product.jpg" alt="sample"/>
            <div><b>{productName || '상품 미리보기'}</b><p>AI가 상품 특징과 판매 포인트를 여기에 정리합니다.</p><div className="tags"><span>공간활용</span><span>간편설치</span></div></div>
          </div>

          <div className="sectionDivider" />
          <label className="fieldLabel">대본 스타일</label>
          <div className="segment">{['후킹형','리뷰형','정보형'].map(t => <button key={t} onClick={() => setTone(t)} className={tone === t ? 'active' : ''}>{t}</button>)}</div>
          <button className="primaryBtn" onClick={generateScript}><Icon name="magic"/> AI 대본 생성</button>

          <div className="sectionDivider" />
          <div className="fieldLabel rowLabel"><span>영상 소스</span><span>{videoUrl ? '1개 업로드됨' : '0개'}</span></div>
          <button className="uploadBox" onClick={() => fileRef.current?.click()}><span className="uploadIcon"><Icon name="upload" /></span><b>영상 업로드</b><small>MP4, MOV · 여러 소스는 다음 버전에서</small></button>
          <input ref={fileRef} hidden type="file" accept="video/*" onChange={onVideo}/>
        </aside>

        <section className="canvasArea">
          <div className="canvasToolbar"><div><button className="toolActive">9:16</button><button>Fit</button><button>100%</button></div><div className="aiState"><span className="pulse"/> AI Auto Edit ready</div></div>
          <div className="stage">
            <div className="phoneFrame">
              {videoUrl ? <video src={videoUrl} controls playsInline /> : <img src="/sample-product.jpg" alt="preview"/>}
              <div className="shade" />
              <div className="caption"><span>{current?.text}</span></div>
              <div className="productPill"><span className="pillThumb"/><div><small>오늘의 추천</small><b>{productName || '상품명'}</b></div><Icon name="chevron"/></div>
            </div>
            <button className="playFloating"><Icon name="play" /></button>
          </div>

          <div className="timeline">
            <div className="timelineHeader"><b>Timeline</b><span>00:00 / 00:{String(total).padStart(2,'0')}</span></div>
            <div className="tracks">
              {scenes.map((s, i) => <button key={s.id} style={{flex:s.duration}} onClick={() => setSelectedScene(s.id)} className={`clip ${selectedScene===s.id?'selected':''}`}><small>{s.label}</small><b>{i+1}</b><span>{s.duration}s</span></button>)}
            </div>
            <div className="audioTrack"><span>♫ AI Voice</span><div className="wave">▂▅▃▆▄▇▃▅▂▆▄▅▇▃▂▅▆▄▃▇</div></div>
          </div>
        </section>

        <aside className="rightPanel">
          <div className="rightTabs"><button className="active">씬</button><button>자막</button><button>스타일</button></div>
          <div className="sceneMeta"><span>SCENE {String(current?.id).padStart(2,'0')}</span><span>{current?.time}</span></div>
          <h3>{current?.label}</h3>
          <label className="fieldLabel">내레이션 / 자막</label>
          <textarea value={current?.text || ''} onChange={e => updateScene(e.target.value)} />
          <div className="charCount">{current?.text.length || 0} chars</div>
          <label className="fieldLabel">매칭 소스</label>
          <div className="sourceCard"><div className="sourceThumb">{videoUrl ? <video src={videoUrl} muted/> : <img src="/sample-product.jpg" alt="source"/>}<span><Icon name="play"/></span></div><div><b>{videoUrl ? 'Uploaded source' : current?.source}</b><p>AI match score <strong>92%</strong></p></div><button>교체</button></div>
          <label className="fieldLabel">자막 프리셋</label>
          <div className="captionStyles"><button className="active"><b>강조</b><span>키워드 중심</span></button><button><b>클린</b><span>심플 자막</span></button></div>
          <div className="infoBox"><Icon name="spark"/><p><b>다음 연결 단계</b><br/>GPT 대본 생성, 영상 장면 분석, TTS와 실제 MP4 렌더 API를 이 UI에 붙이면 됩니다.</p></div>
        </aside>
      </div>

      {step === 6 && <div className="modalBackdrop" onClick={() => setStep(5)}><div className="exportModal" onClick={e => e.stopPropagation()}><span className="modalIcon"><Icon name="export"/></span><h2>Export 준비 완료</h2><p>현재 v1은 UI 프로토타입입니다. 다음 단계에서 FFmpeg/Remotion 렌더 API를 연결하면 여기서 실제 1080×1920 MP4를 생성합니다.</p><div className="exportSpec"><span>Format <b>MP4 H.264</b></span><span>Size <b>1080×1920</b></span><span>Duration <b>{total}s</b></span></div><button className="primaryBtn" onClick={() => setStep(5)}>편집으로 돌아가기</button></div></div>}
    </main>
  )
}
