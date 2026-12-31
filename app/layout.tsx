import "@fontsource-variable/inter";
import "@fontsource-variable/space-grotesk";
import "@fontsource-variable/jetbrains-mono";
import "@fontsource/barlow-condensed/latin-800.css";
import "./style.css";
import "./experience.css";
export const metadata = {
  metadataBase: new URL(process.env.SITE_URL || "http://localhost:3000"),
  title: "Nowshad Ahmad | Web & Mobile App Developer",
  description:
    "Explore Nowshad Ahmad’s websites, mobile interfaces and interactive development projects.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
