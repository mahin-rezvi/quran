import "./globals.css";

export const metadata = {
  title: "Quran Reader",
  description: "Read the Quran by surah, with Arabic text and an English translation.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
