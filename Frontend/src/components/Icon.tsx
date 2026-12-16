import React from 'react';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useTheme } from '../theme';

// Central icon primitive. Screens reference this so the glyph library and
// default sizing/colour stay consistent across the app (Material Symbols set).
export type IconName = React.ComponentProps<typeof MaterialIcons>['name'];

interface Props {
  name: IconName;
  size?: number;
  color?: string;
}

export function Icon({ name, size = 24, color }: Props): React.JSX.Element {
  const theme = useTheme();
  return <MaterialIcons name={name} size={size} color={color ?? theme.colors.text} />;
}
