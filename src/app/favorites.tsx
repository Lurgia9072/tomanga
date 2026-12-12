import { router } from 'expo-router';
import { ScrollView, View } from 'react-native';
import { ProductGrid } from '../components/ProductCard';
import { Empty, Header } from '../components/ui';
import { useStore } from '../lib/store';

export default function Favorites() {
  const { s, product } = useStore();
  const items = s.favorites.map(product).filter((p) => !!p);
  return (
    <View style={{ flex: 1 }}>
      <Header title={`Favoritos (${items.length})`} />
      {items.length === 0 ? (
        <Empty icon="heart-outline" title="Sin favoritos aún" text="Toca el corazón en un producto para guardarlo y recibir aviso cuando baje de precio." action="Explorar" onAction={() => router.replace('/')} />
      ) : (
        <ScrollView contentContainerStyle={{ paddingVertical: 12 }}><ProductGrid products={items} /></ScrollView>
      )}
    </View>
  );
}
