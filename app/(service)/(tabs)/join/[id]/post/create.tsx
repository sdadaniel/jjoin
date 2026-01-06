import { Header } from "@/components/layout";
import { Button } from "@/components/ui";
import { Colors, Spacing, Typography } from "@/constants/designTokens";
import { useToast } from "@/context";
import { PostForm } from "@/feature/post/components";
import {
    CreatePostFormValues,
    createPostSchema,
} from "@/feature/post/schemas/createPostSchema";
import { useInsertPost } from "@/hooks/mutations/post";
import { useUserStore } from "@/store";
import { STORAGE_BUCKET_POST_IMAGE, uploadImages } from "@/util/storage";
import { yupResolver } from "@hookform/resolvers/yup";
import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import {
    Alert,
    Keyboard,
    KeyboardAvoidingView,
    Platform,
    StyleSheet,
    Text,
    View,
} from "react-native";

const FORM_FIELDS: (keyof CreatePostFormValues)[] = [
    "title",
    "content",
    "file_url",
];

/**
 * 게시글 작성 화면
 */
export default function CreatePostScreen() {
    const router = useRouter();
    const params = useLocalSearchParams<{ id: string }>();
    const { user } = useUserStore();
    const { showToast } = useToast();
    const roomId = params.id ? parseInt(params.id, 10) : null;

    const [keyboardHeight, setKeyboardHeight] = useState(0);

    const form = useForm<CreatePostFormValues>({
        resolver: yupResolver(createPostSchema) as any,
        defaultValues: {
            title: "",
            content: "",
            file_url: [],
            notice_yn: false,
        },
        mode: "onChange",
    });

    const { handleSubmit, reset } = form;

    // 화면이 포커스될 때마다 폼 초기화 (create 화면이므로 항상 비어있어야 함)
    useFocusEffect(
        useCallback(() => {
            reset({
                title: "",
                content: "",
                file_url: [],
                notice_yn: false,
            });
        }, [reset])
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
        ) as Partial<CreatePostFormValues>;

        return createPostSchema.isValidSync(formValues, { abortEarly: true });
    }, [values]);

    const insertPostMutation = useInsertPost();

    // 게시글 작성
    const onSubmit = async (data: CreatePostFormValues) => {
        if (!user?.id || !roomId) {
            Alert.alert("오류", "사용자 정보를 불러올 수 없습니다.");
            return;
        }

        try {
            // 이미지 파일들을 Supabase Storage에 업로드
            const uploadedFileUrls = await uploadImages(
                data.file_url || [],
                STORAGE_BUCKET_POST_IMAGE
            );

            insertPostMutation.mutate(
                {
                    room_id: roomId,
                    member_id: user.id,
                    title: data.title,
                    content: data.content,
                    file_url: uploadedFileUrls,
                    notice_yn: data.notice_yn,
                },
                {
                    onSuccess: () => {
                        showToast("게시글 작성이 완료되었어요.");
                        // 폼 초기화
                        reset({
                            title: "",
                            content: "",
                            file_url: [],
                            notice_yn: false,
                        });
                        // 작성 페이지를 스택에서 제거하고 목적지로 이동
                        router.back();
                        setTimeout(() => {
                            router.push(
                                `/(tabs)/join/${roomId}?tab=board` as any
                            );
                        }, 100);
                    },
                    onError: (error: Error) => {
                        console.error("게시글 작성 에러:", error);
                        Alert.alert(
                            "오류",
                            error.message ||
                                "게시글 작성 중 문제가 발생했습니다."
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

    if (!roomId) {
        return (
            <View style={styles.container}>
                <Header title="게시글 작성" onBackPress={() => router.back()} />
                <View style={styles.errorContainer}>
                    <Text style={styles.errorText}>방 ID가 없습니다.</Text>
                </View>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <Header title="게시글 작성" onBackPress={() => router.back()} />

            <FormProvider {...form}>
                <KeyboardAvoidingView
                    style={styles.keyboardView}
                    behavior={Platform.OS === "ios" ? "padding" : "height"}
                    keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
                >
                    <PostForm roomId={roomId} />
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
                        title="게시글 작성하기"
                        onPress={handleSubmit(onSubmit)}
                        variant="fill"
                        color={isFormValid ? "primary" : "extra"}
                        size="large"
                        disabled={!isFormValid || insertPostMutation.isPending}
                        loading={insertPostMutation.isPending}
                    />
                </View>
            </FormProvider>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.white,
    },
    errorContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        padding: 20,
    },
    errorText: {
        ...Typography.bodyMedium,
        color: Colors.extra[500],
        textAlign: "center",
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
