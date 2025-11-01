import {Dimensions, StyleSheet} from 'react-native';
import {appColor} from '../assets/colors';

export const medicalColors = {
  // Primary brand colors
  primary: appColor, // Medical blue
  primaryVariant: '#1D4ED8',
  secondary: '#059669', // Medical green
  secondaryVariant: '#047857',

  // Surface colors
  surface: '#FFFFFF',
  surfaceVariant: '#F8FAFC',
  background: '#F1F5F9',

  // Content colors
  onPrimary: '#FFFFFF',
  onSecondary: '#FFFFFF',
  onSurface: '#0F172A',
  onBackground: '#1E293B',

  // State colors
  success: '#10B981',
  warning: '#F59E0B',
  error: '#EF4444',
  info: '#3B82F6',

  // Neutral colors
  neutral50: '#F8FAFC',
  neutral100: '#F1F5F9',
  neutral200: '#E2E8F0',
  neutral300: '#CBD5E1',
  neutral400: '#94A3B8',
  neutral500: '#64748B',
  neutral600: '#475569',
  neutral700: '#334155',
  neutral800: '#1E293B',
  neutral900: '#0F172A',

  // Medical specific colors
  medicalAccent: '#0EA5E9',
  medicalSuccess: '#22C55E',
  medicalWarning: '#F97316',
  medicalError: '#DC2626',
};

const {height: screenHeight, width: screenWidth} = Dimensions.get('window');
const scaledFont = size => Math.max(12, size * (screenWidth / 800));
const scaledSpacing = size => Math.max(4, size * (screenWidth / 400));
const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};
const shadows = {
  small: Platform.select({
    ios: {
      shadowColor: '#000',
      shadowOffset: {width: 0, height: 1},
      shadowOpacity: 0.05,
      shadowRadius: 2,
    },
    android: {
      elevation: 2,
    },
  }),
  medium: Platform.select({
    ios: {
      shadowColor: '#000',
      shadowOffset: {width: 0, height: 2},
      shadowOpacity: 0.08,
      shadowRadius: 4,
    },
    android: {
      elevation: 4,
    },
  }),
  large: Platform.select({
    ios: {
      shadowColor: '#000',
      shadowOffset: {width: 0, height: 4},
      shadowOpacity: 0.12,
      shadowRadius: 8,
    },
    android: {
      elevation: 8,
    },
  }),
};

