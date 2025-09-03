import { NextResponse } from "next/server";

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const q = url.searchParams.get("q") || "";
    
    if (!q) {
      return NextResponse.json({ error: "Missing query 'q'" }, { status: 400 });
    }

    const accessKey = process.env.UNSPLASH_ACCESS_KEY;
    if (!accessKey) {
      console.error("UNSPLASH_ACCESS_KEY not found in environment variables");
      return NextResponse.json(
        { url: "/images/fallback.jpg", alt: q, photographer: null },
        { status: 500 }
      );
    }

    const unsplashUrl = `https://api.unsplash.com/search/photos?query=${encodeURIComponent(q)}&per_page=1&orientation=landscape&client_id=${accessKey}`;

    const res = await fetch(unsplashUrl, {
      next: { revalidate: 86400 } // 24 hours cache
    });

    if (!res.ok) {
      console.error(`Unsplash API error: ${res.status} ${res.statusText}`);
      return NextResponse.json({
        url: "/images/fallback.jpg",
        alt: q,
        photographer: null,
        photographer_url: null,
        unsplash_page: null
      });
    }

    const data = await res.json();
    const result = data.results?.[0];

    if (!result) {
      return NextResponse.json({
        url: "/images/fallback.jpg",
        alt: q,
        photographer: null,
        photographer_url: null,
        unsplash_page: null
      });
    }

    return NextResponse.json({
      url: result.urls.regular,
      alt: result.alt_description || result.description || q,
      photographer: result.user?.name || null,
      photographer_url: result.user?.links?.html || null,
      unsplash_page: result.links?.html || null
    });

  } catch (err) {
    console.error("Unsplash API error:", err);
    return NextResponse.json(
      {
        url: "/images/fallback.jpg",
        alt: "",
        photographer: null,
        photographer_url: null,
        unsplash_page: null
      },
      { status: 500 }
    );
  }
}
