import { Header } from "@/components/layout";
import { Button } from "@/components/ui";
import { Colors, Spacing } from "@/constants/designTokens";
import {
    ConfirmExitModal,
    MakeJoinForm,
    SuccessModal,
} from "@/feature/join/components";
import {
    MakeJoinFormValues,
    makeJoinSchema,
} from "@/feature/join/schemas/makeJoinSchema";
import { yupResolver } from "@hookform/resolvers/yup";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import {
    BackHandler,
    Keyboard,
    KeyboardAvoidingView,
    Platform,
    StyleSheet,
    View,
} from "react-native";

/**
 * 쪼인 만들기 화면
 */
export default function MakeJoinScreen() {
    const router = useRouter();
    const form = useForm<MakeJoinFormValues>({
        resolver: yupResolver(makeJoinSchema) as any,
        defaultValues: {
            title: "",
            category: null,
            region: null,
            description: "",
            images: [],
            maxParticipants: "",
        },
        mode: "onChange",
    });

    const { handleSubmit, formState } = form;
    const [showExitModal, setShowExitModal] = useState(false);
    const [showSuccessModal, setShowSuccessModal] = useState(false);
    const [keyboardHeight, setKeyboardHeight] = useState(0);

    const isFormValid = formState.isValid;
    const isDirty = formState.isDirty;

    // Android 뒤로가기 버튼 처리
    useFocusEffect(
        useCallback(() => {
            const onBackPress = () => {
                if (isDirty) {
                    setShowExitModal(true);
                    return true;
                }
                return false;
            };

            const subscription = BackHandler.addEventListener(
                "hardwareBackPress",
                onBackPress
            );

            return () => subscription.remove();
        }, [isDirty])
    );

    // 키보드 이벤트 리스너
    useEffect(() => {
        const showSubscription = Keyboard.addListener(
            "keyboardDidShow",
            (e) => {
                setKeyboardHeight(e.endCoordinates.height);
            }
        );
        const hideSubscription = Keyboard.addListener("keyboardDidHide", () => {
            setKeyboardHeight(0);
        });

        return () => {
            showSubscription.remove();
            hideSubscription.remove();
        };
    }, []);

    // 쪼인 생성
    const onSubmit = async (data: MakeJoinFormValues) => {
        // TODO: 쪼인 생성 API 호출
        // const result = await createJoin(data);

        // 성공 모달 표시
        setShowSuccessModal(true);
    };

    // 뒤로가기 확인
    const handleConfirmExit = () => {
        setShowExitModal(false);
        router.back();
    };

    // 성공 모달 닫기
    const handleCloseSuccess = () => {
        setShowSuccessModal(false);
        router.back();
    };

    // 첫 게시글 작성
    const handleWriteFirstPost = () => {
        setShowSuccessModal(false);
        // TODO: 게시글 작성 페이지로 이동
        router.back();
    };

    return (
        <View style={styles.container}>
            <Header
                title="쪼인 만들기"
                onBackPress={() => {
                    if (isDirty) {
                        setShowExitModal(true);
                    } else {
                        router.back();
                    }
                }}
            />

            <FormProvider {...form}>
                <KeyboardAvoidingView
                    style={styles.keyboardView}
                    behavior={Platform.OS === "ios" ? "padding" : "height"}
                    keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
                >
                    <MakeJoinForm />
                </KeyboardAvoidingView>

                {/* 하단 버튼 */}
                <View
                    style={[
                        styles.bottomContainer,
                        keyboardHeight > 0 && {
                            paddingBottom: keyboardHeight,
                        },
                    ]}
                >
                    <Button
                        title="쪼인 만들기"
                        onPress={handleSubmit(onSubmit)}
                        variant="fill"
                        color={isFormValid ? "primary" : "extra"}
                        size="large"
                        disabled={!isFormValid}
                    />
                </View>
            </FormProvider>

            {/* 뒤로가기 확인 모달 */}
            <ConfirmExitModal
                visible={showExitModal}
                onClose={() => setShowExitModal(false)}
                onConfirm={handleConfirmExit}
            />

            {/* 성공 모달 */}
            <SuccessModal
                visible={showSuccessModal}
                onClose={handleCloseSuccess}
                onWriteFirstPost={handleWriteFirstPost}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.white,
    },
    keyboardView: {
        flex: 1,
    },
    bottomContainer: {
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        padding: Spacing.lg,
        backgroundColor: Colors.white,
        borderTopWidth: 1,
        borderTopColor: Colors.extra[200],
    },
});
