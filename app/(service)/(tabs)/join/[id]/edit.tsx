import { Header } from "@/components/layout";
import { Button, ConfirmModal } from "@/components/ui";
import { Colors, Spacing, Typography } from "@/constants/designTokens";
import { MakeJoinForm } from "@/feature/join/components";
import {
    MakeJoinFormValues,
    makeJoinSchema,
} from "@/feature/join/schemas/makeJoinSchema";

import { useUpdateRoom } from "@/hooks/mutations/room";
import { useRoomByRoomId } from "@/hooks/queries/room";
import { useUserStore } from "@/store";
import { useConfirmModalStore } from "@/store/confirmModalStore";
import { STORAGE_BUCKET_POST_IMAGE, uploadImages } from "@/util/storage";
import { yupResolver } from "@hookform/resolvers/yup";
import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import {
    ActivityIndicator,
    Alert,
    BackHandler,
    Image,
    Keyboard,
    KeyboardAvoidingView,
    Platform,
    StyleSheet,
    Text,
    View,
} from "react-native";
import { SvgUri } from "react-native-svg";
import { YStack } from "tamagui";

const FORM_FIELDS: (keyof MakeJoinFormValues)[] = [
    "name",
    "category_id",
    "region_code",
    "description",
    "file_url",
    "max_members",
];

/**
 * 쪼인 수정 화면
 */
