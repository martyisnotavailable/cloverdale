import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Modal,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StatusBar } from 'expo-status-bar';

type Gender = 'female' | 'male';
type Tab = 'Diary' | 'Town' | 'Account';
type MealSection = 'Breakfast' | 'Lunch' | 'Supper' | 'Snacks and Drinks';

type Profile = {
  name: string;
  age: number;
  heightCm: number;
  weightKg: number;
  gender: Gender;
  goals: NutritionGoals;
};

type NutritionGoals = {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
};

type Food = {
  id: string;
  name: string;
  serving: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
};

type DiaryEntry = {
  id: string;
  date: string;
  meal: MealSection;
  foodId: string;
  quantity: number;
};

type BuildItem = {
  key: string;
  name: string;
  emoji: string;
  cost: number;
  kind: 'building' | 'character';
};

type PlacedItem = {
  id: string;
  itemKey: string;
  x: number;
  y: number;
};

type InventoryItem = { itemKey: string; count: number };

type AppState = {
  profile: Profile | null;
  diary: DiaryEntry[];
  credits: number;
  claimedScores: Record<string, number>;
  placedItems: PlacedItem[];
  inventory: InventoryItem[];
};

const STORAGE_KEY = 'nutritown-v1';
const MAP_W = 12;
const MAP_H = 16;
const TILE = 56;
const meals: MealSection[] = ['Breakfast', 'Lunch', 'Supper', 'Snacks and Drinks'];

const foodDb: Food[] = [
  { id: 'porridge', name: 'Porridge oats', serving: '1 bowl / 50g dry', calories: 190, protein: 6, carbs: 32, fat: 4 },
  { id: 'banana', name: 'Banana', serving: '1 medium', calories: 105, protein: 1, carbs: 27, fat: 0 },
  { id: 'greek-yoghurt', name: 'Greek yoghurt', serving: '170g', calories: 120, protein: 17, carbs: 6, fat: 3 },
  { id: 'eggs', name: 'Eggs', serving: '2 large', calories: 156, protein: 13, carbs: 1, fat: 11 },
  { id: 'chicken', name: 'Chicken breast', serving: '120g cooked', calories: 198, protein: 37, carbs: 0, fat: 4 },
  { id: 'salmon', name: 'Salmon', serving: '120g cooked', calories: 245, protein: 29, carbs: 0, fat: 14 },
  { id: 'tofu', name: 'Firm tofu', serving: '150g', calories: 190, protein: 20, carbs: 5, fat: 11 },
  { id: 'lentils', name: 'Lentils', serving: '1 cup cooked', calories: 230, protein: 18, carbs: 40, fat: 1 },
  { id: 'brown-rice', name: 'Brown rice', serving: '1 cup cooked', calories: 216, protein: 5, carbs: 45, fat: 2 },
  { id: 'broccoli', name: 'Broccoli', serving: '1 cup cooked', calories: 55, protein: 4, carbs: 11, fat: 1 },
  { id: 'spinach', name: 'Spinach', serving: '2 cups raw', calories: 14, protein: 2, carbs: 2, fat: 0 },
  { id: 'avocado', name: 'Avocado', serving: '1/2 fruit', calories: 160, protein: 2, carbs: 9, fat: 15 },
  { id: 'olive-oil', name: 'Olive oil', serving: '1 tbsp', calories: 119, protein: 0, carbs: 0, fat: 14 },
  { id: 'apple', name: 'Apple', serving: '1 medium', calories: 95, protein: 0, carbs: 25, fat: 0 },
  { id: 'beans', name: 'Black beans', serving: '1 cup cooked', calories: 227, protein: 15, carbs: 41, fat: 1 },
];

