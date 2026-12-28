"use client";

/** Kök layout-un özü xəta verəndə işləyir, ona görə heç bir ortaq komponentə bağlı deyil. */
export default function GlobalError() {
  return (
    <html lang="az">
      <body
        style={{
          background: "#060a14",
          color: "#eef3ff",
          fontFamily: "system-ui, sans-serif",
          display: "grid",
          placeContent: "center",
          minHeight: "100vh",
          textAlign: "center",
          margin: 0,
        }}
      >
        <h1>Sayt müvəqqəti işləmir</h1>
        <p>Bir neçə dəqiqə sonra yenidən yoxlayın.</p>
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- tam yenilənmə lazımdır */}
        <a href="/" style={{ color: "#6ba3ff" }}>
          Ana səhifə
        </a>
      </body>
    </html>
  );
}
