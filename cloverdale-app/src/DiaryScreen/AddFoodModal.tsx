import {
    Modal,
    SafeAreaView,
    ScrollView,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import Button from '../Components/Button';
import Input from '../Components/Input';
import Choice from '../Components/Choice';
import { foodDb, Food } from '../Data/foodDb';
import { DiaryEntry, MealSection } from '../types';
import { meals } from '../gameData';
import { uid } from '../utils';
import { useState } from 'react';
import { styles } from '../styles';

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

export default AddFoodModal;