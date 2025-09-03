"use client";

import { useState, useEffect } from 'react';
import { ExternalLink, MapPin, ChevronDown, ChevronUp } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface AttractionProps {
  destination: string;
}

interface Attraction {
  title: string;
  extract: string;
  image: string;
  url: string;
}

export default function AttractionsList({ destination }: AttractionProps) {
  const [attractions, setAttractions] = useState<Attraction[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    if (!destination) {
      setAttractions([]);
      return;
    }

    const fetchAttractions = async () => {
      setLoading(true);
      setError(false);
      
      try {
        const response = await fetch(`/api/attractions?q=${encodeURIComponent(destination)}`);
        const data = await response.json();
        
        if (response.ok) {
          setAttractions(data);
        } else {
          setError(true);
          setAttractions([]);
        }
      } catch (err) {
        console.error('Failed to fetch attractions:', err);
        setError(true);
        setAttractions([]);
      } finally {
        setLoading(false);
      }
    };

    fetchAttractions();
  }, [destination]);

  if (!destination) {
    return null;
  }

  return (
    <div 
      className="rounded-2xl p-6 space-y-4" 
      style={{ 
        backgroundColor: '#0A0A0A', 
        border: '1px solid #404040' 
      }}
    >
      <div className="flex items-center gap-2 mb-4">
        <MapPin className="w-5 h-5" style={{ color: '#22c55e' }} />
        <h2 className="text-xl font-semibold" style={{ color: '#FAFAFA' }}>
          Tourist Attractions in {destination}
        </h2>
      </div>

      {loading && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="rounded-xl animate-pulse overflow-hidden"
              style={{ backgroundColor: '#262626' }}
            >
              <div className="w-full h-40 bg-gray-600"></div>
              <div className="p-4">
                <div className="h-5 bg-gray-600 rounded mb-2 w-3/4"></div>
                <div className="h-3 bg-gray-700 rounded mb-1 w-full"></div>
                <div className="h-3 bg-gray-700 rounded w-2/3"></div>
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && attractions.length > 0 && (
        <div className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {attractions.slice(0, 3).map((attraction, index) => (
              <a
                key={index}
                href={attraction.url}
                target="_blank"
                rel="noopener noreferrer"
                className="block rounded-xl transition-all duration-200 hover:scale-[1.02] cursor-pointer overflow-hidden"
                style={{ 
                  backgroundColor: '#262626', 
                  border: '1px solid #404040' 
                }}
              >
                {/* Full-width image at top */}
                <div className="w-full h-40 overflow-hidden">
                  <img
                    src={attraction.image}
                    alt={attraction.title}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.src = '/images/fallback.jpg';
                    }}
                  />
                </div>
                
                {/* Content section */}
                <div className="p-4">
                  <h3 className="font-bold text-lg mb-2" style={{ color: '#FAFAFA' }}>
                    {attraction.title}
                  </h3>
                  <p 
                    className="text-sm leading-relaxed" 
                    style={{ 
                      color: '#A1A1A1',
                      display: '-webkit-box',
                      WebkitLineClamp: 3,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden'
                    }}
                  >
                    {attraction.extract}
                  </p>
                </div>
              </a>
            ))}
          </div>
          
          <AnimatePresence>
            {showAll && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3 }}
                className="grid gap-4 md:grid-cols-2 lg:grid-cols-3"
              >
                {attractions.slice(3, 6).map((attraction, index) => (
                  <a
                    key={index + 3}
                    href={attraction.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block rounded-xl transition-all duration-200 hover:scale-[1.02] cursor-pointer overflow-hidden"
                    style={{ 
                      backgroundColor: '#262626', 
                      border: '1px solid #404040' 
                    }}
                  >
                    {/* Full-width image at top */}
                    <div className="w-full h-40 overflow-hidden">
                      <img
                        src={attraction.image}
                        alt={attraction.title}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.src = '/images/fallback.jpg';
                        }}
                      />
                    </div>
                    
                    {/* Content section */}
                    <div className="p-4">
                      <h3 className="font-bold text-lg mb-2" style={{ color: '#FAFAFA' }}>
                        {attraction.title}
                      </h3>
                      <p 
                        className="text-sm leading-relaxed" 
                        style={{ 
                          color: '#A1A1A1',
                          display: '-webkit-box',
                          WebkitLineClamp: 3,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden'
                        }}
                      >
                        {attraction.extract}
                      </p>
                    </div>
                  </a>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
          
          {attractions.length > 3 && (
            <div className="flex justify-center mt-6">
              <button
                onClick={() => setShowAll(!showAll)}
                className="flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-all duration-200 hover:scale-105"
                style={{
                  backgroundColor: '#22c55e',
                  color: '#0A0A0A',
                  border: 'none'
                }}
              >
                {showAll ? (
                  <>
                    Show Less
                    <ChevronUp className="w-4 h-4" />
                  </>
                ) : (
                  <>
                    Show More
                    <ChevronDown className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      )}

      {!loading && attractions.length === 0 && !error && (
        <div className="text-center py-8">
          <MapPin className="w-12 h-12 mx-auto mb-4" style={{ color: '#A1A1A1' }} />
          <p style={{ color: '#A1A1A1' }}>No attractions found for {destination}</p>
        </div>
      )}

      {error && (
        <div className="text-center py-8">
          <MapPin className="w-12 h-12 mx-auto mb-4" style={{ color: '#A1A1A1' }} />
          <p style={{ color: '#A1A1A1' }}>Unable to load attractions. Please try again later.</p>
        </div>
      )}
    </div>
  );
}
