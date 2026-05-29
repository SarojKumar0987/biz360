import React from "react";
import { View } from "react-native";
import Svg, { Circle } from "react-native-svg";

type Props = {
  data: { value: number; color: string }[];
};

export const SamplePieChart: React.FC<Props> = ({ data }) => {
  const total = data.reduce((sum, d) => sum + d.value, 0);
  let offset = 0;

  return (
    <View className="items-center">
      <Svg height="180" width="180" viewBox="0 0 36 36">
        {data.map((slice, i) => {
          const percent = (slice.value / total) * 100;
          const strokeDasharray = `${percent} ${100 - percent}`;
          const strokeDashoffset = offset;

          offset -= percent;

          return (
            <Circle
              key={i}
              cx="18"
              cy="18"
              r="15.915"
              stroke={slice.color}
              strokeWidth="4"
              fill="none"
              strokeDasharray={strokeDasharray}
              strokeDashoffset={strokeDashoffset}
            />
          );
        })}
      </Svg>
    </View>
  );
};