const buildItems: BuildItem[] = [
  { key: 'cottage', name: 'Cute cottage', emoji: '🏡', cost: 80, kind: 'building' },
  { key: 'road', name: 'Road', emoji: '🛣️', cost: 15, kind: 'building' },
  { key: 'park', name: 'Park', emoji: '🌳', cost: 60, kind: 'building' },
  { key: 'store', name: 'Store', emoji: '🏪', cost: 90, kind: 'building' },
  { key: 'school', name: 'School', emoji: '🏫', cost: 120, kind: 'building' },
  { key: 'library', name: 'Library', emoji: '📚', cost: 110, kind: 'building' },
  { key: 'gym', name: 'Gym', emoji: '🏋️', cost: 100, kind: 'building' },
  { key: 'hospital', name: 'Hospital', emoji: '🏥', cost: 140, kind: 'building' },
  { key: 'salon', name: 'Beauty salon', emoji: '💇', cost: 85, kind: 'building' },
  { key: 'cat', name: 'Cat villager', emoji: '🐱', cost: 45, kind: 'character' },
  { key: 'fox', name: 'Fox villager', emoji: '🦊', cost: 55, kind: 'character' },
  { key: 'bear', name: 'Bear villager', emoji: '🐻', cost: 65, kind: 'character' },
];

const blankState: AppState = {
  profile: null,
  diary: [],
  credits: 120,
  claimedScores: {},
  placedItems: [],
  inventory: [],
};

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

