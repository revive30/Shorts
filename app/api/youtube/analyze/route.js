export const dynamic = 'force-dynamic'

const CTA_PATTERNS = [
  ['구매 전환', /구매|사러|주문|장바구니|링크|프로필|고정 ?댓글/i],
  ['채널 참여', /구독|좋아요|알림|댓글|팔로우|공유/i],
  ['사용 유도', /확인|써 ?보|사용해 ?보|도전|저장|참고/i]
]
const STOP_WORDS = new Set(['그리고','하지만','그래서','이것','저것','영상','쇼츠','shorts','youtube','하는','있는','없는','입니다','합니다','해요','에서','으로','에게','까지','부터','정말','진짜','바로','오늘','the','and','for','with','this','that','you','your'])

function durationSeconds(iso = 'PT0S') {
  const m = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/)
  return m ? Number(m[1] || 0) * 3600 + Number(m[2] || 0) * 60 + Number(m[3] || 0) : 0
}
function durationText(sec) { return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}` }
function decodeEntities(text = '') { return text.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>') }

async function getPublicTranscript(videoId) {
  try {
    const res = await fetch(`https://www.youtube.com/watch?v=${videoId}&hl=ko`, { cache: 'no-store', headers: { 'User-Agent': 'Mozilla/5.0' } })
    if (!res.ok) return ''
    const html = await res.text()
    const match = html.match(/"captionTracks":(\[.*?\])/)
    if (!match) return ''
    const tracks = JSON.parse(match[1])
    const track = tracks.find(t => t.languageCode === 'ko') || tracks.find(t => !t.kind) || tracks[0]
    if (!track?.baseUrl) return ''
    const captions = await fetch(`${track.baseUrl}&fmt=json3`, { cache: 'no-store' })
    if (!captions.ok) return ''
    const data = await captions.json()
    return (data.events || []).flatMap(e => e.segs || []).map(s => decodeEntities(s.utf8 || '')).join(' ').replace(/\s+/g, ' ').trim()
  } catch { return '' }
}

function keywords(text, limit = 7) {
  const counts = new Map()
  for (const word of text.toLowerCase().match(/[가-힣a-z0-9]{2,}/g) || []) {
    if (STOP_WORDS.has(word) || /^\d+$/.test(word)) continue
    counts.set(word, (counts.get(word) || 0) + 1)
  }
  return [...counts.entries()].sort((a, b) => b[1] - a[1] || b[0].length - a[0].length).slice(0, limit).map(([word]) => word)
}
function sentences(text) { return text.split(/(?<=[.!?。])\s+/).map(v => v.trim()).filter(Boolean) }

