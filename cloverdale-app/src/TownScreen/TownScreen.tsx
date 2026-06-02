import {
    ScrollView,
    Text,
    TouchableOpacity,
    View,
    Platform,
} from 'react-native';
import Button from '../Components/Button';
import { buildItems, MAP_H, MAP_W } from '../gameData';
import { PlacedItem } from '../types';
import { styles } from '../styles';

function TownScreen({ credits, placedItems, placingKey, openItemMenu, placeOnTile, onLongPress }: {
  credits: number; placedItems: PlacedItem[]; placingKey: string | null; openItemMenu: () => void; placeOnTile: (x: number, y: number) => void; onLongPress: (item: PlacedItem) => void;
}) {
  return <View style={styles.screen}>
    <Text style={styles.title}>Town</Text>
    {placingKey && <Text style={styles.placing}>Tap an empty tile to place {buildItems.find(i => i.key === placingKey)?.name}</Text>}
    <ScrollView style={styles.mapViewport} maximumZoomScale={Platform.OS === 'ios' ? 2.5 : 1} minimumZoomScale={1} bouncesZoom>
      <View style={styles.map}>
        {Array.from({ length: MAP_H }).map((_, y) => (
          <View key={y} style={styles.mapRow}>
            {Array.from({ length: MAP_W }).map((__, x) => {
              const placed = placedItems.find(p => p.x === x && p.y === y);
              const item = placed ? buildItems.find(i => i.key === placed.itemKey) : null;
              return <TouchableOpacity key={`${x}-${y}`} activeOpacity={0.8} style={styles.tile} onPress={() => placeOnTile(x, y)} onLongPress={() => placed && onLongPress(placed)}>
                <Text style={styles.tileEmoji}>{item?.emoji}</Text>
              </TouchableOpacity>;
            })}
          </View>
        ))}
      </View>
    </ScrollView>
    <View style={styles.contextBar}>
      <Button label="Item Menu" onPress={openItemMenu} />
      <Text style={styles.wallet}>💰 {credits} credits</Text>
    </View>
  </View>;
}

export default TownScreen;