export const styles = StyleSheet.create({
  professionalScreen: {
    flex: 1,
    backgroundColor: medicalColors.background,
  },

  professionalContainer: {
    flex: 1,
    padding: scaledSpacing(spacing.md),
  },

  professionalScrollContainer: {
    flexGrow: 1,
    paddingBottom: scaledSpacing(spacing.xl),
  },

  // Card components
  professionalCard: {
    backgroundColor: medicalColors.surface,
    borderRadius: scaledSpacing(16),
    padding: scaledSpacing(spacing.lg),
    marginBottom: scaledSpacing(spacing.md),
    ...shadows.medium,
    borderWidth: 1,
    borderColor: medicalColors.neutral200,
  },

  professionalCardHeader: {
    marginBottom: scaledSpacing(spacing.md),
    paddingBottom: scaledSpacing(spacing.sm),
    borderBottomWidth: 1,
    borderBottomColor: medicalColors.neutral200,
  },

  // Typography
  professionalTitle: {
    fontSize: scaledFont(24),
    fontWeight: '700',
    color: medicalColors.onSurface,
    letterSpacing: -0.5,
    marginBottom: scaledSpacing(spacing.sm),
  },

  professionalSubtitle: {
    fontSize: scaledFont(18),
    fontWeight: '600',
    color: medicalColors.neutral700,
    marginBottom: scaledSpacing(spacing.md),
    lineHeight: scaledFont(24),
  },

  professionalLabel: {
    fontSize: scaledFont(14),
    fontWeight: '600',
    color: medicalColors.neutral800,
    marginBottom: scaledSpacing(spacing.xs),
    letterSpacing: 0.1,
  },

  professionalBody: {
    fontSize: scaledFont(16),
    color: medicalColors.neutral700,
    lineHeight: scaledFont(22),
  },

  // Enhanced Pill Button Styles
  professionalPill: {
    borderRadius: scaledSpacing(24),
    marginHorizontal: scaledSpacing(4),
    marginVertical: scaledSpacing(2),
    ...shadows.small,
  },

  professionalPillInner: {
    borderRadius: scaledSpacing(20),
    paddingVertical: scaledSpacing(5),
    paddingHorizontal: scaledSpacing(50),
    minHeight: scaledSpacing(48),
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: medicalColors.neutral300,
  },

  professionalPillActive: {
    borderColor: medicalColors.primary,
    ...shadows.medium,
  },

  professionalPillText: {
    fontSize: scaledFont(16),
    fontWeight: '600',
    textAlign: 'center',
    letterSpacing: 0.1,
  },

  professionalPillLarge: {
    marginHorizontal: scaledSpacing(6),
  },

  professionalPillSmall: {
    marginHorizontal: scaledSpacing(2),
  },

  professionalPillTextLarge: {
    fontSize: scaledFont(18),
    fontWeight: '700',
  },

  professionalPillTextSmall: {
    fontSize: scaledFont(14),
    fontWeight: '600',
  },

  professionalPillDisabled: {
    opacity: 0.5,
  },

  // Enhanced Chip Button Styles
  professionalChip: {
    borderRadius: scaledSpacing(12),
    backgroundColor: medicalColors.surfaceVariant,
    borderWidth: 1,
    borderColor: medicalColors.neutral300,
    marginHorizontal: scaledSpacing(4),
    marginVertical: scaledSpacing(2),
    ...shadows.small,
  },

  professionalChipContent: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: scaledSpacing(10),
    paddingHorizontal: scaledSpacing(16),
    minHeight: scaledSpacing(44),
  },

  professionalChipIcon: {
    marginRight: scaledSpacing(8),
  },

  professionalChipText: {
    fontSize: scaledFont(14),
    fontWeight: '600',
    color: medicalColors.neutral700,
    letterSpacing: 0.1,
  },

  professionalChipActive: {
    backgroundColor: medicalColors.primary,
    borderColor: medicalColors.primary,
    ...shadows.medium,
  },

  professionalChipTextActive: {
    color: medicalColors.onPrimary,
    fontWeight: '700',
  },

  professionalChipOutlined: {
    backgroundColor: 'transparent',
    borderWidth: 2,
  },

  professionalChipFilled: {
    backgroundColor: medicalColors.neutral200,
    borderColor: medicalColors.neutral200,
  },

  professionalChipDisabled: {
    opacity: 0.5,
    backgroundColor: medicalColors.neutral100,
  },

  professionalChipTextDisabled: {
    color: medicalColors.neutral400,
  },

  // Form components
  professionalInput: {
    borderRadius: scaledSpacing(12),
    borderWidth: 2,
    borderColor: medicalColors.neutral300,
    backgroundColor: medicalColors.surface,
    paddingVertical: scaledSpacing(14),
    paddingHorizontal: scaledSpacing(16),
    fontSize: scaledFont(16),
    color: medicalColors.onSurface,
    minHeight: scaledSpacing(52),
    ...shadows.small,
  },

  professionalInputFocused: {
    borderColor: medicalColors.primary,
    ...shadows.medium,
  },

  professionalInputError: {
    borderColor: medicalColors.error,
  },

  professionalInputGroup: {
    marginBottom: scaledSpacing(spacing.md),
  },

  // Button components
  professionalButton: {
    borderRadius: scaledSpacing(12),
    paddingVertical: scaledSpacing(16),
    paddingHorizontal: scaledSpacing(24),
    minHeight: scaledSpacing(52),
    justifyContent: 'center',
    alignItems: 'center',
    ...shadows.medium,
  },

  professionalButtonPrimary: {
    backgroundColor: medicalColors.primary,
  },

  professionalButtonSecondary: {
    backgroundColor: medicalColors.secondary,
  },

  professionalButtonOutlined: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: medicalColors.primary,
  },

  professionalButtonText: {
    fontSize: scaledFont(16),
    fontWeight: '700',
    letterSpacing: 0.5,
  },

  professionalButtonTextPrimary: {
    color: medicalColors.onPrimary,
  },

  professionalButtonTextOutlined: {
    color: medicalColors.primary,
  },

  // Error states
  professionalError: {
    color: medicalColors.error,
    fontSize: scaledFont(12),
    fontWeight: '500',
    marginTop: scaledSpacing(4),
    marginLeft: scaledSpacing(4),
  },

  // Section dividers
  professionalDivider: {
    height: 1,
    backgroundColor: medicalColors.neutral200,
    marginVertical: scaledSpacing(spacing.md),
  },

  // Responsive layouts
  professionalRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  professionalRowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  professionalRowWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -scaledSpacing(4),
  },

  // Accessibility
  professionalAccessibilityFocus: {
    borderWidth: 2,
    borderColor: medicalColors.medicalAccent,
  },

  // Header styles
  professionalHeader: {
    backgroundColor: medicalColors.surface,
    paddingVertical: scaledSpacing(spacing.md),
    paddingHorizontal: scaledSpacing(spacing.md),
    borderBottomWidth: 1,
    borderBottomColor: medicalColors.neutral200,
    ...shadows.small,
  },

  professionalHeaderTitle: {
    fontSize: scaledFont(20),
    fontWeight: '700',
    color: medicalColors.primary,
    textAlign: 'center',
    letterSpacing: 0.1,
  },
  centerScreen: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: scaledSpacing(16),
    paddingBottom: screenWidth,
  },
  screenPad: {
    padding: scaledSpacing(16),
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: scaledSpacing(22),
    padding: scaledSpacing(16),
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: scaledSpacing(8),
    shadowOffset: {width: 0, height: scaledSpacing(4)},
  },
  centerHeader: {
    alignItems: 'center',
    marginBottom: scaledSpacing(16),
  },
  appTitle: {
    fontSize: scaledFont(32),
    fontWeight: '800',
    color: '#1f2937',
    marginTop: scaledSpacing(8),
  },
  subTitle: {
    fontSize: scaledFont(16),
    color: '#6b7280',
  },

  iconBtn: {
    padding: scaledSpacing(10),
    borderRadius: 999,
    backgroundColor: '#f3f4f6',
    marginRight: scaledSpacing(8),
  },
  headerRow: {
    flexDirection: 'row',
    gap: scaledSpacing(15),
    alignItems: 'center',
    marginBottom: scaledSpacing(12),
  },
  headerTitle: {
    fontSize: scaledFont(32),
    fontWeight: '800',
    color: appColor,
    textAlign: 'center',
  },

  input: {
    borderWidth: 2,
    borderColor: '#aaa',
    borderRadius: scaledSpacing(12),
    padding: scaledSpacing(12),
    fontSize: scaledFont(16),
    backgroundColor: '#fff',
    minHeight: scaledSpacing(48), // Ensures touch target size
  },

  primaryBtn: {
    marginTop: scaledSpacing(16),
    backgroundColor: appColor,
    paddingVertical: scaledSpacing(14),
    borderRadius: scaledSpacing(16),
    alignItems: 'center',
    minHeight: scaledSpacing(48), // Ensures touch target size
  },

  primaryBtnText: {
    color: '#fff',
    fontSize: scaledFont(18),
    paddingHorizontal: 7,
    fontWeight: '700',
  },

  actionBtn: {
    flex: 1,
    paddingVertical: scaledSpacing(12),
    borderRadius: scaledSpacing(14),
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    minHeight: scaledSpacing(44), // Ensures touch target size
  },

  actionBtnText: {
    color: '#fff',
    fontSize: scaledFont(16),
    fontWeight: '700',
  },
  selectRow: {
    padding: scaledSpacing(16),
    borderRadius: scaledSpacing(16),
    borderWidth: 2,
    borderColor: '#aaa',
    backgroundColor: '#f9fafb',
    minHeight: scaledSpacing(56), // Ensures touch target size
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rowCenter: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rowTitle: {
    fontSize: scaledFont(18),
    fontWeight: '700',
    color: '#1f2937',
  },
  muted: {
    color: '#6b7280',
  },

  rowGap: {
    
    flexDirection: 'row',
    gap: scaledSpacing(28),
    paddingLeft: scaledSpacing(8),
  },
  flex1: {
    flex: 1,
  },

  sectionTitle: {
    fontSize: scaledFont(18),
    fontWeight: '700',
    color: '#374151',
    marginBottom: scaledSpacing(8),
  },
  softCard: {
    borderRadius: scaledSpacing(20),
    padding: scaledSpacing(16),
    backgroundColor: '#f3f4f6',
    width: screenWidth * 0.8,
    borderWidth: 0.5,
    borderColor: appColor
  },
  softTitle: {
    fontSize: scaledFont(16),
    fontWeight: '700',
    color: '#374151',
    marginBottom: scaledSpacing(8),
  },
  softSubtitle: {
    fontSize: scaledFont(14),
    fontWeight: '700',
    color: '#374151',
    marginBottom: scaledSpacing(8),
  },

  grid3: {
    flexDirection: 'row',
    gap: scaledSpacing(8),
    paddingTop: scaledSpacing(8),
  },
  grid2: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingTop: scaledSpacing(8),
    gap: scaledSpacing(12),
  },

  selectCard: {
    flexBasis: screenWidth < 400 ? '100%' : '48%', // Full width on small screens
    padding: scaledSpacing(16),
    borderRadius: scaledSpacing(16),
    borderWidth: 2,
    borderColor: '#aaa',
    minHeight: scaledSpacing(60), // Ensures touch target size
  },
  selectCardActive: {
    backgroundColor: '#fb923c',
    borderColor: '#fb923c',
  },
  selectText: {
    fontSize: scaledFont(16),
    color: '#374151',
    fontWeight: '600',
  },
  selectTextActive: {
    color: '#fff',
  },

  label: {
    fontSize: scaledFont(14),
    color: '#374151',
    marginBottom: scaledSpacing(6),
    fontWeight: '600',
  },
  labelStrong: {
    fontSize: scaledFont(16),
    color: '#374151',
    marginBottom: scaledSpacing(8),
    fontWeight: '700',
  },

  pill: {
    paddingVertical: scaledSpacing(12),
    paddingHorizontal: scaledSpacing(20),
    borderRadius: scaledSpacing(12),
    borderWidth: 2,
    borderColor: '#aaa',
    backgroundColor: '#fff',
    minHeight: scaledSpacing(44), // Ensures touch target size
  },
  pillText: {
    fontSize: scaledFont(16),
    fontWeight: '700',
    color: '#374151',
    textAlign: 'center',
  },

  chip: {
    paddingVertical: scaledSpacing(10),
    paddingHorizontal: scaledSpacing(16),
    borderRadius: scaledSpacing(10),
    borderWidth: 2,
    borderColor: '#aaa',
    backgroundColor: '#fff',
    minHeight: scaledSpacing(40), // Ensures touch target size
  },
  chipText: {
    fontSize: scaledFont(16),
    fontWeight: '700',
    color: '#374151',
  },

  pickerRow: {
    padding: scaledSpacing(12),
    borderRadius: scaledSpacing(12),
    borderWidth: 2,
    borderColor: '#aaa',
    backgroundColor: '#fff',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    minHeight: scaledSpacing(48), // Ensures touch target size
  },
  pickerText: {
    fontSize: scaledFont(16),
    color: '#374151',
    fontWeight: '600',
  },

  section: {
    borderRadius: scaledSpacing(16),
    padding: scaledSpacing(12),
  },
  sectionHeader: {
    fontSize: scaledFont(18),
    fontWeight: '800',
    marginBottom: scaledSpacing(6),
  },

  rowText: {
    fontSize: scaledFont(16),
    color: '#111827',
  },
  rowLabel: {
    fontWeight: '700',
    color: '#111827',
  },

  secondaryButton: {
    backgroundColor: '#4b5563',
    paddingVertical: scaledSpacing(12),
    borderRadius: scaledSpacing(12),
    alignItems: 'center',
    minHeight: scaledSpacing(44), // Ensures touch target size
  },
  secondaryButtonText: {
    color: '#fff',
    fontSize: scaledFont(16),
    fontWeight: '700',
  },
  // Additional responsive styles
  smallScreen: {
    // Styles for screens smaller than 600px height
    padding: screenHeight < 600 ? scaledSpacing(8) : scaledSpacing(16),
  },

  adaptiveMargin: {
    marginVertical: screenHeight < 600 ? scaledSpacing(8) : scaledSpacing(16),
  },

  // Responsive text sizes for different screen categories
  responsiveTitle: {
    fontSize:
      screenHeight < 600
        ? scaledFont(24)
        : screenHeight < 800
        ? scaledFont(28)
        : scaledFont(32),
    fontWeight: '800',
    color: '#1f2937',
  },

  responsiveSubtitle: {
    fontSize: screenHeight < 600 ? scaledFont(14) : scaledFont(16),
    color: '#6b7280',
  },
});
