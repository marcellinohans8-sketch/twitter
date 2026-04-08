import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Image,
  KeyboardAvoidingView,
  Platform,
} from "react-native";

export default function CreatePostScreen({ navigation }) {
  const [content, setContent] = useState("");

  function handlePost() {
    if (!content.trim()) {
      return alert("Post tidak boleh kosong");
    }

    console.log("Post:", content);

    // nanti bisa connect ke backend
    navigation.goBack();
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.cancel}>Cancel</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.postBtn} onPress={handlePost}>
          <Text style={styles.postText}>Post</Text>
        </TouchableOpacity>
      </View>

      {/* BODY */}
      <View style={styles.body}>
        <Image
          source={{ uri: "https://i.pravatar.cc/150" }}
          style={styles.avatar}
        />

        <TextInput
          placeholder="What’s happening?"
          placeholderTextColor="#888"
          multiline
          autoFocus
          value={content}
          onChangeText={setContent}
          style={styles.input}
        />
      </View>

      {/* FOOTER (optional ala Twitter) */}
      <View style={styles.footer}>
        <Text style={styles.limit}>{content.length}/280</Text>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    paddingTop: 50,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 15,
    alignItems: "center",
    marginBottom: 10,
  },

  cancel: {
    color: "#1d9bf0",
    fontSize: 16,
  },

  postBtn: {
    backgroundColor: "#1d9bf0",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },

  postText: {
    color: "#fff",
    fontWeight: "bold",
  },

  body: {
    flexDirection: "row",
    paddingHorizontal: 15,
    marginTop: 10,
  },

  avatar: {
    width: 45,
    height: 45,
    borderRadius: 50,
    marginRight: 10,
  },

  input: {
    flex: 1,
    fontSize: 18,
    minHeight: 100,
    textAlignVertical: "top",
  },

  footer: {
    paddingHorizontal: 15,
    marginTop: 10,
    alignItems: "flex-end",
  },

  limit: {
    color: "#888",
  },
});
