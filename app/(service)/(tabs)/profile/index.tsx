import { Avatar, Button, Spacer, Title } from "@/components/ui";
import {
    BorderRadius,
    Colors,
    Spacing,
    Typography,
} from "@/constants/designTokens";
import { useAuth } from "@/context";
import { useUserStore } from "@/store";
import { formatBirthDate } from "@/util/date";
import { formatInterests } from "@/util/interests";
import { formatRegionCodes } from "@/util/regions";
import { resolveSupabaseImageUrl } from "@/util/storage";
import Ionicons from "@expo/vector-icons/Ionicons";
import { LinearGradient } from "expo-linear-gradient";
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

export default function ProfileScreen() {
    const router = useRouter();
    const { user } = useUserStore();
    const { signOut } = useAuth();

    const handleEditProfile = () => {
        router.push("/profile/edit");
    };

    const handlePostPress = (post: PostItem) => {
        // Navigate to post detail
        console.log("Post pressed", post.id);
    };

    const handleLogout = async () => {
        try {
            await signOut();
            // 로그아웃 후 로그인 페이지로 리다이렉트
            router.replace("/home");
        } catch (error) {
            console.error("로그아웃 실패:", error);
        }
    };

    return (
        <View style={styles.screen}>
            {/* colors={[Colors.white, Colors.primary[100]]} */}
            <LinearGradient
                colors={[Colors.white, Colors.primary[100]]}
                start={{ x: 0, y: 0 }}
                end={{ x: 0, y: 1 }}
                style={styles.headerGradient}
            />
            <Title text="내 프로필" />

            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                <View style={styles.topContainer}>
                    {/* Profile Section */}
                    <View style={styles.profileSection}>
                        <View style={styles.profileHeader}>
                            <Avatar
                                imageUri={resolveSupabaseImageUrl(
                                    user?.file_url || user?.photoURL
                                )}
                                size="medium"
                            />
                            <View style={styles.profileInfo}>
                                <Text style={styles.userName}>
                                    {user?.nickname}
                                </Text>
                                <View style={styles.infoRow}>
                                    <Ionicons
                                        name="calendar-outline"
                                        size={12}
                                        color={Colors.extra[400]}
                                    />
                                    <Text style={styles.infoText}>
                                        {formatBirthDate(user?.birth_date)}
                                    </Text>
                                </View>
                                <View style={styles.infoRow}>
                                    <Ionicons
                                        name="location-outline"
                                        size={12}
                                        color={Colors.extra[400]}
                                    />
                                    <Text
                                        style={[
                                            styles.infoText,
                                            styles.infoTextDim,
                                        ]}
                                        numberOfLines={1}
                                    >
                                        {formatRegionCodes(
                                            user?.member_region_codes?.map(
                                                (region) => region.region_code
                                            )
                                        )}
                                    </Text>
                                </View>
                            </View>
                        </View>

                        <Text style={styles.bio} numberOfLines={3}>
                            {user?.introduction}
                        </Text>

                        <View style={styles.interestsContainer}>
                            {formatInterests(user?.interests).map(
                                (interest) => (
                                    <View
                                        key={interest}
                                        style={styles.interestTag}
                                    >
                                        <Text style={styles.interestTagText}>
                                            {interest}
                                        </Text>
                                    </View>
                                )
                            )}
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
                </View>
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
        </View>
    );
}

const styles = StyleSheet.create({
    screen: {
        flex: 1,
    },
    headerGradient: {
        position: "absolute",
        left: 0,
        right: 0,
        top: 0,
        height: 107,
    },
    header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: Spacing.lg,
        paddingTop: Spacing.lg,
        paddingBottom: Spacing.md,
        zIndex: 1,
    },
    headerTitle: {
        ...Typography.h3,
        color: Colors.extra[400],
    },
    topContainer: {
        padding: Spacing.lg,
        paddingBottom: Spacing.xl,
        gap: Spacing.lg,
    },
    profileSection: {
        gap: Spacing.md,
    },
    profileHeader: {
        flexDirection: "row",
        gap: Spacing.md,
        alignItems: "flex-start",
    },
    avatarWrapper: {
        width: 68,
        height: 68,
        borderRadius: 34,
        borderWidth: 1.3,
        borderColor: Colors.primary[300],
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: Colors.white,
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
        ...Typography.caption,
        color: Colors.extra[400],
    },
    infoTextDim: {
        color: Colors.extra[400],
    },
    bio: {
        ...Typography.bodyMedium,
        color: Colors.extra[600],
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
        paddingHorizontal: Spacing.sm,
        paddingVertical: 4,
    },
    interestTagText: {
        ...Typography.caption,
        color: Colors.primary[300],
    },
    postsSection: {
        gap: Spacing.md,
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        paddingHorizontal: Spacing.lg,
        paddingBottom: Spacing.xxxl * 2,
    },
    sectionTitle: {
        ...Typography.subtitleLarge,
        color: Colors.extra[600],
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
