/**
 * 게시글 상세 메뉴 항목 생성 훅
 */

interface MenuItem {
    label: string;
    onPress: () => void;
}

interface UsePostDetailMenuParams {
    isPostAuthor: boolean;
    onEdit: () => void;
    onDelete: () => void;
}

export function usePostDetailMenu({
    isPostAuthor,
    onEdit,
    onDelete,
}: UsePostDetailMenuParams): MenuItem[] {
    if (!isPostAuthor) {
        return [];
    }

    return [
        {
            label: "게시글 수정",
            onPress: onEdit,
        },
        {
            label: "게시글 삭제",
            onPress: onDelete,
        },
    ];
}
