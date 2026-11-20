import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const targetUrl = searchParams.get('url');

  if (!targetUrl) {
    return new NextResponse('Missing url parameter', { status: 400 });
  }

  try {
    const parsed = new URL(targetUrl);
    if (!['http:', 'https:'].includes(parsed.protocol)) {
      return new NextResponse('Invalid protocol', { status: 400 });
    }

    const response = await fetch(targetUrl, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.5',
      },
    });

    if (!response.ok) {
      return new NextResponse(`Upstream returned ${response.status}`, { status: response.status });
    }

    const contentType = response.headers.get('content-type') || 'text/html';
    
    // If not HTML, stream as-is
    if (!contentType.includes('text/html')) {
      const buffer = await response.arrayBuffer();
      return new NextResponse(buffer, {
        headers: {
          'Content-Type': contentType,
          'Access-Control-Allow-Origin': '*',
        },
      });
    }

    let html = await response.text();

    // Inject <base href="..."> right after <head> so all relative images, styles, and scripts load
    const baseUrl = `${parsed.protocol}//${parsed.host}${parsed.pathname}`;
    const baseTag = `<base href="${targetUrl}">`;

    if (html.includes('<head>')) {
      html = html.replace('<head>', `<head>${baseTag}`);
    } else if (html.includes('<head ')) {
      html = html.replace(/<head[^>]*>/i, `$&${baseTag}`);
    } else {
      html = `${baseTag}${html}`;
    }

    // Neutralize frame-busting scripts (e.g. top.location = self.location, window.top != window.self)
    html = html.replace(/top\.location\s*=\s*(self|window|location)/gi, 'console.log("frame-bust neutralized")');
    html = html.replace(/window\.top\s*!==\s*window\.self/gi, 'false');
    html = html.replace(/top\s*!==\s*self/gi, 'false');
    html = html.replace(/top\.location\.replace/gi, 'console.log');

    return new NextResponse(html, {
      status: 200,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'X-Frame-Options': 'ALLOWALL',
        'Access-Control-Allow-Origin': '*',
      },
    });
  } catch (err: unknown) {
    console.error('Proxy error:', err);
    return new NextResponse('Failed to proxy destination', { status: 502 });
  }
}
