"use client";

import { useEffect, useMemo, useState } from "react";

const BOOKMARKS_KEY = "quran-reader-bookmarks-v1";

export default function QuranReader() {
  const [surahs, setSurahs] = useState([]);
  const [query, setQuery] = useState("");
  const [selectedNumber, setSelectedNumber] = useState(1);
  const [content, setContent] = useState(null);
  const [loadingList, setLoadingList] = useState(true);
  const [loadingSurah, setLoadingSurah] = useState(true);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);
  const [bookmarks, setBookmarks] = useState([]);
  const [pendingReference, setPendingReference] = useState("");

  useEffect(() => {
    try {
      const stored = JSON.parse(window.localStorage.getItem(BOOKMARKS_KEY) || "[]");
      if (Array.isArray(stored)) setBookmarks(stored);
    } catch {
      setBookmarks([]);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/surahs")
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || "Could not load the surah list.");
        return result;
      })
      .then((result) => {
        if (active) setSurahs(result);
      })
      .catch((cause) => {
        if (active) setError(cause.message || "Could not load the surah list.");
      })
      .finally(() => {
        if (active) setLoadingList(false);
      });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    let active = true;
    setLoadingSurah(true);
    setError("");
    fetch(`/api/surah/${selectedNumber}?r=${reload}`)
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || "Could not load this surah.");
        return result;
      })
      .then((result) => {
        if (active) setContent(result);
      })
      .catch((cause) => {
        if (active) {
          setContent(null);
          setError(cause.message || "Could not load this surah.");
        }
      })
      .finally(() => {
        if (active) setLoadingSurah(false);
      });
    return () => { active = false; };
  }, [selectedNumber, reload]);

  const visibleSurahs = useMemo(() => {
    const term = query.trim().toLocaleLowerCase();
    if (!term) return surahs;
    return surahs.filter((surah) =>
      `${surah.number} ${surah.englishName} ${surah.englishNameTranslation} ${surah.name}`
        .toLocaleLowerCase()
        .includes(term),
    );
  }, [query, surahs]);

  const surah = surahs.find((item) => item.number === selectedNumber);
  const arabicAyahs = content?.arabic?.ayahs || [];
  const translatedAyahs = content?.translation?.ayahs || [];
  const bookmarkedAyahs = useMemo(() => bookmarks.map((reference) => {
    const [surahNumber, ayahNumber] = reference.split(":").map(Number);
    return {
      reference,
      surahNumber,
      ayahNumber,
      surah: surahs.find((item) => item.number === surahNumber),
    };
  }).filter((item) => item.surah), [bookmarks, surahs]);

  useEffect(() => {
    if (!pendingReference || loadingSurah || content?.arabic?.number !== selectedNumber) return;
    const [surahNumber] = pendingReference.split(":").map(Number);
    if (surahNumber !== selectedNumber) return;
    const elementId = `ayah-${pendingReference.replace(":", "-")}`;
    requestAnimationFrame(() => document.getElementById(elementId)?.scrollIntoView({ behavior: "smooth", block: "center" }));
    setPendingReference("");
  }, [content, loadingSurah, pendingReference, selectedNumber]);

  function toggleBookmark(ayahNumber) {
    const reference = `${selectedNumber}:${ayahNumber}`;
    setBookmarks((current) => {
      const next = current.includes(reference)
        ? current.filter((item) => item !== reference)
        : [...current, reference];
      window.localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(next));
      return next;
    });
  }

  function selectSurah(number) {
    setSelectedNumber(number);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function openBookmark(reference, surahNumber) {
    setPendingReference(reference);
    setSelectedNumber(surahNumber);
  }

  return (
    <main className="reader-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="Quran Reader home">
          <span className="brand-mark" aria-hidden="true">۞</span>
          <span>QURAN <i>READER</i></span>
        </a>
        <div className="topbar-note"><span className="live-dot" /> Arabic text and English translation</div>
        <a className="saved-link" href="#bookmarks">Saved verses <b>{bookmarks.length}</b></a>
      </header>

      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">A quiet place to read</p>
          <h1>Return to the words<br /><em>that steady the heart.</em></h1>
          <p className="hero-description">Browse all 114 surahs, read Arabic alongside an English translation, and save verses on this device.</p>
        </div>
        <div className="hero-art" aria-hidden="true">
          <span className="orbit orbit-one" /><span className="orbit orbit-two" />
          <span className="hero-star">۞</span>
          <span className="hero-arabic">ٱلْقُرْآنُ ٱلْكَرِيمُ</span>
          <span className="hero-caption">THE NOBLE QURAN</span>
        </div>
      </section>

      <div className="reader-layout">
        <aside className="surah-panel" aria-label="Surah selector">
          <div className="panel-heading">
            <div><p className="eyebrow">The chapters</p><h2>Surahs <span>{surahs.length || "114"}</span></h2></div>
            <span className="arabic-small" lang="ar">السور</span>
          </div>
          <label className="search-box">
            <span aria-hidden="true">⌕</span>
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Find a surah" aria-label="Find a surah" />
            <kbd>/</kbd>
          </label>
          {loadingList ? <p className="panel-message">Loading surahs…</p> : null}
          {!loadingList && visibleSurahs.length === 0 ? <p className="panel-message">No surahs match that search.</p> : null}
          <nav className="surah-list">
            {visibleSurahs.map((item) => (
              <button
                className={`surah-item${item.number === selectedNumber ? " is-active" : ""}`}
                key={item.number}
                onClick={() => selectSurah(item.number)}
                aria-current={item.number === selectedNumber ? "page" : undefined}
              >
                <span className="surah-number">{String(item.number).padStart(3, "0")}</span>
                <span className="surah-names"><strong>{item.englishName}</strong><small>{item.englishNameTranslation} · {item.numberOfAyahs} ayahs</small></span>
                <span className="surah-arabic" lang="ar" dir="rtl">{item.name}</span>
              </button>
            ))}
          </nav>
          <section className="bookmark-panel" id="bookmarks" aria-label="Saved verses">
            <div className="bookmark-heading"><span className="eyebrow">On this device</span><strong>Saved verses</strong></div>
            {bookmarkedAyahs.length ? bookmarkedAyahs.map((item) => (
              <button className="bookmark-item" key={item.reference} onClick={() => openBookmark(item.reference, item.surahNumber)}>
                <span>{item.surah.englishName} {item.surahNumber}:{item.ayahNumber}</span><span aria-hidden="true">↗</span>
              </button>
            )) : <p className="bookmark-empty">Save an ayah with the ◇ button and it will appear here.</p>}
          </section>
        </aside>

        <section className="reading-panel" aria-label="Quran text">
          <div className="reading-toolbar">
            <div><span className="eyebrow">Currently reading</span><span className="reading-mode">Arabic + translation</span></div>
            <div className="toolbar-actions">
              <button className="icon-button" onClick={() => selectSurah(Math.max(1, selectedNumber - 1))} disabled={selectedNumber <= 1} aria-label="Previous surah">←</button>
              <button className="icon-button" onClick={() => selectSurah(Math.min(114, selectedNumber + 1))} disabled={selectedNumber >= 114} aria-label="Next surah">→</button>
            </div>
          </div>

          {surah ? (
            <div className="surah-title-card">
              <div className="surah-title-meta"><span>Surah {String(surah.number).padStart(3, "0")}</span><span>{surah.revelationType} · {surah.numberOfAyahs} ayahs</span></div>
              <div className="surah-title-line"><div><h2>{surah.englishName}</h2><p>{surah.englishNameTranslation}</p></div><div className="surah-title-arabic" lang="ar" dir="rtl">{surah.name}</div></div>
            </div>
          ) : null}

          {error ? <div className="notice error-notice" role="alert"><p>{error}</p><button onClick={() => setReload((value) => value + 1)}>Try again</button></div> : null}
          {loadingSurah ? <div className="loading-state"><span className="spinner" />Loading verses…</div> : null}

          {!loadingSurah && content ? (
            <div className="ayah-list">
              {arabicAyahs.map((ayah, index) => {
                const translation = translatedAyahs[index];
                const reference = `${selectedNumber}:${ayah.numberInSurah}`;
                const saved = bookmarks.includes(reference);
                return (
                  <article className="ayah-card" id={`ayah-${selectedNumber}-${ayah.numberInSurah}`} key={ayah.number}>
                    <div className="ayah-card-head"><span className="ayah-index">{String(ayah.numberInSurah).padStart(3, "0")}</span><span className="ayah-rule" /><button className={`bookmark-button${saved ? " saved" : ""}`} onClick={() => toggleBookmark(ayah.numberInSurah)} aria-label={saved ? "Remove saved verse" : "Save verse"} title={saved ? "Remove saved verse" : "Save verse"}>{saved ? "◆" : "◇"}</button></div>
                    <p className="ayah-arabic" lang="ar" dir="rtl">{ayah.text}</p>
                    <p className="ayah-translation">{translation?.text || "Translation unavailable."}</p>
                    <div className="ayah-footer"><span>{surah?.englishName} {surah?.number}:{ayah.numberInSurah}</span><span>{content.translation?.edition?.englishName || "English translation"}</span></div>
                  </article>
                );
              })}
            </div>
          ) : null}

          {!loadingSurah && !error && !content ? <div className="empty-state">Select a surah to begin reading.</div> : null}
        </section>
      </div>

      <footer className="page-footer">
        <span>Quran text and translation provided by <a href="https://alquran.cloud/" target="_blank" rel="noreferrer">AlQuran Cloud</a>.</span>
        <span>Saved verses stay in this browser.</span>
      </footer>
    </main>
  );
}
