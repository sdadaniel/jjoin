import {
    BorderRadius,
    Colors,
    Spacing,
    Typography,
} from "@/constants/designTokens";
import Ionicons from "@expo/vector-icons/Ionicons";
import { Pressable, StyleSheet, Text, View } from "react-native";

export type PostItem = {
    id: string;
    groupName: string;
    title: string;
    content: string;
    likes: number;
    comments: number;
    date: string;
};

export interface MyPostsSectionProps {
    posts: PostItem[];
    onPostPress: (post: PostItem) => void;
}

export function MyPostsSection({
    posts,
    onPostPress,
}: MyPostsSectionProps) {
    return (
        <View style={styles.postsSection}>
            <Text style={styles.sectionTitle}>내가 쓴 글</Text>
            <View style={styles.postsList}>
                {posts.map((post, index) => (
                    <View key={post.id}>
                        <Pressable
                            style={styles.postItem}
                            onPress={() => onPostPress(post)}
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
                                        <Text style={styles.postStatText}>
                                            {post.likes}
                                        </Text>
                                        <Ionicons
                                            name="chatbubble-outline"
                                            size={14}
                                            color={Colors.extra[400]}
                                        />
                                        <Text style={styles.postStatText}>
                                            {post.comments}
                                        </Text>
                                    </View>
                                    <Text style={styles.postDate}>
                                        {post.date}
                                    </Text>
                                </View>
                            </View>
                        </Pressable>
                        {index < posts.length - 1 && (
                            <View style={styles.postDivider} />
                        )}
                    </View>
                ))}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    postsSection: {
        gap: Spacing.md,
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
