import { NextResponse } from 'next/server';

export async function GET() {
  const accessKey = process.env.UNSPLASH_ACCESS_KEY;
  
  if (!accessKey) {
    return NextResponse.json(
      { error: 'UNSPLASH_ACCESS_KEY not found in environment variables' },
      { status: 500 }
    );
  }

  try {
    const response = await fetch(
      `https://api.unsplash.com/search/photos?query=goa&per_page=1&orientation=landscape&client_id=${accessKey}`
    );
    
    if (!response.ok) {
      throw new Error(`Unsplash API error: ${response.status}`);
    }
    
    const data = await response.json();
    
    return NextResponse.json({
      success: true,
      accessKeyFound: true,
      totalResults: data.total,
      firstImageUrl: data.results[0]?.urls?.regular || null,
      message: 'Unsplash API is working correctly!'
    });
  } catch (error) {
    return NextResponse.json(
      { 
        error: 'Failed to fetch from Unsplash API',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
