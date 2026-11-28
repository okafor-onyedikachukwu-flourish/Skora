import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { AccessibilityInfo, Animated, Easing, View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Circle, G, Path, Rect, Text as SvgText } from 'react-native-svg';
import { colors } from './theme';

/**
 * The welcome page's moving picture, on a 6-second loop: a phone scans a script on a clipboard,
 * ticks appear beside each answer, the score pops up, and the marked script slides onto the pile.
 *
 * Drawn on a 560 × 440 grid. Each moving part is its own small layer (an Animated.View holding an
 * Svg that shows just its part of the grid), so all movement runs on the native driver.
 */
const VW = 560;
const VH = 440;
const INK = colors.text;
const LOOP = 6000;
/** The frame shown when the phone is set to reduce motion: ticks and score showing. */
const STILL = 0.71;

type Box = [number, number, number, number];

function Piece({
  k,
  box,
  at = [0, 0],
  origin = [0, 0],
  style,
  svg,
  children,
}: {
  k: number;
  /** The part of the grid this layer shows, in its own drawing coordinates. */
  box: Box;
  /** Where those drawing coordinates sit on the grid. */
  at?: [number, number];
  /** The grid position of the parent layer's top-left corner (for layers inside layers). */
  origin?: [number, number];
  style?: StyleProp<ViewStyle> | Animated.WithAnimatedValue<StyleProp<ViewStyle>>;
  svg: ReactNode;
  children?: ReactNode;
}) {
  const [x, y, w, h] = box;
  return (
    <Animated.View
      pointerEvents="none"
      style={[{ position: 'absolute', left: (x + at[0] - origin[0]) * k, top: (y + at[1] - origin[1]) * k, width: w * k, height: h * k }, style as StyleProp<ViewStyle>]}
    >
      <Svg width="100%" height="100%" viewBox={`${x} ${y} ${w} ${h}`}>
        {svg}
      </Svg>
      {children}
    </Animated.View>
  );
}

const TICKS: { d: string; box: Box; color: string }[] = [
  { d: 'M252 270 l5 5 l10 -11', box: [248, 261, 23, 18], color: colors.success },
  { d: 'M252 286 l5 5 l10 -11', box: [248, 277, 23, 18], color: colors.success },
  { d: 'M252 302 l5 5 l10 -11', box: [248, 293, 23, 18], color: colors.success },
  { d: 'M253 313 l11 11 M264 313 l-11 11', box: [249, 309, 19, 19], color: colors.accent },
  { d: 'M252 334 l5 5 l10 -11', box: [248, 325, 23, 18], color: colors.success },
];
const FILLED = [1, 3, 0, 1, 2]; // the bubble shaded in each row (A=0 … D=3)

