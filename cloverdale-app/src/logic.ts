export const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

export function proposeGoals(age: number, heightCm: number, weightKg: number, gender: 'female' | 'male') {
  const bmr = gender === 'male'
    ? 10 * weightKg + 6.25 * heightCm - 5 * age + 5
    : 10 * weightKg + 6.25 * heightCm - 5 * age - 161;
  const calories = Math.round((bmr * 1.45) / 25) * 25;
  const protein = Math.round(weightKg * 1.4);
  const fat = Math.round((calories * 0.3) / 9);
  const carbs = Math.round((calories - protein * 4 - fat * 9) / 4);
  return { calories, protein, carbs, fat };
}
