/**
 * 생년월일 입력 컴포넌트
 */

import { Input } from "@/components/ui";
import { Colors, Typography } from "@/constants/designTokens";
import { formatBirthDateDisplay } from "@/util/date";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { Pressable, StyleSheet, Text, View } from "react-native";

export interface BirthDateInputProps {
    value: string | null;
    onPress: () => void;
    label: string;
    placeholder: string;
    required?: boolean;
    errorMessage?: string;
}

export function BirthDateInput({
    value,
    onPress,
    label,
    placeholder,
    required = false,
    errorMessage,
}: BirthDateInputProps) {
    return (
        <View style={styles.container}>
            <View style={styles.labelRow}>
                <Text style={styles.label}>{label}</Text>
                {required && <Text style={styles.required}>*</Text>}
            </View>
            <Pressable style={styles.dateInputContainer} onPress={onPress}>
                <View style={styles.inputWrapperInner} pointerEvents="none">
                    <Input
                        placeholder={placeholder}
                        value={value ? formatBirthDateDisplay(value) : ""}
                        onChangeText={() => {}}
                        state={
                            errorMessage
                                ? "error"
                                : value
                                ? "typed"
                                : "placeholder"
                        }
                        errorMessage={errorMessage}
                        editable={false}
                    />
                    <View style={styles.iconWrapper}>
                        <MaterialIcons
                            name="calendar-month"
                            size={24}
                            color={Colors.extra[400]}
                        />
                    </View>
                </View>
            </Pressable>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        gap: 8,
    },
    labelRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
    },
    label: {
        ...Typography.bodyMedium,
        color: Colors.extra[700],
    },
    required: {
        ...Typography.bodyMedium,
        color: Colors.error,
    },
    dateInputContainer: {
        position: "relative",
    },
    inputWrapperInner: {
        position: "relative",
        width: "100%",
    },
    iconWrapper: {
        position: "absolute",
        right: 16,
        top: "50%",
        transform: [{ translateY: "-50%" }],
        zIndex: 1,
        pointerEvents: "none",
    },
});
