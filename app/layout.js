import './globals.css'
import './analysis.css'
import './summary.css'

export const metadata = {
  title: 'SHORTORY — YouTube Shorts Finder',
  description: 'Find real YouTube reference videos for shopping shorts'
}

export default function RootLayout({ children }) {
  return <html lang="ko"><body>{children}</body></html>
}
