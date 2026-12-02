import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, BackHandler, Image } from 'react-native';
import {
  ScreenContainer,
  PrimaryButton,
  SecondaryButton,
  SectionContainer,
} from '../components';
import { theme } from '../theme/theme';
import { PestReport } from '../types/reports';

interface ReportDetailScreenProps {
  report: PestReport;
  onEdit: () => void;
  onSign: () => void;
  onDelete: () => void;
  onExportPDF: () => void;
  onBack: () => void;
  canDelete?: boolean;
}

export const ReportDetailScreen: React.FC<ReportDetailScreenProps> = ({
  report,
  onEdit,
  onSign,
  onDelete,
  onExportPDF,
  onBack,
  canDelete = true,
}) => {
  const isSigned = report.status === 'signed';
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  /**
   * 📱 Maneja el botón "Atrás" de Android
   * Vuelve al dashboard cuando se presiona
   */
  useEffect(() => {
    const backAction = () => {
      onBack();
      return true;
    };

    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      backAction
    );

    return () => backHandler.remove();
  }, [onBack]);

  return (
    <ScreenContainer scrollable={false}>
      <View style={styles.header}>
        <Text style={styles.title}>{report.reportNumber || 'Reporte sin número'}</Text>
        <Text style={styles.subtitleText}>{report.clientName}</Text>
        <View
          style={[
            styles.statusBadge,
            {
              backgroundColor:
                report.status === 'signed'
                  ? theme.colors.status.successLight
                  : theme.colors.status.warningLight,
            },
          ]}
        >
          <Text
            style={[
              styles.statusText,
              {
                color:
                  report.status === 'signed'
                    ? theme.colors.status.success
                    : theme.colors.status.warning,
              },
            ]}
          >
            {isSigned ? 'Firmado' : 'Pendiente de firma'}
          </Text>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={true}>
        {/* CLIENTE */}
        <SectionContainer title="Cliente">
          <View style={styles.dataRow}>
            <Text style={styles.label}>Nombre:</Text>
            <Text style={styles.value}>{report.clientName}</Text>
          </View>
          {report.clientCedula && (
            <View style={styles.dataRow}>
              <Text style={styles.label}>Cédula:</Text>
              <Text style={styles.value}>{report.clientCedula}</Text>
            </View>
          )}
          <View style={styles.dataRow}>
            <Text style={styles.label}>Contacto:</Text>
            <Text style={styles.value}>{report.clientContact}</Text>
          </View>
          <View style={styles.dataRow}>
            <Text style={styles.label}>Propiedad:</Text>
            <Text style={styles.value}>{report.property}</Text>
          </View>
          <View style={styles.dataRow}>
            <Text style={styles.label}>Dirección:</Text>
            <Text style={styles.value}>{report.propertyAddress}</Text>
          </View>
        </SectionContainer>

        {/* SERVICIO */}
        <SectionContainer title="Detalles del Servicio">
          <View style={styles.dataRow}>
            <Text style={styles.label}>Fecha:</Text>
            <Text style={styles.value}>{formatDate(report.serviceDate)}</Text>
          </View>
          <View style={styles.dataRow}>
            <Text style={styles.label}>Tipo:</Text>
            <Text style={styles.value}>{report.serviceType}</Text>
          </View>
          <View style={styles.dataRow}>
            <Text style={styles.label}>Técnico:</Text>
            <Text style={styles.value}>{report.technicianName}</Text>
          </View>
        </SectionContainer>

        {/* OBSERVACIONES */}
        {report.observations && (
          <SectionContainer title="Observaciones Técnicas">
            <Text style={styles.observationText}>{report.observations}</Text>
          </SectionContainer>
        )}

        {/* RECOMENDACIONES */}
        {report.recommendations && (
          <SectionContainer title="Recomendaciones">
            <Text style={styles.observationText}>
              {report.recommendations}
            </Text>
          </SectionContainer>
        )}

        {/* PRODUCTOS UTILIZADOS */}
        {report.productsUsed.length > 0 && (
          <SectionContainer title="Productos Utilizados">
            {report.productsUsed.map((product, idx) => (
              <View key={idx} style={styles.productItem}>
                <Text style={styles.productName}>{product.name}</Text>
                <Text style={styles.productDetail}>
                  Ingrediente: {product.activeIngredient}
                </Text>
                <Text style={styles.productDetail}>
                  Dosis: {product.dosage}
                </Text>
                <Text style={styles.productDetail}>
                  Área: {product.applicationArea}
                </Text>
                {product.quantityApplied ? (
                  <Text style={styles.productDetail}>Cantidad: {product.quantityApplied}</Text>
                ) : null}
                {product.sanitaryRegistration ? (
                  <Text style={styles.productDetail}>Registro: {product.sanitaryRegistration}</Text>
                ) : null}
                {product.batch ? (
                  <Text style={styles.productDetail}>Lote: {product.batch}</Text>
                ) : null}
              </View>
            ))}
          </SectionContainer>
        )}

        {/* FOTOS */}
        {report.photos && report.photos.length > 0 && (
          <SectionContainer title="Fotos">
            <View style={styles.photoGrid}>
              {report.photos.map((uri, i) => (
                <Image key={i} source={{ uri }} style={styles.photo} resizeMode="cover" />
              ))}
            </View>
          </SectionContainer>
        )}

        {/* FIRMAS */}
        <SectionContainer title="Firmas">
          {isSigned ? (
            <View style={styles.signatureRow}>
              {[
                { label: 'Técnico', name: report.technicianName, img: report.technicianSignature },
                { label: 'Cliente', name: report.clientName, img: report.clientSignature },
              ].map((s) => (
                <View key={s.label} style={styles.signatureBox}>
                  {s.img && s.img.startsWith('data:image') ? (
                    <Image source={{ uri: s.img }} style={styles.signatureImage} resizeMode="contain" />
                  ) : (
                    <View style={styles.signatureImage} />
                  )}
                  <Text style={styles.signatureLabel}>{s.label}</Text>
                  <Text style={styles.signatureName}>{s.name}</Text>
                </View>
              ))}
            </View>
          ) : (
            <Text style={styles.pendingSignature}>
              Falta la firma del técnico y del cliente
            </Text>
          )}
          {isSigned && report.signedAt && (
            <Text style={styles.signedAt}>
              Firmado el {new Date(report.signedAt).toLocaleString('es-EC')}
            </Text>
          )}
        </SectionContainer>

        <View style={styles.spacer} />
      </ScrollView>

      {/* ACCIONES INFERIORES */}
      <View style={styles.actions}>
        {isSigned ? (
          <>
            <PrimaryButton label="Exportar PDF" onPress={onExportPDF} style={styles.fullButton} />
            <SecondaryButton label="Atrás" onPress={onBack} style={styles.fullButton} />
          </>
        ) : (
          <>
            <PrimaryButton label="Firmar" onPress={onSign} style={styles.fullButton} />
            <View style={styles.actionRow}>
              <SecondaryButton label="Editar" onPress={onEdit} style={styles.halfButton} />
              <SecondaryButton label="Exportar PDF" onPress={onExportPDF} style={styles.halfButton} />
            </View>
            <SecondaryButton label="Atrás" onPress={onBack} style={styles.fullButton} />
          </>
        )}
        {canDelete && (
          <SecondaryButton
            label="Eliminar reporte"
            onPress={onDelete}
            style={styles.deleteButton}
          />
        )}
      </View>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  header: {
    marginBottom: theme.spacing.lg,
  },
  title: {
    fontSize: theme.typography.sizes['2xl'],
    fontWeight: '700',
    color: theme.colors.primary,
    marginBottom: theme.spacing.md,
  },
  subtitleText: {
    fontSize: theme.typography.sizes.base,
    color: theme.colors.neutral.dark,
    marginTop: -theme.spacing.sm,
    marginBottom: theme.spacing.md,
  },
  photoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
  },
  photo: {
    width: '48%',
    aspectRatio: 4 / 3,
    borderRadius: theme.borderRadius.base,
    backgroundColor: theme.colors.neutral.lighter,
  },
  statusBadge: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.base,
    alignSelf: 'flex-start',
  },
  statusText: {
    fontSize: theme.typography.sizes.sm,
    fontWeight: '600',
  },
  dataRow: {
    marginBottom: theme.spacing.md,
    paddingBottom: theme.spacing.md,
    borderBottomColor: theme.colors.border,
    borderBottomWidth: 1,
  },
  label: {
    fontSize: theme.typography.sizes.sm,
    fontWeight: '600',
    color: theme.colors.neutral.darker,
    marginBottom: theme.spacing.xs,
  },
  value: {
    fontSize: theme.typography.sizes.base,
    color: theme.colors.neutral.dark,
    fontWeight: '400',
    lineHeight: 24,
  },
  observationText: {
    fontSize: theme.typography.sizes.base,
    color: theme.colors.neutral.dark,
    lineHeight: 24,
    fontWeight: '400',
  },
  productItem: {
    backgroundColor: theme.colors.neutral.lighter,
    borderRadius: theme.borderRadius.base,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.md,
  },
  productName: {
    fontSize: theme.typography.sizes.base,
    fontWeight: '600',
    color: theme.colors.primary,
    marginBottom: theme.spacing.xs,
  },
  productDetail: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.neutral.dark,
    marginBottom: theme.spacing.xs,
  },
  signatureRow: {
    flexDirection: 'row',
    gap: theme.spacing.md,
  },
  signatureBox: {
    flex: 1,
    alignItems: 'center',
  },
  signatureImage: {
    width: '100%',
    height: 90,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.neutral.darker,
    marginBottom: theme.spacing.xs,
  },
  signatureLabel: {
    fontSize: theme.typography.sizes.sm,
    fontWeight: '600',
    color: theme.colors.neutral.darker,
  },
  signatureName: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.neutral.dark,
    textAlign: 'center',
  },
  signedAt: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.neutral.dark,
    marginTop: theme.spacing.md,
  },
  pendingSignature: {
    fontSize: theme.typography.sizes.base,
    color: theme.colors.status.warning,
    fontWeight: '500',
  },
  spacer: {
    height: theme.spacing.xl,
  },
  actions: {
    gap: theme.spacing.md,
    paddingVertical: theme.spacing.md,
    borderTopColor: theme.colors.border,
    borderTopWidth: 1,
  },
  actionRow: {
    flexDirection: 'row',
    gap: theme.spacing.md,
  },
  halfButton: {
    flex: 1,
  },
  fullButton: {
    width: '100%',
  },
  deleteButton: {
    width: '100%',
    borderColor: theme.colors.status.danger,
    borderWidth: 1,
  },});