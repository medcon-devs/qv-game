// src/pages/_document.tsx
import Document, { Html, Head, Main, NextScript } from "next/document";

export default class MyDocument extends Document {
  render() {
    return (
      <Html>
        <Head>
          {/* PWA manifest + theme */}
          <link rel="manifest" href="/manifest.json" />
          <meta name="theme-color" content="#000000" />

          {/* Modern hint for Android/Chrome */}
          <meta name="mobile-web-app-capable" content="yes" />

          {/* Keep for iOS (still used by Safari) */}
          <meta name="apple-mobile-web-app-capable" content="yes" />
          <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
      
          {/* Full-viewport, no zoom */}
          <meta
            name="viewport"
            content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover"
          />

          {/* Optional: Roboto for MUI */}
          {/* <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Roboto:wght@300;400;500;700&display=swap" /> */}
        </Head>
        <body>
          <Main />
          <NextScript />
        </body>
      </Html>
    );
  }
}
