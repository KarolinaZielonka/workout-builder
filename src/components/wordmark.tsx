import { View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { WORDMARK } from '@/constants/brand';
import { Colors } from '@/constants/theme';
import { useAccent } from '@/lib/accent';
import { useLanguage } from '@/lib/language';

type Props = {
  width?: number;
  header?: boolean;
};

export function Wordmark({ width = 110, header = false }: Props) {
  const { accent } = useAccent();
  const { t } = useLanguage();

  return (
    <View accessible accessibilityRole={header ? 'header' : 'image'} accessibilityLabel={t.appName}>
      <Svg width={width} height={(width * 104) / 440} viewBox="0 0 440 104">
        <Path d={WORDMARK} transform="matrix(1 0 -0.15 1 15 1)" fill={Colors.text} />
        <Circle cx={417} cy={83} r={19} fill={accent} />
      </Svg>
    </View>
  );
}
