import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Chip, Field, GhostButton, PrimaryButton, Rise, Screen, SectionTitle, ShelfCard } from '@/components/ui';
import { addDaysIso, todayIso, validateItemInput } from '@/lib/shelf';
import { useApp } from '@/lib/store';
import { font, palette, type } from '@/lib/theme';
import { CATEGORIES, DISCLAIMER, LOCATIONS, type Category, type LocationId } from '@/lib/types';

export default function AddScreen() {
  const router = useRouter();
  const { addItem, recordHistory } = useApp();
  const today = todayIso();
  const [name, setName] = useState('');
  const [category, setCategory] = useState<Category>('pantry');
  const [location, setLocation] = useState<LocationId>('pantry');
  const [expiryDate, setExpiryDate] = useState(addDaysIso(today, 14));
  const [quantity, setQuantity] = useState(1);
  const [opened, setOpened] = useState(false);
  const [openedDate, setOpenedDate] = useState(today);
  const [error, setError] = useState<string | null>(null);

  const save = () => {
    const input = {
      name, category, location, expiryDate: expiryDate.trim(), quantity,
      openedDate: opened ? openedDate.trim() : null,
    };
    const problem = validateItemInput(input, today);
    if (problem) { setError(problem); return; }
    const item = addItem(input);
    recordHistory(`Added: ${item.name}`, 'add', `Expires ${item.expiryDate}, quantity ${item.quantity}`);
    router.replace('/');
  };

  return (
    <Screen>
      <Rise index={0}>
        <Text style={styles.kicker}>ADD TO SHELF</Text>
        <Text style={styles.display}>One date, saved from the bin.</Text>
        <Text style={styles.body}>Copy the expiry date exactly as printed on the package. ShelfLife sorts it into an urgency band and keeps it visible.</Text>
      </Rise>
      <ShelfCard>
        <View style={styles.form}>
          <Field label="Item name" placeholder="Greek yogurt, canned beans, sunscreen…" value={name} onChangeText={setName} autoCapitalize="words" />
          <SectionTitle>Category</SectionTitle>
          <View style={styles.chipRow}>
            {CATEGORIES.map((c) => (
              <Chip key={c.id} label={c.label} selected={category === c.id} onPress={() => setCategory(c.id)} />
            ))}
          </View>
          <Text style={styles.hint}>{CATEGORIES.find((c) => c.id === category)?.hint}</Text>
          <SectionTitle>Where it lives</SectionTitle>
          <View style={styles.chipRow}>
            {LOCATIONS.map((l) => (
              <Chip key={l.id} label={l.label} selected={location === l.id} onPress={() => setLocation(l.id)} />
            ))}
          </View>
          <Field label="Expiry date (YYYY-MM-DD)" placeholder="2027-01-15" value={expiryDate} onChangeText={setExpiryDate} autoCapitalize="none" keyboardType="numbers-and-punctuation" />
          <View style={styles.chipRow}>
            {[3, 7, 14, 30, 90].map((d) => (
              <Chip key={d} label={`In ${d} days`} selected={expiryDate === addDaysIso(today, d)} onPress={() => setExpiryDate(addDaysIso(today, d))} />
            ))}
          </View>
          <SectionTitle>Quantity</SectionTitle>
          <View style={styles.stepperRow}>
            <GhostButton label="−" onPress={() => setQuantity((q) => Math.max(1, q - 1))} />
            <Text style={styles.quantity}>{quantity}</Text>
            <GhostButton label="+" onPress={() => setQuantity((q) => Math.min(999, q + 1))} />
          </View>
          <SectionTitle>Opened yet?</SectionTitle>
          <View style={styles.chipRow}>
            <Chip label="Still sealed" selected={!opened} onPress={() => setOpened(false)} />
            <Chip label="Already opened" selected={opened} onPress={() => setOpened(true)} />
          </View>
          {opened ? (
            <Field label="Opened date (YYYY-MM-DD)" placeholder={today} value={openedDate} onChangeText={setOpenedDate} autoCapitalize="none" keyboardType="numbers-and-punctuation" />
          ) : (
            <Text style={styles.hint}>Sealed pantry food can enter the donate window before it expires.</Text>
          )}
          {error ? <Text style={styles.error}>{error}</Text> : null}
          <PrimaryButton label="Put it on the shelf" onPress={save} />
        </View>
      </ShelfCard>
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
  stepperRow: { flexDirection: 'row', alignItems: 'center', gap: 18 },
  quantity: { fontFamily: font.display, fontSize: 34, color: palette.ink, minWidth: 52, textAlign: 'center' },
  error: { ...type.bodyStrong, color: palette.error },
  disclaimer: { ...type.caption, color: palette.inkLight, textAlign: 'center', lineHeight: 18 },
});
