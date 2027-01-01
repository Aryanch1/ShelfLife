import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Chip, Field, GlassCard, PrimaryButton, Rise, Screen, SectionTitle, ShelfCard } from '@/components/ui';
import { coachMessage } from '@/lib/ai';
import { useApp } from '@/lib/store';
import { font, palette, radii, type } from '@/lib/theme';
import { DISCLAIMER, type CoachKind, type CoachResult } from '@/lib/types';

const KINDS: { id: CoachKind; label: string; hint: string }[] = [
  { id: 'use-first', label: 'What to use first', hint: 'What to cook or use before anything else' },
  { id: 'storage', label: 'Storage tips', hint: 'Keep it fresh and visible for longer' },
  { id: 'donate', label: 'Donate window', hint: 'Sealed pantry food someone else can use' },
];

export default function CoachScreen() {
  const { items, recordHistory } = useApp();
  const [kind, setKind] = useState<CoachKind>('use-first');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<CoachResult | null>(null);

  const ask = async () => {
    setBusy(true);
    try {
      const answer = await coachMessage(kind, items, note);
      setResult(answer);
      recordHistory(`Coach: ${KINDS.find((k) => k.id === kind)?.label}`, 'coach', answer.source === 'live' ? 'Live coach reply' : 'DEMO coach reply');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen>
      <Rise index={0}>
        <Text style={styles.kicker}>PLAIN WORDS COACH</Text>
        <Text style={styles.display}>Dinner, not the bin.</Text>
        <Text style={styles.body}>Ask what to cook or use first, how to store things so they stay visible, or what is ready to donate. Answers are general guidance only.</Text>
      </Rise>
      <ShelfCard>
        <View style={styles.form}>
          <SectionTitle>Ask about</SectionTitle>
          <View style={styles.chipRow}>
            {KINDS.map((k) => (
              <Chip key={k.id} label={k.label} selected={kind === k.id} onPress={() => setKind(k.id)} />
            ))}
          </View>
          <Text style={styles.hint}>{KINDS.find((k) => k.id === kind)?.hint}</Text>
          <Field label="Anything to add? (optional)" placeholder="Cooking for two tonight…" value={note} onChangeText={setNote} />
          <PrimaryButton label="Ask the coach" loading={busy} onPress={() => void ask()} />
        </View>
      </ShelfCard>
      {result ? (
        <GlassCard>
          <View style={styles.sourcePill}>
            <Text style={styles.sourceText}>{result.source === 'live' ? 'LIVE COACH' : 'DEMO COACH'}</Text>
          </View>
          <Text style={styles.message}>{result.message}</Text>
          {result.tips.map((tip, i) => (
            <Text key={i} style={styles.tip}>• {tip}</Text>
          ))}
        </GlassCard>
      ) : (
        <GlassCard>
          <Text style={styles.message}>Your coach reads the use first list, the urgency bands and the donate window, then answers in plain words.</Text>
          <Text style={styles.tip}>• Most food waste is forgotten food. A visible countdown turns waste into dinner.</Text>
        </GlassCard>
      )}
      <Text style={styles.disclaimer}>{DISCLAIMER}</Text>
    </Screen>
  );
}
const styles = StyleSheet.create({
  kicker: { ...type.label, color: palette.tomato },
  display: { fontFamily: font.display, fontSize: 38, lineHeight: 42, color: palette.ink, marginTop: 6 },
  body: { ...type.body, color: palette.inkSoft, marginTop: 8 },
  form: { gap: 14 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  hint: { ...type.caption, color: palette.inkLight },
  sourcePill: { alignSelf: 'flex-start', backgroundColor: palette.oliveSoft, borderRadius: radii.pill, paddingHorizontal: 10, paddingVertical: 4, marginBottom: 12 },
  sourceText: { fontSize: 11, fontWeight: '800', letterSpacing: 0.8, color: palette.oliveDeep },
  message: { ...type.body, fontSize: 17, lineHeight: 26, color: palette.ink },
  tip: { ...type.body, color: palette.inkSoft, marginTop: 10 },
  disclaimer: { ...type.caption, color: palette.inkLight, textAlign: 'center', lineHeight: 18 },
});
