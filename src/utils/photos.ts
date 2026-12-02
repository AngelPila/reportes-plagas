/**
 * Fotos del reporte: se toman o eligen, se achican y se guardan como
 * data URL JPEG dentro del reporte (sin Firebase Storage, que exige plan pago).
 *
 * Con 1024 px de lado mayor y calidad 0.5 cada foto pesa ~60–150 KB,
 * así 4 fotos + 2 firmas caben holgadas en el límite de 1 MB de Firestore.
 */
import * as ImagePicker from 'expo-image-picker';
import { manipulateAsync, SaveFormat } from 'expo-image-manipulator';

export const MAX_PHOTOS = 4;
const MAX_SIDE = 1024;
const QUALITY = 0.5;
/** Límite de Firestore por documento es 1 MiB; dejamos margen */
export const MAX_REPORT_BYTES = 900 * 1024;

const compress = async (asset: ImagePicker.ImagePickerAsset): Promise<string> => {
  const { width = MAX_SIDE, height = MAX_SIDE } = asset;
  const resize =
    width >= height
      ? { width: Math.min(width, MAX_SIDE) }
      : { height: Math.min(height, MAX_SIDE) };
  const result = await manipulateAsync(asset.uri, [{ resize }], {
    compress: QUALITY,
    format: SaveFormat.JPEG,
    base64: true,
  });
  return `data:image/jpeg;base64,${result.base64}`;
};

export type PhotoSource = 'camera' | 'library';

/**
 * Abre la cámara o la galería. Devuelve las fotos comprimidas,
 * o null si el usuario canceló o negó el permiso.
 */
export const pickPhotos = async (
  source: PhotoSource,
  remaining: number
): Promise<string[] | 'denied' | null> => {
  if (remaining <= 0) return null;

  if (source === 'camera') {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) return 'denied';
    const res = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      quality: 1,
    });
    if (res.canceled) return null;
    return Promise.all(res.assets.slice(0, 1).map(compress));
  }

  const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!perm.granted) return 'denied';
  const res = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsMultipleSelection: true,
    selectionLimit: remaining,
    quality: 1,
  });
  if (res.canceled) return null;
  return Promise.all(res.assets.slice(0, remaining).map(compress));
};

/** Tamaño aproximado en bytes de un objeto al guardarlo */
export const approxSize = (value: unknown): number => JSON.stringify(value).length;
