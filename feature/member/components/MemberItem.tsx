import { Avatar } from "@/components/ui";
import { Colors, Typography } from "@/constants/designTokens";
import { StyleSheet, Text, View } from "react-native";

interface MemberItemProps {
    member: any;
}

export default function MemberItem({ member }: MemberItemProps) {
    const memberData = member.member || {};
    const isAdmin = member.type === "ADMIN";

    return (
        <View style={styles.memberItem}>
            <Avatar imageUri={memberData.file_url} size="medium" />
            <View style={styles.memberInfo}>
                <View style={styles.memberHeader}>
                    <Text style={styles.memberName}>
                        {memberData.nickname || "이름 없음"}
                    </Text>
                    {isAdmin && (
                        <View style={styles.operatorBadge}>
                            <Text style={styles.operatorText}>운영자</Text>
                        </View>
                    )}
                </View>
                {memberData.introduction && (
                    <Text style={styles.memberIntroduction} numberOfLines={2}>
                        {memberData.introduction}
                    </Text>
                )}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    memberItem: {
        flexDirection: "row",
        gap: 16,
        alignItems: "flex-start",
    },
    memberInfo: {
        flex: 1,
        gap: 4,
    },
    memberHeader: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
    },
    memberName: {
        ...Typography.subtitleMedium,
        color: Colors.extra[600],
    },
    operatorBadge: {
        backgroundColor: Colors.extra[100],
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8,
    },
    operatorText: {
        ...Typography.caption,
        color: Colors.extra[400],
    },
    memberIntroduction: {
        ...Typography.bodyMedium,
        color: Colors.extra[400],
        lineHeight: 22,
    },
});
