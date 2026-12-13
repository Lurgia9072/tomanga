import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';

/**
 * Elige un logo de la galería (o cámara), lo recorta cuadrado y lo reduce a 256 px.
 * Devuelve un data URI JPEG liviano (~15 KB) que se guarda con el perfil de la tienda.
 */
export async function pickLogo(source: 'gallery' | 'camera'): Promise<{ uri?: string; error?: string }> {
  try {
    if (source === 'camera') {
      const perm = await ImagePicker.requestCameraPermissionsAsync();
      if (!perm.granted) return { error: 'Activa el permiso de cámara en los ajustes del celular.' };
    }
    const opts: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 0.8, allowsEditing: true, aspect: [1, 1] };
    const res = source === 'camera' ? await ImagePicker.launchCameraAsync(opts) : await ImagePicker.launchImageLibraryAsync(opts);
    const asset = res.canceled ? null : res.assets?.[0];
    if (!asset) return {};
    const side = Math.min(asset.width || 256, asset.height || 256);
    const ctx = ImageManipulator.manipulate(asset.uri);
    if (asset.width && asset.height && asset.width !== asset.height) {
      ctx.crop({ originX: Math.floor((asset.width - side) / 2), originY: Math.floor((asset.height - side) / 2), width: side, height: side });
    }
    ctx.resize({ width: 256, height: 256 });
    const img = await ctx.renderAsync();
    const out = await img.saveAsync({ compress: 0.7, format: SaveFormat.JPEG, base64: true });
    if (!out.base64) return { error: 'No pudimos leer la imagen. Prueba con otra.' };
    return { uri: `data:image/jpeg;base64,${out.base64}` };
  } catch {
    return { error: 'No pudimos cargar la imagen. Prueba con otra.' };
  }
}
