import { useState } from "react";
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Image,
  StyleSheet,
} from "react-native";
import { gql } from "@apollo/client";
import { useQuery, useMutation } from "@apollo/client/react";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";

dayjs.extend(relativeTime);
const formatTime = (date) => {
  if (!date) return "";
  const parsed = String(date).length === 13 ? dayjs(Number(date)) : dayjs(date);
  return parsed.isValid() ? parsed.fromNow() : "";
};

const GET_POST_DETAIL = gql`
  query GetPostById($id: ID!) {
    getPostById(id: $id) {
      id
      content
      imgUrl
      tags
      authorName
      createdAt
      comments {
        content
        username
        imgUrl
        createdAt
      }
    }
  }
`;

const COMMENT_POST = gql`
  mutation CommentPost($postId: ID!, $content: String!) {
    commentPost(postId: $postId, content: $content) {
      content
      username
      createdAt
    }
  }
`;

export default function PostDetailScreen({ route, navigation }) {
  const insets = useSafeAreaInsets();
  const { id, post: initialPost } = route.params;
  const [comment, setComment] = useState("");
  const { data, loading, refetch } = useQuery(GET_POST_DETAIL, {
    variables: { id },
    fetchPolicy: "cache-and-network",
  });
  const post = data?.getPostById || initialPost;
  const [commentPost, { loading: commentLoading }] = useMutation(COMMENT_POST);
  const handleComment = async () => {
    if (!comment.trim()) return;
    await commentPost({
      variables: { postId: id, content: comment },
    });
    setComment("");
    refetch();
  };

  if (!post || loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingLogo}>𝕏</Text>
        <ActivityIndicator
          size="small"
          color="#1d9bf0"
          style={{ marginTop: 10 }}
        />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={["left", "right", "bottom"]}>
      <View style={[styles.header, { paddingTop: insets.top + 6 }]}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={80}
      >
        <FlatList
          data={post.comments}
          keyExtractor={(_, i) => i.toString()}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 120 }}
          ListHeaderComponent={
            <View style={styles.postContainer}>
              <Text style={styles.author}>{post.authorName}</Text>
              <Text style={styles.content}>{post.content}</Text>
              {post.imgUrl && (
                <Image source={{ uri: post.imgUrl }} style={styles.postImage} />
              )}
              {post.tags?.length > 0 && (
                <View style={styles.tags}>
                  {post.tags.map((tag, i) => (
                    <Text key={i} style={styles.tag}>
                      #{tag}
                    </Text>
                  ))}
                </View>
              )}
              <Text style={styles.time}>{formatTime(post.createdAt)}</Text>
            </View>
          }
          renderItem={({ item }) => (
            <View style={styles.commentItem}>
              <Image
                source={{
                  uri: item.imgUrl || "https://i.pravatar.cc/150?img=12",
                }}
                style={styles.avatar}
              />
              <View style={{ flex: 1 }}>
                <Text style={styles.username}>
                  @{item.username || "anonymous"}
                </Text>
                <Text style={styles.commentText}>{item.content}</Text>
                <Text style={styles.commentTime}>
                  {formatTime(item.createdAt)}
                </Text>
              </View>
            </View>
          )}
        />
        <View style={styles.inputWrapper}>
          <View style={styles.inputContainer}>
            <TextInput
              placeholder="Post your reply..."
              placeholderTextColor="#666"
              style={styles.input}
              value={comment}
              onChangeText={setComment}
            />
            <TouchableOpacity onPress={handleComment} style={styles.button}>
              <Text style={styles.buttonText}>
                {commentLoading ? "..." : "Reply"}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000" },
  header: {
    backgroundColor: "#000",
    paddingHorizontal: 15,
    paddingBottom: 10,
    borderBottomWidth: 0.5,
    borderBottomColor: "#222",
  },
  backText: {
    color: "#1d9bf0",
    fontSize: 16,
    fontWeight: "bold",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#000",
  },
  loadingLogo: { color: "#fff", fontSize: 42, fontWeight: "bold" },
  postContainer: {
    padding: 15,
    borderBottomWidth: 0.5,
    borderBottomColor: "#222",
  },
  author: { color: "#fff", fontWeight: "bold", fontSize: 16 },
  content: { color: "#fff", marginTop: 8, fontSize: 16 },
  postImage: { width: "100%", height: 220, borderRadius: 12, marginTop: 10 },
  tags: { flexDirection: "row", flexWrap: "wrap", marginTop: 8 },
  tag: {
    backgroundColor: "#111",
    color: "#1d9bf0",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    marginRight: 6,
    marginTop: 5,
    fontSize: 12,
  },
  time: { color: "#666", marginTop: 8, fontSize: 12 },
  commentItem: {
    flexDirection: "row",
    padding: 12,
    borderBottomWidth: 0.5,
    borderBottomColor: "#222",
  },
  avatar: { width: 42, height: 42, borderRadius: 21, marginRight: 10 },
  username: { color: "#1d9bf0", fontWeight: "bold" },
  commentText: { color: "#fff", marginTop: 4 },
  commentTime: { color: "#666", fontSize: 12, marginTop: 4 },
  inputWrapper: {
    backgroundColor: "#000",
    borderTopWidth: 0.5,
    borderTopColor: "#222",
  },
  inputContainer: {
    flexDirection: "row",
    padding: 10,
    alignItems: "center",
  },
  input: {
    flex: 1,
    color: "#fff",
    backgroundColor: "#111",
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 25,
    marginRight: 10,
  },
  button: {
    backgroundColor: "#1d9bf0",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 25,
  },
  buttonText: {
    color: "#fff",
    fontWeight: "bold",
  },
});
