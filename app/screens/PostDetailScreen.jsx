import {
  View,
  Text,
  StyleSheet,
  Image,
  TextInput,
  TouchableOpacity,
  FlatList,
} from "react-native";
import { useState } from "react";

export default function PostDetailScreen({ route, navigation }) {
  const { post } = route.params;

  const [comment, setComment] = useState("");
  const [comments, setComments] = useState([
    { id: "1", username: "user1", text: "Nice post!" },
    { id: "2", username: "user2", text: "Mantap 🔥" },
  ]);

  function handleAddComment() {
    if (!comment.trim()) return;

    const newComment = {
      id: Date.now().toString(),
      username: "you",
      text: comment,
    };

    setComments([newComment, ...comments]);
    setComment("");
  }

  return (
    <View style={styles.container}>
      {/* HEADER */}
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.back}>←</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Post</Text>
      </View>

      {/* POST */}
      <View style={styles.post}>
        <Image
          source={{ uri: "https://i.pravatar.cc/150" }}
          style={styles.avatar}
        />

        <View style={{ flex: 1 }}>
          <Text style={styles.username}>{post.username}</Text>
          <Text style={styles.content}>{post.content}</Text>
        </View>
      </View>

      {/* COMMENTS */}
      <FlatList
        data={comments}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.comment}>
            <Text style={styles.commentUser}>{item.username}</Text>
            <Text>{item.text}</Text>
          </View>
        )}
      />

      {/* INPUT COMMENT */}
      <View style={styles.inputContainer}>
        <TextInput
          placeholder="Post your reply..."
          value={comment}
          onChangeText={setComment}
          style={styles.input}
        />

        <TouchableOpacity onPress={handleAddComment}>
          <Text style={styles.postBtn}>Reply</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },

  topBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingTop: 50,
    paddingHorizontal: 15,
    paddingBottom: 10,
    borderBottomWidth: 0.5,
    borderColor: "#ddd",
  },

  back: { fontSize: 18, marginRight: 10 },

  title: { fontWeight: "bold", fontSize: 18 },

  post: {
    flexDirection: "row",
    padding: 15,
    borderBottomWidth: 0.5,
    borderColor: "#eee",
  },

  avatar: {
    width: 45,
    height: 45,
    borderRadius: 50,
    marginRight: 10,
  },

  username: {
    fontWeight: "bold",
    marginBottom: 5,
  },

  content: {
    fontSize: 15,
  },

  comment: {
    padding: 15,
    borderBottomWidth: 0.5,
    borderColor: "#eee",
  },

  commentUser: {
    fontWeight: "bold",
  },

  inputContainer: {
    flexDirection: "row",
    padding: 10,
    borderTopWidth: 0.5,
    borderColor: "#ddd",
  },

  input: {
    flex: 1,
    backgroundColor: "#f1f1f1",
    borderRadius: 20,
    paddingHorizontal: 15,
    marginRight: 10,
  },

  postBtn: {
    color: "#1d9bf0",
    fontWeight: "bold",
    alignSelf: "center",
  },
});
