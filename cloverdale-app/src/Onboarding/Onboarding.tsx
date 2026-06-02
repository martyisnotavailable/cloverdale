import {useState, useEffect} from 'react';
import {
  Alert,
  SafeAreaView,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import Button from '../Components/Button';
import Input from '../Components/Input';
import Choice from '../Components/Choice';
import GoalInput from './GoalInput';
import { proposeGoals, clamp } from '../logic';
import { Profile, Gender, NutritionGoals } from '../types';
import { styles } from '../styles';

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

export default Onboarding;