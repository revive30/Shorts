export const dynamic = 'force-dynamic'

function isoDurationToSeconds(iso='PT0S') {
  const m = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/)
  if (!m) return 0
  return (Number(m[1]||0)*3600) + (Number(m[2]||0)*60) + Number(m[3]||0)
}

function formatDuration(sec) {
  const m = Math.floor(sec/60)
  const s = sec%60
  return `${m}:${String(s).padStart(2,'0')}`
}

function formatViews(n=0) {
  const v = Number(n || 0)
  if (v >= 100000000) return `${(v/100000000).toFixed(1)}억`
  if (v >= 10000) return `${Math.round(v/10000)}만`
  if (v >= 1000) return `${Math.round(v/1000)}천`
  return String(v)
}

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url)
    const q = searchParams.get('q')?.trim()
    if (!q) return Response.json({ error: '검색어를 입력하세요.' }, { status: 400 })

    const apiKey = process.env.YOUTUBE_API_KEY
    if (!apiKey) return Response.json(
      { error: 'YOUTUBE_API_KEY가 설정되지 않았습니다.' },
      { status: 500 }
    )

    const searchUrl = new URL('https://www.googleapis.com/youtube/v3/search')
    searchUrl.search = new URLSearchParams({
      part: 'snippet',
      type: 'video',
      maxResults: '18',
      q: `${q} shorts`,
      videoDuration: 'short',
      order: 'viewCount',
      safeSearch: 'moderate',
      key: apiKey
    }).toString()

    const searchRes = await fetch(searchUrl, { cache: 'no-store' })
    const searchData = await searchRes.json()
    if (!searchRes.ok) {
      return Response.json({ error: searchData?.error?.message || 'YouTube 검색 실패' }, { status: searchRes.status })
    }

    const ids = (searchData.items || []).map(x => x.id?.videoId).filter(Boolean)
    if (!ids.length) return Response.json({ items: [] })

    const videosUrl = new URL('https://www.googleapis.com/youtube/v3/videos')
    videosUrl.search = new URLSearchParams({
      part: 'snippet,statistics,contentDetails',
      id: ids.join(','),
      key: apiKey
    }).toString()

    const videoRes = await fetch(videosUrl, { cache: 'no-store' })
    const videoData = await videoRes.json()
    if (!videoRes.ok) {
      return Response.json({ error: videoData?.error?.message || 'YouTube 상세 조회 실패' }, { status: videoRes.status })
    }

    const byId = new Map((videoData.items || []).map(v => [v.id, v]))
    const items = ids.map(id => byId.get(id)).filter(Boolean).map(v => {
      const seconds = isoDurationToSeconds(v.contentDetails?.duration)
      return {
        id: v.id,
        title: v.snippet?.title || '',
        description: v.snippet?.description || '',
        channel: v.snippet?.channelTitle || '',
        thumbnail: v.snippet?.thumbnails?.high?.url || v.snippet?.thumbnails?.medium?.url || '',
        views: Number(v.statistics?.viewCount || 0),
        viewsText: formatViews(v.statistics?.viewCount),
        durationSeconds: seconds,
        durationText: formatDuration(seconds),
        url: `https://www.youtube.com/watch?v=${v.id}`,
        embedUrl: `https://www.youtube.com/embed/${v.id}`
      }
    }).filter(v => v.durationSeconds > 0 && v.durationSeconds <= 180)

    return Response.json({ items })
  } catch (e) {
    return Response.json({ error: e.message || '알 수 없는 오류' }, { status: 500 })
  }
}
