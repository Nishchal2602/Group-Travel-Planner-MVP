"use client";

import { useState, useEffect } from 'react';

interface DestinationBannerProps {
  destination: string | undefined;
  savedImageUrl?: string;
}

interface UnsplashResponse {
  url: string;
  alt: string;
  photographer: string | null;
  photographer_url: string | null;
}

export default function DestinationBanner({ destination, savedImageUrl }: DestinationBannerProps) {
  const [imageData, setImageData] = useState<UnsplashResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (savedImageUrl) {
      setImageData({
        url: savedImageUrl,
        alt: destination || '',
        photographer: null,
        photographer_url: null
      });
      return;
    }

    if (!destination) {
      setImageData(null);
      return;
    }

    const fetchImage = async () => {
      setLoading(true);
      setError(false);
      
      try {
        const response = await fetch(`/api/unsplash?q=${encodeURIComponent(destination)}`);
        const data = await response.json();
        
        if (response.ok) {
          setImageData(data);
        } else {
          setError(true);
          setImageData({
            url: '/images/fallback.jpg',
            alt: '',
            photographer: null,
            photographer_url: null
          });
        }
      } catch (err) {
        console.error('Failed to fetch destination image:', err);
        setError(true);
        setImageData({
          url: '/images/fallback.jpg',
          alt: '',
          photographer: null,
          photographer_url: null
        });
      } finally {
        setLoading(false);
      }
    };

    fetchImage();
  }, [destination, savedImageUrl]);

  if (loading) {
    return (
      <div className="h-64 w-full rounded-xl bg-gray-800 animate-pulse" />
    );
  }

  if (!imageData) {
    return null;
  }

  return (
    <div className="relative h-64 w-full rounded-xl overflow-hidden">
      <img
        src={imageData.url}
        alt={imageData.alt}
        className="h-64 w-full object-cover rounded-xl"
        onError={() => {
          if (imageData.url !== '/images/fallback.jpg') {
            setImageData({
              url: '/images/fallback.jpg',
              alt: '',
              photographer: null,
              photographer_url: null
            });
          }
        }}
      />
      
      {/* Dark overlay */}
      <div className="absolute inset-0 bg-black/30 rounded-xl" />
      
      {/* Destination name */}
      {destination && (
        <div className="absolute inset-0 flex items-center justify-center">
          <h1 className="text-4xl font-bold text-white text-center px-4">
            {destination}
          </h1>
        </div>
      )}
      
      {/* Attribution */}
      {imageData.photographer && imageData.photographer_url && (
        <div className="absolute bottom-4 right-4">
          <a
            href={imageData.photographer_url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-white text-sm opacity-80 hover:opacity-100 transition-opacity"
          >
            Photo by {imageData.photographer} • Unsplash
          </a>
        </div>
      )}
    </div>
  );
}
