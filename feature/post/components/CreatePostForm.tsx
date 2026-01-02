/**
 * 게시글 작성 폼 컴포넌트
 */

import { Input, Radio } from "@/components/ui";
import { Colors, Spacing, Typography } from "@/constants/designTokens";
import { ImageUploader } from "@/feature/join/components";
import { CreatePostFormValues } from "@/feature/post/schemas/createPostSchema";
import { useRoomByRoomId } from "@/hooks/queries/room";
import { useUserStore } from "@/store";
import { useMemo } from "react";
import { Controller, useFormContext } from "react-hook-form";
import {
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

interface CreatePostFormProps {
    roomId: number;
}

export function CreatePostForm({ roomId }: CreatePostFormProps) {
    const {
        control,
        formState: { errors },
    } = useFormContext<CreatePostFormValues>();
    const { user } = useUserStore();
    const { data: room } = useRoomByRoomId(roomId);

    // 현재 사용자가 운영자인지 확인
    const isAdmin = useMemo(() => {
        if (!user || !room?.room_member) return false;
        const currentMember = room.room_member.find(
            (member) => member.member_id === user.id
        );
        return currentMember?.type === "ADMIN";
    }, [user, room]);

    return (
        <ScrollView
            style={styles.container}
            contentContainerStyle={styles.contentContainer}
            showsVerticalScrollIndicator={false}
        >
            {/* 제목 */}
            <Controller
                control={control}
                name="title"
                render={({ field: { onChange, value } }) => (
                    <Input
                        label="제목"
                        required
                        placeholder="제목을 입력해주세요"
                        value={value}
                        onChangeText={onChange}
                        state={
                            errors.title
                                ? "error"
                                : value && value.length > 0
                                ? "typed"
                                : "placeholder"
                        }
                        errorMessage={errors.title?.message}
                    />
                )}
            />

            {/* 내용 */}
            <Controller
                control={control}
                name="content"
                render={({ field: { onChange, value } }) => (
                    <Input
                        label="내용"
                        required
                        placeholder="내용을 입력해주세요"
                        value={value}
                        onChangeText={onChange}
                        multiline
                        numberOfLines={10}
                        state={
                            errors.content
                                ? "error"
                                : value && value.length > 0
                                ? "typed"
                                : "placeholder"
                        }
                        errorMessage={errors.content?.message}
                        style={styles.contentInput}
                    />
                )}
            />

            {/* 이미지 업로드 */}
            <Controller
                control={control}
                name="file_url"
                render={({ field: { onChange, value } }) => (
                    <View style={styles.imageSection}>
                        <Text style={styles.imageLabel}>이미지</Text>
                        <ImageUploader
                            images={value || []}
                            onImagesChange={onChange}
                            maxImages={10}
                        />
                        {errors.file_url && (
                            <Text style={styles.errorText}>
                                {errors.file_url.message}
                            </Text>
                        )}
                    </View>
                )}
            />

            {/* 공지사항 여부 (운영자만 표시) */}
            {isAdmin && (
                <Controller
                    control={control}
                    name="notice_yn"
                    render={({ field: { onChange, value } }) => (
                        <TouchableOpacity
                            style={styles.noticeSection}
                            onPress={() => onChange(!value)}
                            activeOpacity={0.7}
                        >
                            <Text style={styles.noticeLabel}>공지등록</Text>
                            <Radio
                                selected={value || false}
                                onPress={() => onChange(!value)}
                            />
                        </TouchableOpacity>
                    )}
                />
            )}
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    contentContainer: {
        padding: Spacing.lg,
        gap: 24,
    },
    contentInput: {
        minHeight: 200,
    },
    imageSection: {
        gap: 8,
    },
    imageLabel: {
        fontSize: 14,
        fontWeight: "600",
        color: Colors.extra[700],
    },
    errorText: {
        fontSize: 12,
        color: Colors.error,
        marginTop: 4,
    },
    noticeSection: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
    },
    noticeLabel: {
        ...Typography.bodyLarge,
        color: Colors.primary[300],
    },
});
