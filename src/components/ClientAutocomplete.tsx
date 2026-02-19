/**
 * Componente ClientAutocomplete
 *
 * Campo de entrada con autocompletado para clientes por cedula
 * - Busqueda en tiempo real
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
import { ClientDocument } from '../types/reports';
import { searchClientsByCedula } from '../services';

interface ClientAutocompleteProps {
  value: string;
  onChangeText: (text: string) => void;
  onSelectClient: (client: ClientDocument) => void;
  placeholder?: string;
  label?: string;
  error?: string;
}

export const ClientAutocomplete: React.FC<ClientAutocompleteProps> = ({
  value,
  onChangeText,
  onSelectClient,
  placeholder = 'Ej. 0102030405',
  label = 'Cedula',
  error,
}) => {
  const [suggestions, setSuggestions] = useState<ClientDocument[]>([]);
  const [loading, setLoading] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [searchTimeout, setSearchTimeout] = useState<ReturnType<typeof setTimeout> | null>(null);

  const handleSearch = useCallback(async (text: string) => {
    if (text.trim().length < 2) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    setLoading(true);
    try {
      const results = await searchClientsByCedula(text);
      setSuggestions(results);
      setShowSuggestions(results.length > 0);
    } catch (error) {
      console.error('Error buscando clientes:', error);
      setSuggestions([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleTextChange = (text: string) => {
    onChangeText(text);

    if (searchTimeout) {
      clearTimeout(searchTimeout);
    }

    const timeout = setTimeout(() => {
      handleSearch(text);
    }, 300);

    setSearchTimeout(timeout);
  };

  const handleSelectClient = (client: ClientDocument) => {
    onSelectClient(client);
    setShowSuggestions(false);
    setSuggestions([]);
  };

  useEffect(() => {
    return () => {
      if (searchTimeout) {
        clearTimeout(searchTimeout);
      }
    };
  }, [searchTimeout]);

  return (
    <View style={styles.container}>
      {label && <Text style={styles.label}>{label}</Text>}

      <View style={styles.inputContainer}>
        <TextInput
          style={[styles.input, error && styles.inputError]}
          value={value}
          onChangeText={handleTextChange}
          placeholder={placeholder}
          placeholderTextColor={theme.colors.neutral.medium}
          keyboardType="number-pad"
          onFocus={() => {
            if (value.trim().length >= 2 && suggestions.length > 0) {
              setShowSuggestions(true);
            }
          }}
        />

        {loading && (
          <ActivityIndicator
            size="small"
            color={theme.colors.primary}
            style={styles.loadingIndicator}
          />
        )}
      </View>

      {error && <Text style={styles.errorText}>{error}</Text>}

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
                onPress={() => handleSelectClient(item)}
              >
                <Text style={styles.suggestionName}>{item.cedula}</Text>
                <Text style={styles.suggestionDetails} numberOfLines={1}>
                  {item.name}
                </Text>
                <Text style={styles.suggestionDetails} numberOfLines={1}>
                  {item.contact}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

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
    marginTop: -8,
  },
  errorText: {
    fontSize: theme.typography.sizes.xs,
    color: theme.colors.status.danger,
    marginTop: theme.spacing.xs,
  },
  suggestionsContainer: {
    backgroundColor: theme.colors.neutral.white,
    borderRadius: theme.spacing.sm,
    borderWidth: 1,
    borderColor: theme.colors.border,
    marginTop: theme.spacing.xs,
    overflow: 'hidden',
  },
  suggestionsList: {
    maxHeight: 200,
  },
  suggestionItem: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  suggestionName: {
    fontSize: theme.typography.sizes.base,
    fontWeight: '600',
    color: theme.colors.primary,
  },
  suggestionDetails: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.neutral.dark,
  },
  closeButton: {
    paddingVertical: theme.spacing.sm,
    alignItems: 'center',
    backgroundColor: theme.colors.neutral.lighter,
  },
  closeButtonText: {
    fontSize: theme.typography.sizes.sm,
    fontWeight: '600',
    color: theme.colors.primary,
  },
});
