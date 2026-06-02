import { TouchableOpacity, Text } from 'react-native';
import { styles } from '../styles';

function Button({ label, onPress, variant = 'primary' }: { label: string; onPress: () => void; variant?: 'primary' | 'secondary' | 'danger' }) {
  return <TouchableOpacity style={[styles.button, variant === 'secondary' && styles.buttonSecondary, variant === 'danger' && styles.buttonDanger]} onPress={onPress}><Text style={[styles.buttonText, variant === 'secondary' && styles.buttonSecondaryText]}>{label}</Text></TouchableOpacity>;
}

export default Button;