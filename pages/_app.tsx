import type { AppProps } from "next/app";
import localFont from "next/font/local";
import "../styles/tokyo.css";
import Portfolio from "../components/Portfolio";
const inter = localFont({
  src: "../node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2",
  weight: "100 900",
});
const space = localFont({
  src: "../node_modules/@fontsource-variable/space-grotesk/files/space-grotesk-latin-wght-normal.woff2",
  weight: "300 700",
});
export default function App({ Component, pageProps }: AppProps) {
  return (
    <div
      className={inter.className}
      style={{ "--display": space.style.fontFamily } as React.CSSProperties}
    >
      {pageProps.page ? (
        <Portfolio page={pageProps.page} />
      ) : (
        <Component {...pageProps} />
      )}
    </div>
  );
}
