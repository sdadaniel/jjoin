/**
 * 쪼인 상세 메뉴 항목 생성 훅
 */

import type { UserRole } from "@/hooks/common";

interface MenuItem {
    label: string;
    onPress: () => void;
}

interface UseJoinDetailMenuParams {
    userRole: UserRole;
    roomId: number;
    onEdit: () => void;
    onManageMembers: () => void;
    onDelete: () => void;
    onLeave: () => void;
}

export function useJoinDetailMenu({
    userRole,
    roomId,
    onEdit,
    onManageMembers,
    onDelete,
    onLeave,
}: UseJoinDetailMenuParams): MenuItem[] {
    switch (userRole) {
        case "OPERATOR":
            return [
                {
                    label: "쪼인 수정",
                    onPress: onEdit,
                },
                {
                    label: "멤버 관리",
                    onPress: onManageMembers,
                },
                {
                    label: "쪼인 삭제",
                    onPress: onDelete,
                },
            ];
        case "MEMBER":
            return [
                {
                    label: "쪼인 나가기",
                    onPress: onLeave,
                },
            ];
        default:
            return [];
    }
}
