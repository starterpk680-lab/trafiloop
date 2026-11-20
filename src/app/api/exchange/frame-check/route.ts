import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const targetUrl = searchParams.get('url');

  if (!targetUrl) {
    return NextResponse.json({ error: 'Missing url parameter' }, { status: 400 });
  }

  try {
    const parsed = new URL(targetUrl);
    const host = parsed.hostname.toLowerCase();

    // 1. YouTube handling: comprehensive video ID & channel parser with guaranteed autoplay
    if (host.includes('youtube.com') || host.includes('youtu.be')) {
      let videoId = '';
      let channelPath = '';

      if (host.includes('youtu.be')) {
        videoId = parsed.pathname.slice(1).split('/')[0] || '';
      } else if (parsed.pathname.includes('/shorts/')) {
        videoId = parsed.pathname.split('/shorts/')[1]?.split('/')[0]?.split('?')[0] || '';
      } else if (parsed.pathname.includes('/embed/')) {
        videoId = parsed.pathname.split('/embed/')[1]?.split('/')[0]?.split('?')[0] || '';
      } else if (parsed.searchParams.get('v')) {
        videoId = parsed.searchParams.get('v') || '';
      } else if (
        parsed.pathname.startsWith('/@') ||
        parsed.pathname.startsWith('/channel/') ||
        parsed.pathname.startsWith('/c/') ||
        parsed.pathname.startsWith('/user/')
      ) {
        channelPath = parsed.pathname;
      }

      // If it's a channel URL without video, try default featured video or embed
      const embedUrl = videoId
        ? `https://www.youtube.com/embed/${videoId}?autoplay=1&mute=1&enablejsapi=1&playsinline=1&rel=0`
        : targetUrl;

      const watchUrl = videoId ? `https://www.youtube.com/watch?v=${videoId}` : targetUrl;
      let subscribeUrl = channelPath
        ? `https://www.youtube.com${channelPath}?sub_confirmation=1`
        : videoId
        ? `https://www.youtube.com/watch?v=${videoId}&sub_confirmation=1`
        : targetUrl;

      // Fetch official YouTube oEmbed metadata (Title, Author Name, Channel URL, Thumbnail)
      let meta = {
        title: '',
        authorName: '',
        authorUrl: '',
        thumbnailUrl: '',
      };

      if (videoId) {
        try {
          const oembedRes = await fetch(
            `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${videoId}&format=json`,
            { signal: AbortSignal.timeout(2500) }
          );
          if (oembedRes.ok) {
            const oembedData = await oembedRes.json();
            meta.title = oembedData.title || '';
            meta.authorName = oembedData.author_name || '';
            meta.authorUrl = oembedData.author_url || '';
            meta.thumbnailUrl = oembedData.thumbnail_url || '';

            if (meta.authorUrl) {
              subscribeUrl = `${meta.authorUrl}?sub_confirmation=1`;
            }
          }
        } catch {
          // graceful fallback
        }
      }

      return NextResponse.json({
        canIframe: true,
        embedUrl,
        type: 'youtube',
        videoId,
        channelPath,
        watchUrl,
        subscribeUrl,
        meta,
      });
    }

    // 2. Websites: Check headers for strict framing blocks
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3500);

    const res = await fetch(targetUrl, {
      method: 'HEAD',
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) TrafiLoop/1.0',
      },
    }).catch(() => null);

    clearTimeout(timeoutId);

    const xfo = res?.headers.get('x-frame-options')?.toLowerCase();
    const csp = res?.headers.get('content-security-policy')?.toLowerCase();

    const hasHeaderBlock =
      (xfo && (xfo.includes('deny') || xfo.includes('sameorigin'))) ||
      (csp && csp.includes('frame-ancestors'));

    const isMonetized = host.includes('blogspot.com') || host.includes('oklaablog');

    if (hasHeaderBlock) {
      return NextResponse.json({
        canIframe: true,
        embedUrl: `/api/exchange/proxy?url=${encodeURIComponent(targetUrl)}`,
        type: 'proxied_website',
        isMonetized,
      });
    }

    // Direct embed
    return NextResponse.json({
      canIframe: true,
      embedUrl: targetUrl,
      type: 'direct_website',
      isMonetized,
    });
  } catch {
    return NextResponse.json({
      canIframe: true,
      embedUrl: `/api/exchange/proxy?url=${encodeURIComponent(targetUrl)}`,
      type: 'proxied_fallback',
      isMonetized: false,
    });
  }
}
