import React, { useEffect, useMemo, useState } from 'react';
import { DiaryEntry, NutritionGoals, MealSection } from '../types';
import { foodDb } from '../Data/foodDb';
import { meals } from '../gameData';
import ScoreCard from './ScoreCard';
import Button from '../Components/Button';
import { styles } from '../styles';
import {
  Alert,
  Modal,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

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

export default DiaryScreen;