import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Modal,
  SafeAreaView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StatusBar } from 'expo-status-bar';
import Onboarding from './src/Onboarding/Onboarding';
import AccountScreen from './src/AccountScreen/AccountScreen';
import DiaryScreen from './src/DiaryScreen/DiaryScreen';
import TownScreen from './src/TownScreen/TownScreen';
import AddFoodModal from './src/DiaryScreen/AddFoodModal';
import ItemMenuModal from './src/TownScreen/ItemMenuModal';
import Button from './src/Components/Button';
import { styles } from './src/styles';
import { Gender, Tab, MealSection, Profile, NutritionGoals, DiaryEntry, BuildItem, PlacedItem, InventoryItem, AppState } from './src/types';
import { foodDb, buildItems, blankState } from './src/gameData';

const STORAGE_KEY = 'nutritown-v1';

const todayISO = () => new Date().toISOString().slice(0, 10);
const uid = () => Math.random().toString(36).slice(2, 10);
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));
const round = (n: number, step = 1) => Math.round(n / step) * step;

function proposeGoals(age: number, heightCm: number, weightKg: number, gender: Gender): NutritionGoals {
  const bmr = gender === 'male'
    ? 10 * weightKg + 6.25 * heightCm - 5 * age + 5
    : 10 * weightKg + 6.25 * heightCm - 5 * age - 161;
  const calories = round(bmr * 1.45, 25);
  const protein = round(weightKg * 1.4);
  const fat = round((calories * 0.3) / 9);
  const carbs = round((calories - protein * 4 - fat * 9) / 4);
  return { calories, protein, carbs, fat };
}

function totalsForDate(diary: DiaryEntry[], date: string) {
  return diary.filter(e => e.date === date).reduce((acc, entry) => {
    const food = foodDb.find(f => f.id === entry.foodId);
    if (!food) return acc;
    acc.calories += food.calories * entry.quantity;
    acc.protein += food.protein * entry.quantity;
    acc.carbs += food.carbs * entry.quantity;
    acc.fat += food.fat * entry.quantity;
    return acc;
  }, { calories: 0, protein: 0, carbs: 0, fat: 0 });
}

function nutritionScore(totals: NutritionGoals, goals: NutritionGoals) {
  const calScore = 1 - Math.min(Math.abs(totals.calories - goals.calories) / Math.max(goals.calories, 1), 1);
  const pScore = Math.min(totals.protein / Math.max(goals.protein, 1), 1);
  const cScore = 1 - Math.min(Math.abs(totals.carbs - goals.carbs) / Math.max(goals.carbs, 1), 1);
  const fScore = 1 - Math.min(Math.abs(totals.fat - goals.fat) / Math.max(goals.fat, 1), 1);
  return Math.round((calScore * 0.35 + pScore * 0.3 + cScore * 0.175 + fScore * 0.175) * 100);
}

function creditsForScore(score: number) {
  if (score >= 90) return 80;
  if (score >= 75) return 55;
  if (score >= 60) return 35;
  if (score >= 40) return 15;
  return 0;
}

function adjustInventory(inventory: InventoryItem[], itemKey: string, delta: number) {
  const existing = inventory.find(i => i.itemKey === itemKey);
  if (!existing && delta > 0) return [...inventory, { itemKey, count: delta }];
  return inventory
    .map(i => i.itemKey === itemKey ? { ...i, count: i.count + delta } : i)
    .filter(i => i.count > 0);
}

