import React from 'react';
import Svg, { Circle, G, Rect } from 'react-native-svg';
import { palette } from './theme';
/**
 * ShelfLife mark: a pantry jar with a tomato lid on a shelf line.
 * The lid twists as you pull to refresh; `fill` 0..1 turns the lid
 * and fills the jar with olive preserves.
 */
export function JarMark({ size = 56, fill = 0.6 }: { size?: number; fill?: number }) {
  const clamped = Math.max(0, Math.min(1, fill));
  const lidTurn = (clamped - 0.5) * 14;
  const level = 14 + clamped * 22;
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64">
      <Rect x={2} y={2} width={60} height={60} rx={16} fill={palette.creamDeep} />
      <G transform={`rotate(${lidTurn} 32 15)`}>
        <Rect x={19} y={10} width={26} height={9} rx={3} fill={palette.tomato} />
        <Rect x={23} y={12.5} width={3} height={4} rx={1.5} fill={palette.cream} opacity={0.7} />
        <Rect x={30.5} y={12.5} width={3} height={4} rx={1.5} fill={palette.cream} opacity={0.7} />
        <Rect x={38} y={12.5} width={3} height={4} rx={1.5} fill={palette.cream} opacity={0.7} />
      </G>
      <Rect x={20} y={20} width={24} height={30} rx={6} fill={palette.paper} stroke={palette.inkLight} strokeWidth={1.4} />
      <Rect x={22.5} y={50 - level} width={19} height={level - 2.5} rx={4} fill={palette.olive} opacity={0.55 + clamped * 0.4} />
      <Circle cx={28} cy={42} r={2.6} fill={palette.tomato} opacity={0.85} />
      <Circle cx={36} cy={45} r={2.2} fill={palette.tomato} opacity={0.7} />
      <Rect x={10} y={52} width={44} height={3.4} rx={1.7} fill={palette.inkSoft} />
    </Svg>
  );
}
