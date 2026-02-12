import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import {
  ScreenContainer,
  PrimaryButton,
  SecondaryButton,
  InputField,
  SelectField,
  SectionContainer,
} from '../components';
import { theme } from '../theme/theme';
import { ReportFormData, Product } from '../types/reports';

interface CreateReportScreenProps {
  onCancel: () => void;
  onSaveReport: (data: ReportFormData) => void;
}

export const CreateReportScreen: React.FC<CreateReportScreenProps> = ({
  onCancel,
  onSaveReport,
}) => {
  const [formData, setFormData] = useState<ReportFormData>({
    // Datos del Cliente
    clientName: '',
    clientContact: '',
    property: '',
    propertyAddress: '',

    // Detalles del Servicio
    serviceDate: new Date().toISOString().split('T')[0],
    serviceType: '',
    technicianName: '',

    // Productos
    productsUsed: [],

    // Observaciones
    observations: '',
    recommendations: '',

    // Fotos
    photos: [],
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleInputChange = (
    field: keyof ReportFormData,
    value: string
  ) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
    // Limpiar error si existe
    if (errors[field]) {
      setErrors((prev) => ({
        ...prev,
        [field]: '',
      }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.clientName.trim()) {
      newErrors.clientName = 'El nombre del cliente es requerido';
    }
    if (!formData.property.trim()) {
      newErrors.property = 'La propiedad es requerida';
    }
    if (!formData.serviceType.trim()) {
      newErrors.serviceType = 'El tipo de servicio es requerido';
    }
    if (!formData.technicianName.trim()) {
      newErrors.technicianName = 'El nombre del técnico es requerido';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSaveReport = () => {
    if (validateForm()) {
      onSaveReport(formData);
    }
  };

  const serviceTypes = [
    { label: 'Inspección General', value: 'inspectionGeneral' },
    { label: 'Control Preventivo', value: 'preventiveControl' },
    { label: 'Tratamiento Curativo', value: 'curativeControl' },
    { label: 'Seguimiento', value: 'followUp' },
  ];

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScreenContainer scrollable={false}>
        <View style={styles.header}>
          <Text style={styles.title}>Nuevo Reporte</Text>
          <Text style={styles.subtitle}>
            Completa los datos del servicio
          </Text>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={true}
          contentContainerStyle={styles.scrollContent}
        >
          {/* SECCIÓN 1: DATOS DEL CLIENTE */}
          <SectionContainer title="1. Datos del Cliente">
            <InputField
              label="Nombre del Cliente"
              value={formData.clientName}
              onChangeText={(text) =>
                handleInputChange('clientName', text)
              }
              placeholder="Ej. Restaurante El Sabor"
              error={errors.clientName}
            />

            <InputField
              label="Contacto"
              value={formData.clientContact}
              onChangeText={(text) =>
                handleInputChange('clientContact', text)
              }
              placeholder="Ej. +34 912 345 678"
              keyboardType="phone-pad"
            />

            <InputField
              label="Nombre de la Propiedad/Establecimiento"
              value={formData.property}
              onChangeText={(text) =>
                handleInputChange('property', text)
              }
              placeholder="Ej. Cocina Industrial"
              error={errors.property}
            />

            <InputField
              label="Dirección"
              value={formData.propertyAddress}
              onChangeText={(text) =>
                handleInputChange('propertyAddress', text)
              }
              placeholder="Ej. Calle Principal, 123"
              multiline
              numberOfLines={2}
            />
          </SectionContainer>

          {/* SECCIÓN 2: DETALLES DEL SERVICIO */}
          <SectionContainer title="2. Detalles del Servicio">
            <InputField
              label="Fecha del Servicio"
              value={formData.serviceDate}
              onChangeText={(text) =>
                handleInputChange('serviceDate', text)
              }
              placeholder="YYYY-MM-DD"
            />

            <SelectField
              label="Tipo de Servicio"
              value={formData.serviceType}
              options={serviceTypes}
              onValueChange={(value) =>
                handleInputChange('serviceType', value)
              }
              error={errors.serviceType}
            />

            <InputField
              label="Técnico Responsable"
              value={formData.technicianName}
              onChangeText={(text) =>
                handleInputChange('technicianName', text)
              }
              placeholder="Ej. Carlos López"
              error={errors.technicianName}
            />
          </SectionContainer>

          {/* SECCIÓN 3: PRODUCTOS UTILIZADOS */}
          <SectionContainer title="3. Productos Utilizados">
            <Text style={styles.infoText}>
              Los productos se pueden agregar en la siguiente sección.
            </Text>
          </SectionContainer>

          {/* SECCIÓN 4: OBSERVACIONES */}
          <SectionContainer title="4. Observaciones y Recomendaciones">
            <InputField
              label="Observaciones Técnicas"
              value={formData.observations}
              onChangeText={(text) =>
                handleInputChange('observations', text)
              }
              placeholder="Describe las plagas encontradas, áreas afectadas, etc."
              multiline
              numberOfLines={4}
            />

            <InputField
              label="Recomendaciones"
              value={formData.recommendations}
              onChangeText={(text) =>
                handleInputChange('recommendations', text)
              }
              placeholder="Acciones recomendadas para el cliente."
              multiline
              numberOfLines={4}
            />
          </SectionContainer>

          {/* SECCIÓN 5: EVIDENCIA FOTOGRÁFICA */}
          <SectionContainer title="5. Evidencia Fotográfica">
            <Text style={styles.infoText}>
              Las fotografías se pueden agregar en la siguiente sección.
            </Text>
          </SectionContainer>

          {/* ESPACIO PARA BOTONES INFERIORES */}
          <View style={styles.spacer} />
        </ScrollView>

        {/* BOTONES FIJOS EN LA PARTE INFERIOR */}
        <View style={styles.bottomActions}>
          <SecondaryButton
            label="Cancelar"
            onPress={onCancel}
            style={styles.buttonSpacing}
          />
          <PrimaryButton
            label="Guardar Reporte"
            onPress={handleSaveReport}
          />
        </View>
      </ScreenContainer>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    marginBottom: theme.spacing.lg,
  },
  title: {
    fontSize: theme.typography.sizes['2xl'],
    fontWeight: '700',
    color: theme.colors.primary,
    marginBottom: theme.spacing.sm,
  },
  subtitle: {
    fontSize: theme.typography.sizes.base,
    color: theme.colors.neutral.dark,
    fontWeight: '400',
  },
  scrollContent: {
    paddingBottom: theme.spacing.lg,
  },
  infoText: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.neutral.dark,
    fontStyle: 'italic',
    marginBottom: theme.spacing.md,
  },
  spacer: {
    height: theme.spacing.xl,
  },
  bottomActions: {
    flexDirection: 'row',
    gap: theme.spacing.md,
    paddingVertical: theme.spacing.md,
    borderTopColor: theme.colors.border,
    borderTopWidth: 1,
  },
  buttonSpacing: {
    flex: 1,
  },
});
