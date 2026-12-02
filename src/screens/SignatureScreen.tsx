import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, BackHandler, Alert } from 'react-native';
import SignatureCanvas, { SignatureViewRef } from 'react-native-signature-canvas';
import { ScreenContainer, PrimaryButton, SecondaryButton } from '../components';
import { theme } from '../theme/theme';

interface SignatureScreenProps {
  technicianName: string;
  clientName: string;
  onCancel: () => void;
  onComplete: (signatures: { technicianSignature: string; clientSignature: string }) => void;
  saving?: boolean;
}

type Step = 'technician' | 'client';

// Estilo del lienzo: fondo blanco, sin los botones propios de la librería
const webStyle = `
  .m-signature-pad { box-shadow: none; border: none; margin: 0; }
  .m-signature-pad--body { border: none; }
  .m-signature-pad--footer { display: none; margin: 0; }
  body, html { width: 100%; height: 100%; background: #fff; }
`;

export const SignatureScreen: React.FC<SignatureScreenProps> = ({
  technicianName,
  clientName,
  onCancel,
  onComplete,
  saving = false,
}) => {
  const [step, setStep] = useState<Step>('technician');
  const [technicianSignature, setTechnicianSignature] = useState<string | null>(null);
  const ref = useRef<SignatureViewRef>(null);

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      handleBack();
      return true;
    });
    return () => sub.remove();
  });

  const handleBack = () => {
    if (step === 'client') {
      setStep('technician');
      setTechnicianSignature(null);
    } else {
      onCancel();
    }
  };

  const handleOK = (signature: string) => {
    if (step === 'technician') {
      setTechnicianSignature(signature);
      setStep('client');
      ref.current?.clearSignature();
    } else if (technicianSignature) {
      onComplete({ technicianSignature, clientSignature: signature });
    }
  };

  const handleEmpty = () => {
    Alert.alert('Falta la firma', 'Firma dentro del recuadro antes de continuar.');
  };

  const signer = step === 'technician' ? technicianName : clientName;

  return (
    <ScreenContainer scrollable={false}>
      <Text style={styles.stepLabel}>Paso {step === 'technician' ? '1' : '2'} de 2</Text>
      <Text style={styles.title}>
        {step === 'technician' ? 'Firma del técnico' : 'Firma del cliente'}
      </Text>
      <Text style={styles.name}>{signer || 'Sin nombre'}</Text>

      <View style={styles.canvasBox}>
        <SignatureCanvas
          key={step}
          ref={ref}
          onOK={handleOK}
          onEmpty={handleEmpty}
          webStyle={webStyle}
          imageType="image/png"
          trimWhitespace
          minWidth={1.5}
          maxWidth={3}
          penColor="#000000"
          backgroundColor="#FFFFFF"
        />
      </View>
      <Text style={styles.hint}>
        Al firmar, el reporte queda cerrado y ya no se puede editar.
      </Text>

      <View style={styles.actions}>
        <View style={styles.row}>
          <SecondaryButton
            label={step === 'client' ? 'Atrás' : 'Cancelar'}
            onPress={handleBack}
            style={styles.half}
          />
          <SecondaryButton
            label="Borrar"
            onPress={() => ref.current?.clearSignature()}
            style={styles.half}
          />
        </View>
        <PrimaryButton
          label={step === 'technician' ? 'Siguiente' : 'Firmar y cerrar reporte'}
          onPress={() => ref.current?.readSignature()}
          loading={saving}
        />
      </View>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  stepLabel: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.neutral.dark,
    marginBottom: theme.spacing.xs,
  },
  title: {
    fontSize: theme.typography.sizes['2xl'],
    fontWeight: '700',
    color: theme.colors.primary,
  },
  name: {
    fontSize: theme.typography.sizes.base,
    color: theme.colors.neutral.darker,
    marginBottom: theme.spacing.md,
  },
  canvasBox: {
    flex: 1,
    borderWidth: 1,
    borderColor: theme.colors.neutral.medium,
    borderRadius: theme.borderRadius.base,
    overflow: 'hidden',
    backgroundColor: theme.colors.neutral.white,
  },
  hint: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.neutral.dark,
    marginTop: theme.spacing.sm,
  },
  actions: {
    gap: theme.spacing.md,
    paddingTop: theme.spacing.md,
  },
  row: {
    flexDirection: 'row',
    gap: theme.spacing.md,
  },
  half: {
    flex: 1,
  },
});
