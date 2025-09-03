import { NextRequest, NextResponse } from 'next/server';

interface WikipediaSearchResult {
  title: string;
  snippet: string;
  pageid: number;
}

interface WikipediaApiResponse {
  query: {
    search: WikipediaSearchResult[];
  };
}

interface WikipediaSummary {
  title: string;
  extract: string;
  thumbnail?: {
    source: string;
    width: number;
    height: number;
  };
  content_urls: {
    desktop: {
      page: string;
    };
  };
}

interface AttractionResult {
  title: string;
  extract: string;
  image: string;
  url: string;
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const destination = searchParams.get('q');

    if (!destination || destination.trim() === '') {
      return NextResponse.json(
        { error: 'Destination parameter (q) is required' },
        { status: 400 }
      );
    }

    // Call Wikipedia API for tourist attractions
    const wikipediaUrl = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(destination)}+tourist+attractions&format=json&origin=*`;
    
    const response = await fetch(wikipediaUrl);
    
    if (!response.ok) {
      throw new Error(`Wikipedia API error: ${response.status}`);
    }

    const data: WikipediaApiResponse = await response.json();
    
    // Get top 6 search results
    const searchResults = data.query.search.slice(0, 6);
    
    // Fetch detailed summaries for each result
    const attractions: AttractionResult[] = await Promise.all(
      searchResults.map(async (result) => {
        try {
          const summaryUrl = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(result.title)}`;
          const summaryResponse = await fetch(summaryUrl);
          
          if (summaryResponse.ok) {
            const summary: WikipediaSummary = await summaryResponse.json();
            
            let image = summary.thumbnail?.source || '';
            
            // Fallback to Unsplash if no thumbnail
            if (!image) {
              try {
                const unsplashResponse = await fetch(`${request.nextUrl.origin}/api/unsplash?q=${encodeURIComponent(result.title)}`);
                if (unsplashResponse.ok) {
                  const unsplashData = await unsplashResponse.json();
                  image = unsplashData.url || '/images/fallback.jpg';
                }
              } catch {
                image = '/images/fallback.jpg';
              }
            }
            
            return {
              title: summary.title,
              extract: summary.extract || result.snippet.replace(/<[^>]*>/g, ''),
              image,
              url: summary.content_urls.desktop.page
            };
          }
        } catch (error) {
          console.error(`Failed to fetch summary for ${result.title}:`, error);
        }
        
        // Fallback to basic data
        return {
          title: result.title,
          extract: result.snippet.replace(/<[^>]*>/g, ''),
          image: '/images/fallback.jpg',
          url: `https://en.wikipedia.org/?curid=${result.pageid}`
        };
      })
    );

    return NextResponse.json(attractions, {
      headers: {
        'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400'
      }
    });

  } catch (error) {
    console.error('Failed to fetch attractions:', error);
    
    // Return fallback data
    return NextResponse.json([
      {
        title: "Popular Tourist Attractions",
        extract: "Discover amazing places to visit and explore during your trip.",
        image: "/images/fallback.jpg",
        url: "https://en.wikipedia.org/wiki/Tourism"
      }
    ], { status: 200 });
  }
}
