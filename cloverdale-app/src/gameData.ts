import { MealSection, AppState } from './types';
export { buildItems } from './Data/buildItems';
export { foodDb } from './Data/foodDb';

export const MAP_W = 12;
export const MAP_H = 16;
export const TILE = 56;
export const meals: MealSection[] = ['Breakfast', 'Lunch', 'Supper', 'Snacks and Drinks'];

export const blankState: AppState = {
  profile: null,
  diary: [],
  credits: 120,
  claimedScores: {},
  placedItems: [],
  inventory: [],
};