function Onboarding({ onComplete }: { onComplete: (profile: Profile) => void }) {
  const [step, setStep] = useState(1);
  const [name, setName] = useState('Martha');
  const [age, setAge] = useState('32');
  const [height, setHeight] = useState('165');
  const [weight, setWeight] = useState('65');
  const [gender, setGender] = useState<Gender>('female');
  const proposed = proposeGoals(Number(age) || 30, Number(height) || 165, Number(weight) || 65, gender);
  const [goals, setGoals] = useState<NutritionGoals>(proposed);

  useEffect(() => { if (step === 1) setGoals(proposed); }, [age, height, weight, gender]);
  const calorieMin = Math.max(1200, proposed.calories - 500);
  const calorieMax = proposed.calories + 500;

  const confirmBasics = () => {
    if (!name.trim() || Number(age) < 13 || Number(height) < 100 || Number(weight) < 30) {
      Alert.alert('Check your details', 'Please enter realistic name, age, height and weight values.');
      return;
    }
    setGoals(proposed);
    setStep(2);
  };

  const setMacro = (key: keyof NutritionGoals, value: string) => {
    const next = clamp(Number(value) || 0, key === 'calories' ? calorieMin : 0, key === 'calories' ? calorieMax : 999);
    setGoals(g => ({ ...g, [key]: Math.round(next) }));
  };

  return (
    <SafeAreaView style={styles.app}>
      <StatusBar style="dark" />
      <ScrollView contentContainerStyle={styles.onboarding}>
        <Text style={styles.logo}>🌿 NutriTown</Text>
        <Text style={styles.title}>{step === 1 ? 'Set up your profile' : 'Confirm your nutrition goals'}</Text>
        {step === 1 ? (
          <View style={styles.card}>
            <Input label="Name" value={name} onChangeText={setName} />
            <Input label="Age" value={age} onChangeText={setAge} keyboardType="number-pad" />
            <Input label="Height, cm" value={height} onChangeText={setHeight} keyboardType="number-pad" />
            <Input label="Weight, kg" value={weight} onChangeText={setWeight} keyboardType="decimal-pad" />
            <Text style={styles.label}>Biological sex</Text>
            <View style={styles.rowGap}>
              <Choice label="Female" active={gender === 'female'} onPress={() => setGender('female')} />
              <Choice label="Male" active={gender === 'male'} onPress={() => setGender('male')} />
            </View>
            <Button label="Show proposed goals" onPress={confirmBasics} />
          </View>
        ) : (
          <View style={styles.card}>
            <Text style={styles.subtle}>Adjust calories within ±500 kcal of the proposal, then set macros to match your preferred balance.</Text>
            <GoalInput label={`Calories (${calorieMin}-${calorieMax})`} value={goals.calories} onChange={v => setMacro('calories', v)} />
            <GoalInput label="Protein, g" value={goals.protein} onChange={v => setMacro('protein', v)} />
            <GoalInput label="Carbs, g" value={goals.carbs} onChange={v => setMacro('carbs', v)} />
            <GoalInput label="Fat, g" value={goals.fat} onChange={v => setMacro('fat', v)} />
            <Text style={styles.subtle}>Macro calories: {goals.protein * 4 + goals.carbs * 4 + goals.fat * 9} kcal</Text>
            <View style={styles.rowGap}>
              <Button label="Back" variant="secondary" onPress={() => setStep(1)} />
              <Button label="Confirm" onPress={() => onComplete({ name, age: Number(age), heightCm: Number(height), weightKg: Number(weight), gender, goals })} />
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function DiaryScreen(props: {
  selectedDate: string; setSelectedDate: (date: string) => void; diary: DiaryEntry[]; totals: NutritionGoals; goals: NutritionGoals; score: number;
  availableDailyCredits: number; claimCredits: () => void; expandedMeal: MealSection | null; setExpandedMeal: (m: MealSection | null) => void;
  addOpen: () => void; removeEntry: (id: string) => void; updateQty: (id: string, q: number) => void;
}) {
  const changeDate = (days: number) => {
    const d = new Date(props.selectedDate + 'T12:00:00'); d.setDate(d.getDate() + days); props.setSelectedDate(d.toISOString().slice(0, 10));
  };
  return (
    <View style={styles.screen}>
      <Text style={styles.title}>Food diary</Text>
      <ScoreCard totals={props.totals} goals={props.goals} score={props.score} credits={props.availableDailyCredits} onClaim={props.claimCredits} />
      <ScrollView contentContainerStyle={{ paddingBottom: 90 }}>
        {meals.map(meal => {
          const entries = props.diary.filter(e => e.date === props.selectedDate && e.meal === meal);
          const expanded = props.expandedMeal === meal;
          return (
            <View key={meal} style={styles.mealCard}>
              <TouchableOpacity onPress={() => props.setExpandedMeal(expanded ? null : meal)}>
                <Text style={styles.mealTitle}>{meal} {expanded ? '⌃' : '⌄'}</Text>
                <Text style={styles.subtle}>{entries.length} item{entries.length === 1 ? '' : 's'}</Text>
              </TouchableOpacity>
              {expanded && entries.map(entry => {
                const food = foodDb.find(f => f.id === entry.foodId)!;
                return (
                  <View key={entry.id} style={styles.entryRow}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.entryName}>{food.name}</Text>
                      <Text style={styles.subtle}>{entry.quantity} × {food.serving}</Text>
                    </View>
                    <TextInput style={styles.qty} value={String(entry.quantity)} keyboardType="decimal-pad" onChangeText={v => props.updateQty(entry.id, Math.max(0.1, Number(v) || 0.1))} />
                    <TouchableOpacity onPress={() => props.removeEntry(entry.id)}><Text style={styles.delete}>Delete</Text></TouchableOpacity>
                  </View>
                );
              })}
            </View>
          );
        })}
      </ScrollView>
      <View style={styles.contextBar}>
        <Button label="‹" variant="secondary" onPress={() => changeDate(-1)} />
        <Text style={styles.dateText}>{props.selectedDate}</Text>
        <Button label="+" onPress={props.addOpen} />
        <Button label="›" variant="secondary" onPress={() => changeDate(1)} />
      </View>
    </View>
  );
}

function ScoreCard({ totals, goals, score, credits, onClaim }: { totals: NutritionGoals; goals: NutritionGoals; score: number; credits: number; onClaim: () => void }) {
  return <View style={styles.scoreCard}>
    <Text style={styles.score}>Nutrition score: {score}/100</Text>
    <Text style={styles.subtle}>Calories {Math.round(totals.calories)}/{goals.calories} · Protein {Math.round(totals.protein)}/{goals.protein}g · Carbs {Math.round(totals.carbs)}/{goals.carbs}g · Fat {Math.round(totals.fat)}/{goals.fat}g</Text>
    <Button label={`Claim ${credits} credits`} onPress={onClaim} />
  </View>;
}

function TownScreen({ credits, placedItems, placingKey, openItemMenu, placeOnTile, onLongPress }: {
  credits: number; placedItems: PlacedItem[]; placingKey: string | null; openItemMenu: () => void; placeOnTile: (x: number, y: number) => void; onLongPress: (item: PlacedItem) => void;
}) {
  return <View style={styles.screen}>
    <Text style={styles.title}>Town</Text>
    {placingKey && <Text style={styles.placing}>Tap an empty tile to place {buildItems.find(i => i.key === placingKey)?.name}</Text>}
    <ScrollView style={styles.mapViewport} maximumZoomScale={Platform.OS === 'ios' ? 2.5 : 1} minimumZoomScale={1} bouncesZoom>
      <View style={styles.map}>
        {Array.from({ length: MAP_H }).map((_, y) => (
          <View key={y} style={styles.mapRow}>
            {Array.from({ length: MAP_W }).map((__, x) => {
              const placed = placedItems.find(p => p.x === x && p.y === y);
              const item = placed ? buildItems.find(i => i.key === placed.itemKey) : null;
              return <TouchableOpacity key={`${x}-${y}`} activeOpacity={0.8} style={styles.tile} onPress={() => placeOnTile(x, y)} onLongPress={() => placed && onLongPress(placed)}>
                <Text style={styles.tileEmoji}>{item?.emoji}</Text>
              </TouchableOpacity>;
            })}
          </View>
        ))}
      </View>
    </ScrollView>
    <View style={styles.contextBar}>
      <Button label="Item Menu" onPress={openItemMenu} />
      <Text style={styles.wallet}>💰 {credits} credits</Text>
    </View>
  </View>;
}

function AccountScreen({ state, reset }: { state: AppState; reset: () => void }) {
  const p = state.profile!;
  return <ScrollView style={styles.screen} contentContainerStyle={{ paddingBottom: 100 }}>
    <Text style={styles.title}>Account</Text>
    <View style={styles.card}>
      <Text style={styles.entryName}>{p.name}</Text>
      <Text style={styles.subtle}>{p.age} years · {p.heightCm} cm · {p.weightKg} kg · {p.gender}</Text>
      <Text style={styles.entryName}>Goals</Text>
      <Text style={styles.subtle}>{p.goals.calories} kcal · Protein {p.goals.protein}g · Carbs {p.goals.carbs}g · Fat {p.goals.fat}g</Text>
      <Text style={styles.entryName}>Town</Text>
      <Text style={styles.subtle}>{state.credits} credits · {state.placedItems.length} placed items</Text>
      <Button label="Reset demo data" variant="danger" onPress={reset} />
    </View>
  </ScrollView>;
}

function AddFoodModal({ visible, date, onClose, onAdd }: { visible: boolean; date: string; onClose: () => void; onAdd: (entry: DiaryEntry) => void }) {
  const [query, setQuery] = useState('');
  const [meal, setMeal] = useState<MealSection>('Breakfast');
  const [qty, setQty] = useState('1');
  const results = foodDb.filter(f => f.name.toLowerCase().includes(query.toLowerCase())).slice(0, 8);
  const add = (food: Food) => {
    onAdd({ id: uid(), date, meal, foodId: food.id, quantity: Math.max(0.1, Number(qty) || 1) });
    setQuery(''); setQty('1'); onClose();
  };
  return <Modal visible={visible} animationType="slide"><SafeAreaView style={styles.modalPage}>
    <Text style={styles.title}>Add food</Text>
    <Input label="Search foods" value={query} onChangeText={setQuery} />
    <Input label="Quantity" value={qty} onChangeText={setQty} keyboardType="decimal-pad" />
    <View style={styles.wrap}>{meals.map(m => <Choice key={m} label={m} active={meal === m} onPress={() => setMeal(m)} />)}</View>
    <ScrollView>{results.map(food => <TouchableOpacity key={food.id} style={styles.foodResult} onPress={() => add(food)}>
      <Text style={styles.entryName}>{food.name}</Text>
      <Text style={styles.subtle}>{food.serving} · {food.calories} kcal · P {food.protein}g · C {food.carbs}g · F {food.fat}g</Text>
    </TouchableOpacity>)}</ScrollView>
    <Button label="Close" variant="secondary" onPress={onClose} />
  </SafeAreaView></Modal>;
}

function ItemMenuModal({ visible, credits, inventory, onClose, onSelect, onPlaceStored }: { visible: boolean; credits: number; inventory: InventoryItem[]; onClose: () => void; onSelect: (item: BuildItem) => void; onPlaceStored: (itemKey: string) => void }) {
  return <Modal visible={visible} animationType="slide"><SafeAreaView style={styles.modalPage}>
    <Text style={styles.title}>Item Menu</Text>
    <Text style={styles.wallet}>💰 {credits} credits</Text>
    <ScrollView>
      {inventory.some(i => i.count > 0) && <Text style={styles.sectionTitle}>Stored items</Text>}
      {inventory.filter(i => i.count > 0).map(inv => {
        const item = buildItems.find(b => b.key === inv.itemKey)!;
        return <TouchableOpacity key={inv.itemKey} style={styles.itemRow} onPress={() => onPlaceStored(inv.itemKey)}>
          <Text style={styles.itemEmoji}>{item.emoji}</Text><Text style={styles.entryName}>{item.name} × {inv.count}</Text><Text>Place</Text>
        </TouchableOpacity>;
      })}
      <Text style={styles.sectionTitle}>Build new</Text>
      {buildItems.map(item => {
        const disabled = credits < item.cost;
        return <TouchableOpacity key={item.key} disabled={disabled} style={[styles.itemRow, disabled && styles.disabled]} onPress={() => onSelect(item)}>
          <Text style={styles.itemEmoji}>{item.emoji}</Text>
          <View style={{ flex: 1 }}><Text style={styles.entryName}>{item.name}</Text><Text style={styles.subtle}>{item.kind} · {item.cost} credits</Text></View>
          {disabled && <Text style={styles.subtle}>Can’t afford</Text>}
        </TouchableOpacity>;
      })}
    </ScrollView>
    <Button label="Close" variant="secondary" onPress={onClose} />
  </SafeAreaView></Modal>;
}

function Input(props: { label: string; value: string; onChangeText: (v: string) => void; keyboardType?: 'default' | 'number-pad' | 'decimal-pad' }) {
  return <View style={styles.inputGroup}><Text style={styles.label}>{props.label}</Text><TextInput style={styles.input} {...props} /></View>;
}
function GoalInput({ label, value, onChange }: { label: string; value: number; onChange: (v: string) => void }) {
  return <Input label={label} value={String(value)} onChangeText={onChange} keyboardType="number-pad" />;
}
function Button({ label, onPress, variant = 'primary' }: { label: string; onPress: () => void; variant?: 'primary' | 'secondary' | 'danger' }) {
  return <TouchableOpacity style={[styles.button, variant === 'secondary' && styles.buttonSecondary, variant === 'danger' && styles.buttonDanger]} onPress={onPress}><Text style={[styles.buttonText, variant === 'secondary' && styles.buttonSecondaryText]}>{label}</Text></TouchableOpacity>;
}
function Choice({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return <TouchableOpacity style={[styles.choice, active && styles.choiceActive]} onPress={onPress}><Text style={active ? styles.choiceTextActive : styles.choiceText}>{label}</Text></TouchableOpacity>;
}

const styles = StyleSheet.create({
  app: { flex: 1, backgroundColor: '#F8F4EA' }, center: { flex: 1, alignItems: 'center', justifyContent: 'center' }, content: { flex: 1, paddingBottom: 72 }, screen: { flex: 1, padding: 16 }, onboarding: { padding: 20, gap: 18 }, logo: { fontSize: 38, fontWeight: '900', color: '#2D6A4F' }, title: { fontSize: 28, fontWeight: '800', color: '#243B2F', marginBottom: 8 }, card: { backgroundColor: '#FFFDF8', borderRadius: 22, padding: 18, gap: 12, shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 12, elevation: 2 }, label: { color: '#40534A', fontWeight: '700', marginBottom: 6 }, inputGroup: { gap: 4 }, input: { backgroundColor: '#FFFFFF', borderColor: '#D8CFBC', borderWidth: 1, borderRadius: 14, padding: 12, fontSize: 16 }, rowGap: { flexDirection: 'row', gap: 10, alignItems: 'center', flexWrap: 'wrap' }, wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginVertical: 8 }, choice: { borderWidth: 1, borderColor: '#B9C5B7', paddingVertical: 10, paddingHorizontal: 14, borderRadius: 18, backgroundColor: '#FFF' }, choiceActive: { backgroundColor: '#2D6A4F', borderColor: '#2D6A4F' }, choiceText: { color: '#2D3E35', fontWeight: '700' }, choiceTextActive: { color: 'white', fontWeight: '800' }, button: { backgroundColor: '#2D6A4F', paddingVertical: 12, paddingHorizontal: 16, borderRadius: 16, alignItems: 'center', justifyContent: 'center' }, buttonSecondary: { backgroundColor: '#E9E2D0' }, buttonDanger: { backgroundColor: '#B94747' }, buttonText: { color: 'white', fontWeight: '900' }, buttonSecondaryText: { color: '#253C31' }, subtle: { color: '#6B6F68', lineHeight: 20 }, bottomNav: { position: 'absolute', bottom: 0, left: 0, right: 0, flexDirection: 'row', backgroundColor: '#FFFDF8', borderTopColor: '#DED6C6', borderTopWidth: 1, padding: 10, gap: 8 }, navButton: { flex: 1, padding: 12, borderRadius: 16, alignItems: 'center' }, navActive: { backgroundColor: '#2D6A4F' }, navText: { color: '#43584D', fontWeight: '800' }, navTextActive: { color: 'white' }, contextBar: { position: 'absolute', left: 12, right: 12, bottom: 82, backgroundColor: '#FFFDF8', borderRadius: 22, padding: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 12, elevation: 2 }, dateText: { fontWeight: '900', color: '#243B2F' }, wallet: { fontWeight: '900', fontSize: 16, color: '#243B2F' }, scoreCard: { backgroundColor: '#E4F1DF', borderRadius: 20, padding: 14, gap: 8, marginBottom: 12 }, score: { fontSize: 20, fontWeight: '900', color: '#1D513A' }, mealCard: { backgroundColor: '#FFFDF8', borderRadius: 18, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: '#E7DDC8' }, mealTitle: { fontSize: 19, fontWeight: '900', color: '#253C31' }, entryRow: { flexDirection: 'row', alignItems: 'center', gap: 10, borderTopWidth: 1, borderTopColor: '#EEE6D8', marginTop: 10, paddingTop: 10 }, entryName: { fontWeight: '900', color: '#243B2F', fontSize: 16 }, qty: { width: 52, borderWidth: 1, borderColor: '#D8CFBC', borderRadius: 10, padding: 8, textAlign: 'center' }, delete: { color: '#B94747', fontWeight: '800' }, modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.28)', alignItems: 'center', justifyContent: 'center', padding: 24 }, modalPage: { flex: 1, backgroundColor: '#F8F4EA', padding: 18, gap: 12 }, foodResult: { backgroundColor: '#FFFDF8', padding: 14, borderRadius: 16, marginBottom: 8, borderWidth: 1, borderColor: '#E7DDC8' }, mapViewport: { flex: 1, backgroundColor: '#CDE5B4', borderRadius: 22, marginBottom: 86 }, map: { width: MAP_W * TILE, height: MAP_H * TILE, padding: 0 }, mapRow: { flexDirection: 'row' }, tile: { width: TILE, height: TILE, borderWidth: 1, borderColor: 'rgba(67,91,65,0.18)', backgroundColor: '#BFE0A5', alignItems: 'center', justifyContent: 'center' }, tileEmoji: { fontSize: 28 }, placing: { backgroundColor: '#FFF3C4', padding: 10, borderRadius: 14, marginBottom: 8, fontWeight: '800', color: '#664D00' }, itemRow: { backgroundColor: '#FFFDF8', padding: 14, borderRadius: 16, marginBottom: 8, borderWidth: 1, borderColor: '#E7DDC8', flexDirection: 'row', alignItems: 'center', gap: 12 }, disabled: { opacity: 0.42 }, itemEmoji: { fontSize: 30 }, sectionTitle: { fontSize: 18, fontWeight: '900', marginVertical: 10, color: '#243B2F' }, mapHint: { color: '#243B2F' },
});
