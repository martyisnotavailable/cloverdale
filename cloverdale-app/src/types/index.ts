export type Gender = 'female' | 'male';
export type Tab = 'Diary' | 'Town' | 'Account';
export type MealSection = 'Breakfast' | 'Lunch' | 'Supper' | 'Snacks and Drinks';

export type NutritionGoals = {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
};

export type Profile = {
  name: string;
  age: number;
  heightCm: number;
  weightKg: number;
  gender: Gender;
  goals: NutritionGoals;
};

export type Food = {
  id: string;
  name: string;
  serving: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
};

export type DiaryEntry = {
  id: string;
  date: string;
  meal: MealSection;
  foodId: string;
  quantity: number;
};

export type BuildItem = {
  key: string;
  name: string;
  emoji: string;
  cost: number;
  kind: 'building' | 'character';
};

export type PlacedItem = {
  id: string;
  itemKey: string;
  x: number;
  y: number;
};

export type InventoryItem = { itemKey: string; count: number };

export type AppState = {
  profile: Profile | null;
  diary: DiaryEntry[];
  credits: number;
  claimedScores: Record<string, number>;
  placedItems: PlacedItem[];
  inventory: InventoryItem[];
};
