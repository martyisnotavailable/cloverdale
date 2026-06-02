import {
    ScrollView,
    Text,
    View,
} from 'react-native';
import Button from '../Components/Button';
import { AppState } from '../types';
import { styles } from '../styles';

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

export default AccountScreen;
