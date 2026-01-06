/**
 * 쪼인 상세 헤더 컴포넌트
 */

import { Colors } from "@/constants/designTokens";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { Pressable, StyleSheet, View } from "react-native";

interface JoinDetailHeaderProps {
    onBackPress: () => void;
    menuButton?: React.ReactNode;
}

export function JoinDetailHeader({
    onBackPress,
    menuButton,
}: JoinDetailHeaderProps) {
    return (
        <View style={styles.header}>
            <Pressable onPress={onBackPress} style={styles.backButton}>
                <MaterialIcons
                    name="arrow-back-ios"
                    size={24}
                    color={Colors.extra[700]}
                />
            </Pressable>
            {menuButton && <View style={styles.menuButton}>{menuButton}</View>}
        </View>
    );
}

interface MenuButtonProps {
    onPress: () => void;
}

export function JoinDetailMenuButton({ onPress }: MenuButtonProps) {
    return (
        <Pressable onPress={onPress} style={styles.menuButtonInner}>
            <MaterialIcons
                name="more-vert"
                size={24}
                color={Colors.extra[600]}
            />
        </Pressable>
    );
}

const styles = StyleSheet.create({
    header: {
        height: 54,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 20,
        backgroundColor: Colors.white,
    },
    backButton: {
        width: 24,
        height: 24,
        alignItems: "center",
        justifyContent: "center",
    },
    menuButton: {
        width: 24,
        height: 24,
        alignItems: "center",
        justifyContent: "center",
    },
    menuButtonInner: {
        width: 24,
        height: 24,
        alignItems: "center",
        justifyContent: "center",
    },
});