export default function EditJoinScreen() {
    const router = useRouter();
    const params = useLocalSearchParams<{ id: string }>();
    const { user } = useUserStore();
    const roomId = params.id ? parseInt(params.id, 10) : null;
    const { show: showConfirmModal } = useConfirmModalStore();

    const [showSuccessModal, setShowSuccessModal] = useState(false);
    const [keyboardHeight, setKeyboardHeight] = useState(0);

    const form = useForm<MakeJoinFormValues>({
        resolver: yupResolver(makeJoinSchema) as any,
        defaultValues: {
            name: "",
            category_id: null,
            region_code: null,
            description: "",
            file_url: [],
            main_file_url: "",
            max_members: 0,
        },
        mode: "onChange",
    });

    const { handleSubmit, formState, reset } = form;
    const isDirty = formState.isDirty;

    // Android 뒤로가기 버튼 처리
    useFocusEffect(
        useCallback(() => {
            const onBackPress = () => {
                if (isDirty) {
                    showConfirmModal({
                        content: (
                            <Text style={styles.exitModalText}>
                                쪼인 수정을 완료하지 않을 시{"\n"}
                                작성중이던 내용이 삭제돼요.{"\n"}
                                그만하시겠어요?
                            </Text>
                        ),
                        leftText: "뒤로가기",
                        rightText: "이어서 작성",
                        leftVariant: "line",
                        rightVariant: "fill",
                        leftColor: "extra",
                        rightColor: "primary",
                        leftButtonFlex: 1,
                        rightButtonFlex: 1,
                        onLeftPress: () => {
                            router.back();
                        },
                    });
                    return true;
                }
                router.back();
                return true;
            };

            const subscription = BackHandler.addEventListener(
                "hardwareBackPress",
                onBackPress
            );

            return () => subscription.remove();
        }, [isDirty, router, showConfirmModal])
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

    // 폼 필드 값 감시
    const values = useWatch({
        control: form.control,
        name: FORM_FIELDS,
    });

    // 폼 유효성 검사
    const isFormValid = useMemo(() => {
        const formValues = Object.fromEntries(
            FORM_FIELDS.map((k, i) => [k, values?.[i]])
        ) as Partial<MakeJoinFormValues>;

        return makeJoinSchema.isValidSync(formValues, { abortEarly: true });
    }, [values]);

    const updateRoomMutation = useUpdateRoom();

    // 쪼인 수정
    const onSubmit = async (data: MakeJoinFormValues) => {
        if (!user?.id || !roomId) {
            Alert.alert("오류", "사용자 정보를 불러올 수 없습니다.");
            return;
        }

        if (!isDirty) {
            router.back();
            return;
        }

        try {
            // 이미지 파일들을 Supabase Storage에 업로드
            const uploadedFileUrls = await uploadImages(
                data.file_url || [],
                STORAGE_BUCKET_POST_IMAGE
            );

            // file_url의 첫 번째 요소를 main_file_url로 설정
            const main_file_url =
                uploadedFileUrls.length > 0 ? uploadedFileUrls[0] : "";

            updateRoomMutation.mutate(
                {
                    id: roomId,
                    name: data.name,
                    category_id: data.category_id!,
                    description: data.description,
                    region_code: data.region_code!,
                    max_members: data.max_members,
                    file_url: uploadedFileUrls,
                    main_file_url: main_file_url,
                },
                {
                    onSuccess: () => {
                        // 성공 모달 표시
                        setShowSuccessModal(true);
                    },
                    onError: (error: Error) => {
                        console.error("쪼인 수정 에러:", error);
                        Alert.alert(
                            "오류",
                            error.message || "쪼인 수정 중 문제가 발생했습니다."
                        );
                    },
                }
            );
        } catch (error: any) {
            console.error("이미지 업로드 에러:", error);
            Alert.alert(
                "오류",
                error.message || "이미지 업로드 중 문제가 발생했습니다."
            );
        }
    };

    // 성공 모달 확인 (첫 게시글 작성)
    const handleConfirmSuccess = () => {
        setShowSuccessModal(false);
        router.push(`/join/${roomId}/post/create`);
    };

    // 성공 모달 취소 (닫기)
    const handleCancelSuccess = () => {
        setShowSuccessModal(false);
        router.back();
    };

    if (!roomId) {
        return (
            <View style={styles.container}>
                <Header title="쪼인 수정" onBackPress={() => router.back()} />
                <View style={styles.errorContainer}>
                    <ActivityIndicator
                        size="large"
                        color={Colors.primary[300]}
                    />
                </View>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <Header
                title="쪼인 수정"
                onBackPress={() => {
                    if (isDirty) {
                        showConfirmModal({
                            content: (
                                <Text style={styles.exitModalText}>
                                    쪼인 수정을 완료하지 않을 시{"\n"}
                                    작성중이던 내용이 삭제돼요.{"\n"}
                                    그만하시겠어요?
                                </Text>
                            ),
                            leftText: "뒤로가기",
                            rightText: "이어서 작성",
                            leftVariant: "line",
                            rightVariant: "fill",
                            leftColor: "extra",
                            rightColor: "primary",
                            leftButtonFlex: 1,
                            rightButtonFlex: 1,
                            onLeftPress: () => {
                                router.back();
                            },
                        });
                    } else {
                        router.back();
                    }
                }}
            />

            <Suspense
                fallback={
                    <View style={styles.loadingContainer}>
                        <ActivityIndicator
                            size="large"
                            color={Colors.primary[300]}
                        />
                    </View>
                }
            >
                <EditJoinContent
                    roomId={roomId}
                    form={form}
                    reset={reset}
                    onSubmit={onSubmit}
                    handleSubmit={handleSubmit}
                    isFormValid={isFormValid}
                    keyboardHeight={keyboardHeight}
                    updateRoomMutation={updateRoomMutation}
                />
            </Suspense>

            {/* 성공 모달 */}
            <ConfirmModal
                visible={showSuccessModal}
                onClose={handleCancelSuccess}
                onConfirm={handleConfirmSuccess}
                content={
                    <View style={{ padding: 20 }}>
                        <YStack
                            style={{
                                alignItems: "center",
                            }}
                            gap="$5"
                        >
                            <CheckIcon />
                            <Text
                                style={[
                                    successModalStyles.message,
                                    Typography.subtitleLarge,
                                ]}
                            >
                                쪼인 수정이 완료되었어요.
                            </Text>
                        </YStack>
                    </View>
                }
                leftText="게시글 작성하기"
                rightText="닫기"
                leftVariant="fill"
                rightVariant="line"
                leftColor="primary"
                rightColor="extra"
                rightButtonFlex={1}
                leftButtonFlex={2}
            />
        </View>
    );
}

// Suspense 내부에서 사용할 컴포넌트
function EditJoinContent({
    roomId,
    form,
    reset,
    onSubmit,
    handleSubmit,
    isFormValid,
    keyboardHeight,
    updateRoomMutation,
}: {
    roomId: number;
    form: any;
    reset: any;
    onSubmit: (data: MakeJoinFormValues) => void;
    handleSubmit: any;
    isFormValid: boolean;
    keyboardHeight: number;
    updateRoomMutation: any;
}) {
    const { data: room } = useRoomByRoomId({ roomId });

    // room 데이터가 로드되면 폼에 채우기
    useEffect(() => {
        if (room) {
            reset({
                name: room.name || "",
                category_id: room.category_id || null,
                region_code: room.region_code || null,
                description: room.description || "",
                file_url: room.file_url || [],
                main_file_url: room.main_file_url || "",
                max_members: room.max_members || 0,
            });
        }
    }, [room, reset]);

    return (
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
                    title="쪼인 수정하기"
                    onPress={handleSubmit(onSubmit)}
                    variant="fill"
                    color={isFormValid ? "primary" : "extra"}
                    size="large"
                    disabled={!isFormValid || updateRoomMutation.isPending}
                    loading={updateRoomMutation.isPending}
                />
            </View>
        </FormProvider>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.white,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
    },
    errorContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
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
    exitModalText: {
        ...Typography.subtitleLarge,
    },
});

// 체크 아이콘 컴포넌트
const checkIconAsset = require("@/assets/icons/check.svg");
const checkIconUri = Image.resolveAssetSource(checkIconAsset)?.uri;

function CheckIcon() {
    if (!checkIconUri) {
        return null;
    }
    return <SvgUri uri={checkIconUri} width={36} height={36} />;
}

const successModalStyles = StyleSheet.create({
    iconContainer: {
        alignItems: "center",
        marginBottom: 24,
    },
    iconCircle: {
        width: 80,
        height: 80,
        borderRadius: 40,
        alignItems: "center",
        justifyContent: "center",
    },
    textContainer: {
        alignItems: "center",
    },
    message: {
        ...Typography.subtitleMedium,
        color: Colors.extra[700],
        textAlign: "center",
    },
});
