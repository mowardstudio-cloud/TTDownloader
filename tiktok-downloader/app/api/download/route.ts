import { NextRequest, NextResponse } from "next/server";
import axios from "axios";

interface VideoInfo {
  title: string;
  thumbnail: string;
  author: string;
  duration: string;
  downloadUrl: string;
  downloadUrlWatermark?: string;
}

async function fetchTikTokVideo(url: string): Promise<VideoInfo> {
  // Use Tikwm API (free, no watermark)
  const apiUrl = `https://www.tikwm.com/api/?url=${encodeURIComponent(url)}&hd=1`;

  const response = await axios.get(apiUrl, {
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
      Accept: "application/json",
    },
    timeout: 15000,
  });

  const data = response.data;

  if (!data || data.code !== 0) {
    throw new Error(data?.msg || "Failed to fetch video info");
  }

  const video = data.data;

  const formatDuration = (seconds: number): string => {
    if (!seconds) return "Unknown";
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return m > 0 ? `${m}:${s.toString().padStart(2, "0")}` : `0:${s.toString().padStart(2, "0")}`;
  };

  return {
    title: video.title || "TikTok Video",
    thumbnail: video.cover || video.origin_cover || "",
    author: video.author?.nickname || video.author?.unique_id || "Unknown",
    duration: formatDuration(video.duration),
    downloadUrl: video.hdplay || video.play || "",
    downloadUrlWatermark: video.wmplay || "",
  };
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { url } = body;

    if (!url || typeof url !== "string") {
      return NextResponse.json({ error: "URL is required" }, { status: 400 });
    }

    const trimmedUrl = url.trim();

    // Validate TikTok URL
    const tiktokRegex =
      /^https?:\/\/(www\.)?(tiktok\.com|vm\.tiktok\.com|vt\.tiktok\.com)(\/.*)?$/i;
    if (!tiktokRegex.test(trimmedUrl)) {
      return NextResponse.json(
        { error: "Please enter a valid TikTok URL" },
        { status: 400 }
      );
    }

    const videoInfo = await fetchTikTokVideo(trimmedUrl);

    if (!videoInfo.downloadUrl) {
      return NextResponse.json(
        { error: "Could not extract download link. Please try again." },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, data: videoInfo });
  } catch (error) {
    console.error("Download error:", error);

    if (axios.isAxiosError(error)) {
      if (error.code === "ECONNABORTED") {
        return NextResponse.json(
          { error: "Request timed out. Please try again." },
          { status: 408 }
        );
      }
      return NextResponse.json(
        { error: "Failed to fetch video. The URL may be invalid or private." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "An unexpected error occurred",
      },
      { status: 500 }
    );
  }
}
