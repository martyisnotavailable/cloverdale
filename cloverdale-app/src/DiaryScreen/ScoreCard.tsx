import {
  Text,
  View,
} from 'react-native';
import Button from '../Components/Button';
import { NutritionGoals } from '../types';
import { styles } from '../styles';


function ScoreCard({ totals, goals, score, credits, onClaim }: { totals: NutritionGoals; goals: NutritionGoals; score: number; credits: number; onClaim: () => void }) {
  return <View style={styles.scoreCard}>
    <Text style={styles.score}>Nutrition score: {score}/100</Text>
    <Text style={styles.subtle}>Calories {Math.round(totals.calories)}/{goals.calories} · Protein {Math.round(totals.protein)}/{goals.protein}g · Carbs {Math.round(totals.carbs)}/{goals.carbs}g · Fat {Math.round(totals.fat)}/{goals.fat}g</Text>
    <Button label={`Claim ${credits} credits`} onPress={onClaim} />
  </View>;
}

export default ScoreCard;