import { StyleSheet, View } from 'react-native';
import { SvgXml } from 'react-native-svg';

import art from '@/data/stretch-art.json';
import type { StretchId } from '@/data/stretches';
import { useAccent } from '@/lib/accent';
import { useFigure } from '@/lib/figure';

type Props = {
  id: StretchId;
  label: string;
};

export function StretchFigure({ id, label }: Props) {
  const { accent } = useAccent();
  const { figure } = useFigure();

  return (
    <View accessible accessibilityRole="image" accessibilityLabel={label} style={styles.frame}>
      <SvgXml xml={art[id][figure]} color={accent} width="100%" height="100%" />
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    width: '100%',
    aspectRatio: 1.4,
  },
});
