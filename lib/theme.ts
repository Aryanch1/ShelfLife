import { useWindowDimensions } from 'react-native';
/**
 * ShelfLife design tokens. Identity: "warm pantry shelf". Warm cream
 * ground, deep tomato as the one strong theme color, olive as the
 * quiet second tone, amber for warnings. Bricolage Grotesque display
 * type. The home screen leads with a big urgency countdown ring and
 * shelf rows; navigation is a flat labeled bottom dock.
 */
export const palette = {
  cream: '#FBF4E5', creamDeep: '#F3E7CE', paper: '#FFFDF7',
  tomato: '#C9341E', tomatoDeep: '#9E2413', tomatoSoft: 'rgba(201,52,30,0.12)',
  olive: '#5D6D2F', oliveDeep: '#43501F', oliveSoft: 'rgba(93,109,47,0.14)',
  amber: '#B97A14', amberSoft: 'rgba(232,163,61,0.20)',
  ink: '#29211A', inkSoft: '#5C5044', inkLight: '#8A7B68',
  line: 'rgba(92,80,68,0.20)',
  ok: '#5D6D2F', okSoft: 'rgba(93,109,47,0.14)',
  warn: '#B97A14', warnSoft: 'rgba(232,163,61,0.20)',
  error: '#C9341E', errorSoft: 'rgba(201,52,30,0.12)',
  glass: 'rgba(255,253,247,0.66)', glassStrong: 'rgba(255,253,247,0.92)',
  inkOnTomato: '#FFF6EA',
} as const;
export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48 } as const;
export const radii = { sm: 10, md: 16, card: 28, sheet: 36, pill: 999, input: 16 } as const;
export const font = { display: 'BricolageGrotesque_800ExtraBold', displayHeavy: 'BricolageGrotesque_800ExtraBold', bold: 'BricolageGrotesque_700Bold' } as const;
export const type = {
  display: { fontFamily: font.display, fontSize: 36, lineHeight: 40, letterSpacing: -0.5 },
  displayWide: { fontFamily: font.display, fontSize: 50, lineHeight: 54, letterSpacing: -0.8 },
  heroNumber: { fontFamily: font.display, fontSize: 64, lineHeight: 66, letterSpacing: -1.4 },
  title: { fontFamily: font.display, fontSize: 23, lineHeight: 28, letterSpacing: -0.3 },
  subtitle: { fontSize: 17, lineHeight: 24, fontWeight: '700' as const },
  body: { fontSize: 15, lineHeight: 22, fontWeight: '400' as const },
  bodyStrong: { fontSize: 15, lineHeight: 22, fontWeight: '700' as const },
  caption: { fontSize: 12, lineHeight: 16, fontWeight: '600' as const, letterSpacing: 0.6 },
  label: { fontSize: 11, lineHeight: 14, fontWeight: '700' as const, letterSpacing: 1.2 },
} as const;
export const shadows = {
  card: { shadowColor: '#7A5A2E', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.16, shadowRadius: 22, elevation: 6 },
  glow: { shadowColor: '#C9341E', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.38, shadowRadius: 18, elevation: 8 },
  float: { shadowColor: '#7A5A2E', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.14, shadowRadius: 12, elevation: 3 },
} as const;
export type Breakpoint = 'compact' | 'medium' | 'wide' | 'desktop';
export interface Responsive { breakpoint: Breakpoint; width: number; contentMaxWidth: number; pad: number; columns: number; twoPane: boolean; display: typeof type.display | typeof type.displayWide; }
/** Breakpoints: <600 phones (360/390/430), 600 foldable folded, 840 tablet/unfolded (two pane), 1280 desktop (1024/1440 covered). Flat labeled bottom dock at every width. */
export function useResponsive(): Responsive {
  const { width } = useWindowDimensions();
  if (width < 600) return { breakpoint: 'compact', width, contentMaxWidth: width, pad: 18, columns: 2, twoPane: false, display: type.display };
  if (width < 840) return { breakpoint: 'medium', width, contentMaxWidth: 680, pad: 24, columns: 3, twoPane: false, display: type.displayWide };
  if (width < 1280) return { breakpoint: 'wide', width, contentMaxWidth: 1020, pad: 30, columns: 3, twoPane: true, display: type.displayWide };
  return { breakpoint: 'desktop', width, contentMaxWidth: 1160, pad: 36, columns: 3, twoPane: true, display: type.displayWide };
}
