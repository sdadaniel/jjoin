import { Avatar, Button, Spacer, Title } from "@/components/ui";
import {
    BorderRadius,
    Colors,
    Spacing,
    Typography,
} from "@/constants/designTokens";
import { MyPostsSection, type PostItem } from "@/sections/profile";
import { useUserStore } from "@/store";
import { formatBirthDate } from "@/util/date";
import { formatInterests } from "@/util/interests";
import { formatRegionCodes } from "@/util/regions";
import { resolveSupabaseImageUrl } from "@/util/storage";
import Ionicons from "@expo/vector-icons/Ionicons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { ScrollView, StyleSheet, Text, View } from "react-native";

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

    const handleEditProfile = () => {
        router.push("/profile/edit");
    };

    const handlePostPress = (post: PostItem) => {
        // Navigate to post detail
        console.log("Post pressed", post.id);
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
                        <Avatar
                            imageUri={resolveSupabaseImageUrl(
                                user?.file_url || user?.photoURL
                            )}
                            size="medium"
                        />
                        <View style={styles.profileInfo}>
                            <View style={styles.nameAndIntroSection}>
                                <Text style={styles.userName}>
                                    {user?.nickname}
                                </Text>
                                <View style={styles.basicInfoSection}>
                                    <View style={styles.basicInfoRow}>
                                        <View style={styles.infoItem}>
                                            <Ionicons
                                                name="calendar-outline"
                                                size={12}
                                                color={Colors.extra[400]}
                                            />
                                            <Text style={styles.infoText}>
                                                {formatBirthDate(
                                                    user?.birth_date
                                                )}
                                            </Text>
                                        </View>
                                        <View style={styles.infoItem}>
                                            <Ionicons
                                                name="location-outline"
                                                size={12}
                                                color={Colors.extra[400]}
                                            />
                                            <Text
                                                style={styles.infoText}
                                                numberOfLines={1}
                                            >
                                                {formatRegionCodes(
                                                    user?.member_region_codes?.map(
                                                        (region) =>
                                                            region.region_code
                                                    )
                                                )}
                                            </Text>
                                        </View>
                                    </View>
                                    <Text style={styles.bio}>
                                        {user?.introduction
                                            ? user.introduction
                                            : `${
                                                  user?.nickname || "사용자"
                                              }님 자기소개를 작성해주세요.`}
                                    </Text>
                                </View>
                            </View>
                            <View style={styles.interestsContainer}>
                                {formatInterests(user?.interests).map(
                                    (interest) => (
                                        <View
                                            key={interest}
                                            style={styles.interestTag}
                                        >
                                            <Text
                                                style={styles.interestTagText}
                                            >
                                                {interest}
                                            </Text>
                                        </View>
                                    )
                                )}
                            </View>
                        </View>
                        <Button
                            title="프로필 편집"
                            variant="line"
                            color="extra"
                            size="large"
                            onPress={handleEditProfile}
                        />
                    </View>
                </View>
                {/* My Posts Section */}
                <MyPostsSection
                    posts={mockPosts}
                    onPostPress={handlePostPress}
                />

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
        gap: Spacing.xxl,
    },
    profileInfo: {
        gap: Spacing.xxl,
        width: "100%",
    },
    nameAndIntroSection: {
        gap: Spacing.sm + 2, // 10px
    },
    userName: {
        ...Typography.h2,
        color: Colors.extra[700],
    },
    basicInfoSection: {
        gap: Spacing.sm,
    },
    basicInfoRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: Spacing.sm,
    },
    infoItem: {
        flexDirection: "row",
        alignItems: "center",
        gap: Spacing.xs,
    },
    infoText: {
        ...Typography.caption,
        color: Colors.extra[400],
    },
    bio: {
        ...Typography.bodyMedium,
        color: Colors.extra[600],
    },
    interestsContainer: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: Spacing.sm,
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
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        paddingHorizontal: Spacing.lg,
        paddingBottom: Spacing.xxxl * 2,
    },
});
