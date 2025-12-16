/**
 * Spacer 컴포넌트
 * 레이아웃에서 간격을 만들기 위한 컴포넌트
 */

import { View, StyleSheet } from "react-native";

export type SpacerDirection = "horizontal" | "vertical";

export interface SpacerProps {
    /**
     * 간격 방향
     * @default "vertical"
     */
    direction?: SpacerDirection;
    /**
     * 간격 크기 (픽셀)
     * @default 8
     */
    size?: number;
}

export function Spacer({ direction = "vertical", size = 8 }: SpacerProps) {
    const style =
        direction === "horizontal"
            ? { width: size, height: 0 }
            : { width: 0, height: size };

    return <View style={style} />;
}







