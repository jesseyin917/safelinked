import { createContext } from 'react';

export type AccessibilityFontSize = 'normal' | 'large' | 'xlarge';

export interface AccessibilityState {
  fontSize: AccessibilityFontSize;
  highContrast: boolean;
  setFontSize: (size: AccessibilityFontSize) => void;
  setHighContrast: (on: boolean) => void;
}

export const AccessibilityContext = createContext<AccessibilityState | null>(null);
