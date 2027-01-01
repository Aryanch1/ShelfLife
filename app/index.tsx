import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { BAND_COLORS, BandPill, Chip, CountdownRing, EmptyState, GhostButton, GlassCard, PrimaryButton, Rise, Screen, SectionTitle, ShelfCard } from '@/components/ui';
import { BAND_LABELS, BAND_ORDER, bandCounts, bandOf, daysLabel, daysUntil, donateCandidates, isDonateCandidate, nearestExpiryDays, sortUseFirst, todayIso, wasteStats } from '@/lib/shelf';
import { useApp, type ResolveOutcome } from '@/lib/store';
import { font, palette, radii, type, useResponsive } from '@/lib/theme';
import { CATEGORIES, LOCATIONS, type ShelfItem, type UrgencyBand } from '@/lib/types';

function categoryLabel(item: ShelfItem): string {
  return CATEGORIES.find((c) => c.id === item.category)?.label ?? item.category;
}
function locationLabel(item: ShelfItem): string {
  return LOCATIONS.find((l) => l.id === item.location)?.label ?? item.location;
}

export default function ShelfScreen() {
  const router = useRouter();
  const { items, resolveItem, deleteItem, recordHistory, demoActive, clearDemo } = useApp();
  const { twoPane } = useResponsive();
  const [filter, setFilter] = useState<UrgencyBand | 'all'>('all');
  const [notice, setNotice] = useState<string | null>(null);
  const today = todayIso();
  const active = useMemo(() => sortUseFirst(items, today), [items, today]);
  const counts = useMemo(() => bandCounts(items, today), [items, today]);
  const stats = useMemo(() => wasteStats(items), [items]);
  const donate = useMemo(() => donateCandidates(items, today), [items, today]);
  const nearest = nearestExpiryDays(items, today);
  const visible = filter === 'all' ? active : active.filter((i) => bandOf(i, today) === filter);

  const resolve = (item: ShelfItem, outcome: ResolveOutcome) => {
    resolveItem(item.id, outcome);
    const verb = outcome === 'used' ? 'Used' : outcome === 'donated' ? 'Donated' : 'Thrown out';
    recordHistory(`${verb}: ${item.name}`, outcome, `Expiry ${item.expiryDate}, quantity ${item.quantity}`);
    setNotice(outcome === 'thrown'
      ? `${item.name} marked thrown out. The countdown did its job next time.`
      : `${item.name} saved from waste. Your counter below just grew.`);
  };

  const hero = (
    <Rise index={0}>
      <GlassCard>
        <View style={[styles.heroRow, twoPane ? styles.heroRowWide : null]}>
          <View style={styles.heroText}>
            <Text style={styles.kicker}>YOUR SHELF</Text>
            <Text style={styles.display}>Use it before you lose it.</Text>
            <Text style={styles.body}>
              {active.length === 0
                ? 'Nothing tracked yet. Add the first item and the countdown starts.'
                : `${active.length} item${active.length === 1 ? '' : 's'} tracked. The most urgent sits at the top, always.`}
            </Text>
            <View style={styles.statRow}>
              <View style={styles.statBox}>
                <Text style={styles.statNumber}>{stats.wasteSaved}</Text>
                <Text style={styles.statLabel}>WASTE SAVED</Text>
              </View>
              <View style={styles.statBox}>
                <Text style={styles.statNumber}>{stats.donated}</Text>
                <Text style={styles.statLabel}>DONATED</Text>
              </View>
              <View style={styles.statBox}>
                <Text style={styles.statNumber}>{counts.expired + counts.today}</Text>
                <Text style={styles.statLabel}>ACT NOW</Text>
              </View>
            </View>
          </View>
          <CountdownRing days={nearest} size={twoPane ? 196 : 168} />
        </View>
      </GlassCard>
    </Rise>
  );

  const list = (
    <>
      <SectionTitle>Use first</SectionTitle>
      <View style={styles.chipRow}>
        <Chip label={`All ${active.length}`} selected={filter === 'all'} onPress={() => setFilter('all')} />
        {BAND_ORDER.map((band) => (
          <Chip key={band} label={`${BAND_LABELS[band]} ${counts[band]}`} selected={filter === band} onPress={() => setFilter(band)} />
        ))}
      </View>
      {notice ? <Text style={styles.notice}>{notice}</Text> : null}
      {visible.length === 0 ? (
        <EmptyState icon="basket-outline" title={active.length === 0 ? 'Your shelf is empty' : 'Nothing in this band'}
          body={active.length === 0 ? 'Add pantry, fridge, medicine, cosmetics or household items with the date printed on the package.' : 'Try another urgency band above, or add a new item.'} />
      ) : visible.map((item, index) => {
        const band = bandOf(item, today);
        const days = daysUntil(item.expiryDate, today);
        return (
          <Rise key={item.id} index={Math.min(index + 1, 6)}>
            <View style={[styles.row, { borderLeftColor: BAND_COLORS[band].fg }]}>
              <View style={styles.rowHead}>
                <Text style={styles.rowName}>{item.name}</Text>
                <BandPill band={band} />
              </View>
              <Text style={styles.rowMeta}>
                {categoryLabel(item)} · {locationLabel(item)} · Qty {item.quantity} · Expires {item.expiryDate} · {daysLabel(days)}
                {item.openedDate ? ` · Opened ${item.openedDate}` : ' · Unopened'}
                {item.demo ? ' · DEMO item' : ''}
              </Text>
              {isDonateCandidate(item, today) ? (
                <Text style={styles.donateNote}>In the donate window: unopened pantry food with time for a food bank to use it.</Text>
              ) : null}
              <View style={styles.actionRow}>
                <Pressable onPress={() => resolve(item, 'used')} accessibilityRole="button" style={[styles.action, styles.actionUsed]}>
                  <Text style={styles.actionUsedText}>Used it</Text>
                </Pressable>
                {isDonateCandidate(item, today) ? (
                  <Pressable onPress={() => resolve(item, 'donated')} accessibilityRole="button" style={[styles.action, styles.actionDonate]}>
                    <Text style={styles.actionDonateText}>Donate</Text>
                  </Pressable>
                ) : null}
                <Pressable onPress={() => resolve(item, 'thrown')} accessibilityRole="button" style={styles.action}>
                  <Text style={styles.actionText}>Throw out</Text>
                </Pressable>
                <Pressable onPress={() => { deleteItem(item.id); setNotice(`${item.name} removed from your shelf.`); }} accessibilityRole="button" style={styles.action}>
                  <Ionicons name="trash-outline" size={16} color={palette.inkLight} />
                </Pressable>
              </View>
            </View>
          </Rise>
        );
      })}
    </>
  );

  return (
    <Screen onRefresh={() => setNotice('Shelf refreshed. Dates rechecked against today.')}>
      {twoPane ? (
        <View style={styles.twoPane}>
          <View style={styles.paneLeft}>
            {hero}
            <PrimaryButton label="Add an item" onPress={() => router.replace('/add')} />
            {donate.length ? (
              <ShelfCard highlight>
                <Text style={styles.cardTitle}>Donate window open</Text>
                <Text style={styles.body}>{donate.length} unopened pantry item{donate.length === 1 ? '' : 's'} could feed someone instead of expiring: {donate.map((i) => i.name).join(', ')}.</Text>
                <GhostButton label="Ask the coach" onPress={() => router.replace('/coach')} />
              </ShelfCard>
            ) : null}
          </View>
          <View style={styles.paneRight}>{list}</View>
        </View>
      ) : (
        <>
          {hero}
          <PrimaryButton label="Add an item" onPress={() => router.replace('/add')} />
          {donate.length ? (
            <ShelfCard highlight>
              <Text style={styles.cardTitle}>Donate window open</Text>
              <Text style={styles.body}>{donate.length} unopened pantry item{donate.length === 1 ? '' : 's'} could feed someone instead of expiring: {donate.map((i) => i.name).join(', ')}.</Text>
              <GhostButton label="Ask the coach" onPress={() => router.replace('/coach')} />
            </ShelfCard>
          ) : null}
          {list}
        </>
      )}
      {demoActive ? (
        <ShelfCard>
          <Text style={styles.cardTitle}>Demo items on your shelf</Text>
          <Text style={styles.body}>Three labelled DEMO items show the bands in action. Remove them when you add your own.</Text>
          <GhostButton label="Remove demo items" onPress={clearDemo} />
        </ShelfCard>
      ) : null}
    </Screen>
  );
}
const styles = StyleSheet.create({
  twoPane: { flexDirection: 'row', gap: 22, alignItems: 'flex-start' },
  paneLeft: { flex: 5, gap: 18 },
  paneRight: { flex: 7, gap: 14 },
  heroRow: { gap: 18, alignItems: 'center' },
  heroRowWide: { flexDirection: 'row', alignItems: 'center' },
  heroText: { flex: 1, gap: 8, alignSelf: 'stretch' },
  kicker: { ...type.label, color: palette.tomato },
  display: { fontFamily: font.display, fontSize: 38, lineHeight: 42, color: palette.ink },
  body: { ...type.body, color: palette.inkSoft, marginTop: 4 },
  cardTitle: { ...type.subtitle, color: palette.ink },
  statRow: { flexDirection: 'row', gap: 12, marginTop: 12 },
  statBox: { flex: 1, backgroundColor: palette.cream, borderRadius: radii.md, paddingVertical: 12, alignItems: 'center' },
  statNumber: { fontFamily: font.display, fontSize: 28, color: palette.tomato },
  statLabel: { ...type.label, color: palette.inkLight, marginTop: 2 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  notice: { ...type.bodyStrong, color: palette.olive },
  row: { backgroundColor: palette.paper, borderRadius: radii.card, borderLeftWidth: 8, padding: 18, gap: 8, shadowColor: '#7A5A2E', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.12, shadowRadius: 12, elevation: 3 },
  rowHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 },
  rowName: { fontFamily: font.bold, fontSize: 19, color: palette.ink, flex: 1 },
  rowMeta: { ...type.body, color: palette.inkSoft },
  donateNote: { ...type.bodyStrong, color: palette.olive },
  actionRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4 },
  action: { borderRadius: radii.pill, paddingVertical: 9, paddingHorizontal: 15, backgroundColor: palette.cream, borderWidth: 1, borderColor: palette.line, minHeight: 40, justifyContent: 'center' },
  actionText: { fontSize: 14, fontWeight: '700', color: palette.inkSoft },
  actionUsed: { backgroundColor: palette.olive, borderColor: palette.olive },
  actionUsedText: { fontSize: 14, fontWeight: '800', color: palette.inkOnTomato },
  actionDonate: { backgroundColor: palette.tomato, borderColor: palette.tomato },
  actionDonateText: { fontSize: 14, fontWeight: '800', color: palette.inkOnTomato },
});
