import React, { useEffect, useRef, useState } from 'react';
import {
    FlatList,
    NativeScrollEvent,
    NativeSyntheticEvent,
    StyleSheet,
    Text,
    useWindowDimensions,
    View,
} from 'react-native';

interface Announcement {
  id: string;
  title: string;
  message: string;
}

interface Props {
  announcements: Announcement[];
  autoPlayInterval?: number;
  loop?: boolean;
}

const SIDE_PADDING = 16;
const CARD_COLORS = ['#EF9A9A', '#90CAF9', '#A5D6A7', '#FFCC80', '#B39DDB', '#FFF59D'];

const getTextColor = (bgColor: string) => {
  const c = bgColor.charAt(0) === '#' ? bgColor.substring(1, 7) : bgColor;
  const r = parseInt(c.substring(0, 2), 16);
  const g = parseInt(c.substring(2, 4), 16);
  const b = parseInt(c.substring(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.5 ? '#000000' : '#FFFFFF';
};

const AnnouncementCarousel: React.FC<Props> = ({ announcements, autoPlayInterval = 3000, loop = true }) => {
  const { width: SCREEN_WIDTH } = useWindowDimensions(); // ✅ dynamic width
  const CARD_WIDTH = SCREEN_WIDTH - SIDE_PADDING * 2;

  const [activeIndex, setActiveIndex] = useState(0);
  const flatListRef = useRef<FlatList<Announcement>>(null);
  const isTouchedRef = useRef(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  if (announcements.length === 0) return null;

  const dataWithClones = [announcements[announcements.length - 1], ...announcements, announcements[0]];
  const length = announcements.length;

  const scrollToIndexSafe = (index: number, animated = true) => {
    flatListRef.current?.scrollToOffset({ offset: index * SCREEN_WIDTH, animated });
  };

  useEffect(() => {
    scrollToIndexSafe(1, false); // start at first real item
  }, [SCREEN_WIDTH]); // 🔑 recalc if width changes

  // Auto-scroll with cloned items handling
  useEffect(() => {
    if (!loop || length <= 1) return;

    timerRef.current = setInterval(() => {
      if (isTouchedRef.current) return;

      let nextIndex = activeIndex + 2; // +2 because of cloned start item

      if (nextIndex > length + 1) {
        nextIndex = 1; // jump to first real item
        scrollToIndexSafe(nextIndex, false);
        setActiveIndex(0);
      } else {
        scrollToIndexSafe(nextIndex, true);
        setActiveIndex((prev) => (prev + 1) % length);
      }
    }, autoPlayInterval);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [activeIndex, length, loop, autoPlayInterval, SCREEN_WIDTH]);

  const handleScrollEnd = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    let index = Math.round(event.nativeEvent.contentOffset.x / SCREEN_WIDTH);

    if (index === 0) {
      scrollToIndexSafe(length, false);
      index = length;
    } else if (index === length + 1) {
      scrollToIndexSafe(1, false);
      index = 1;
    }

    setActiveIndex(index - 1);
  };

  return (
    <View style={{ height: 220, paddingHorizontal: SIDE_PADDING }}>
      <FlatList
        data={dataWithClones}
        keyExtractor={(_, idx) => idx.toString()}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        ref={flatListRef}
        getItemLayout={(_, index) => ({ length: SCREEN_WIDTH, offset: SCREEN_WIDTH * index, index })}
        onMomentumScrollEnd={handleScrollEnd}
        onTouchStart={() => (isTouchedRef.current = true)}
        onTouchEnd={() => (isTouchedRef.current = false)}
        renderItem={({ item, index }) => {
          const bgColor = CARD_COLORS[index % CARD_COLORS.length];
          const textColor = getTextColor(bgColor);

          return (
            <View style={[styles.card, { width: CARD_WIDTH, backgroundColor: bgColor }]}>
              <Text style={[styles.title, { color: textColor, textAlign: 'center' }]}>{item.title}</Text>
              <Text style={[styles.message, { color: textColor, textAlign: 'center' }]}>{item.message}</Text>
            </View>
          );
        }}
      />

      <View style={styles.pagination}>
        {announcements.map((_, i) => (
          <View key={i} style={[styles.dot, activeIndex === i && styles.dotActive]} />
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    height: 200,
    justifyContent: 'center',
    padding: 20,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    marginBottom: 8,
    letterSpacing: 0.5,
  },
  message: {
    fontSize: 16,
    lineHeight: 22,
  },
  pagination: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 12,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#ccc',
    marginHorizontal: 4,
  },
  dotActive: {
    backgroundColor: '#333',
  },
});

export default AnnouncementCarousel;
