import React, { useState, useEffect, useRef } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  FlatList,
  StyleProp,
  ViewStyle,
} from 'react-native';
import { MapPin, X, Check, Navigation } from 'lucide-react-native';
import { colors, typography, spacing, radius, shadows, FONT_BOLD, FONT_REGULAR } from '../../theme';

const GOOGLE_PLACES_API_KEY = 'AIzaSyCVqRUfYn4fzqxWxJ_neVe-UXF2I84jaNU';

export interface AddressData {
  address: string;
  latitude: number;
  longitude: number;
}

interface GooglePrediction {
  place_id: string;
  description: string;
  structured_formatting?: {
    main_text: string;
    secondary_text: string;
  };
}

export interface AddressInputProps {
  label?: string;
  placeholder?: string;
  error?: string | null;
  initialAddress?: string;
  onSelectAddress: (data: AddressData) => void;
  containerStyle?: StyleProp<ViewStyle>;
}

export const AddressInput: React.FC<AddressInputProps> = ({
  label = 'Physical Address',
  placeholder = 'Search street address, city, or area...',
  error,
  initialAddress = '',
  onSelectAddress,
  containerStyle,
}) => {
  const [query, setQuery] = useState(initialAddress);
  const [predictions, setPredictions] = useState<GooglePrediction[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedAddress, setSelectedAddress] = useState<AddressData | null>(null);
  const [isFocused, setIsFocused] = useState(false);
  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (initialAddress && !query) {
      setQuery(initialAddress);
    }
  }, [initialAddress]);

  const fetchPredictions = async (input: string) => {
    if (!input.trim() || input.trim().length < 3) {
      setPredictions([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const url = `https://maps.googleapis.com/maps/api/place/autocomplete/json?input=${encodeURIComponent(
        input
      )}&key=${GOOGLE_PLACES_API_KEY}`;
      const response = await fetch(url);
      const data = await response.json();

      if (data.status === 'OK' && Array.isArray(data.predictions)) {
        setPredictions(data.predictions);
      } else {
        setPredictions([]);
      }
    } catch {
      setPredictions([]);
    } finally {
      setLoading(false);
    }
  };

  const handleTextChange = (text: string) => {
    setQuery(text);
    if (selectedAddress && text !== selectedAddress.address) {
      setSelectedAddress(null);
    }

    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
    }

    debounceTimer.current = setTimeout(() => {
      fetchPredictions(text);
    }, 350);
  };

  const handleSelectPrediction = async (prediction: GooglePrediction) => {
    setLoading(true);
    setPredictions([]);
    try {
      // 1. Fetch Place Details with geometry & formatted_address
      const detailsUrl = `https://maps.googleapis.com/maps/api/place/details/json?place_id=${prediction.place_id}&fields=formatted_address,geometry&key=${GOOGLE_PLACES_API_KEY}`;
      const res = await fetch(detailsUrl);
      const detailsData = await res.json();

      if (detailsData.status === 'OK' && detailsData.result) {
        const formattedAddress = detailsData.result.formatted_address || prediction.description;
        const lat = detailsData.result.geometry?.location?.lat ?? 0;
        const lng = detailsData.result.geometry?.location?.lng ?? 0;

        const addressData: AddressData = {
          address: formattedAddress,
          latitude: lat,
          longitude: lng,
        };

        setQuery(formattedAddress);
        setSelectedAddress(addressData);
        onSelectAddress(addressData);
        return;
      }

      // 2. Geocoding Fallback if place details has no geometry
      const geoUrl = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(
        prediction.description
      )}&key=${GOOGLE_PLACES_API_KEY}`;
      const geoRes = await fetch(geoUrl);
      const geoData = await geoRes.json();

      if (geoData.status === 'OK' && geoData.results && geoData.results.length > 0) {
        const first = geoData.results[0];
        const addressData: AddressData = {
          address: first.formatted_address || prediction.description,
          latitude: first.geometry.location.lat,
          longitude: first.geometry.location.lng,
        };

        setQuery(addressData.address);
        setSelectedAddress(addressData);
        onSelectAddress(addressData);
      } else {
        // Fallback with description
        const fallbackData: AddressData = {
          address: prediction.description,
          latitude: 0,
          longitude: 0,
        };
        setQuery(prediction.description);
        setSelectedAddress(fallbackData);
        onSelectAddress(fallbackData);
      }
    } catch {
      const fallbackData: AddressData = {
        address: prediction.description,
        latitude: 0,
        longitude: 0,
      };
      setQuery(prediction.description);
      setSelectedAddress(fallbackData);
      onSelectAddress(fallbackData);
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setQuery('');
    setPredictions([]);
    setSelectedAddress(null);
  };

  return (
    <View style={[styles.container, containerStyle]}>
      {label ? <Text style={styles.label}>{label}</Text> : null}

      {/* Input Bar */}
      <View
        style={[
          styles.inputWrapper,
          isFocused ? styles.inputFocused : null,
          error ? styles.inputError : null,
        ]}
      >
        <View style={styles.iconLeft}>
          <MapPin size={20} color={selectedAddress ? colors.accent : colors.textSecondary} />
        </View>

        <TextInput
          style={styles.textInput}
          value={query}
          onChangeText={handleTextChange}
          placeholder={placeholder}
          placeholderTextColor={colors.textMuted}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          autoCapitalize="words"
          returnKeyType="search"
        />

        {loading ? (
          <ActivityIndicator size="small" color={colors.accent} style={styles.iconRight} />
        ) : query.length > 0 ? (
          <TouchableOpacity onPress={handleClear} style={styles.iconRight}>
            <X size={18} color={colors.textSecondary} />
          </TouchableOpacity>
        ) : null}
      </View>

      {/* Verified Selection Pill */}
      {selectedAddress && (
        <View style={styles.selectedPill}>
          <Check size={14} color={colors.emerald} />
          <Text style={styles.selectedCoordsText}>
            GPS: {selectedAddress.latitude.toFixed(4)}°, {selectedAddress.longitude.toFixed(4)}°
          </Text>
          <View style={styles.googleBadge}>
            <Text style={styles.googleBadgeText}>Verified via Google Places</Text>
          </View>
        </View>
      )}

      {/* Predictions Dropdown */}
      {predictions.length > 0 && (
        <View style={styles.dropdownContainer}>
          <FlatList
            data={predictions}
            keyExtractor={(item) => item.place_id}
            keyboardShouldPersistTaps="handled"
            renderItem={({ item, index }) => (
              <TouchableOpacity
                style={[
                  styles.predictionItem,
                  index === predictions.length - 1 ? styles.lastItem : null,
                ]}
                onPress={() => handleSelectPrediction(item)}
                activeOpacity={0.7}
              >
                <View style={styles.pinBubble}>
                  <Navigation size={14} color={colors.accent} />
                </View>
                <View style={styles.predictionTextWrap}>
                  <Text style={styles.mainText} numberOfLines={1}>
                    {item.structured_formatting?.main_text || item.description}
                  </Text>
                  {item.structured_formatting?.secondary_text ? (
                    <Text style={styles.subText} numberOfLines={1}>
                      {item.structured_formatting.secondary_text}
                    </Text>
                  ) : null}
                </View>
              </TouchableOpacity>
            )}
          />
        </View>
      )}

      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: spacing.md,
    zIndex: 10,
  },
  label: {
    ...typography.subtitle2,
    fontFamily: FONT_BOLD,
    color: colors.primary,
    marginBottom: spacing.xs,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.md,
    height: 52,
    ...shadows.sm,
  },
  inputFocused: {
    borderColor: colors.accent,
  },
  inputError: {
    borderColor: colors.danger,
  },
  iconLeft: {
    marginRight: spacing.sm,
  },
  textInput: {
    flex: 1,
    ...typography.body1,
    fontFamily: FONT_REGULAR,
    color: colors.primary,
    height: '100%',
  },
  iconRight: {
    padding: spacing.xs,
    marginLeft: spacing.xs,
  },
  selectedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0FDF4',
    borderWidth: 1,
    borderColor: '#BBF7D0',
    borderRadius: radius.lg,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    marginTop: 6,
    gap: 6,
  },
  selectedCoordsText: {
    ...typography.caption,
    fontFamily: FONT_BOLD,
    color: colors.emerald,
    fontSize: 11,
  },
  googleBadge: {
    marginLeft: 'auto',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: radius.lg,
  },
  googleBadgeText: {
    ...typography.caption,
    fontFamily: FONT_REGULAR,
    color: colors.textSecondary,
    fontSize: 9,
  },
  dropdownContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: radius.lg,
    marginTop: 6,
    borderWidth: 1,
    borderColor: colors.border,
    maxHeight: 220,
    ...shadows.md,
    overflow: 'hidden',
  },
  predictionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  lastItem: {
    borderBottomWidth: 0,
  },
  pinBubble: {
    width: 28,
    height: 28,
    borderRadius: radius.lg,
    backgroundColor: colors.accentLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm,
  },
  predictionTextWrap: {
    flex: 1,
  },
  mainText: {
    ...typography.body2,
    fontFamily: FONT_BOLD,
    color: colors.primary,
    fontSize: 13,
  },
  subText: {
    ...typography.caption,
    fontFamily: FONT_REGULAR,
    color: colors.textSecondary,
    fontSize: 11,
    marginTop: 1,
  },
  errorText: {
    ...typography.caption,
    fontFamily: FONT_REGULAR,
    color: colors.danger,
    marginTop: 4,
  },
});
