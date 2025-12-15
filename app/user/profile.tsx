import {
    Avatar,
    BottomTabBar,
    BottomTabKey,
    Button,
    Spacer,
} from "@/components/ui";
import {
    BorderRadius,
    Colors,
    Spacing,
    Typography,
} from "@/constants/designTokens";
import { getAuthService } from "@/service/auth/authService";
import { useUserStore } from "@/store";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useRouter } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

type PostItem = {
    id: string;
    groupName: string;
    title: string;
    content: string;
    likes: number;
    comments: number;
    date: string;
};

// Mock data - will be replaced with actual data from API/database
const mockPosts: PostItem[] = [
    {
        id: "1",
        groupName: "브런치 탐방 쪼인",
        title: "가입인사",
        content:
            "안녕하세요 맛따라 길따라 모임에 합류하게된 잘생긴 타마마입니다. 잘 부탁드립니다!",
        likes: 3,
        comments: 3,
        date: "2025. 11. 24",
    },
    {
        id: "2",
        groupName: "브런치 탐방 쪼인",
        title: "가입인사",
        content:
            "안녕하세요 맛따라 길따라 모임에 합류하게된 잘생긴 타마마입니다. 잘 부탁드립니다!",
        likes: 3,
        comments: 3,
        date: "2025. 11. 24",
    },
    {
        id: "3",
        groupName: "브런치 탐방 쪼인",
        title: "가입인사",
        content:
            "안녕하세요 맛따라 길따라 모임에 합류하게된 잘생긴 타마마입니다. 잘 부탁드립니다!",
        likes: 3,
        comments: 3,
        date: "2025. 11. 24",
    },
];

// Mock interest tags
const mockInterests = ["맛집탐방", "쇼핑", "러닝", "등산"];

export default function ProfileScreen() {
    const router = useRouter();
    const { user } = useUserStore();

    // Mock user data - in real app, this would come from user profile API
    const userProfile = {
        name: user?.nickname || "잘생긴타마마",
        birthDate: "1997년 1월",
        location: "서울・종로구/서울・강서구",
        bio: "잘생긴 타마마님 자기소개를 작성해주세요.",
        interests: mockInterests,
        avatarUrl: user?.photoURL || undefined,
    };

    const handleEditProfile = () => {
        // Navigate to edit profile page
        console.log("Edit profile");
    };

    const handleMenuPress = () => {
        // Handle menu icon press
        console.log("Menu pressed");
    };

    const handleTabPress = (tab: BottomTabKey) => {
        switch (tab) {
            case "explore":
                router.replace("/");
                break;
            case "join":
                // Navigate to my joins
                console.log("My joins");
                break;
            case "profile":
                // Already on profile page
                break;
            default:
                break;
        }
    };

    const handlePostPress = (post: PostItem) => {
        // Navigate to post detail
        console.log("Post pressed", post.id);
    };

    const handleLogout = async () => {
        try {
            await getAuthService().signOut();
            // 로그아웃 후 로그인 페이지로 리다이렉트
            router.replace("/");
        } catch (error) {
            console.error("로그아웃 실패:", error);
        }
    };

    return (
        <View style={styles.screen}>
            {/* Header */}
            <View style={styles.header}>
                <Text style={styles.headerTitle}>내 프로필</Text>
                <Pressable onPress={handleMenuPress} hitSlop={8}>
                    <Ionicons
                        name="ellipsis-horizontal-outline"
                        size={24}
                        color={Colors.extra[700]}
                    />
                </Pressable>
            </View>

            <ScrollView
                contentContainerStyle={styles.container}
                showsVerticalScrollIndicator={false}
            >
                <Text>{JSON.stringify(user)}</Text>
                {/* Profile Section */}
                <View style={styles.profileSection}>
                    <View style={styles.profileHeader}>
                        <Avatar imageUri={userProfile.avatarUrl} size="large" />
                        <View style={styles.profileInfo}>
                            <Text style={styles.userName}>
                                {userProfile.name}
                            </Text>
                            <View style={styles.infoRow}>
                                <Ionicons
                                    name="calendar-outline"
                                    size={16}
                                    color={Colors.extra[500]}
                                />
                                <Text style={styles.infoText}>
                                    {userProfile.birthDate}
                                </Text>
                            </View>
                            <View style={styles.infoRow}>
                                <Ionicons
                                    name="location-outline"
                                    size={16}
                                    color={Colors.extra[500]}
                                />
                                <Text style={styles.infoText}>
                                    {userProfile.location}
                                </Text>
                            </View>
                        </View>
                    </View>

                    <Text style={styles.bio}>{userProfile.bio}</Text>

                    <View style={styles.interestsContainer}>
                        {userProfile.interests.map((interest) => (
                            <View key={interest} style={styles.interestTag}>
                                <Text style={styles.interestTagText}>
                                    {interest}
                                </Text>
                            </View>
                        ))}
                    </View>

                    <Button
                        title="프로필 편집"
                        variant="line"
                        color="extra"
                        size="large"
                        onPress={handleEditProfile}
                    />
                    <Button
                        title="로그아웃"
                        variant="line"
                        color="extra"
                        size="large"
                        onPress={handleLogout}
                    />
                </View>

                <Spacer size={Spacing.xl} />

                {/* My Posts Section */}
                <View style={styles.postsSection}>
                    <Text style={styles.sectionTitle}>내가 쓴 글</Text>
                    <View style={styles.postsList}>
                        {mockPosts.map((post, index) => (
                            <View key={post.id}>
                                <Pressable
                                    style={styles.postItem}
                                    onPress={() => handlePostPress(post)}
                                >
                                    <View style={styles.postContent}>
                                        <Text style={styles.postGroupName}>
                                            {post.groupName}
                                        </Text>
                                        <Text style={styles.postTitle}>
                                            {post.title}
                                        </Text>
                                        <Text
                                            style={styles.postText}
                                            numberOfLines={1}
                                        >
                                            {post.content}
                                        </Text>
                                        <View style={styles.postFooter}>
                                            <View style={styles.postStats}>
                                                <Ionicons
                                                    name="heart-outline"
                                                    size={14}
                                                    color={Colors.extra[400]}
                                                />
                                                <Text
                                                    style={styles.postStatText}
                                                >
                                                    {post.likes}
                                                </Text>
                                                <Ionicons
                                                    name="chatbubble-outline"
                                                    size={14}
                                                    color={Colors.extra[400]}
                                                />
                                                <Text
                                                    style={styles.postStatText}
                                                >
                                                    {post.comments}
                                                </Text>
                                            </View>
                                            <Text style={styles.postDate}>
                                                {post.date}
                                            </Text>
                                        </View>
                                    </View>
                                </Pressable>
                                {index < mockPosts.length - 1 && (
                                    <View style={styles.postDivider} />
                                )}
                            </View>
                        ))}
                    </View>
                </View>

                <Spacer size={Spacing.xxxl} />
            </ScrollView>

            <BottomTabBar activeTab="profile" onTabPress={handleTabPress} />
        </View>
    );
}

