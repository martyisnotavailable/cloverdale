import {
    Modal,
    SafeAreaView,
    ScrollView,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import Button from '../Components/Button';
import { buildItems, BuildItem } from '../Data/buildItems';
import { InventoryItem } from '../types';
import { styles } from '../styles';

function ItemMenuModal({ visible, credits, inventory, onClose, onSelect, onPlaceStored }: { visible: boolean; credits: number; inventory: InventoryItem[]; onClose: () => void; onSelect: (item: BuildItem) => void; onPlaceStored: (itemKey: string) => void }) {
  return <Modal visible={visible} animationType="slide"><SafeAreaView style={styles.modalPage}>
    <Text style={styles.title}>Item Menu</Text>
    <Text style={styles.wallet}>💰 {credits} credits</Text>
    <ScrollView>
      {inventory.some(i => i.count > 0) && <Text style={styles.sectionTitle}>Stored items</Text>}
      {inventory.filter(i => i.count > 0).map(inv => {
        const item = buildItems.find(b => b.key === inv.itemKey)!;
        return <TouchableOpacity key={inv.itemKey} style={styles.itemRow} onPress={() => onPlaceStored(inv.itemKey)}>
          <Text style={styles.itemEmoji}>{item.emoji}</Text><Text style={styles.entryName}>{item.name} × {inv.count}</Text><Text>Place</Text>
        </TouchableOpacity>;
      })}
      <Text style={styles.sectionTitle}>Build new</Text>
      {buildItems.map(item => {
        const disabled = credits < item.cost;
        return <TouchableOpacity key={item.key} disabled={disabled} style={[styles.itemRow, disabled && styles.disabled]} onPress={() => onSelect(item)}>
          <Text style={styles.itemEmoji}>{item.emoji}</Text>
          <View style={{ flex: 1 }}><Text style={styles.entryName}>{item.name}</Text><Text style={styles.subtle}>{item.kind} · {item.cost} credits</Text></View>
          {disabled && <Text style={styles.subtle}>Can’t afford</Text>}
        </TouchableOpacity>;
      })}
    </ScrollView>
    <Button label="Close" variant="secondary" onPress={onClose} />
  </SafeAreaView></Modal>;
}

export default ItemMenuModal;
