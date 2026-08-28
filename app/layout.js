import './globals.css'

export const metadata = {
  title: 'SHORTORY — AI Shopping Shorts',
  description: 'Shopping shorts reference discovery and creation workspace'
}

export default function RootLayout({ children }) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  )
}
