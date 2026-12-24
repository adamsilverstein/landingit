import { useCallback, useRef } from 'react';
import { Animated, Platform } from 'react-native';
import type { NativeScrollEvent, NativeSyntheticEvent } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  INITIAL_HEADER_SCROLL,
  nextHeaderScroll,
} from '../../../shared/utils/headerVisibility.js';

// Standard iOS navigation bar height. Excludes the status-bar inset, which is
// added separately via the safe-area top inset so the nav bar sits below the
// notch/dynamic island.
export const NAV_BAR_HEIGHT = 44;

// Scoped to iOS and mobile web (#148). Android keeps the native stack header.
export const AUTO_HIDE_HEADER_ENABLED = Platform.OS !== 'android';

/**
 * Drives the auto-hiding nav bar: shows when the user scrolls up, hides when
 * scrolling down past a small threshold, and always shows when near the top.
 *
 * Returns the animated translateY that both the header overlay and the
 * scrolling content wrapper should bind to, along with the onScroll handler to
 * attach to the FlatList/ScrollView.
 */
export function useAutoHidingHeader() {
  const insets = useSafeAreaInsets();

  // Status-bar inset stays visible; only the nav bar slides offscreen.
  const navBarHeight = AUTO_HIDE_HEADER_ENABLED ? NAV_BAR_HEIGHT : 0;
  const statusBarHeight = AUTO_HIDE_HEADER_ENABLED ? insets.top : 0;

  const translateY = useRef(new Animated.Value(0)).current;
  const scrollState = useRef(INITIAL_HEADER_SCROLL);

  const onScroll = useCallback(
    (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      if (!AUTO_HIDE_HEADER_ENABLED) {
        return;
      }
      const { contentOffset, contentSize, layoutMeasurement } = e.nativeEvent;
      const wasHidden = scrollState.current.hidden;
      scrollState.current = nextHeaderScroll(
        scrollState.current,
        contentOffset.y,
        contentSize.height - layoutMeasurement.height
      );
      const { hidden } = scrollState.current;

      if (hidden !== wasHidden) {
        Animated.timing(translateY, {
          toValue: hidden ? -navBarHeight : 0,
          duration: hidden ? 200 : 150,
          useNativeDriver: true,
        }).start();
      }
    },
    [translateY, navBarHeight]
  );

  return {
    translateY,
    navBarHeight,
    statusBarHeight,
    totalHeaderHeight: statusBarHeight + navBarHeight,
    onScroll,
  };
}