const styles = StyleSheet.create({
    screen: {
        flex: 1,
        backgroundColor: Colors.white,
    },
    header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: Spacing.lg,
        paddingTop: Spacing.lg,
        paddingBottom: Spacing.md,
    },
    headerTitle: {
        ...Typography.h3,
        color: Colors.extra[700],
    },
    container: {
        padding: Spacing.lg,
        paddingBottom: Spacing.xxxl * 2,
    },
    profileSection: {
        gap: Spacing.md,
    },
    profileHeader: {
        flexDirection: "row",
        gap: Spacing.md,
        alignItems: "flex-start",
    },
    profileInfo: {
        flex: 1,
        gap: Spacing.xs,
    },
    userName: {
        ...Typography.h2,
        color: Colors.extra[700],
    },
    infoRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
    },
    infoText: {
        ...Typography.bodyMedium,
        color: Colors.extra[500],
    },
    bio: {
        ...Typography.bodyMedium,
        color: Colors.extra[500],
        marginTop: Spacing.xs,
    },
    interestsContainer: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: Spacing.sm,
        marginTop: Spacing.xs,
    },
    interestTag: {
        backgroundColor: Colors.primary[100],
        borderRadius: BorderRadius.sm,
        paddingHorizontal: 12,
        paddingVertical: 6,
    },
    interestTagText: {
        ...Typography.bodyMedium,
        color: Colors.primary[300],
    },
    postsSection: {
        gap: Spacing.md,
    },
    sectionTitle: {
        ...Typography.h3,
        color: Colors.extra[700],
    },
    postsList: {
        backgroundColor: Colors.white,
        borderRadius: BorderRadius.md,
    },
    postItem: {
        paddingVertical: Spacing.md,
    },
    postContent: {
        gap: 4,
    },
    postGroupName: {
        ...Typography.caption,
        color: Colors.extra[500],
    },
    postTitle: {
        ...Typography.subtitleMedium,
        color: Colors.extra[700],
    },
    postText: {
        ...Typography.bodyMedium,
        color: Colors.extra[500],
        marginTop: 2,
    },
    postFooter: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginTop: Spacing.xs,
    },
    postStats: {
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
    },
    postStatText: {
        ...Typography.caption,
        color: Colors.extra[400],
        marginRight: Spacing.sm,
    },
    postDate: {
        ...Typography.caption,
        color: Colors.extra[400],
    },
    postDivider: {
        height: 1,
        backgroundColor: Colors.extra[200],
        marginLeft: 0,
    },
});