function analyze(video, transcript) {
  const title = video.snippet?.title || ''
  const description = video.snippet?.description || ''
  const sec = durationSeconds(video.contentDetails?.duration)
  const source = `${title}. ${description}. ${transcript}`.replace(/\s+/g, ' ').trim()
  const lines = sentences(transcript)
  const opener = lines[0] || title
  const question = /\?|왜|어떻게|아시|알고|궁금/.test(opener)
  const number = /\d/.test(opener)
  const hookType = question ? '질문형' : number ? '수치·구체성형' : /절대|충격|반전|몰랐|비밀|필수/.test(opener) ? '호기심·반전형' : '핵심 이익 제시형'
  const ctas = CTA_PATTERNS.filter(([, re]) => re.test(source)).map(([name]) => name)
  return {
    id: video.id, title, description,
    views: Number(video.statistics?.viewCount || 0),
    viewsText: new Intl.NumberFormat('ko-KR').format(Number(video.statistics?.viewCount || 0)),
    durationSeconds: sec, durationText: durationText(sec),
    analysisSource: transcript ? '자막 분석' : '메타데이터 분석',
    summary: `${hookType} 후킹으로 시작해 ${transcript ? '자막에서 확인된 메시지' : '제목·설명의 핵심 효용'}를 전달하고 ${ctas.length ? `${ctas.join('·')} 행동을 유도` : '핵심 메시지로 마무리'}하는 영상입니다.`,
    transcriptExcerpt: transcript ? `${transcript.slice(0, 260)}${transcript.length > 260 ? '…' : ''}` : '',
    hook: { type: hookType, quote: opener.length > 110 ? `${opener.slice(0, 107)}…` : opener, insight: question ? '시청자에게 직접 질문해 답을 기다리게 합니다.' : number ? '구체적인 숫자로 기대치와 신뢰도를 높입니다.' : '가장 중요한 효용을 앞에 배치해 이탈을 줄입니다.' },
    keywords: keywords(source),
    cta: { types: ctas, text: lines.at(-1) || (ctas.length ? '설명에서 행동 유도 표현이 확인됩니다.' : '명시적인 CTA는 확인되지 않았습니다.'), strength: ctas.length > 1 ? '강함' : ctas.length === 1 ? '보통' : '약함' },
    structure: [
      { label: 'Hook', range: `0–${Math.min(3, sec)}초`, detail: `${hookType}으로 시청을 유도` },
      { label: '전개', range: `${Math.min(3, sec)}–${Math.round(sec * .7)}초`, detail: transcript ? '문제·특징을 설명하고 핵심 정보를 전달' : '제목과 설명을 중심으로 상품 가치 전달' },
      { label: 'CTA', range: `${Math.round(sec * .7)}–${sec}초`, detail: ctas.length ? `${ctas.join('·')} CTA로 행동 유도` : '핵심 메시지 요약으로 마무리' }
    ]
  }
}

function summarize(analyses) {
  const hookCounts = new Map(), ctaCounts = new Map()
  analyses.forEach(a => {
    hookCounts.set(a.hook.type, (hookCounts.get(a.hook.type) || 0) + 1)
    a.cta.types.forEach(c => ctaCounts.set(c, (ctaCounts.get(c) || 0) + 1))
  })
  const commonHooks = [...hookCounts.entries()].sort((a,b) => b[1]-a[1]).map(([name,count]) => ({ name, count }))
  const commonCtas = [...ctaCounts.entries()].sort((a,b) => b[1]-a[1]).map(([name,count]) => ({ name, count }))
  const commonKeywords = keywords(analyses.map(a => `${a.title} ${a.description} ${a.keywords.join(' ')}`).join(' '), 10)
  const avgDuration = Math.round(analyses.reduce((sum,a) => sum + a.durationSeconds, 0) / analyses.length)
  return { commonHooks, commonCtas, commonKeywords, avgDuration, captionCount: analyses.filter(a => a.analysisSource === '자막 분석').length }
}

export async function POST(req) {
  try {
    const { videoIds } = await req.json()
    const ids = [...new Set((videoIds || []).filter(id => /^[\w-]{11}$/.test(id)))].slice(0, 6)
    if (!ids.length) return Response.json({ error: '분석할 영상을 선택하세요.' }, { status: 400 })
    const apiKey = process.env.YOUTUBE_API_KEY
    if (!apiKey) return Response.json({ error: 'YOUTUBE_API_KEY가 설정되지 않았습니다.' }, { status: 500 })
    const url = new URL('https://www.googleapis.com/youtube/v3/videos')
    url.search = new URLSearchParams({ part: 'snippet,statistics,contentDetails', id: ids.join(','), key: apiKey }).toString()
    const res = await fetch(url, { cache: 'no-store' })
    const data = await res.json()
    if (!res.ok) return Response.json({ error: data?.error?.message || '영상 정보를 불러오지 못했습니다.' }, { status: res.status })
    const videos = data.items || []
    if (!videos.length) return Response.json({ error: '분석 가능한 영상을 찾지 못했습니다.' }, { status: 404 })
    const transcripts = await Promise.all(videos.map(v => getPublicTranscript(v.id)))
    const analyses = videos.map((v, i) => analyze(v, transcripts[i]))
    return Response.json({ analyses, summary: summarize(analyses) })
  } catch (error) { return Response.json({ error: error.message || '분석 중 오류가 발생했습니다.' }, { status: 500 }) }
}
