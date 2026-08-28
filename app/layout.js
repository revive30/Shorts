import './globals.css'

export const metadata = {
  title: 'Shortory — AI Shopping Shorts',
  description: 'AI shopping shorts creation workspace'
}

export default function RootLayout({ children }) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  )
}
