// hooks/useCarousel.ts
import { useEffect, useRef, useState } from "react";
import { FlatList, Platform } from "react-native";

export const useCarousel = (dataLength: number, itemWidth: number, gap: number = 20, autoPlay = true) => {
  const isWeb = Platform.OS === "web";
  const [currentIndex, setCurrentIndex] = useState(0);
  const flatRef = useRef<FlatList<any> | null>(null);
  const autoplayRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (autoPlay && dataLength > 1) {
      autoplayRef.current = setInterval(() => {
        setCurrentIndex((prev) => {
          const next = (prev + 1) % dataLength;
          if (flatRef.current && typeof flatRef.current.scrollToOffset === "function") {
            flatRef.current.scrollToOffset({
              offset: next * (itemWidth + gap),
              animated: true,
            });
          }
          return next;
        });
      }, 3000);
    }

    return () => {
      if (autoplayRef.current) clearInterval(autoplayRef.current);
    };
  }, [autoPlay, dataLength, isWeb]);

  return { flatRef, currentIndex, setCurrentIndex };
};
