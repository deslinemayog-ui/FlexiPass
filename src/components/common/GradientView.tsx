import React, { useMemo, useState } from 'react';
import { View, ViewStyle, StyleProp, StyleSheet, useWindowDimensions } from 'react-native';
import Svg, { Defs, LinearGradient, Stop, Rect } from 'react-native-svg';

interface GradientViewProps {
  colors: readonly [string, string, ...string[]];
  start?: { x: number; y: number };
  end?: { x: number; y: number };
  style?: StyleProp<ViewStyle>;
  children?: React.ReactNode;
}

export const GradientView: React.FC<GradientViewProps> = ({
  colors: gradientColors,
  start = { x: 0, y: 0 },
  end = { x: 0, y: 1 },
  style,
  children,
}) => {
  const windowDims = useWindowDimensions();
  const [layoutDims, setLayoutDims] = useState<{ width: number; height: number }>({
    width: windowDims.width,
    height: windowDims.height,
  });

  const gradientId = useMemo(
    () => `grad_${Math.random().toString(36).substring(2, 9)}`,
    []
  );

  const w = layoutDims.width || windowDims.width;
  const h = layoutDims.height || windowDims.height;
  const bottomColor = gradientColors[gradientColors.length - 1] || '#F2FAF6';

  return (
    <View
      style={[{ backgroundColor: bottomColor, overflow: 'hidden' }, style]}
      onLayout={(e) => {
        const { width: lw, height: lh } = e.nativeEvent.layout;
        if (lw > 0 && lh > 0 && (lw !== layoutDims.width || lh !== layoutDims.height)) {
          setLayoutDims({ width: lw, height: lh });
        }
      }}
    >
      <Svg
        width="100%"
        height="100%"
        viewBox={`0 0 ${w} ${h}`}
        preserveAspectRatio="none"
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      >
        <Defs>
          <LinearGradient
            id={gradientId}
            x1={`${start.x * 100}%`}
            y1={`${start.y * 100}%`}
            x2={`${end.x * 100}%`}
            y2={`${end.y * 100}%`}
          >
            {gradientColors.map((color, index) => {
              const offset = `${(index / Math.max(gradientColors.length - 1, 1)) * 100}%`;
              return <Stop key={index} offset={offset} stopColor={color} />;
            })}
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width="100%" height="100%" fill={`url(#${gradientId})`} />
      </Svg>
      {children}
    </View>
  );
};
