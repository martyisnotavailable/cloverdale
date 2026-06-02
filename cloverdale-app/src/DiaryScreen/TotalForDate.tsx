import { DiaryEntry } from '../types';
import { foodDb } from '../gameData';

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

export default totalsForDate;