import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { gql } from "@apollo/client";
import { useMutation } from "@apollo/client/react";

const ADD_POST = gql`
  mutation AddPost($content: String, $tags: [String], $imgUrl: String) {
    addPost(content: $content, tags: $tags, imgUrl: $imgUrl) {
      id
      content
      authorName
    }
  }
`;

export default function CreatePostScreen({ navigation }) {
  const [content, setContent] = useState("");
  const [imgUrl, setImgUrl] = useState("");
  const [tags, setTags] = useState("");

  const [addPost, { loading }] = useMutation(ADD_POST, {
    refetchQueries: ["GetPosts"],
  });

  const handleSubmit = async () => {
    try {
      if (!content) return alert("Post tidak boleh kosong");

      await addPost({
        variables: {
          content,
          imgUrl,
          tags: tags ? tags.split(",") : [],
        },
      });

      navigation.goBack();
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: "#000" }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Text style={{ color: "#1d9bf0" }}>Cancel</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleSubmit}
            disabled={!content}
            style={[styles.postBtn, !content && { backgroundColor: "#555" }]}
          >
            <Text style={styles.postText}>
              {loading ? "Posting..." : "Post"}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={{ flexDirection: "row" }}>
          <View style={styles.avatar} />

          <View style={{ flex: 1 }}>
            <TextInput
              placeholder="What's happening?"
              placeholderTextColor="#666"
              style={styles.input}
              multiline
              value={content}
              onChangeText={setContent}
            />

            <TextInput
              placeholder="Image URL (optional)"
              placeholderTextColor="#666"
              style={styles.subInput}
              value={imgUrl}
              onChangeText={setImgUrl}
            />

            <TextInput
              placeholder="Tags (pisahkan koma)"
              placeholderTextColor="#666"
              style={styles.subInput}
              value={tags}
              onChangeText={setTags}
            />
          </View>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 50,
    paddingHorizontal: 15,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 15,
  },
  postBtn: {
    backgroundColor: "#1d9bf0",
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 20,
  },
  postText: {
    color: "#fff",
    fontWeight: "bold",
  },
  avatar: {
    width: 45,
    height: 45,
    borderRadius: 25,
    backgroundColor: "#333",
    marginRight: 10,
  },
  input: {
    color: "#fff",
    fontSize: 18,
    minHeight: 120,
  },
  subInput: {
    backgroundColor: "#111",
    color: "#fff",
    padding: 10,
    borderRadius: 10,
    marginTop: 10,
  },
});
