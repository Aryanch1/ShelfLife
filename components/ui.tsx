import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { usePathname, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Platform, Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View, type TextInputProps, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSpring, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';
import { JarMark } from '@/lib/icons';
import { BAND_LABELS } from '@/lib/shelf';
import { font, palette, radii, shadows, type, useResponsive } from '@/lib/theme';
import type { UrgencyBand } from '@/lib/types';

/** Two-layer frosted glass: outer view carries background + shadow, inner overflow:hidden view clips the BlurView. A bare BlurView paints a hard plate on Android. */
export function GlassCard({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  return (
    <View style={[styles.glassOuter, style]}>
      <View style={styles.glassClip}>
        <BlurView intensity={36} tint="light" style={StyleSheet.absoluteFill} />
        <View style={styles.glassInner}>{children}</View>
      </View>
    </View>
  );
}
/** House card: warm paper panel with a tomato shelf edge on top. */
export function ShelfCard({ children, style, highlight }: { children: React.ReactNode; style?: ViewStyle; highlight?: boolean }) {
  return (
    <View style={[styles.shelfCard, shadows.float, highlight ? styles.shelfHighlight : null, style]}>
      <View style={styles.shelfEdge} pointerEvents="none" />
      {children}
    </View>
  );
}
export const BAND_COLORS: Record<UrgencyBand, { fg: string; bg: string }> = {
  expired: { fg: palette.tomatoDeep, bg: palette.errorSoft },
  today: { fg: palette.tomato, bg: palette.tomatoSoft },
  week: { fg: palette.amber, bg: palette.warnSoft },
  month: { fg: palette.oliveDeep, bg: palette.oliveSoft },
  fine: { fg: palette.olive, bg: palette.okSoft },
};
export function BandPill({ band }: { band: UrgencyBand }) {
  const c = BAND_COLORS[band];
  return (
    <View style={[styles.bandPill, { backgroundColor: c.bg }]}>
      <Text style={[styles.bandPillText, { color: c.fg }]}>{BAND_LABELS[band]}</Text>
    </View>
  );
}
/** Big urgency countdown ring: days to the nearest expiry in the middle. */
export function CountdownRing({ days, size = 168 }: { days: number | null; size?: number }) {
  const stroke = 14;
  const r = (size - stroke) / 2;
  const circumference = 2 * Math.PI * r;
  const fraction = days === null ? 0 : Math.max(0.04, Math.min(1, (days + 2) / 32));
  const color = days === null ? palette.inkLight : days < 0 ? palette.tomatoDeep : days === 0 ? palette.tomato : days <= 7 ? '#E8A33D' : palette.olive;
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }} accessibilityLabel={days === null ? 'No items on the shelf' : `${days} days to nearest expiry`}>
      <Svg width={size} height={size} style={{ position: 'absolute', transform: [{ rotate: '-90deg' }] }}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={palette.creamDeep} strokeWidth={stroke} fill="none" />
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={color} strokeWidth={stroke} fill="none"
          strokeLinecap="round" strokeDasharray={`${circumference * fraction} ${circumference}`} />
      </Svg>
      <Text style={[type.heroNumber, { color: palette.ink }]}>{days === null ? '–' : days < 0 ? '!' : days}</Text>
      <Text style={[type.label, { color: palette.inkSoft, textAlign: 'center' }]}>
        {days === null ? 'SHELF EMPTY' : days < 0 ? 'EXPIRED ITEM' : days === 0 ? 'USE TODAY' : 'DAYS TO NEAREST EXPIRY'}
      </Text>
    </View>
  );
}
export function PrimaryButton({ label, onPress, disabled, tone = 'tomato', loading }: { label: string; onPress: () => void; disabled?: boolean; tone?: 'tomato' | 'olive'; loading?: boolean }) {
  const scale = useSharedValue(1);
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const colors = tone === 'olive' ? [palette.olive, palette.oliveDeep] as const : [palette.tomato, palette.tomatoDeep] as const;
  return (
    <Animated.View style={[animated, { opacity: disabled ? 0.55 : 1 }]}>
      <Pressable onPress={() => { void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); onPress(); }}
        onPressIn={() => { scale.value = withSpring(0.95, { damping: 12, stiffness: 300 }); }}
        onPressOut={() => { scale.value = withSpring(1, { damping: 10, stiffness: 260 }); }}
        disabled={disabled || loading} accessibilityRole="button">
        <LinearGradient colors={colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.primary, shadows.glow]}>
          <Text style={styles.primaryText}>{loading ? 'Working…' : label}</Text>
        </LinearGradient>
      </Pressable>
    </Animated.View>
  );
}
export function GhostButton({ label, onPress, disabled }: { label: string; onPress: () => void; disabled?: boolean }) {
  const scale = useSharedValue(1);
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <Animated.View style={[animated, { opacity: disabled ? 0.55 : 1 }]}>
      <Pressable onPress={onPress}
        onPressIn={() => { scale.value = withSpring(0.96, { damping: 12, stiffness: 300 }); }}
        onPressOut={() => { scale.value = withSpring(1, { damping: 10, stiffness: 260 }); }}
        disabled={disabled} accessibilityRole="button" style={styles.ghost}>
        <Text style={styles.ghostText}>{label}</Text>
      </Pressable>
    </Animated.View>
  );
}
export function Chip({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  const scale = useSharedValue(1);
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  useEffect(() => { if (selected) { scale.value = withSpring(1.08, { damping: 8, stiffness: 320 }); const t = setTimeout(() => { scale.value = withSpring(1, { damping: 10, stiffness: 260 }); }, 140); return () => clearTimeout(t); } }, [selected, scale]);
  return (
    <Animated.View style={animated}>
      <Pressable onPress={() => { void Haptics.selectionAsync(); onPress(); }} accessibilityRole="button"
        style={[styles.chip, selected ? styles.chipSelected : null]}>
        <Text style={[styles.chipText, selected ? styles.chipTextSelected : null]}>{label}</Text>
      </Pressable>
    </Animated.View>
  );
}
export function Field(props: TextInputProps & { label: string }) {
  const { label, ...rest } = props;
  return (
    <View style={styles.fieldWrap}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput {...rest} placeholderTextColor={palette.inkLight} style={styles.input} />
    </View>
  );
}
export function SectionTitle({ children }: { children: React.ReactNode }) {
  return <Text style={styles.sectionTitle}>{children}</Text>;
}
export function EmptyState({ icon, title, body }: { icon: string; title: string; body: string }) {
  return (
    <GlassCard>
      <View style={styles.empty}>
        <Ionicons name={icon as never} size={34} color={palette.tomato} />
        <Text style={[type.subtitle, { color: palette.ink, textAlign: 'center' }]}>{title}</Text>
        <Text style={[type.body, { color: palette.inkSoft, textAlign: 'center' }]}>{body}</Text>
      </View>
    </GlassCard>
  );
}
export function Rise({ index = 0, children }: { index?: number; children: React.ReactNode }) {
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(18);
  useEffect(() => {
    opacity.value = withDelay(index * 70, withTiming(1, { duration: 420 }));
    translateY.value = withDelay(index * 70, withSpring(0, { damping: 16, stiffness: 180 }));
  }, [index, opacity, translateY]);
  const animated = useAnimatedStyle(() => ({ opacity: opacity.value, transform: [{ translateY: translateY.value }] }));
  return <Animated.View style={animated}>{children}</Animated.View>;
}
/** Jar lid refresh motif: the lid twists and the jar fills as you pull. */
export function JarRefresh({ pull, refreshing }: { pull: number; refreshing: boolean }) {
  const spin = useSharedValue(0);
  useEffect(() => {
    if (refreshing) {
      spin.value = 0;
      spin.value = withRepeat(withTiming(1, { duration: 700 }), -1, false);
    } else {
      spin.value = withSpring(0, { damping: 14, stiffness: 200 });
    }
  }, [refreshing, spin]);
  const animated = useAnimatedStyle(() => ({
    transform: [{ rotate: `${refreshing ? spin.value * 360 : pull * 40}deg` }, { scale: 0.8 + Math.min(pull, 1) * 0.25 }],
    opacity: refreshing || pull > 0.05 ? 1 : 0,
  }));
  return (
    <Animated.View style={[styles.jarRefresh, animated]} pointerEvents="none">
      <JarMark size={52} fill={refreshing ? 1 : Math.min(pull, 1)} />
    </Animated.View>
  );
}
const DOCK: { route: string; label: string; icon: string }[] = [
  { route: '/', label: 'Shelf', icon: 'albums-outline' },
  { route: '/add', label: 'Add', icon: 'add-circle-outline' },
  { route: '/coach', label: 'Coach', icon: 'chatbubble-ellipses-outline' },
  { route: '/history', label: 'History', icon: 'time-outline' },
  { route: '/settings', label: 'Settings', icon: 'settings-outline' },
];
/** Flat labeled bottom dock, full width, warm paper with a tomato top edge. */
export function BottomDock() {
  const router = useRouter();
  const pathname = usePathname();
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.dock, { paddingBottom: Math.max(insets.bottom, 10) }]}>
      {DOCK.map((tab) => {
        const active = pathname === tab.route || (tab.route === '/' && pathname === '/index');
        return (
          <Pressable key={tab.route} onPress={() => router.replace(tab.route as never)} accessibilityRole="button"
            style={styles.dockItem}>
            <Ionicons name={tab.icon as never} size={24} color={active ? palette.tomato : palette.inkLight} />
            <Text style={[styles.dockLabel, active ? styles.dockLabelActive : null]}>{tab.label}</Text>
            {active ? <View style={styles.dockDot} /> : <View style={styles.dockDotEmpty} />}
          </Pressable>
        );
      })}
    </View>
  );
}
export function Screen({ children, dock = true, onRefresh }: { children: React.ReactNode; dock?: boolean; onRefresh?: () => void }) {
  const responsive = useResponsive();
  const insets = useSafeAreaInsets();
  const [refreshing, setRefreshing] = useState(false);
  const [pull, setPull] = useState(0);
  const doRefresh = () => {
    if (!onRefresh) return;
    setRefreshing(true);
    onRefresh();
    setTimeout(() => { setRefreshing(false); setPull(0); }, 800);
  };
  return (
    <View style={styles.screen}>
      <JarRefresh pull={pull} refreshing={refreshing} />
      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingTop: insets.top + 18, paddingHorizontal: responsive.pad }]}
        onScroll={(e) => { const y = e.nativeEvent.contentOffset.y; if (y < 0) setPull(Math.min(1, -y / 90)); }}
        scrollEventThrottle={16}
        refreshControl={onRefresh && Platform.OS !== 'web' ? (
          <RefreshControl refreshing={refreshing} onRefresh={doRefresh} tintColor="transparent" colors={['transparent']} progressBackgroundColor="transparent" />
        ) : undefined}>
        <View style={{ width: '100%', maxWidth: responsive.contentMaxWidth, alignSelf: 'center', gap: 18 }}>
          {onRefresh && Platform.OS === 'web' ? (
            <View style={{ alignItems: 'flex-end' }}>
              <GhostButton label={refreshing ? 'Twisting the lid…' : 'Refresh shelf'} onPress={doRefresh} />
            </View>
          ) : null}
          {children}
          <View style={{ height: dock ? 108 : 40 }} />
        </View>
      </ScrollView>
      {dock ? <BottomDock /> : null}
    </View>
  );
}
const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: palette.cream },
  scroll: { paddingBottom: 24 },
  glassOuter: { borderRadius: radii.card, backgroundColor: palette.glass, ...shadows.float },
  glassClip: { borderRadius: radii.card, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(255,255,255,0.75)' },
  glassInner: { padding: 20, backgroundColor: palette.glass },
  shelfCard: { borderRadius: radii.card, backgroundColor: palette.paper, padding: 20, overflow: 'hidden' },
  shelfEdge: { position: 'absolute', top: 0, left: 0, right: 0, height: 5, backgroundColor: palette.tomato, opacity: 0.85 },
  shelfHighlight: { borderWidth: 2, borderColor: palette.olive },
  bandPill: { borderRadius: radii.pill, paddingHorizontal: 10, paddingVertical: 4, alignSelf: 'flex-start' },
  bandPillText: { fontSize: 11, fontWeight: '800', letterSpacing: 0.6, textTransform: 'uppercase' },
  primary: { borderRadius: radii.pill, paddingVertical: 16, paddingHorizontal: 24, alignItems: 'center', borderTopWidth: 1, borderTopColor: 'rgba(255,246,234,0.55)' },
  primaryText: { fontFamily: font.bold, fontSize: 16, color: palette.inkOnTomato, letterSpacing: 0.2 },
  ghost: { borderRadius: radii.pill, paddingVertical: 13, paddingHorizontal: 20, alignItems: 'center', backgroundColor: palette.paper, borderWidth: 1, borderColor: palette.line },
  ghostText: { fontSize: 15, fontWeight: '700', color: palette.ink },
  chip: { borderRadius: radii.pill, paddingVertical: 9, paddingHorizontal: 15, backgroundColor: palette.paper, borderWidth: 1, borderColor: palette.line },
  chipSelected: { backgroundColor: palette.tomato, borderColor: palette.tomato },
  chipText: { fontSize: 14, fontWeight: '700', color: palette.inkSoft },
  chipTextSelected: { color: palette.inkOnTomato },
  fieldWrap: { gap: 7 },
  fieldLabel: { ...type.label, color: palette.inkSoft },
  input: { backgroundColor: palette.paper, borderWidth: 1, borderColor: palette.line, borderRadius: radii.input, paddingHorizontal: 16, paddingVertical: 14, fontSize: 16, color: palette.ink },
  sectionTitle: { fontFamily: font.display, fontSize: 21, lineHeight: 26, color: palette.ink, marginTop: 8 },
  empty: { alignItems: 'center', gap: 10, paddingVertical: 12 },
  jarRefresh: { position: 'absolute', top: 54, alignSelf: 'center', zIndex: 5 },
  dock: { position: 'absolute', left: 0, right: 0, bottom: 0, flexDirection: 'row', backgroundColor: palette.paper, borderTopWidth: 3, borderTopColor: palette.tomato, paddingTop: 10, ...shadows.card },
  dockItem: { flex: 1, alignItems: 'center', gap: 3, minHeight: 48 },
  dockLabel: { fontSize: 12, fontWeight: '700', color: palette.inkLight },
  dockLabelActive: { color: palette.tomato },
  dockDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: palette.tomato },
  dockDotEmpty: { width: 6, height: 6 },
});