export function ScanScene() {
  const [width, setWidth] = useState(0);
  const k = width / VW;
  const [clock] = useState(() => new Animated.Value(STILL));

  useEffect(() => {
    let loop: Animated.CompositeAnimation | null = null;
    let cancelled = false;
    AccessibilityInfo.isReduceMotionEnabled()
      .catch(() => false)
      .then((reduce) => {
        if (cancelled || reduce) return;
        clock.setValue(0);
        loop = Animated.loop(Animated.timing(clock, { toValue: 1, duration: LOOP, easing: Easing.linear, useNativeDriver: true }));
        loop.start();
      });
    return () => {
      cancelled = true;
      loop?.stop();
    };
  }, [clock]);

  const a = useMemo(() => {
    const kf = (pts: [number, number][], scale = 1) =>
      clock.interpolate({ inputRange: pts.map((p) => p[0]), outputRange: pts.map((p) => p[1] * scale), extrapolate: 'clamp' });
    const deg = (pts: [number, number][]) =>
      clock.interpolate({ inputRange: pts.map((p) => p[0]), outputRange: pts.map((p) => `${p[1]}deg`), extrapolate: 'clamp' });
    const wave = (lo: number, hi: number, scale = 1) => kf([[0, lo], [0.25, hi], [0.5, lo], [0.75, hi], [1, lo]], scale);
    return {
      sun: wave(1, 1.05),
      spin: deg([[0, 0], [1, 360]]),
      bob: wave(0, -8, k),
      roll: wave(-7, 7, k),
      rollTurn: deg([[0, -4], [0.25, 4], [0.5, -4], [0.75, 4], [1, -4]]),
      twinkleA: wave(0.15, 1),
      twinkleB: wave(1, 0.15),
      beamY: kf([[0, 0], [0.03, 0], [0.34, 96], [1, 96]], k),
      beamO: kf([[0, 0], [0.03, 0], [0.06, 1], [0.34, 1], [0.37, 0], [1, 0]]),
      cone: kf([[0, 0.25], [0.03, 0.25], [0.07, 0.7], [0.34, 0.7], [0.4, 0.25], [1, 0.25]]),
      sheetX: kf([[0, 0], [0.72, 0], [0.84, 206], [0.845, 0], [1, 0]], k),
      sheetY: kf([[0, 0], [0.72, 0], [0.84, 44], [0.845, -16], [0.88, -16], [1, 0]], k),
      sheetS: kf([[0, 1], [0.72, 1], [0.84, 0.4], [0.845, 1], [1, 1]]),
      sheetR: deg([[0, 0], [0.72, 0], [0.84, 5], [0.845, 0], [1, 0]]),
      sheetO: kf([[0, 1], [0.72, 1], [0.84, 0], [0.88, 0], [1, 1]]),
      ticks: TICKS.map((_, i) => {
        const s = 0.37 + 0.05 * i;
        return {
          o: kf([[0, 0], [s, 0], [s + 0.03, 1], [0.84, 1], [0.85, 0], [1, 0]]),
          s: kf([[0, 0.4], [s, 0.4], [s + 0.03, 1.15], [s + 0.05, 1], [1, 1]]),
        };
      }),
      cardO: kf([[0, 0], [0.62, 0], [0.68, 1], [0.86, 1], [0.92, 0], [1, 0]]),
      cardS: kf([[0, 0.55], [0.62, 0.55], [0.68, 1.06], [0.71, 1], [0.86, 1], [0.92, 0.9], [1, 0.9]]),
    };
  }, [clock, k]);

  const sheetBox: Box = [158, 226, 194, 120];
  const phoneAt: [number, number] = [378, 112];
  const phoneBox: Box = [-50, -88, 100, 176];
  const phoneOrigin: [number, number] = [phoneBox[0] + phoneAt[0], phoneBox[1] + phoneAt[1]];

  return (
    <View
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      style={{ width: '100%', aspectRatio: VW / VH }}
      accessible
      accessibilityRole="image"
      accessibilityLabel="Drawing: a phone scans an answer script on a clipboard, ticks appear beside each answer, the score 31 out of 40 pops up, and the marked script slides onto the pile."
    >
      {width > 0 ? (
        <>
          <Piece k={k} box={[0, 0, VW, VH]} svg={<Path d="M58 352 C 46 268, 104 206, 196 202 C 262 199, 300 160, 382 166 C 470 172, 528 238, 516 352 Z" fill={colors.primarySoft} />} />
          <Piece k={k} box={[36, 22, 152, 152]} style={{ transform: [{ scale: a.sun }] }} svg={<Circle cx={112} cy={98} r={72} fill={colors.accent} />} />
          <Piece
            k={k}
            box={[0, 0, VW, VH]}
            svg={
              <G>
                <Rect x={72} y={66} width={196} height={126} rx={6} fill={colors.heroGreen} stroke={INK} strokeWidth={3} />
                <SvgText x={92} y={106} fontSize={24} fontWeight="700" fontStyle="italic" fill="#FFFFFF">
                  1. B   2. D
                </SvgText>
                <SvgText x={92} y={140} fontSize={24} fontWeight="700" fontStyle="italic" fill="#FFFFFF">
                  3. A   4. C
                </SvgText>
                <Path d="M94 160 C 140 156, 190 162, 240 157" stroke="#FFFFFF" strokeWidth={2} fill="none" strokeLinecap="round" opacity={0.7} />
                <Path d="M66 196 H274" stroke={INK} strokeWidth={3} strokeLinecap="round" />
                <Rect x={226} y={188} width={18} height={6} rx={2} fill="#FFFFFF" stroke={INK} strokeWidth={1.5} />
                <Rect x={52} y={348} width={468} height={15} rx={3} fill={colors.accentSoft} stroke={INK} strokeWidth={3} />
                <Path d="M84 363 V436 M488 363 V436" stroke={INK} strokeWidth={3} strokeLinecap="round" />
                <Rect x={404} y={334} width={98} height={9} rx={1.5} fill="#FFFFFF" stroke={INK} strokeWidth={2} />
                <Rect x={398} y={325} width={98} height={9} rx={1.5} fill="#FFFFFF" stroke={INK} strokeWidth={2} />
                <Rect x={406} y={316} width={98} height={9} rx={1.5} fill="#FFFFFF" stroke={INK} strokeWidth={2} />
                <Circle cx={454} cy={294} r={13} fill={colors.success} stroke={INK} strokeWidth={2} />
                <Path d="M448 294 l4 4 l8 -9" stroke="#FFFFFF" strokeWidth={2.6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
                <Rect x={148} y={214} width={214} height={138} rx={8} fill={colors.primaryDark} stroke={INK} strokeWidth={3} />
              </G>
            }
          />
          <Piece k={k} box={[440, 44, 28, 28]} style={{ transform: [{ rotate: a.spin }] }} svg={<Rect x={444} y={48} width={20} height={20} fill={colors.success} />} />
          <Piece k={k} box={[28, 288, 43, 41]} style={{ transform: [{ translateY: a.bob }] }} svg={<Path d="M30 290 h15 v22 h24 v15 h-39 Z" fill={colors.danger} />} />
          <Piece k={k} box={[520, 104, 24, 24]} style={{ opacity: a.twinkleA }} svg={<Path d="M532 108 v16 M524 116 h16" stroke={colors.accent} strokeWidth={3} strokeLinecap="round" />} />
          <Piece k={k} box={[290, 26, 20, 20]} style={{ opacity: a.twinkleB }} svg={<Path d="M300 30 v12 M294 36 h12" stroke={colors.primary} strokeWidth={3} strokeLinecap="round" />} />
          <Piece k={k} box={[33, 207, 14, 14]} style={{ opacity: a.twinkleB }} svg={<Circle cx={40} cy={214} r={5} fill={colors.primary} />} />

          <Piece
            k={k}
            box={[-35, -8, 67, 16]}
            at={[112, 340]}
            style={{ transform: [{ translateX: a.roll }, { rotate: a.rollTurn }] }}
            svg={
              <G>
                <Rect x={-26} y={-5} width={44} height={10} rx={2} fill={colors.accent} stroke={INK} strokeWidth={2} />
                <Path d="M18 -5 L30 0 L18 5 Z" fill={colors.accentSoft} stroke={INK} strokeWidth={2} strokeLinejoin="round" />
                <Rect x={-33} y={-5} width={7} height={10} rx={1.5} fill={colors.primary} stroke={INK} strokeWidth={2} />
              </G>
            }
          />

          <Piece
            k={k}
            box={sheetBox}
            style={{ opacity: a.sheetO, transform: [{ translateX: a.sheetX }, { translateY: a.sheetY }, { scale: a.sheetS }, { rotate: a.sheetR }] }}
            svg={
              <G>
                <Rect x={160} y={228} width={190} height={116} rx={2} fill="#FFFFFF" stroke={INK} strokeWidth={2} />
                <SvgText x={172} y={250} fontSize={15} fontStyle="italic" fontWeight="700" fill={colors.primaryDark}>
                  Chiamaka O.
                </SvgText>
                <Path d="M172 256 H262" stroke={colors.faint} strokeWidth={1.5} />
                {FILLED.map((f, r) => (
                  <G key={r}>
                    <SvgText x={172} y={275 + r * 16} fontSize={10} fontWeight="600" fill={colors.muted}>
                      {String(r + 1)}
                    </SvgText>
                    {[0, 1, 2, 3].map((c) => (
                      <Circle key={c} cx={190 + c * 15} cy={271 + r * 16} r={5} stroke={INK} strokeWidth={1.4} fill={c === f ? INK : '#FFFFFF'} />
                    ))}
                  </G>
                ))}
              </G>
            }
          >
            {TICKS.map((t, i) => (
              <Piece
                key={i}
                k={k}
                box={t.box}
                origin={[sheetBox[0], sheetBox[1]]}
                style={{ opacity: a.ticks[i].o, transform: [{ scale: a.ticks[i].s }] }}
                svg={<Path d={t.d} fill="none" stroke={t.color} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />}
              />
            ))}
            <Piece
              k={k}
              box={[278, 280, 66, 28]}
              origin={[sheetBox[0], sheetBox[1]]}
              style={{ opacity: a.cardO, transform: [{ scale: a.cardS }] }}
              svg={
                <SvgText x={282} y={300} fontSize={20} fontStyle="italic" fontWeight="800" fill={colors.danger}>
                  31/40
                </SvgText>
              }
            />
          </Piece>

          <Piece k={k} box={[222, 202, 66, 24]} svg={<Rect x={224} y={204} width={62} height={20} rx={5} fill={colors.faint} stroke={INK} strokeWidth={3} />} />
          <Piece
            k={k}
            box={[176, 194, 218, 46]}
            style={{ opacity: a.cone }}
            svg={<Path d="M350 206 L392 196 L352 238 L178 238 Z" fill={colors.accentSoft} stroke={INK} strokeWidth={2} strokeLinejoin="round" />}
          />

          <Piece
            k={k}
            box={phoneBox}
            at={phoneAt}
            style={{ transform: [{ translateY: a.bob }, { rotate: '-14deg' }] }}
            svg={
              <G>
                <Rect x={-46} y={-84} width={92} height={168} rx={16} fill={INK} />
                <Rect x={-40} y={-74} width={80} height={148} rx={9} fill={colors.bg} />
                <Circle cx={0} cy={-79} r={2} fill={colors.muted} />
                <Rect x={-30} y={-62} width={60} height={104} rx={2} fill="#FFFFFF" stroke={colors.faint} strokeWidth={1.5} />
                {FILLED.map((f, r) =>
                  [0, 1, 2, 3].map((c) => (
                    <Circle key={`${r}${c}`} cx={-17 + c * 11} cy={-44 + r * 16} r={3.6} stroke={INK} strokeWidth={1} fill={c === f ? INK : '#FFFFFF'} />
                  )),
                )}
                <Path d="M-34 -54 v-12 h12 M22 -66 h12 v12 M34 34 v12 h-12 M-22 46 h-12 v-12" stroke={colors.accent} strokeWidth={3} fill="none" strokeLinecap="round" />
                <Rect x={-26} y={54} width={52} height={12} rx={6} fill={colors.primary} />
              </G>
            }
          >
            <Piece
              k={k}
              box={[-36, -74, 72, 14]}
              at={phoneAt}
              origin={phoneOrigin}
              style={{ opacity: a.beamO, transform: [{ translateY: a.beamY }] }}
              svg={
                <G>
                  <Rect x={-36} y={-74} width={72} height={12} fill={colors.primary} opacity={0.16} />
                  <Rect x={-36} y={-63} width={72} height={3} rx={1.5} fill={colors.primary} />
                </G>
              }
            />
          </Piece>

          <Piece
            k={k}
            box={[-62, -36, 124, 72]}
            at={[468, 156]}
            style={{ opacity: a.cardO, transform: [{ scale: a.cardS }] }}
            svg={
              <G>
                <Rect x={-60} y={-34} width={120} height={68} rx={14} fill="#FFFFFF" stroke={INK} strokeWidth={2.5} />
                <Circle cx={-32} cy={0} r={16} fill="none" stroke={colors.primarySoft} strokeWidth={6} />
                <Circle
                  cx={-32}
                  cy={0}
                  r={16}
                  fill="none"
                  stroke={colors.primary}
                  strokeWidth={6}
                  strokeLinecap="round"
                  strokeDasharray={`${2 * Math.PI * 16 * 0.78} ${2 * Math.PI * 16}`}
                  transform="rotate(-90 -32 0)"
                />
                <SvgText x={-8} y={-1} fontSize={20} fontWeight="800" fill={colors.text}>
                  31/40
                </SvgText>
                <SvgText x={-8} y={17} fontSize={12} fontWeight="700" fill={colors.success}>
                  Pass · 78%
                </SvgText>
              </G>
            }
          />
        </>
      ) : null}
    </View>
  );
}
