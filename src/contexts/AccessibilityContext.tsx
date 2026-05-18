import { useState, useEffect, type ReactNode } from 'react';
import { useAuth } from './useAuth';
import { supabase } from '../lib/supabase';
import { AccessibilityContext, type AccessibilityFontSize } from './accessibilityContextCore';

const fontSizeClasses: Record<string, string> = {
  normal: 'text-base',
  large: 'text-lg',
  xlarge: 'text-xl',
};

export function AccessibilityProvider({ children }: { children: ReactNode }) {
  const { profile, user } = useAuth();
  const [fontSize, setFontSizeState] = useState<AccessibilityFontSize>('normal');
  const [highContrast, setHighContrastState] = useState(false);

  useEffect(() => {
    if (profile) {
      setFontSizeState(profile.font_size);
      setHighContrastState(profile.high_contrast);
    }
  }, [profile]);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('text-base', 'text-lg', 'text-xl');
    root.classList.add(fontSizeClasses[fontSize]);
    if (highContrast) {
      root.classList.add('high-contrast');
    } else {
      root.classList.remove('high-contrast');
    }
  }, [fontSize, highContrast]);

  const setFontSize = (size: AccessibilityFontSize) => {
    setFontSizeState(size);
    if (user) {
      supabase.from('user_profiles').update({ font_size: size }).eq('id', user.id).then(() => {});
    }
  };

  const setHighContrast = (on: boolean) => {
    setHighContrastState(on);
    if (user) {
      supabase.from('user_profiles').update({ high_contrast: on }).eq('id', user.id).then(() => {});
    }
  };

  return (
    <AccessibilityContext.Provider value={{ fontSize, highContrast, setFontSize, setHighContrast }}>
      {children}
    </AccessibilityContext.Provider>
  );
}