export default function App() {
  const [state, setState] = useState<AppState>(blankState);
  const [ready, setReady] = useState(false);
  const [tab, setTab] = useState<Tab>('Town');
  const [selectedDate, setSelectedDate] = useState(todayISO());
  const [expandedMeal, setExpandedMeal] = useState<MealSection | null>('Breakfast');
  const [addOpen, setAddOpen] = useState(false);
  const [itemMenuOpen, setItemMenuOpen] = useState(false);
  const [buildConfirm, setBuildConfirm] = useState<BuildItem | null>(null);
  const [placingKey, setPlacingKey] = useState<string | null>(null);
  const [editingPlaced, setEditingPlaced] = useState<PlacedItem | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then(raw => {
      if (raw) setState(JSON.parse(raw));
      setReady(true);
    });
  }, []);

  useEffect(() => {
    if (ready) AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state, ready]);

  const totals = useMemo(() => totalsForDate(state.diary, selectedDate), [state.diary, selectedDate]);
  const score = state.profile ? nutritionScore(totals, state.profile.goals) : 0;
  const availableDailyCredits = Math.max(0, creditsForScore(score) - (state.claimedScores[selectedDate] || 0));

  const claimCredits = () => {
    if (availableDailyCredits <= 0) return Alert.alert('No credits ready', 'Improve today’s nutrition score or add more food diary entries first.');
    setState(s => ({
      ...s,
      credits: s.credits + availableDailyCredits,
      claimedScores: { ...s.claimedScores, [selectedDate]: creditsForScore(score) },
    }));
  };

  const buyItem = (item: BuildItem) => {
    if (state.credits < item.cost) return;
    setState(s => ({ ...s, credits: s.credits - item.cost, inventory: adjustInventory(s.inventory, item.key, 1) }));
    setBuildConfirm(null);
    setItemMenuOpen(false);
    setPlacingKey(item.key);
  };

  const placeOnTile = (x: number, y: number) => {
    if (!placingKey) return;
    if (state.placedItems.some(p => p.x === x && p.y === y)) return Alert.alert('Tile occupied', 'Choose an empty square.');
    setState(s => ({
      ...s,
      inventory: adjustInventory(s.inventory, placingKey, -1),
      placedItems: [...s.placedItems, { id: uid(), itemKey: placingKey, x, y }],
    }));
    setPlacingKey(null);
  };

  const deletePlaced = (placed: PlacedItem) => {
    setState(s => ({
      ...s,
      placedItems: s.placedItems.filter(p => p.id !== placed.id),
      inventory: adjustInventory(s.inventory, placed.itemKey, 1),
    }));
    setEditingPlaced(null);
  };

  if (!ready) return <SafeAreaView style={styles.center}><Text>Loading NutriTown...</Text></SafeAreaView>;
  if (!state.profile) return <Onboarding onComplete={profile => setState(s => ({ ...s, profile }))} />;

  return (
    <SafeAreaView style={styles.app}>
      <StatusBar style="dark" />
      <View style={styles.content}>
        {tab === 'Diary' && (
          <DiaryScreen
            selectedDate={selectedDate}
            setSelectedDate={setSelectedDate}
            diary={state.diary}
            totals={totals}
            goals={state.profile.goals}
            score={score}
            availableDailyCredits={availableDailyCredits}
            claimCredits={claimCredits}
            expandedMeal={expandedMeal}
            setExpandedMeal={setExpandedMeal}
            addOpen={() => setAddOpen(true)}
            removeEntry={(id) => setState(s => ({ ...s, diary: s.diary.filter(e => e.id !== id) }))}
            updateQty={(id, quantity) => setState(s => ({ ...s, diary: s.diary.map(e => e.id === id ? { ...e, quantity } : e) }))}
          />
        )}
        {tab === 'Town' && (
          <TownScreen
            credits={state.credits}
            placedItems={state.placedItems}
            placingKey={placingKey}
            openItemMenu={() => setItemMenuOpen(true)}
            placeOnTile={placeOnTile}
            onLongPress={setEditingPlaced}
          />
        )}
        {tab === 'Account' && <AccountScreen state={state} reset={() => setState(blankState)} />}
      </View>

      <View style={styles.bottomNav}>
        {(['Diary', 'Town', 'Account'] as Tab[]).map(t => (
          <TouchableOpacity key={t} style={[styles.navButton, tab === t && styles.navActive]} onPress={() => setTab(t)}>
            <Text style={[styles.navText, tab === t && styles.navTextActive]}>{t}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <AddFoodModal
        visible={addOpen}
        date={selectedDate}
        onClose={() => setAddOpen(false)}
        onAdd={(entry) => setState(s => ({ ...s, diary: [...s.diary, entry] }))}
      />

      <ItemMenuModal
        visible={itemMenuOpen}
        credits={state.credits}
        inventory={state.inventory}
        onClose={() => setItemMenuOpen(false)}
        onSelect={setBuildConfirm}
        onPlaceStored={(itemKey) => { setItemMenuOpen(false); setPlacingKey(itemKey); }}
      />

      <Modal visible={!!buildConfirm} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={styles.card}>
            <Text style={styles.title}>Build {buildConfirm?.name}?</Text>
            <Text style={styles.subtle}>Cost: {buildConfirm?.cost} credits</Text>
            <View style={styles.rowGap}>
              <Button label="No" variant="secondary" onPress={() => setBuildConfirm(null)} />
              <Button label="Yes" onPress={() => buildConfirm && buyItem(buildConfirm)} />
            </View>
          </View>
        </View>
      </Modal>

      <Modal visible={!!editingPlaced} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={styles.card}>
            <Text style={styles.title}>Edit item</Text>
            <Text style={styles.subtle}>Delete returns this item to your Item Menu as a stored item.</Text>
            <View style={styles.rowGap}>
              <Button label="Cancel" variant="secondary" onPress={() => setEditingPlaced(null)} />
              <Button label="Move" onPress={() => {
                if (!editingPlaced) return;
                setState(s => ({ ...s, placedItems: s.placedItems.filter(p => p.id !== editingPlaced.id), inventory: adjustInventory(s.inventory, editingPlaced.itemKey, 1) }));
                setPlacingKey(editingPlaced.itemKey);
                setEditingPlaced(null);
              }} />
              <Button label="Delete" variant="danger" onPress={() => editingPlaced && deletePlaced(editingPlaced)} />
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

