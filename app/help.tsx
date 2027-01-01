import { useRouter } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { BandPill, GhostButton, Rise, Screen, SectionTitle, ShelfCard } from '@/components/ui';
import { BAND_ORDER } from '@/lib/shelf';
import { font, palette, type } from '@/lib/theme';
import { DISCLAIMER, type UrgencyBand } from '@/lib/types';

const BAND_HELP: Record<UrgencyBand, string> = {
  expired: 'Past the printed date. When in doubt, throw it out, and mark it here so the shelf stays honest.',
  today: 'Expires today. Cook it, use it, or move it to the front row right now.',
  week: 'Expires within 7 days. Plan it into a meal or routine this week.',
  month: 'Expires within 30 days. Keep it visible; sealed pantry food here may enter the donate window.',
  fine: 'More than 30 days left. Rest easy, and check the shelf again next week.',
};

export default function HelpScreen() {
  const router = useRouter();
  return (
    <Screen>
      <Rise index={0}>
        <Text style={styles.kicker}>HELP</Text>
        <Text style={styles.display}>A visible countdown beats a perfect memory.</Text>
        <Text style={styles.body}>Most food waste is forgotten food. ShelfLife turns every package date into a countdown you can see, sorted so the most urgent item is always first.</Text>
      </Rise>
      <SectionTitle>The five urgency bands</SectionTitle>
      {BAND_ORDER.map((band, index) => (
        <Rise key={band} index={index + 1}>
          <ShelfCard>
            <BandPill band={band} />
            <Text style={styles.body}>{BAND_HELP[band]}</Text>
          </ShelfCard>
        </Rise>
      ))}
      <SectionTitle>Donate window</SectionTitle>
      <ShelfCard>
        <Text style={styles.body}>Unopened shelf stable pantry food with 3 to 30 days left is flagged for donation, early enough for a food bank to pass it on. Never donate opened or expired food.</Text>
      </ShelfCard>
      <SectionTitle>Waste saved counter</SectionTitle>
      <ShelfCard>
        <Text style={styles.body}>Every item you use before its date, and everything you donate, adds to your waste saved counter on the shelf screen.</Text>
      </ShelfCard>
      <SectionTitle>Coach</SectionTitle>
      <ShelfCard>
        <View style={styles.form}>
          <Text style={styles.body}>The plain words coach suggests what to cook or use first, storage tips, and donate window picks from your own shelf.</Text>
          <GhostButton label="Ask the coach" onPress={() => router.replace('/coach')} />
          <GhostButton label="Back to settings" onPress={() => router.replace('/settings')} />
        </View>
      </ShelfCard>
      <Text style={styles.disclaimer}>{DISCLAIMER}</Text>
    </Screen>
  );
}
const styles = StyleSheet.create({
  kicker: { ...type.label, color: palette.tomato },
  display: { fontFamily: font.display, fontSize: 36, lineHeight: 40, color: palette.ink, marginTop: 6 },
  body: { ...type.body, color: palette.inkSoft, marginTop: 8 },
  form: { gap: 12 },
  disclaimer: { ...type.caption, color: palette.inkLight, textAlign: 'center', lineHeight: 18 },
});
