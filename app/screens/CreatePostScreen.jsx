import { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Image,
  ActivityIndicator,
} from "react-native";
import { gql } from "@apollo/client";
import { useMutation } from "@apollo/client/react";
import AsyncStorage from "@react-native-async-storage/async-storage";

const ADD_POST = gql`
  mutation AddPost($content: String, $tags: [String], $imgUrl: String) {
    addPost(content: $content, tags: $tags, imgUrl: $imgUrl) {
      id
      content
      imgUrl
      authorName
    }
  }
`;

export default function CreatePostScreen({ navigation }) {
  const [content, setContent] = useState("");
  const [imgUrl, setImgUrl] = useState("");
  const [tags, setTags] = useState("");
  const [userImg, setUserImg] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [addPost] = useMutation(ADD_POST, {
    refetchQueries: ["GetPosts", "GetFollowingPosts"],
  });
  useEffect(() => {
    const getUser = async () => {
      const img = await AsyncStorage.getItem("imgUrl");
      setUserImg(img);
    };
    getUser();
  }, []);

  const handleSubmit = async () => {
    try {
      if (!content) return alert("Post tidak boleh kosong");
      setIsSubmitting(true);
      await addPost({
        variables: {
          content,
          imgUrl: imgUrl || "",
          tags: tags ? tags.split(",").map((t) => t.trim()) : [],
        },
      });

      setTimeout(() => {
        navigation.goBack();
      }, 600);
    } catch (err) {
      alert(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSubmitting) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingLogo}>𝕏</Text>
        <ActivityIndicator size="large" color="#fff" />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.cancel}>Cancel</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={handleSubmit}
          disabled={!content}
          style={[styles.postBtn, !content && styles.postBtnDisabled]}
        >
          <Text style={styles.postText}>Post</Text>
        </TouchableOpacity>
      </View>
      <View style={styles.body}>
        <Image
          source={{
            uri:
              userImg && userImg !== "null"
                ? userImg
                : "https://i.pravatar.cc/150?img=5",
          }}
          style={styles.avatar}
        />

        <View style={{ flex: 1 }}>
          <TextInput
            placeholder="What's happening?"
            placeholderTextColor="#888"
            style={styles.input}
            multiline
            value={content}
            onChangeText={setContent}
          />

          {imgUrl ? (
            <Image source={{ uri: imgUrl }} style={styles.preview} />
          ) : null}

          <TextInput
            placeholder="Paste image URL..."
            placeholderTextColor="#aaa"
            style={styles.subInput}
            value={imgUrl}
            onChangeText={setImgUrl}
          />

          <TextInput
            placeholder="Tags (contoh: coding,react,native)"
            placeholderTextColor="#aaa"
            style={styles.subInput}
            value={tags}
            onChangeText={setTags}
          />
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  header: {
    paddingTop: 50,
    paddingHorizontal: 15,
    paddingBottom: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    borderBottomWidth: 0.5,
    borderColor: "#ddd",
  },
  cancel: {
    color: "#1d9bf0",
    fontSize: 16,
  },
  postBtn: {
    backgroundColor: "#1d9bf0",
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
  },
  postBtnDisabled: {
    backgroundColor: "#9ad0f5",
  },
  postText: {
    color: "#fff",
    fontWeight: "bold",
  },
  body: {
    flexDirection: "row",
    padding: 15,
  },
  avatar: {
    width: 45,
    height: 45,
    borderRadius: 25,
    marginRight: 10,
  },
  input: {
    fontSize: 18,
    minHeight: 100,
  },
  subInput: {
    marginTop: 10,
    borderWidth: 0.5,
    borderColor: "#ddd",
    borderRadius: 10,
    padding: 8,
  },
  preview: {
    width: "100%",
    height: 200,
    borderRadius: 10,
    marginTop: 10,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: "#000",
    justifyContent: "center",
    alignItems: "center",
  },
  loadingLogo: {
    color: "#fff",
    fontSize: 50,
    marginBottom: 20,
  },
});
