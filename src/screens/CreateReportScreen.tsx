import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  BackHandler,
  TouchableOpacity,
} from 'react-native';
import {
  ScreenContainer,
  PrimaryButton,
  SecondaryButton,
  InputField,
  SelectField,
  SectionContainer,
  ProductAutocomplete,
  PhotoPicker,
} from '../components';
import { theme } from '../theme/theme';
import { approxSize, MAX_REPORT_BYTES } from '../utils/photos';
import { 
  ReportFormData, 
  Product, 
  ProductDocument, 
  PestReport,
} from '../types/reports';
import { 
  checkConnection, 
  getOrCreateProduct,
} from '../services';
import { useReadySession } from '../session/SessionProvider';
import {
  Directory,
  EMPTY_DIRECTORY,
  getCachedDirectory,
  fetchDirectory,
  clientFields,
  siteFields,
} from '../repositories/directory';
import { createClient as createCompanyClient, EMPTY_CLIENT } from '../repositories/clients';
import { createSite, emptySite } from '../repositories/sites';

const OTHER_SITE = '__other';

interface CreateReportScreenProps {
  onCancel: () => void;
  onSaveReport: (data: ReportFormData, reportId?: string) => void;
  initialReport?: PestReport;
  defaultTechnicianName?: string;
}

export const CreateReportScreen: React.FC<CreateReportScreenProps> = ({
  onCancel,
  onSaveReport,
  initialReport,
  defaultTechnicianName = '',
}) => {
  const { companyId, isManager } = useReadySession();
  const [formData, setFormData] = useState<ReportFormData>({
    // Datos del Cliente
    clientId: initialReport?.clientId,
    siteId: initialReport?.siteId,
    clientName: initialReport?.clientName || '',
    clientCedula: initialReport?.clientCedula || '',
    clientContact: initialReport?.clientContact || '',
    property: initialReport?.property || '',
    propertyAddress: initialReport?.propertyAddress || '',

    // Detalles del Servicio
    serviceDate: initialReport?.serviceDate || new Date().toISOString().split('T')[0],
    serviceType: initialReport?.serviceType || '',
    technicianName: initialReport?.technicianName || defaultTechnicianName,

    // Productos
    productsUsed: initialReport?.productsUsed || [],

    // Observaciones
    observations: initialReport?.observations || '',
    recommendations: initialReport?.recommendations || '',

    // Fotos
    photos: initialReport?.photos || [],
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isOnline, setIsOnline] = useState(true);
  // Un reporte viejo sin cliente de la lista se edita como "nuevo" (texto libre)
  const [clientMode, setClientMode] = useState<'new' | 'existing'>(
    initialReport && !initialReport.clientId ? 'new' : 'existing'
  );
  const [directory, setDirectory] = useState<Directory>(EMPTY_DIRECTORY);
  const [clientsLoading, setClientsLoading] = useState(true);
  // Local elegido: id de la lista, OTHER_SITE (escrito a mano) o '' (sin elegir)
  const [siteChoice, setSiteChoice] = useState<string>(
    initialReport?.siteId ?? (initialReport?.clientId ? OTHER_SITE : '')
  );
  
  // Estado para el formulario de producto
  const [productName, setProductName] = useState('');
  const [activeIngredient, setActiveIngredient] = useState('');
  const [dosage, setDosage] = useState('');
  const [applicationArea, setApplicationArea] = useState('');
  const [sanitaryRegistration, setSanitaryRegistration] = useState('');
  const [batch, setBatch] = useState('');
  const [quantityApplied, setQuantityApplied] = useState('');

  /**
   * 🔍 Verifica si el formulario tiene datos ingresados
   */
  const hasFormData = (): boolean => {
    return (
      formData.clientName.trim() !== '' ||
      formData.clientCedula.trim() !== '' ||
      formData.clientContact.trim() !== '' ||
      formData.property.trim() !== '' ||
      formData.propertyAddress.trim() !== '' ||
      formData.serviceType.trim() !== '' ||
      formData.technicianName.trim() !== '' ||
      formData.observations.trim() !== '' ||
      formData.recommendations.trim() !== '' ||
      formData.photos.length > 0
    );
  };

  /**
   * 📱 Maneja el botón "Atrás" de Android
   * Confirma antes de descartar el formulario si hay datos
   */
  useEffect(() => {
    const backAction = () => {
      if (hasFormData()) {
        Alert.alert(
          'Descartar cambios',
          '¿Estás seguro de que quieres salir? Los datos no guardados se perderán.',
          [
            {
              text: 'Continuar editando',
              onPress: () => null,
              style: 'cancel',
            },
            {
              text: 'Descartar',
              onPress: () => onCancel(),
              style: 'destructive',
            },
          ]
        );
        return true;
      }
      
      // Si no hay datos, salir directamente
      onCancel();
      return true;
    };

    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      backAction
    );

    return () => backHandler.remove();
  }, [formData, onCancel]);

  /**
   * 🌐 Verifica el estado de conexión al montar
   */
  useEffect(() => {
    checkConnection().then(setIsOnline);
  }, []);

  // Clientes y locales: primero la copia del teléfono, luego lo del servidor
  const editing = !!initialReport;
  useEffect(() => {
    let cancelled = false;
    getCachedDirectory(companyId).then((cached) => {
      if (!cancelled && cached.clients.length) {
        setDirectory(cached);
        setClientsLoading(false);
      }
    });
    fetchDirectory(companyId)
      .then((dir) => {
        if (cancelled) return;
        setDirectory(dir);
        if (!editing && dir.clients.length === 0) setClientMode('new');
      })
      .catch(() => undefined)
      .finally(() => !cancelled && setClientsLoading(false));
    return () => {
      cancelled = true;
    };
  }, [companyId, editing]);

  /**
   * ❌ Confirma antes de cancelar si hay datos en el formulario
   */
  const handleCancel = () => {
    if (hasFormData()) {
      Alert.alert(
        'Descartar cambios',
        initialReport 
          ? '¿Estás seguro de que quieres cancelar? Los cambios no se guardarán.'
          : '¿Estás seguro de que quieres cancelar? Los datos no guardados se perderán.',
        [
          {
            text: 'Continuar editando',
            style: 'cancel',
          },
          {
            text: 'Descartar',
            onPress: onCancel,
            style: 'destructive',
          },
        ]
      );
    } else {
      onCancel();
    }
  };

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

  const clearErrors = (...fields: string[]) =>
    setErrors((prev) => ({ ...prev, ...Object.fromEntries(fields.map((f) => [f, ''])) }));

  const handleClientModeChange = (mode: 'new' | 'existing') => {
    setClientMode(mode);
    setSiteChoice('');
    // Al cambiar de modo se empieza limpio: no queda mezclado un cliente de la
    // lista con datos escritos a mano
    setFormData((prev) => ({
      ...prev,
      clientId: undefined,
      siteId: undefined,
      clientName: '',
      clientCedula: '',
      clientContact: '',
      property: '',
      propertyAddress: '',
    }));
  };

  const handleSelectExistingClient = (clientId: string) => {
    const client = directory.clients.find((c) => c.id === clientId);
    if (!client) return;
    const sites = directory.sites.filter((x) => x.clientId === clientId);
    setSiteChoice(sites.length === 1 ? sites[0].id : '');
    setFormData((prev) => ({
      ...prev,
      ...clientFields(client),
      // Si el cliente tiene un solo local, se elige solo
      ...(sites.length === 1
        ? siteFields(sites[0])
        : { siteId: undefined, property: '', propertyAddress: '' }),
    }));
    clearErrors('clientName', 'clientCedula', 'property');
  };

  const handleSelectSite = (siteId: string) => {
    setSiteChoice(siteId);
    const site = directory.sites.find((x) => x.id === siteId);
    setFormData((prev) =>
      site
        ? { ...prev, ...siteFields(site) }
        : { ...prev, siteId: undefined, property: '', propertyAddress: '' }
    );
    clearErrors('property');
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.clientName.trim()) {
      newErrors.clientName = 'El nombre del cliente es requerido';
    }
    if (clientMode === 'existing' && !formData.clientId) {
      newErrors.clientName = 'Elige el cliente de la lista';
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

  const handleSaveReport = async () => {
    if (!validateForm()) {
      return;
    }

    if (approxSize(formData) > MAX_REPORT_BYTES) {
      Alert.alert(
        'Reporte muy pesado',
        'Las fotos ocupan demasiado espacio. Quita una foto e intenta de nuevo.'
      );
      return;
    }

    let data = formData;
    // Un admin que escribe un cliente nuevo lo deja registrado (cliente y
    // local) para la próxima vez. Sin internet Firestore se queda esperando,
    // así que en ese caso el reporte se guarda solo con el texto.
    if (clientMode === 'new' && isManager && !formData.clientId && (await checkConnection())) {
      try {
        const taxId = formData.clientCedula.trim();
        const existing = taxId ? directory.clients.find((c) => c.taxId === taxId) : undefined;
        const clientId =
          existing?.id ??
          (await createCompanyClient(companyId, {
            ...EMPTY_CLIENT,
            name: formData.clientName,
            taxId,
            contactName: formData.clientContact,
          }));
        const siteId = await createSite(companyId, {
          ...emptySite(clientId),
          name: formData.property,
          address: formData.propertyAddress,
        });
        data = { ...formData, clientId, siteId };
      } catch {
        Alert.alert('Error', 'No se pudo registrar el cliente. Intenta de nuevo.');
        return;
      }
    }

    onSaveReport(data, initialReport?.id);
  };

  /**
   * 📦 Maneja la selección de un producto del autocompletado
   */
  const handleSelectProduct = (product: ProductDocument) => {
    setProductName(product.name);
    setActiveIngredient(product.activeIngredient);
    setDosage(product.dosage);
    setApplicationArea(product.applicationArea);
    setSanitaryRegistration(product.sanitaryRegistration || '');
  };

  /**
   * ➕ Agrega un producto a la lista
   */
  const handleAddProduct = async () => {
    // Validar campos
    if (!productName.trim()) {
      Alert.alert('Error', 'El nombre del producto es requerido');
      return;
    }

    const newProduct: Product = {
      name: productName.trim(),
      activeIngredient: activeIngredient.trim(),
      dosage: dosage.trim(),
      applicationArea: applicationArea.trim(),
      sanitaryRegistration: sanitaryRegistration.trim(),
      batch: batch.trim(),
      quantityApplied: quantityApplied.trim(),
    };

    // Si está online, guardar o actualizar en Firebase
    let savedToFirebase = false;
    if (isOnline) {
      try {
        const productDoc = await getOrCreateProduct(newProduct);
        savedToFirebase = true;
        console.log('✅ Producto guardado/actualizado en Firebase:', productDoc.id);
      } catch (error) {
        console.error('❌ Error guardando producto en Firebase:', error);
        Alert.alert(
          'Advertencia',
          'El producto se agregó al reporte pero no se pudo guardar en la base de datos. Se intentará sincronizar después.',
          [{ text: 'OK' }]
        );
      }
    }

    // Agregar a la lista del reporte
    setFormData((prev) => ({
      ...prev,
      productsUsed: [...prev.productsUsed, newProduct],
    }));

    // Limpiar campos
    setProductName('');
    setActiveIngredient('');
    setDosage('');
    setApplicationArea('');
    setSanitaryRegistration('');
    setBatch('');
    setQuantityApplied('');

    // Mostrar mensaje apropiado
    if (savedToFirebase) {
      Alert.alert(
        'Producto Guardado',
        `"${newProduct.name}" se agregó al reporte y se guardó en la base de datos.`,
        [{ text: 'OK' }]
      );
    } else if (!isOnline) {
      Alert.alert(
        'Modo Offline',
        `"${newProduct.name}" se agregó al reporte. Se guardará en la base de datos cuando haya conexión.`,
        [{ text: 'OK' }]
      );
    }
  };

  /**
   * ❌ Elimina un producto de la lista
   */
  const handleRemoveProduct = (index: number) => {
    Alert.alert(
      'Eliminar Producto',
      '¿Estás seguro de eliminar este producto?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: () => {
            setFormData((prev) => ({
              ...prev,
              productsUsed: prev.productsUsed.filter((_, i) => i !== index),
            }));
          },
        },
      ]
    );
  };

  const serviceTypes = [
    { label: 'Inspección General', value: 'inspectionGeneral' },
    { label: 'Control Preventivo', value: 'preventiveControl' },
    { label: 'Tratamiento Curativo', value: 'curativeControl' },
    { label: 'Seguimiento', value: 'followUp' },
  ];

  const clientModeOptions = [
    { label: 'Cliente registrado', value: 'existing' },
    { label: 'Otro cliente (escribir)', value: 'new' },
  ];

  const clientOptions = directory.clients.map((client) => ({
    label: client.taxId ? `${client.name} · ${client.taxId}` : client.name,
    value: client.id,
  }));

  const siteOptions = directory.sites
    .filter((x) => x.clientId === formData.clientId)
    .map((x) => ({ label: x.name, value: x.id }));

  const fromList = clientMode === 'existing';

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
    >
      <ScreenContainer scrollable={false}>
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <SecondaryButton
              label="← Atrás"
              onPress={handleCancel}
              style={styles.backButton}
            />
          </View>
          <Text style={styles.title}>
            {initialReport ? 'Editar Servicio' : 'Registro de Servicio'}
          </Text>
          <Text style={styles.subtitle}>
            {initialReport 
              ? 'Actualice la información del servicio técnico'
              : 'Complete la información del servicio técnico'
            }
          </Text>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={true}
          contentContainerStyle={styles.scrollContent}
        >
          {/* SECCIÓN 1: DATOS DEL CLIENTE */}
          <SectionContainer title="1. Datos del Cliente">
            <SelectField
              label="Cliente"
              value={clientMode}
              options={clientModeOptions}
              onValueChange={(value) =>
                handleClientModeChange(value as 'new' | 'existing')
              }
            />

            {fromList && (
              <>
                <SelectField
                  label="Cliente registrado"
                  value={formData.clientId || ''}
                  options={clientOptions}
                  onValueChange={handleSelectExistingClient}
                  placeholder={
                    clientsLoading
                      ? 'Cargando clientes...'
                      : clientOptions.length === 0
                        ? 'Todavía no hay clientes registrados'
                        : 'Elegir cliente'
                  }
                  disabled={clientsLoading || clientOptions.length === 0}
                  error={errors.clientName}
                />
                {formData.clientId ? (
                  <SelectField
                    label="Local"
                    value={siteChoice}
                    options={[...siteOptions, { label: 'Otro lugar (escribir)', value: OTHER_SITE }]}
                    onValueChange={handleSelectSite}
                    placeholder="Elegir local"
                    error={errors.property}
                  />
                ) : null}
              </>
            )}

            {!fromList && (
              <>
                {!isManager && (
                  <Text style={styles.hint}>
                    Este cliente queda solo en el reporte. Para tenerlo en la lista, pídele al
                    administrador que lo registre.
                  </Text>
                )}
                <InputField
                  label="Nombre del cliente"
                  value={formData.clientName}
                  onChangeText={(text) => handleInputChange('clientName', text)}
                  placeholder="Ej. Restaurante El Sabor"
                  error={errors.clientName}
                />
                <InputField
                  label="RUC o cédula"
                  value={formData.clientCedula}
                  onChangeText={(text) => handleInputChange('clientCedula', text)}
                  placeholder="Ej. 0992345678001"
                  keyboardType="number-pad"
                  error={errors.clientCedula}
                />
                <InputField
                  label="Contacto"
                  value={formData.clientContact}
                  onChangeText={(text) => handleInputChange('clientContact', text)}
                  placeholder="Ej. María López · 0991234567"
                />
              </>
            )}

            {/* El local elegido de la lista ya trae nombre y dirección */}
            {(!fromList || (formData.clientId && siteChoice === OTHER_SITE)) && (
              <>
                <InputField
                  label="Local o establecimiento"
                  value={formData.property}
                  onChangeText={(text) => handleInputChange('property', text)}
                  placeholder="Ej. Matriz Urdesa"
                  error={errors.property}
                />
                <InputField
                  label="Dirección"
                  value={formData.propertyAddress}
                  onChangeText={(text) => handleInputChange('propertyAddress', text)}
                  placeholder="Ej. Av. Víctor Emilio Estrada 812, Guayaquil"
                  multiline
                  numberOfLines={2}
                />
              </>
            )}

            {fromList && formData.siteId ? (
              <Text style={styles.hint}>{formData.propertyAddress || 'Sin dirección registrada'}</Text>
            ) : null}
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
              placeholder="Ej. Angel Pilataxi"
              error={errors.technicianName}
            />
          </SectionContainer>

          {/* SECCIÓN 3: PRODUCTOS UTILIZADOS */}
          <SectionContainer title="3. Productos Utilizados">
            <ProductAutocomplete
              label="Nombre del Producto"
              value={productName}
              onChangeText={setProductName}
              onSelectProduct={handleSelectProduct}
              placeholder="Buscar o ingresar producto..."
            />

            <InputField
              label="Ingrediente Activo"
              value={activeIngredient}
              onChangeText={setActiveIngredient}
              placeholder="Ej. Cipermetrina 25%"
            />

            <InputField
              label="Dosis"
              value={dosage}
              onChangeText={setDosage}
              placeholder="Ej. 10ml por litro"
            />

            <InputField
              label="Área de Aplicación"
              value={applicationArea}
              onChangeText={setApplicationArea}
              placeholder="Ej. Cocina, Baños, Perímetro"
            />

            <InputField
              label="Registro sanitario"
              value={sanitaryRegistration}
              onChangeText={setSanitaryRegistration}
              placeholder="Ej. 123-P-AGRO"
              autoCapitalize="characters"
            />

            <View style={styles.productRow}>
              <InputField
                label="Lote"
                value={batch}
                onChangeText={setBatch}
                placeholder="Ej. L2304"
                autoCapitalize="characters"
                style={styles.productHalf}
              />
              <InputField
                label="Cantidad aplicada"
                value={quantityApplied}
                onChangeText={setQuantityApplied}
                placeholder="Ej. 500 ml"
                style={styles.productHalf}
              />
            </View>

            <PrimaryButton
              label="Agregar Producto"
              onPress={handleAddProduct}
              size="md"
            />

            {/* Lista de productos agregados */}
            {formData.productsUsed.length > 0 && (
              <View style={styles.productsList}>
                <Text style={styles.productsListTitle}>
                  Productos Agregados ({formData.productsUsed.length}):
                </Text>
                {formData.productsUsed.map((product, index) => (
                  <View key={index} style={styles.productItem}>
                    <View style={styles.productInfo}>
                      <Text style={styles.productName}>{product.name}</Text>
                      <Text style={styles.productDetails}>
                        {[product.activeIngredient, product.dosage, product.quantityApplied]
                          .filter(Boolean)
                          .join(' · ')}
                      </Text>
                      {(product.sanitaryRegistration || product.batch) && (
                        <Text style={styles.productArea}>
                          {[
                            product.sanitaryRegistration && `Reg. ${product.sanitaryRegistration}`,
                            product.batch && `Lote ${product.batch}`,
                          ]
                            .filter(Boolean)
                            .join(' · ')}
                        </Text>
                      )}
                      {!!product.applicationArea && (
                        <Text style={styles.productArea}>
                          Área: {product.applicationArea}
                        </Text>
                      )}
                    </View>
                    <TouchableOpacity
                      onPress={() => handleRemoveProduct(index)}
                      style={styles.removeButton}
                    >
                      <Text style={styles.removeButtonText}>×</Text>
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            )}

            {!isOnline && (
              <Text style={styles.offlineNote}>
                Modo offline: Los productos se verificarán al sincronizar
              </Text>
            )}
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

          {/* SECCIÓN 5: FOTOS */}
          <SectionContainer title="5. Fotos">
            <PhotoPicker
              photos={formData.photos}
              onChange={(photos) => setFormData((prev) => ({ ...prev, photos }))}
            />
          </SectionContainer>

          {/* ESPACIO PARA BOTONES INFERIORES */}
          <View style={styles.spacer} />
        </ScrollView>

        {/* BOTONES FIJOS EN LA PARTE INFERIOR */}
        <View style={styles.bottomActions}>
          <SecondaryButton
            label="Cancelar"
            onPress={handleCancel}
            style={styles.buttonSpacing}
          />
          <PrimaryButton
            label={initialReport ? "Actualizar Reporte" : "Guardar Reporte"}
            onPress={handleSaveReport}
          />
        </View>
      </ScreenContainer>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  hint: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.neutral.dark,
    marginBottom: theme.spacing.md,
  },
  container: {
    flex: 1,
  },
  productRow: {
    flexDirection: 'row',
    gap: theme.spacing.md,
  },
  productHalf: {
    flex: 1,
  },
  header: {
    marginBottom: theme.spacing.lg,
  },
  headerTop: {
    marginBottom: theme.spacing.md,
  },
  backButton: {
    width: 100,
    alignSelf: 'flex-start',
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
  productsList: {
    marginTop: theme.spacing.md,
    backgroundColor: theme.colors.neutral.lighter,
    borderRadius: theme.spacing.sm,
    padding: theme.spacing.md,
  },
  productsListTitle: {
    fontSize: theme.typography.sizes.base,
    fontWeight: '600',
    color: theme.colors.neutral.darker,
    marginBottom: theme.spacing.sm,
  },
  productItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    backgroundColor: theme.colors.neutral.white,
    padding: theme.spacing.md,
    borderRadius: theme.spacing.sm,
    marginBottom: theme.spacing.sm,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  productInfo: {
    flex: 1,
  },
  productName: {
    fontSize: theme.typography.sizes.base,
    fontWeight: '600',
    color: theme.colors.neutral.darker,
    marginBottom: theme.spacing.xs,
  },
  productDetails: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.neutral.dark,
    marginBottom: theme.spacing.xs,
  },
  productArea: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.neutral.dark,
    fontStyle: 'italic',
  },
  removeButton: {
    padding: theme.spacing.xs,
    marginLeft: theme.spacing.sm,
  },
  removeButtonText: {
    fontSize: 20,
  },
  offlineNote: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.status.warning,
    fontStyle: 'italic',
    marginTop: theme.spacing.md,
    textAlign: 'center',
  },
});
