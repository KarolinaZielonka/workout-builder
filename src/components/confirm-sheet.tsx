import { useState } from 'react';
import { Modal, Platform, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import {
  GestureDetector,
  GestureHandlerRootView,
  useNativeGesture,
  usePanGesture,
} from 'react-native-gesture-handler';
import Animated, {
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { PrimaryButton } from '@/components/primary-button';
import { Colors, Radius, Spacing } from '@/constants/theme';

type Props = {
  children?: React.ReactNode;
  visible: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel: string;
  onConfirm?: () => void;
  onCancel: () => void;
};

export function ConfirmSheet({ visible, ...props }: Props) {
  return (
    <Modal
      visible={visible}
      transparent
      statusBarTranslucent
      animationType="fade"
      onRequestClose={props.onCancel}>
      <GestureHandlerRootView style={styles.container}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={props.cancelLabel}
          onPress={props.onCancel}
          style={styles.backdrop}
        />
        {visible && <SheetContent {...props} />}
      </GestureHandlerRootView>
    </Modal>
  );
}

function SheetContent({
  children,
  title,
  message,
  confirmLabel,
  cancelLabel,
  onConfirm,
  onCancel,
}: Omit<Props, 'visible'>) {
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const offset = useSharedValue(0);
  const scrollY = useSharedValue(0);
  const headerHeight = useSharedValue(0);
  const canDrag = useSharedValue(false);
  const scroll = useNativeGesture({});
  const [atTop, setAtTop] = useState(true);
  const onScroll = useAnimatedScrollHandler((event) => {
    const y = event.contentOffset.y;
    if (Platform.OS === 'web' && (y <= 0) !== (scrollY.get() <= 0)) {
      scheduleOnRN(setAtTop, y <= 0);
    }
    scrollY.set(y);
  });
  const drag = usePanGesture({
    simultaneousWith: scroll,
    activeOffsetY: 10,
    failOffsetY: -10,
    failOffsetX: [-18, 18],
    onBegin: (event) => {
      'worklet';
      // A drag that starts inside a scrolled list belongs to that list throughout.
      canDrag.set(event.y <= headerHeight.get() || scrollY.get() <= 0);
    },
    onUpdate: (event) => {
      'worklet';
      if (canDrag.get()) offset.set(Math.max(0, event.translationY));
    },
    onDeactivate: (event) => {
      'worklet';
      if (!canDrag.get()) return;
      const dismiss = event.translationY > 80 || (event.translationY > 16 && event.velocityY > 800);
      if (event.canceled || !dismiss) {
        offset.set(withSpring(0, { overshootClamping: true }));
        return;
      }
      offset.set(withTiming(height, { duration: 180 }, (finished) => {
        if (finished) scheduleOnRN(onCancel);
      }));
    },
  });
  const movement = useAnimatedStyle(() => ({ transform: [{ translateY: offset.get() }] }));

  return (
    <GestureDetector gesture={drag} touchAction="none">
      <Animated.View style={[styles.sheet, movement]}>
        <View
          style={styles.header}
          onLayout={(event) => headerHeight.set(event.nativeEvent.layout.height)}>
          <View style={styles.handle} />
          <Text style={styles.title} accessibilityRole="header">
            {title}
          </Text>
        </View>
        <GestureDetector gesture={scroll} touchAction="pan-y">
          <Animated.ScrollView
            bounces={false}
            overScrollMode="never"
            onScroll={onScroll}
            scrollEventThrottle={16}
            style={styles.scroll}
            contentContainerStyle={[
              styles.content,
              // Let browsers scroll toward later rows, reserving a pull down at the top.
              Platform.OS === 'web' && atTop && styles.pullDown,
              { paddingBottom: insets.bottom + Spacing.md },
            ]}>
            <Text style={styles.message}>{message}</Text>
            {children}
            <View style={styles.actions}>
              {confirmLabel && onConfirm && (
                <PrimaryButton label={confirmLabel} onPress={onConfirm} />
              )}
              <Pressable
                accessibilityRole="button"
                onPress={onCancel}
                style={({ pressed }) => [styles.cancel, pressed && styles.pressed]}>
                <Text style={styles.cancelLabel}>{cancelLabel}</Text>
              </Pressable>
            </View>
          </Animated.ScrollView>
        </GestureDetector>
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: Colors.scrim,
  },
  header: { paddingHorizontal: Spacing.lg, paddingTop: Spacing.sm },
  handle: {
    width: 40,
    height: 5,
    borderRadius: Radius.pill,
    backgroundColor: Colors.bodyBorder,
    alignSelf: 'center',
    marginBottom: Spacing.md,
  },
  scroll: { flexGrow: 0, flexShrink: 1 },
  content: { paddingHorizontal: Spacing.lg },
  pullDown: { touchAction: 'pan-down' },
  sheet: {
    backgroundColor: Colors.card,
    borderTopLeftRadius: Radius.card,
    borderTopRightRadius: Radius.card,
    flexGrow: 0,
    maxHeight: '90%',
    alignSelf: 'center',
    width: '100%',
    maxWidth: 560,
  },
  title: {
    color: Colors.text,
    fontSize: 24,
    fontWeight: '700',
  },
  message: {
    color: Colors.textDim,
    fontSize: 16,
    marginTop: Spacing.sm,
  },
  actions: {
    marginTop: Spacing.lg,
    gap: Spacing.xs,
  },
  cancel: {
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelLabel: {
    color: Colors.text,
    fontSize: 16,
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.7,
  },
});
