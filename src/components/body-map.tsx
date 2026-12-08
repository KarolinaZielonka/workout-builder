import { StyleSheet, View } from 'react-native';
import Body, { type ExtendedBodyPart } from 'react-native-body-highlighter';

import { SIDES, useFigureScale, type BodyMapProps } from '@/components/body-map-layout';
import { Colors, Spacing } from '@/constants/theme';
import { useAccent } from '@/lib/accent';

export function BodyMap({
  primary,
  secondary = [],
  figure,
  onPress,
  maxScale = 0.9,
}: BodyMapProps) {
  const scale = useFigureScale(maxScale);
  const { accent, accentDim } = useAccent();

  const data: ExtendedBodyPart[] = [
    ...secondary.map((slug) => ({ slug, color: accentDim })),
    ...primary.map((slug) => ({ slug, color: accent })),
  ];

  const handlePress = onPress
    ? (part: ExtendedBodyPart) => {
        if (part.slug) onPress(part.slug);
      }
    : undefined;

  return (
    <View style={styles.row}>
      {SIDES.map((side) => (
        <Body
          key={side}
          data={data}
          side={side}
          gender={figure}
          scale={scale}
          border={Colors.bodyBorder}
          defaultFill={Colors.bodyFill}
          onBodyPartPress={handlePress}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: Spacing.sm,
  },
});
