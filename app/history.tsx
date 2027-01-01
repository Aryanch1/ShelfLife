import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { EmptyState, GhostButton, Rise, Screen, ShelfCard } from '@/components/ui';
import { wasteStats } from '@/lib/shelf';
import { useApp } from '@/lib/store';
import { font, palette, type } from '@/lib/theme';

export default function HistoryScreen() {
  const { history, clearHistory, items } = useApp();
  const stats = wasteStats(items);
  return (
    <Screen>
      <Rise index={0}>
        <Text style={styles.kicker}>HISTORY</Text>
        <Text style={styles.display}>Saved, donated, learned.</Text>
        <Text style={styles.body}>
          Waste saved so far: {stats.wasteSaved} item{stats.wasteSaved === 1 ? '' : 's'} ({stats.usedBeforeExpiry} used in time, {stats.donated} donated, {stats.thrown} thrown out).
        </Text>
      </Rise>
      {history.length === 0 ? (
        <EmptyState icon="time-outline" title="No history yet" body="Adding, using, donating and coach asks will appear here, newest first." />
      ) : (
        <>
          {history.map((entry, index) => (
            <Rise key={entry.id} index={Math.min(index, 6)}>
              <ShelfCard>
                <Text style={styles.entryTitle}>{entry.title}</Text>
                <Text style={styles.entryMeta}>{new Date(entry.at).toLocaleString()}{entry.detail ? ` · ${entry.detail}` : ''}</Text>
              </ShelfCard>
            </Rise>
          ))}
          <View>
            <GhostButton label="Clear history" onPress={clearHistory} />
          </View>
        </>
      )}
    </Screen>
  );
}
const styles = StyleSheet.create({
  kicker: { ...type.label, color: palette.tomato },
  display: { fontFamily: font.display, fontSize: 38, lineHeight: 42, color: palette.ink, marginTop: 6 },
  body: { ...type.body, color: palette.inkSoft, marginTop: 8 },
  entryTitle: { ...type.subtitle, color: palette.ink },
  entryMeta: { ...type.caption, color: palette.inkLight, marginTop: 4 },
});
