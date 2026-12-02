/**
 * Componente ProductAutocomplete
 * 
 * Campo de entrada con autocompletado para productos
 * - Búsqueda en tiempo real
 * - Sugerencias desde Firebase
 * - Soporte offline con cache
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { theme } from '../theme/theme';
import { ProductDocument } from '../types/reports';
import { searchProducts } from '../services';

interface ProductAutocompleteProps {
  value: string;
  onChangeText: (text: string) => void;
  onSelectProduct: (product: ProductDocument) => void;
  placeholder?: string;
  label?: string;
  error?: string;
}

export const ProductAutocomplete: React.FC<ProductAutocompleteProps> = ({
  value,
  onChangeText,
  onSelectProduct,
  placeholder = 'Ej. Insecticida XYZ',
  label = 'Producto',
  error,
}) => {
  const [suggestions, setSuggestions] = useState<ProductDocument[]>([]);
  const [loading, setLoading] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [searchTimeout, setSearchTimeout] = useState<ReturnType<typeof setTimeout> | null>(null);

  /**
   * Busca productos cuando el usuario escribe
   */
  const handleSearch = useCallback(async (text: string) => {
    if (text.trim().length < 2) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    setLoading(true);
    try {
      const results = await searchProducts(text);
      setSuggestions(results);
      setShowSuggestions(results.length > 0);
    } catch (error) {
      console.error('Error buscando productos:', error);
      setSuggestions([]);
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Maneja cambios en el texto con debounce
   */
  const handleTextChange = (text: string) => {
    onChangeText(text);

    // Limpiar timeout anterior
    if (searchTimeout) {
      clearTimeout(searchTimeout);
    }

    // Crear nuevo timeout para búsqueda
    const timeout = setTimeout(() => {
      handleSearch(text);
    }, 300); // Esperar 300ms después de que el usuario deje de escribir

    setSearchTimeout(timeout);
  };

  /**
   * Maneja la selección de un producto
   */
  const handleSelectProduct = (product: ProductDocument) => {
    onSelectProduct(product);
    setShowSuggestions(false);
    setSuggestions([]);
  };

  /**
   * Cleanup del timeout cuando se desmonta
   */
  useEffect(() => {
    return () => {
      if (searchTimeout) {
        clearTimeout(searchTimeout);
      }
    };
  }, [searchTimeout]);

  return (
    <View style={styles.container}>
      {/* Label */}
      {!!label && <Text style={styles.label}>{label}</Text>}

      {/* Input */}
      <View style={styles.inputContainer}>
        <TextInput
          style={[
            styles.input,
            error && styles.inputError,
          ]}
          value={value}
          onChangeText={handleTextChange}
          placeholder={placeholder}
          placeholderTextColor={theme.colors.neutral.medium}
          autoCapitalize="words"
          onFocus={() => {
            if (value.trim().length >= 2 && suggestions.length > 0) {
              setShowSuggestions(true);
            }
          }}
        />
        
        {/* Loading indicator */}
        {loading && (
          <ActivityIndicator
            size="small"
            color={theme.colors.primary}
            style={styles.loadingIndicator}
          />
        )}
      </View>

      {/* Error */}
      {!!error && <Text style={styles.errorText}>{error}</Text>}

      {/* Suggestions dropdown */}
      {showSuggestions && suggestions.length > 0 && (
        <View style={styles.suggestionsContainer}>
          <ScrollView
            style={styles.suggestionsList}
            keyboardShouldPersistTaps="handled"
            nestedScrollEnabled={true}
          >
            {suggestions.map((item) => (
              <TouchableOpacity
                key={item.id}
                style={styles.suggestionItem}
                onPress={() => handleSelectProduct(item)}
              >
                <Text style={styles.suggestionName}>{item.name}</Text>
                <Text style={styles.suggestionDetails} numberOfLines={1}>
                  {item.activeIngredient}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
          
          {/* Close button */}
          <TouchableOpacity
            style={styles.closeButton}
            onPress={() => setShowSuggestions(false)}
          >
            <Text style={styles.closeButtonText}>Cerrar</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: theme.spacing.md,
  },
  label: {
    fontSize: theme.typography.sizes.sm,
    fontWeight: '600',
    color: theme.colors.neutral.darker,
    marginBottom: theme.spacing.xs,
  },
  inputContainer: {
    position: 'relative',
  },
  input: {
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    fontSize: theme.typography.sizes.base,
    color: theme.colors.neutral.darker,
    backgroundColor: theme.colors.neutral.white,
  },
  inputError: {
    borderColor: theme.colors.status.danger,
  },
  loadingIndicator: {
    position: 'absolute',
    right: theme.spacing.md,
    top: '50%',
    marginTop: -10,
  },
  errorText: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.status.danger,
    marginTop: theme.spacing.xs,
  },
  suggestionsContainer: {
    marginTop: theme.spacing.xs,
    backgroundColor: theme.colors.neutral.white,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.spacing.sm,
    maxHeight: 250,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  suggestionsList: {
    maxHeight: 200,
  },
  suggestionItem: {
    padding: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  suggestionName: {
    fontSize: theme.typography.sizes.base,
    fontWeight: '600',
    color: theme.colors.neutral.darker,
    marginBottom: theme.spacing.xs,
  },
  suggestionDetails: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.neutral.dark,
  },
  closeButton: {
    padding: theme.spacing.sm,
    alignItems: 'center',
    backgroundColor: theme.colors.neutral.lighter,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  closeButtonText: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.primary,
    fontWeight: '600',
  },
});
