/**
 * React Hook Form 튜토리얼
 * yup과 schema를 사용한 폼 검증 예제
 */

import { Button, Input } from "@/components/ui";
import { Colors, Typography } from "@/constants/designTokens";
import { yupResolver } from "@hookform/resolvers/yup";
import { Controller, useForm } from "react-hook-form";
import { Alert, ScrollView, StyleSheet, Text, View } from "react-native";
import * as yup from "yup";

// 폼 데이터 타입 정의
interface FormValues {
    name: string;
    nickname: string;
}

// yup 스키마 정의
const formSchema = yup.object().shape({
    name: yup
        .string()
        .required("이름을 입력해주세요")
        .min(2, "이름은 2자 이상 입력해주세요")
        .max(10, "이름은 10자 이내로 입력해주세요"),
    nickname: yup
        .string()
        .required("닉네임을 입력해주세요")
        .min(2, "닉네임은 2자 이상 입력해주세요")
        .max(10, "닉네임은 10자 이내로 입력해주세요"),
});

export default function TestScreen() {
    const {
        control,
        handleSubmit,
        formState: { errors },
    } = useForm<FormValues>({
        resolver: yupResolver(formSchema),
        defaultValues: {
            name: "",
            nickname: "",
        },
        mode: "onChange",
        reValidateMode: "onChange",
    });

    const onSubmit = (data: FormValues) => {
        Alert.alert("제출 성공", JSON.stringify(data, null, 2));
        console.log("Form Data:", data);
    };

    return (
        <ScrollView
            contentContainerStyle={styles.container}
            keyboardShouldPersistTaps="handled"
        >
            <View style={styles.content}>
                <Text style={styles.title}>React Hook Form 튜토리얼</Text>
                <Text style={styles.subtitle}>
                    yup과 schema를 사용한 폼 검증 예제
                </Text>

                <View style={styles.form}>
                    {/* 이름 입력 */}
                    <Controller
                        control={control}
                        name="name"
                        render={({ field: { onChange, value } }) => (
                            <View style={styles.inputWrapper}>
                                <Input
                                    label="이름"
                                    required
                                    placeholder="이름을 입력해주세요"
                                    value={value}
                                    onChangeText={onChange}
                                    state={
                                        errors.name
                                            ? "error"
                                            : value
                                            ? "typed"
                                            : "placeholder"
                                    }
                                    errorMessage={errors.name?.message}
                                    autoCapitalize="words"
                                />
                            </View>
                        )}
                    />

                    {/* 닉네임 입력 */}
                    <Controller
                        control={control}
                        name="nickname"
                        render={({ field: { onChange, value } }) => (
                            <View style={styles.inputWrapper}>
                                <Input
                                    label="닉네임"
                                    required
                                    placeholder="닉네임을 입력해주세요"
                                    value={value}
                                    onChangeText={onChange}
                                    state={
                                        errors.nickname
                                            ? "error"
                                            : value
                                            ? "typed"
                                            : "placeholder"
                                    }
                                    errorMessage={errors.nickname?.message}
                                    autoCapitalize="none"
                                />
                            </View>
                        )}
                    />
                </View>

                {/* 제출 버튼 */}
                <Button
                    title="제출하기"
                    onPress={handleSubmit(onSubmit)}
                    variant="fill"
                    color="primary"
                    size="large"
                />

                {/* 폼 상태 디버깅 정보 */}
                <View style={styles.debugSection}>
                    <Text style={styles.debugTitle}>폼 상태:</Text>
                    <Text style={styles.debugText}>
                        {JSON.stringify(
                            {
                                errors: errors,
                            },
                            null,
                            2
                        )}
                    </Text>
                </View>
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flexGrow: 1,
        backgroundColor: Colors.white,
        padding: 20,
    },
    content: {
        gap: 24,
    },
    title: {
        ...Typography.h1,
        color: Colors.extra[700],
        textAlign: "center",
    },
    subtitle: {
        ...Typography.bodyMedium,
        color: Colors.extra[600],
        textAlign: "center",
    },
    form: {
        gap: 20,
    },
    inputWrapper: {
        gap: 8,
    },
    debugSection: {
        marginTop: 24,
        padding: 16,
        backgroundColor: Colors.extra[100],
        borderRadius: 8,
    },
    debugTitle: {
        ...Typography.subtitleMedium,
        color: Colors.extra[700],
        marginBottom: 8,
    },
    debugText: {
        ...Typography.caption,
        color: Colors.extra[600],
        fontFamily: "monospace",
    },
});
