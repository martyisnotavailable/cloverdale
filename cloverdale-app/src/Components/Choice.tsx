import {
    Text,
    TouchableOpacity,
} from 'react-native';
import { styles } from '../styles';

function Choice({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return <TouchableOpacity style={[styles.choice, active && styles.choiceActive]} onPress={onPress}><Text style={active ? styles.choiceTextActive : styles.choiceText}>{label}</Text></TouchableOpacity>;
}

export default Choice;