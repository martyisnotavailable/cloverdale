import type { Food } from '../types';
export type { Food } from '../types';

export const foodDb: Food[] = [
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
