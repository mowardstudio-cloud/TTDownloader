"use client";

import { useState, useRef } from "react";
import Image from "next/image";

interface VideoData {
  title: string;
  thumbnail: string;
  author: string;
  duration: string;
  downloadUrl: string;
  downloadUrlWatermark?: string;
}

function TikTokIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.27 6.27 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.33-6.34V8.69a8.18 8.18 0 0 0 4.78 1.52V6.76a4.85 4.85 0 0 1-1.01-.07z" />
    </svg>
  );
}

function DownloadIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="w-4 h-4"
    >
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" y1="15" x2="12" y2="3" />
    </svg>
  );
}

function LinkIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="w-4 h-4"
    >
      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
      <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
    </svg>
  );
}

function SpinnerIcon() {
  return (
    <svg
      className="animate-spin w-5 h-5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
    >
      <circle cx="12" cy="12" r="10" strokeOpacity={0.2} />
      <path d="M12 2a10 10 0 0 1 10 10" strokeLinecap="round" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="w-4 h-4"
    >
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="w-4 h-4"
    >
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

function VideoSkeleton() {
  return (
    <div className="w-full rounded-2xl overflow-hidden p-5" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)" }}>
      <div className="flex gap-4">
        <div className="w-28 h-40 rounded-xl flex-shrink-0" style={{ background: "rgba(255,255,255,0.06)", animation: "pulse 2s infinite" }} />
        <div className="flex-1 flex flex-col gap-3 pt-1">
          <div className="h-4 rounded-lg w-full" style={{ background: "rgba(255,255,255,0.06)", animation: "pulse 2s infinite" }} />
          <div className="h-4 rounded-lg w-3/4" style={{ background: "rgba(255,255,255,0.06)", animation: "pulse 2s infinite" }} />
          <div className="h-3 rounded-lg w-1/3 mt-1" style={{ background: "rgba(255,255,255,0.04)", animation: "pulse 2s infinite" }} />
          <div className="mt-auto flex gap-2">
            <div className="h-10 rounded-xl flex-1" style={{ background: "rgba(255,255,255,0.06)", animation: "pulse 2s infinite" }} />
            <div className="h-10 rounded-xl w-24" style={{ background: "rgba(255,255,255,0.04)", animation: "pulse 2s infinite" }} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [videoData, setVideoData] = useState<VideoData | null>(null);
  const [error, setError] = useState("");
  const [downloading, setDownloading] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim() || loading) return;

    setLoading(true);
    setError("");
    setVideoData(null);

    try {
      const res = await fetch("/api/download", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: url.trim() }),
      });

      const data = await res.json();

      if (!res.ok || data.error) {
        setError(data.error || "Failed to fetch video. Please try again.");
      } else {
        setVideoData(data.data);
      }
    } catch {
      setError("Network error. Please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (downloadUrl: string, type: "hd" | "wm") => {
    if (!downloadUrl) return;
    setDownloading(type);

    try {
      const response = await fetch(downloadUrl);
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = blobUrl;
      a.download = `tiksave_${type === "hd" ? "no_watermark" : "watermark"}_${Date.now()}.mp4`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(blobUrl);
    } catch {
      window.open(downloadUrl, "_blank");
    } finally {
      setDownloading(null);
    }
  };

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      setUrl(text);
      inputRef.current?.focus();
    } catch {
      inputRef.current?.focus();
    }
  };

  const handleClear = () => {
    setUrl("");
    setVideoData(null);
    setError("");
    inputRef.current?.focus();
  };

  const handleCopyUrl = async (downloadUrl: string) => {
    try {
      await navigator.clipboard.writeText(downloadUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <main className="min-h-screen flex flex-col" style={{ background: "#0c0c0f" }}>
      {/* Ambient background */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div
          className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] rounded-full opacity-20"
          style={{
            background: "radial-gradient(ellipse at center, #7c3aed 0%, #ec4899 40%, transparent 70%)",
            filter: "blur(80px)",
          }}
        />
        <div
          className="absolute bottom-0 right-0 w-[400px] h-[400px] rounded-full opacity-10"
          style={{
            background: "radial-gradient(ellipse at center, #0ea5e9 0%, transparent 70%)",
            filter: "blur(60px)",
          }}
        />
      </div>

      {/* Header */}
      <header className="relative z-10 flex items-center justify-between px-6 py-5 md:px-10">
        <div className="flex items-center gap-2.5">
          <div
            className="w-8 h-8 rounded-xl flex items-center justify-center text-white"
            style={{ background: "linear-gradient(135deg, #7c3aed, #ec4899)" }}
          >
            <TikTokIcon />
          </div>
          <span className="font-semibold text-white text-sm tracking-tight">
            TikSave
          </span>
        </div>
        <nav className="flex items-center gap-1">
          <a
            href="#how-it-works"
            className="px-3 py-1.5 text-xs text-white/40 hover:text-white/70 transition-colors rounded-lg hover:bg-white/5"
          >
            How it works
          </a>
          <a
            href="#faq"
            className="px-3 py-1.5 text-xs text-white/40 hover:text-white/70 transition-colors rounded-lg hover:bg-white/5"
          >
            FAQ
          </a>
        </nav>
      </header>

      {/* Hero */}
      <section className="relative z-10 flex-1 flex flex-col items-center justify-start px-4 pt-14 pb-20 md:pt-20">
        <div className="w-full max-w-2xl">
          {/* Badge */}
          <div className="flex justify-center mb-6">
            <div
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-medium"
              style={{
                background: "rgba(124, 58, 237, 0.1)",
                border: "1px solid rgba(124, 58, 237, 0.2)",
                color: "#a855f7",
              }}
            >
              <span
                className="w-1.5 h-1.5 rounded-full bg-current"
                style={{ animation: "pulse 2s infinite" }}
              />
              Free &middot; No Watermark &middot; HD Quality
            </div>
          </div>

          {/* Title */}
          <h1 className="text-center text-4xl md:text-5xl font-bold tracking-tight mb-4 leading-[1.1]">
            <span className="text-white">Download TikTok</span>
            <br />
            <span className="gradient-text">without watermark</span>
          </h1>

          <p className="text-center text-white/40 text-sm md:text-base mb-10 leading-relaxed">
            Paste any TikTok link below and download in HD quality,
            <br className="hidden sm:block" /> completely free — no sign-up required.
          </p>

          {/* Input Form */}
          <form onSubmit={handleSubmit} className="w-full">
            <div
              className="relative flex items-center rounded-2xl p-1.5 transition-all duration-300"
              style={{
                background: "rgba(255,255,255,0.04)",
                border: "1px solid rgba(255,255,255,0.08)",
              }}
            >
              <div className="pl-3 pr-2 text-white/20">
                <LinkIcon />
              </div>
              <input
                ref={inputRef}
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="Paste TikTok URL here..."
                className="flex-1 bg-transparent text-white text-sm placeholder-white/20 outline-none py-3 px-1 min-w-0"
                disabled={loading}
              />
              {url && (
                <button
                  type="button"
                  onClick={handleClear}
                  className="p-2 text-white/20 hover:text-white/50 transition-colors rounded-lg"
                >
                  <CloseIcon />
                </button>
              )}
              {!url && (
                <button
                  type="button"
                  onClick={handlePaste}
                  className="mr-1 px-3 py-1.5 text-xs font-medium rounded-xl transition-all duration-200"
                  style={{ color: "#a855f7", background: "rgba(124, 58, 237, 0.1)" }}
                >
                  Paste
                </button>
              )}
              <button
                type="submit"
                disabled={!url.trim() || loading}
                className="ml-1 px-5 py-3 rounded-xl text-sm font-semibold text-white transition-all duration-200 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                style={{
                  background:
                    url.trim() && !loading
                      ? "linear-gradient(135deg, #7c3aed, #ec4899)"
                      : "rgba(124, 58, 237, 0.3)",
                }}
              >
                {loading ? (
                  <>
                    <SpinnerIcon />
                    <span>Fetching</span>
                  </>
                ) : (
                  <>
                    <DownloadIcon />
                    <span>Download</span>
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Error */}
          {error && (
            <div
              className="mt-4 px-4 py-3 rounded-xl text-sm flex items-start gap-2.5 animate-fade-in-up"
              style={{
                background: "rgba(239, 68, 68, 0.08)",
                border: "1px solid rgba(239, 68, 68, 0.15)",
                color: "#f87171",
              }}
            >
              <span className="mt-0.5 flex-shrink-0">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-4 h-4">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="8" x2="12" y2="12" />
                  <line x1="12" y1="16" x2="12.01" y2="16" />
                </svg>
              </span>
              {error}
            </div>
          )}

          {/* Loading skeleton */}
          {loading && (
            <div className="mt-6 animate-fade-in-up">
              <VideoSkeleton />
            </div>
          )}

          {/* Video Result */}
          {videoData && !loading && (
            <div
              className="mt-6 rounded-2xl overflow-hidden animate-fade-in-up"
              style={{
                background: "rgba(255,255,255,0.03)",
                border: "1px solid rgba(255,255,255,0.07)",
              }}
            >
              <div className="p-5 flex gap-4">
                {/* Thumbnail */}
                {videoData.thumbnail ? (
                  <div className="w-28 h-40 rounded-xl overflow-hidden flex-shrink-0 relative" style={{ background: "rgba(255,255,255,0.05)" }}>
                    <Image
                      src={videoData.thumbnail}
                      alt="Video thumbnail"
                      fill
                      className="object-cover"
                      unoptimized
                    />
                    {videoData.duration && (
                      <div
                        className="absolute bottom-2 right-2 text-white text-xs font-medium px-1.5 py-0.5 rounded-md"
                        style={{ background: "rgba(0,0,0,0.7)" }}
                      >
                        {videoData.duration}
                      </div>
                    )}
                  </div>
                ) : (
                  <div
                    className="w-28 h-40 rounded-xl flex items-center justify-center flex-shrink-0 text-white/20"
                    style={{ background: "rgba(255,255,255,0.05)" }}
                  >
                    <TikTokIcon />
                  </div>
                )}

                {/* Info */}
                <div className="flex-1 flex flex-col min-w-0">
                  <p className="text-white text-sm font-medium leading-snug line-clamp-2 mb-1">
                    {videoData.title}
                  </p>
                  <p className="text-white/30 text-xs mb-auto">
                    @{videoData.author}
                  </p>

                  {/* Download buttons */}
                  <div className="flex flex-col gap-2 mt-4">
                    <button
                      onClick={() => handleDownload(videoData.downloadUrl, "hd")}
                      disabled={downloading !== null}
                      className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold text-white transition-all duration-200 disabled:opacity-60 cursor-pointer"
                      style={{ background: "linear-gradient(135deg, #7c3aed, #ec4899)" }}
                    >
                      {downloading === "hd" ? (
                        <>
                          <SpinnerIcon />
                          <span>Downloading...</span>
                        </>
                      ) : (
                        <>
                          <DownloadIcon />
                          <span>Download HD (No Watermark)</span>
                        </>
                      )}
                    </button>

                    {videoData.downloadUrlWatermark && (
                      <button
                        onClick={() => handleDownload(videoData.downloadUrlWatermark!, "wm")}
                        disabled={downloading !== null}
                        className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 disabled:opacity-60 cursor-pointer"
                        style={{
                          background: "rgba(255,255,255,0.04)",
                          border: "1px solid rgba(255,255,255,0.08)",
                          color: "rgba(255,255,255,0.5)",
                        }}
                      >
                        {downloading === "wm" ? (
                          <>
                            <SpinnerIcon />
                            <span>Downloading...</span>
                          </>
                        ) : (
                          <>
                            <DownloadIcon />
                            <span>Download with Watermark</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>

                  {/* Copy link */}
                  <button
                    onClick={() => handleCopyUrl(videoData.downloadUrl)}
                    className="mt-2 flex items-center justify-center gap-1.5 text-xs transition-colors cursor-pointer"
                    style={{ color: copied ? "#10b981" : "rgba(255,255,255,0.2)" }}
                  >
                    {copied ? (
                      <>
                        <CheckIcon />
                        <span>Link copied!</span>
                      </>
                    ) : (
                      <>
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-3 h-3">
                          <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                          <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                        </svg>
                        <span>Copy download link</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="relative z-10 px-4 pb-20">
        <div className="max-w-2xl mx-auto">
          <h2 className="text-center text-lg font-semibold text-white/70 mb-8">
            How it works
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              {
                step: "01",
                title: "Copy the link",
                desc: "Open TikTok and copy the share link of any video.",
              },
              {
                step: "02",
                title: "Paste & fetch",
                desc: "Paste the URL in the input above and hit Download.",
              },
              {
                step: "03",
                title: "Save to device",
                desc: "Download in HD quality without any watermark.",
              },
            ].map((item) => (
              <div
                key={item.step}
                className="rounded-2xl p-5"
                style={{
                  background: "rgba(255,255,255,0.02)",
                  border: "1px solid rgba(255,255,255,0.05)",
                }}
              >
                <div className="text-xs font-bold mb-3" style={{ color: "#7c3aed" }}>
                  {item.step}
                </div>
                <p className="text-white text-sm font-medium mb-1.5">{item.title}</p>
                <p className="text-white/30 text-xs leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="relative z-10 px-4 pb-20">
        <div className="max-w-2xl mx-auto">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { icon: "⚡", label: "Lightning Fast" },
              { icon: "🎯", label: "No Watermark" },
              { icon: "🆓", label: "Always Free" },
              { icon: "📱", label: "All Devices" },
            ].map((f) => (
              <div
                key={f.label}
                className="flex flex-col items-center gap-2 py-5 px-3 rounded-2xl"
                style={{
                  background: "rgba(255,255,255,0.02)",
                  border: "1px solid rgba(255,255,255,0.05)",
                }}
              >
                <span className="text-2xl">{f.icon}</span>
                <span className="text-white/40 text-xs font-medium text-center">{f.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="relative z-10 px-4 pb-20">
        <div className="max-w-2xl mx-auto">
          <h2 className="text-center text-lg font-semibold text-white/70 mb-8">FAQ</h2>
          <div className="flex flex-col gap-3">
            {[
              {
                q: "Is it free to use?",
                a: "Yes, TikSave is completely free with no limits on downloads.",
              },
              {
                q: "Does the downloaded video have watermarks?",
                a: "No! The \"HD (No Watermark)\" option removes TikTok's watermark entirely.",
              },
              {
                q: "What video quality is available?",
                a: "We provide the highest available quality, which is usually 1080p HD.",
              },
              {
                q: "Do I need to create an account?",
                a: "No sign-up or account required. Just paste the link and download.",
              },
            ].map((item, i) => (
              <div
                key={i}
                className="px-5 py-4 rounded-2xl"
                style={{
                  background: "rgba(255,255,255,0.02)",
                  border: "1px solid rgba(255,255,255,0.05)",
                }}
              >
                <p className="text-white/80 text-sm font-medium mb-1.5">{item.q}</p>
                <p className="text-white/30 text-sm leading-relaxed">{item.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 px-6 py-8" style={{ borderTop: "1px solid rgba(255,255,255,0.05)" }}>
        <div className="max-w-2xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div
              className="w-6 h-6 rounded-lg flex items-center justify-center text-white"
              style={{ background: "linear-gradient(135deg, #7c3aed, #ec4899)" }}
            >
              <TikTokIcon />
            </div>
            <span className="text-white/30 text-xs">TikSave</span>
          </div>
          <p className="text-white/20 text-xs text-center">
            For personal use only. Respect content creators&apos; rights.
          </p>
          <p className="text-white/15 text-xs">
            &copy; {new Date().getFullYear()} TikSave
          </p>
        </div>
      </footer>
    </main>
  );
}
