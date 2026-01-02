import { Colors, Typography } from "@/constants/designTokens";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { Pressable, StyleSheet, Text, View } from "react-native";

interface HeaderProps {
    /**
     * 헤더 타이틀
     */
    title: string;
    /**
     * 뒤로가기 버튼 클릭 핸들러
     * 제공하지 않으면 뒤로가기 버튼이 표시되지 않습니다.
     */
    onBackPress?: () => void;
    /**
     * 커스텀 스타일
     */
    rightSection?: React.ReactNode;
    style?: object;
}

/**
 * 재사용 가능한 헤더 컴포넌트
 * 뒤로가기 버튼과 타이틀을 포함합니다.
 */
export const Header = ({
    title,
    onBackPress,
    style,
    rightSection,
}: HeaderProps) => {
    return (
        <View style={[styles.header, style]}>
            {onBackPress ? (
                <Pressable onPress={onBackPress} style={styles.backButton}>
                    <MaterialIcons
                        name="arrow-back-ios"
                        size={24}
                        color={Colors.extra[700]}
                    />
                </Pressable>
            ) : (
                <View style={styles.backButton} />
            )}
            <Text style={styles.headerTitle}>{title}</Text>
            {rightSection ? rightSection : <View style={styles.headerSpacer} />}
        </View>
    );
};

const styles = StyleSheet.create({
    header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 10,
        height: 54,
    },
    backButton: {
        width: 24,
        height: 24,
        alignItems: "center",
        justifyContent: "center",
    },
    headerTitle: {
        ...Typography.subtitleLarge,
        color: Colors.extra[700],
        textAlign: "center",
    },
    headerSpacer: {
        width: 24,
    },
});

export default Header;
