"use client";

import { useState, useEffect } from "react";

const HERO_SLIDES = [
  {
    id: "hill-drive",
    label: "Hill & Outstation Tours",
    videoSrc: "/videos/hill-drive.webm",
    videoType: "video/webm",
    fallbackImage:
      "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=2200&q=85",
  },
  {
    id: "city-traffic",
    label: "City & Highway Transfers",
    videoSrc: "/videos/hill-drive.webm",
    videoType: "video/webm",
    fallbackImage:
      "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=2200&q=85",
  },
  {
    id: "wedding-luxury",
    label: "Wedding & Royal Events",
    videoSrc: "/videos/hill-drive.webm",
    videoType: "video/webm",
    fallbackImage:
      "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=2200&q=85",
  },
];

export default function HeroVideoSlider() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [failedVideos, setFailedVideos] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 8000);
    return () => clearInterval(timer);
  }, []);

  return (
    <>
      {HERO_SLIDES.map((slide, idx) => {
        const isActive = idx === activeIndex;
        const useFallback = failedVideos[slide.id];

        return useFallback ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={slide.id}
            src={slide.fallbackImage}
            alt={slide.label}
            className={`absolute inset-0 h-full w-full object-cover object-center transition-all duration-[8000ms] ease-out ${
              isActive
                ? "opacity-100 scale-110"
                : "opacity-0 scale-100 pointer-events-none"
            }`}
            aria-hidden="true"
          />
        ) : (
          <video
            key={slide.id}
            autoPlay
            loop
            muted
            playsInline
            poster={slide.fallbackImage}
            onError={() =>
              setFailedVideos((prev) => ({ ...prev, [slide.id]: true }))
            }
            className={`absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-1000 ${
              isActive ? "opacity-100" : "opacity-0 pointer-events-none"
            }`}
            aria-hidden="true"
          >
            <source src={slide.videoSrc} type={slide.videoType} />
          </video>
        );
      })}
    </>
  );
}
