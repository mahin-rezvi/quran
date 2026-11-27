# Quran Reader

A Next.js Quran reader with a searchable surah list, Arabic text beside an English translation, and browser-local verse bookmarks. It reads Quran text through the public AlQuran Cloud API; the API requires no key. The app keeps the returned text unchanged and credits AlQuran Cloud in the interface.

## Run locally

```bash
npm ci
npm run dev
```

Open <http://localhost:3000>.

## Deploy

Import the repository into Vercel and use the default Next.js build settings. No environment variables are required. The Quran endpoints are cached for one day.

## Quran text source

- API reference: <https://alquran.cloud/api>
- Terms: <https://alquran.cloud/terms-and-conditions>
