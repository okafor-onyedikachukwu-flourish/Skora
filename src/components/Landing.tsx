import { Ionicons } from '@expo/vector-icons';
import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Logo } from './Photo';
import { ScanScene } from './ScanScene';
import { colors, radius, space } from './theme';
import type { IconName } from './ui';

const CHECKS = ['No log-in', 'Works without internet', 'Scores stay on this phone'];

const STEPS: { title: string; text: string; bg: string; fg: string }[] = [
  {
    title: 'Set the answer key',
    text: 'Type or paste the whole key ("ABDC CADB…"), choose options A–D or A–E, and set the marks for each question.',
    bg: colors.primarySoft,
    fg: colors.primary,
  },
  {
    title: 'Scan the scripts',
    text: 'Print Skora bubble sheets, or let students write their answers on any paper. Photograph each script.',
    bg: colors.accentSoft,
    fg: colors.accentText,
  },
  {
    title: 'Check and save',
    text: "See the score straight away. Tap the right letter for anything highlighted, confirm the student's name, and save.",
    bg: colors.successSoft,
    fg: colors.success,
  },
];

const FEATURES: { icon: IconName; title: string; text: string }[] = [
  { icon: 'create-outline', title: 'Reads handwriting', text: "Skora's own reader runs on the phone. Hard-to-read answers can go to Gemini when you're online." },
  { icon: 'print-outline', title: 'Bubble sheets to print', text: 'Make answer sheets for any exam as a PDF, or send them to a print shop.' },
  { icon: 'bar-chart-outline', title: 'Scores and reports', text: 'Class average, pass rate, the questions most students missed, and a spreadsheet to share.' },
  { icon: 'people-outline', title: 'Class lists', text: 'Add a class list and Skora suggests names as you save, or reads the name off the script.' },
  { icon: 'lock-closed-outline', title: 'Private', text: 'No accounts. Back up to Google Drive or WhatsApp whenever you like.' },
];

/**
 * Skora's welcome page: what it does, the moving picture, how it works. The first open ends with
 * setting up (`footer`); opened again from Settings, it ends with a way back.
 */
export function Landing({ footer }: { footer: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.card }}
      contentContainerStyle={{ paddingTop: insets.top + space.lg, paddingBottom: insets.bottom + space.xl }}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.pad}>
        <Logo />
        <View style={styles.pill}>
          <Text style={styles.pillText}>For teachers who mark objective exams</Text>
        </View>
        <Text style={styles.h1}>Mark objective scripts in minutes.</Text>
        <Text style={styles.lead}>
          Type the answer key once. Then point your phone at each script: a Skora bubble sheet, or answers written on any paper. Skora reads
          the answers, marks them and shows the score.
        </Text>
      </View>

      <View style={{ paddingHorizontal: space.md, marginTop: space.lg }}>
        <ScanScene />
      </View>

      <View style={[styles.pad, styles.checks]}>
        {CHECKS.map((c) => (
          <View key={c} style={styles.check}>
            <Ionicons name="checkmark" size={18} color={colors.success} />
            <Text style={styles.checkText}>{c}</Text>
          </View>
        ))}
      </View>

      <View style={styles.band}>
        <View style={{ flex: 1 }}>
          <Text style={styles.stat}>97.9%</Text>
          <Text style={styles.statText}>of handwritten A–E answers read right in testing</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.stat}>98.7%</Text>
          <Text style={styles.statText}>of handwritten digits read right</Text>
        </View>
      </View>
      <Text style={[styles.pad, styles.small]}>Anything Skora isn&apos;t sure of is highlighted for you to check, so no score is saved on a guess.</Text>

      <View style={styles.pad}>
        <Text style={styles.h2}>How it works</Text>
        <View style={{ gap: space.md }}>
          {STEPS.map((s, i) => (
            <View key={s.title} style={styles.step}>
              <View style={[styles.num, { backgroundColor: s.bg }]}>
                <Text style={[styles.numText, { color: s.fg }]}>{i + 1}</Text>
              </View>
              <View style={{ flex: 1, gap: 4 }}>
                <Text style={styles.h3}>{s.title}</Text>
                <Text style={styles.body}>{s.text}</Text>
              </View>
            </View>
          ))}
        </View>

        <Text style={styles.h2}>What Skora does</Text>
        <View style={{ gap: space.lg }}>
          {FEATURES.map((f) => (
            <View key={f.title} style={{ flexDirection: 'row', gap: space.md }}>
              <View style={styles.icon}>
                <Ionicons name={f.icon} size={20} color={colors.primary} />
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={styles.h3}>{f.title}</Text>
                <Text style={styles.body}>{f.text}</Text>
              </View>
            </View>
          ))}
        </View>
      </View>

      <View style={[styles.pad, { marginTop: 32 }]}>{footer}</View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  pad: { paddingHorizontal: space.xl },
  pill: { alignSelf: 'flex-start', backgroundColor: colors.accentSoft, borderRadius: radius.pill, paddingVertical: 6, paddingHorizontal: 12, marginTop: space.xl },
  pillText: { fontSize: 13, fontWeight: '600', color: colors.accentText },
  h1: { fontSize: 34, lineHeight: 39, fontWeight: '800', color: colors.text, letterSpacing: -0.8, marginTop: space.md },
  lead: { fontSize: 16, lineHeight: 24, color: colors.muted, marginTop: space.md },
  checks: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, columnGap: space.lg, marginTop: space.md },
  check: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  checkText: { fontSize: 14, fontWeight: '600', color: colors.text },
  band: {
    flexDirection: 'row',
    gap: space.lg,
    backgroundColor: colors.bg,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: colors.border,
    paddingVertical: space.xl,
    paddingHorizontal: space.xl,
    marginTop: space.xl,
  },
  stat: { fontSize: 30, fontWeight: '800', color: colors.primary, letterSpacing: -0.6 },
  statText: { fontSize: 13, lineHeight: 18, color: colors.muted, marginTop: 2 },
  small: { fontSize: 13, lineHeight: 19, color: colors.muted, marginTop: space.md },
  h2: { fontSize: 24, fontWeight: '800', color: colors.text, letterSpacing: -0.4, marginTop: 32, marginBottom: space.lg },
  h3: { fontSize: 16, fontWeight: '700', color: colors.text },
  body: { fontSize: 14, lineHeight: 21, color: colors.muted },
  step: { flexDirection: 'row', gap: space.md, backgroundColor: colors.card, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, padding: space.lg },
  num: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  numText: { fontSize: 18, fontWeight: '800' },
  icon: { width: 40, height: 40, borderRadius: 12, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
});
