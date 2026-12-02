import React, { useState } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Linking,
} from 'react-native';
import { theme } from '../theme/theme';
import { SecondaryButton } from './SecondaryButton';
import { MAX_PHOTOS, pickPhotos, PhotoSource } from '../utils/photos';

interface PhotoPickerProps {
  photos: string[];
  onChange: (photos: string[]) => void;
}

export const PhotoPicker: React.FC<PhotoPickerProps> = ({ photos, onChange }) => {
  const [busy, setBusy] = useState(false);
  const remaining = MAX_PHOTOS - photos.length;

  const add = async (source: PhotoSource) => {
    setBusy(true);
    try {
      const result = await pickPhotos(source, remaining);
      if (result === 'denied') {
        Alert.alert(
          'Sin permiso',
          source === 'camera'
            ? 'La app necesita permiso para usar la cámara.'
            : 'La app necesita permiso para ver tus fotos.',
          [
            { text: 'Cancelar', style: 'cancel' },
            { text: 'Abrir ajustes', onPress: () => Linking.openSettings() },
          ]
        );
      } else if (result && result.length) {
        onChange([...photos, ...result].slice(0, MAX_PHOTOS));
      }
    } catch (e) {
      Alert.alert('Error', 'No se pudo cargar la foto. Intenta de nuevo.');
    } finally {
      setBusy(false);
    }
  };

  const remove = (index: number) => {
    Alert.alert('Quitar foto', '¿Quieres quitar esta foto del reporte?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Quitar',
        style: 'destructive',
        onPress: () => onChange(photos.filter((_, i) => i !== index)),
      },
    ]);
  };

  return (
    <View>
      {photos.length > 0 && (
        <View style={styles.grid}>
          {photos.map((uri, i) => (
            <TouchableOpacity
              key={i}
              onLongPress={() => remove(i)}
              style={styles.thumbWrap}
              activeOpacity={0.8}
            >
              <Image source={{ uri }} style={styles.thumb} />
              <TouchableOpacity
                style={styles.removeBtn}
                onPress={() => remove(i)}
                hitSlop={8}
                accessibilityLabel={`Quitar foto ${i + 1}`}
              >
                <Text style={styles.removeText}>×</Text>
              </TouchableOpacity>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {busy ? (
        <View style={styles.busy}>
          <ActivityIndicator color={theme.colors.primary} />
          <Text style={styles.hint}>Preparando foto…</Text>
        </View>
      ) : remaining > 0 ? (
        <View style={styles.row}>
          <SecondaryButton label="Tomar foto" onPress={() => add('camera')} style={styles.half} />
          <SecondaryButton label="Galería" onPress={() => add('library')} style={styles.half} />
        </View>
      ) : null}

      <Text style={styles.hint}>
        {photos.length} de {MAX_PHOTOS} fotos
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.md,
  },
  thumbWrap: {
    width: '48%',
    aspectRatio: 4 / 3,
    borderRadius: theme.borderRadius.base,
    overflow: 'hidden',
    backgroundColor: theme.colors.neutral.lighter,
  },
  thumb: {
    width: '100%',
    height: '100%',
  },
  removeBtn: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(0,0,0,0.6)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeText: {
    color: '#fff',
    fontSize: 18,
    lineHeight: 20,
    fontWeight: '700',
  },
  row: {
    flexDirection: 'row',
    gap: theme.spacing.md,
  },
  half: {
    flex: 1,
  },
  busy: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    paddingVertical: theme.spacing.md,
  },
  hint: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.neutral.dark,
    marginTop: theme.spacing.sm,
  },
});
