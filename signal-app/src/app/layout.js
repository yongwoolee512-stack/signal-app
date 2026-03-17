import "./globals.css";

export const metadata = {
  title: "시그널 — AI 관계 분석",
  description: "카톡 대화로 관계의 온도를 읽어드립니다",
};

export default function RootLayout({ children }) {
  return (
    <html lang="ko">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@300;400;500;600;700;800;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-gray-50 text-gray-900 min-h-screen">
        <div className="max-w-lg mx-auto px-4">{children}</div>
      </body>
    </html>
  );
}
