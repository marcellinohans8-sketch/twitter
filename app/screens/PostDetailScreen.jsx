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
} from "react-native";
import { gql } from "@apollo/client";
import { useQuery, useMutation } from "@apollo/client/react";

const GET_POST_DETAIL = gql`
  query GetPostById($id: ID!) {
    getPostById(id: $id) {
      id
      content
      authorName
      createdAt
      comments {
        content
        username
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

export default function PostDetailScreen({ route }) {
  const { id } = route.params;

  const [comment, setComment] = useState("");

  const { data, loading, refetch } = useQuery(GET_POST_DETAIL, {
    variables: { id },
  });

  const [commentPost, { loading: commentLoading }] = useMutation(COMMENT_POST);

  const handleComment = async () => {
    try {
      if (!comment) return;

      await commentPost({
        variables: {
          postId: id,
          content: comment,
        },
      });

      setComment("");
      refetch();
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) {
    return (
      <View
        style={{ flex: 1, backgroundColor: "#000", justifyContent: "center" }}
      >
        <ActivityIndicator color="#1d9bf0" />
      </View>
    );
  }

  const post = data.getPostById;

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: "#000" }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <View style={{ flex: 1 }}>
        <View
          style={{
            padding: 15,
            borderBottomWidth: 0.5,
            borderBottomColor: "#222",
          }}
        >
          <Text style={{ color: "#fff", fontWeight: "bold" }}>
            {post.authorName}
          </Text>

          <Text style={{ color: "#fff", marginTop: 8, fontSize: 16 }}>
            {post.content}
          </Text>

          <Text style={{ color: "#666", marginTop: 8 }}>
            {new Date(post.createdAt).toLocaleString()}
          </Text>
        </View>

        <FlatList
          data={post.comments}
          keyExtractor={(_, i) => i.toString()}
          renderItem={({ item }) => (
            <View
              style={{
                padding: 12,
                borderBottomWidth: 0.5,
                borderBottomColor: "#222",
              }}
            >
              <Text style={{ color: "#1d9bf0" }}>@{item.username}</Text>

              <Text style={{ color: "#fff", marginTop: 4 }}>
                {item.content}
              </Text>
            </View>
          )}
        />

        <View
          style={{
            flexDirection: "row",
            padding: 10,
            borderTopWidth: 0.5,
            borderTopColor: "#222",
          }}
        >
          <TextInput
            placeholder="Post your reply..."
            placeholderTextColor="#666"
            style={{
              flex: 1,
              color: "#fff",
              backgroundColor: "#111",
              padding: 10,
              borderRadius: 20,
              marginRight: 10,
            }}
            value={comment}
            onChangeText={setComment}
          />

          <TouchableOpacity
            onPress={handleComment}
            style={{
              backgroundColor: "#1d9bf0",
              paddingHorizontal: 15,
              justifyContent: "center",
              borderRadius: 20,
            }}
          >
            <Text style={{ color: "#fff" }}>
              {commentLoading ? "..." : "Reply"}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}
