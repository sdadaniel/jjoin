import { Header } from "@/components/layout";
import { Button, ConfirmModal } from "@/components/ui";
import { Colors, Spacing, Typography } from "@/constants/designTokens";
import { ConfirmExitModal } from "@/feature/join/components";
import { CreatePostForm } from "@/feature/post/components";
import {
    CreatePostFormValues,
    createPostSchema,
} from "@/feature/post/schemas/createPostSchema";
import { useUpdatePost } from "@/hooks/mutations/post";
import { usePostByPostId } from "@/hooks/queries/post";
import { useUserStore } from "@/store";
import { inferMimeType } from "@/util/file";
import {
    STORAGE_BUCKET_POST_IMAGE,
    resolveSupabaseImageUrl,
} from "@/util/storage";
import { supabase } from "@/util/supabase";
import { yupResolver } from "@hookform/resolvers/yup";
import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useMemo, useState } from "react";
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

const FORM_FIELDS: (keyof CreatePostFormValues)[] = [
    "title",
    "content",
    "file_url",
];

/**
 * 게시글 수정 화면
 */
export default function EditPostScreen() {
    const router = useRouter();
    const params = useLocalSearchParams<{ id: string; postId: string }>();
    const { user } = useUserStore();
    const roomId = params.id ? parseInt(params.id, 10) : null;
    const postId = params.postId ? parseInt(params.postId, 10) : null;
    const memberId = user?.id || null;

    const { data: post, isLoading: isPostLoading } = usePostByPostId(
        postId,
        memberId
    );

    const [showExitModal, setShowExitModal] = useState(false);
    const [showSuccessModal, setShowSuccessModal] = useState(false);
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

    const { handleSubmit, formState, reset } = form;
    const isDirty = formState.isDirty;

    // 게시글 데이터 로드 후 폼 초기값 설정
    useEffect(() => {
        if (post) {
            // 기존 이미지 URL을 Supabase Storage URL로 변환
            const imageUrls = (post.file_url || []).map((path) =>
                resolveSupabaseImageUrl(path, STORAGE_BUCKET_POST_IMAGE)
            );

            reset({
                title: post.title || "",
                content: post.content || "",
                file_url: imageUrls,
                notice_yn: post.notice_yn === "Y",
            });
        }
    }, [post, reset]);

    // Android 뒤로가기 버튼 처리
    useFocusEffect(
        useCallback(() => {
            const onBackPress = () => {
                if (isDirty) {
                    setShowExitModal(true);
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
        }, [isDirty, router])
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

    const updatePostMutation = useUpdatePost();

    // 게시글 수정
    const onSubmit = async (data: CreatePostFormValues) => {
        if (!postId) {
            Alert.alert("오류", "게시글 ID가 없습니다.");
            return;
        }

        try {
            // 이미지 파일들을 Supabase Storage에 업로드
            const uploadedFileUrls: string[] = [];

            if (data.file_url && data.file_url.length > 0) {
                for (const fileUrl of data.file_url) {
                    // 이미 Supabase Storage 경로이거나 HTTP URL이면 그대로 사용
                    if (
                        fileUrl.startsWith("http://") ||
                        fileUrl.startsWith("https://")
                    ) {
                        // HTTP URL에서 경로 추출 (기존 업로드된 이미지)
                        // Supabase Storage URL인 경우 path 추출
                        if (fileUrl.includes("/storage/v1/object/public/")) {
                            const urlParts = fileUrl.split(
                                "/storage/v1/object/public/"
                            );
                            if (urlParts.length > 1) {
                                const pathParts = urlParts[1].split("/");
                                const bucket = pathParts[0];
                                const path = pathParts.slice(1).join("/");
                                if (bucket === STORAGE_BUCKET_POST_IMAGE) {
                                    uploadedFileUrls.push(path);
                                    continue;
                                }
                            }
                        }
                        // URL에서 경로를 추출할 수 없는 경우 스킵
                        continue;
                    }

                    // file://로 시작하는 새로 추가된 이미지인 경우 업로드
                    if (fileUrl.startsWith("file://")) {
                        // 파일 경로에서 파일명 추출
                        const originalFileName =
                            fileUrl.split("/").pop() || "image.jpg";
                        const [nameWithoutExt, ext] =
                            originalFileName.split(".");
                        const timestamp = Date.now();
                        const randomNum = Math.floor(Math.random() * 10000);
                        const fileName = `${nameWithoutExt}_${timestamp}_${randomNum}.${
                            ext || "jpg"
                        }`;

                        // file_url을 파일로 읽어 Supabase Storage에 업로드
                        const fetchRes = await fetch(fileUrl);
                        const contentType =
                            fetchRes.headers.get("content-type") ||
                            inferMimeType(fileUrl);
                        const arrayBuffer = await fetchRes.arrayBuffer();

                        const { data: uploadData, error: uploadError } =
                            await supabase.storage
                                .from(STORAGE_BUCKET_POST_IMAGE)
                                .upload(fileName, arrayBuffer, {
                                    contentType,
                                });
                        if (uploadError) {
                            throw uploadError;
                        }

                        uploadedFileUrls.push(uploadData.path);
                    } else {
                        // 기존 경로 그대로 사용 (이미 path 형태인 경우)
                        uploadedFileUrls.push(fileUrl);
                    }
                }
            }

            updatePostMutation.mutate(
                {
                    id: postId,
                    title: data.title,
                    content: data.content,
                    file_url: uploadedFileUrls,
                    notice_yn: data.notice_yn,
                },
                {
                    onSuccess: () => {
                        setShowSuccessModal(true);
                    },
                    onError: (error: Error) => {
                        console.error("게시글 수정 에러:", error);
                        Alert.alert(
                            "오류",
                            error.message ||
                                "게시글 수정 중 문제가 발생했습니다."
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

    // 뒤로가기 확인
    const handleConfirmExit = () => {
        setShowExitModal(false);
        router.back();
    };

    // 성공 모달 확인
    const handleConfirmSuccess = () => {
        setShowSuccessModal(false);
        router.replace(`/(tabs)/join/${roomId}/post/${postId}` as any);
    };

    // 성공 모달 취소
    const handleCancelSuccess = () => {
        setShowSuccessModal(false);
        router.back();
    };

    if (!roomId || !postId) {
        return (
            <View style={styles.container}>
                <Header title="게시글 수정" onBackPress={() => router.back()} />
                <View style={styles.errorContainer}>
                    <Text style={styles.errorText}>
                        방 ID 또는 게시글 ID가 없습니다.
                    </Text>
                </View>
            </View>
        );
    }

    if (isPostLoading) {
        return (
            <View style={styles.container}>
                <Header title="게시글 수정" onBackPress={() => router.back()} />
                <View style={styles.loadingContainer}>
                    <ActivityIndicator
                        size="large"
                        color={Colors.primary[300]}
                    />
                </View>
            </View>
        );
    }

    if (!post) {
        return (
            <View style={styles.container}>
                <Header title="게시글 수정" onBackPress={() => router.back()} />
                <View style={styles.errorContainer}>
                    <Text style={styles.errorText}>
                        게시글을 불러올 수 없습니다.
                    </Text>
                </View>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <Header
                title="게시글 수정"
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
                    <CreatePostForm roomId={roomId} />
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
                        title="게시글 수정하기"
                        onPress={handleSubmit(onSubmit)}
                        variant="fill"
                        color={isFormValid ? "primary" : "extra"}
                        size="large"
                        disabled={!isFormValid || updatePostMutation.isPending}
                        loading={updatePostMutation.isPending}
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
                                게시글이 수정되었어요.
                            </Text>
                        </YStack>
                    </View>
                }
                confirmText="확인"
                cancelText="닫기"
                confirmVariant="fill"
                cancelVariant="line"
                confirmColor="primary"
                cancelColor="extra"
                cancelButtonFlex={1}
                confirmButtonFlex={2}
            />
        </View>
    );
}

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
    message: {
        color: Colors.extra[700],
        textAlign: "center",
    },
});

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
