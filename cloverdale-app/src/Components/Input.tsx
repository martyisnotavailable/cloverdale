import {
    View,
    Text,
    TextInput,
} from 'react-native';
import { styles } from '../styles';

function Input(props: { label: string; value: string; onChangeText: (v: string) => void; keyboardType?: 'default' | 'number-pad' | 'decimal-pad' }) {
  return <View style={styles.inputGroup}><Text style={styles.label}>{props.label}</Text><TextInput style={styles.input} {...props} /></View>;
}

export default Input;
