import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Image,
  StyleSheet,
} from "react-native";
import { gql } from "@apollo/client";
import { useQuery, useMutation, useApolloClient } from "@apollo/client/react";
import { Ionicons } from "@expo/vector-icons";
import { useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import { useFocusEffect } from "@react-navigation/native";
import { useCallback } from "react";

dayjs.extend(relativeTime);
const formatTime = (date) => {
  if (!date) return "";
  const parsed = String(date).length === 13 ? dayjs(Number(date)) : dayjs(date);
  return parsed.isValid() ? parsed.fromNow() : "";
};

const GET_POSTS = gql`
  query GetPosts {
    getPosts {
      id
      content
      imgUrl
      tags
      authorId
      author {
        id
        username
        imgUrl
      }
      createdAt
      likes {
        username
      }
      comments {
        content
        username
        imgUrl
        createdAt
      }
    }
  }
`;

const LIKE_POST = gql`
  mutation LikePost($postId: ID!) {
    likePost(postId: $postId) {
      username
    }
  }
`;

const UNLIKE_POST = gql`
  mutation UnlikePost($postId: ID!) {
    unlikePost(postId: $postId)
  }
`;

export default function HomeScreen({ navigation, setIsLogin }) {
  const [username, setUsername] = useState("");
  const [imgUrl, setImgUrl] = useState("");
  const client = useApolloClient();
  const { data, loading, error, refetch } = useQuery(GET_POSTS, {
    fetchPolicy: "network-only",
  });
  const [likePost] = useMutation(LIKE_POST);
  const [unlikePost] = useMutation(UNLIKE_POST);
  useEffect(() => {
    const getUser = async () => {
      const user = await AsyncStorage.getItem("username");
      const img = await AsyncStorage.getItem("imgUrl");
      setUsername(user || "");
      setImgUrl(img || "");
    };
    getUser();
  }, []);

  useFocusEffect(
    useCallback(() => {
      refetch();
    }, []),
  );

  const handleLike = async (id, likes = []) => {
    const isLiked = likes.some((l) => l.username === username);
    try {
      const existing = client.readQuery({ query: GET_POSTS });
      if (!existing) return;
      if (isLiked) {
        await unlikePost({
          variables: { postId: id },
          update: (cache) => {
            const newPosts = existing.getPosts.map((p) =>
              p.id === id
                ? {
                    ...p,
                    likes: p.likes.filter((l) => l.username !== username),
                  }
                : p,
            );
            cache.writeQuery({
              query: GET_POSTS,
              data: { getPosts: newPosts },
            });
          },
        });
      } else {
        await likePost({
          variables: { postId: id },
          optimisticResponse: {
            likePost: { __typename: "Like", username },
          },
          update: (cache) => {
            const newPosts = existing.getPosts.map((p) =>
              p.id === id
                ? {
                    ...p,
                    likes: [...p.likes, { __typename: "Like", username }],
                  }
                : p,
            );
            cache.writeQuery({
              query: GET_POSTS,
              data: { getPosts: newPosts },
            });
          },
        });
      }
    } catch (err) {
      console.log(err);
    }
  };

  const handleLogout = async () => {
    try {
      await AsyncStorage.clear();
      await client.clearStore();
      setIsLogin(false);
    } catch (err) {
      alert("Logout gagal");
    }
  };

  const posts = data?.getPosts || [];
  if (loading && posts.length === 0) {
    return (
      <View style={styles.center}>
        <Text style={styles.logo}>𝕏</Text>
        <ActivityIndicator color="#1d9bf0" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={{ color: "red" }}>{error.message}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.logo}>𝕏</Text>
        <TouchableOpacity onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={22} color="red" />
        </TouchableOpacity>
      </View>
      <View style={styles.createPost}>
        <Image
          source={{
            uri: imgUrl || "https://i.pravatar.cc/150?img=5",
          }}
          style={styles.avatar}
        />
        <TouchableOpacity
          onPress={() => navigation.navigate("CreatePost")}
          style={{ flex: 1 }}
        >
          <Text style={styles.placeholder}>What's happening?</Text>
        </TouchableOpacity>
      </View>
      <FlatList
        data={posts}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingBottom: 100 }}
        renderItem={({ item }) => {
          const isLiked = item.likes?.some((l) => l.username === username);
          return (
            <TouchableOpacity
              onPress={() =>
                navigation.navigate("PostDetail", {
                  id: item.id,
                  post: item,
                })
              }
              style={styles.post}
            >
              <Image
                source={{
                  uri: item.author?.imgUrl || "https://i.pravatar.cc/150?img=3",
                }}
                style={styles.avatarPost}
              />
              <View style={{ flex: 1 }}>
                <View style={styles.row}>
                  <Text style={styles.name}>{item.author?.username}</Text>
                  <Text style={styles.username}>@{item.author?.username}</Text>
                  <Text style={styles.time}>
                    · {formatTime(item.createdAt)}
                  </Text>
                </View>
                <Text style={styles.content}>{item.content}</Text>
                {item.tags?.length > 0 && (
                  <View style={styles.tagsContainer}>
                    {item.tags.map((tag, i) => (
                      <Text key={i} style={styles.tag}>
                        #{tag}
                      </Text>
                    ))}
                  </View>
                )}
                {item.imgUrl && (
                  <Image
                    source={{ uri: item.imgUrl }}
                    style={styles.postImage}
                  />
                )}
                <View style={styles.actions}>
                  <View style={styles.actionItem}>
                    <Ionicons
                      name="chatbubble-outline"
                      size={18}
                      color="#666"
                    />
                    <Text style={styles.actionText}>
                      {item.comments?.length || 0}
                    </Text>
                  </View>
                  <TouchableOpacity
                    onPress={() => handleLike(item.id, item.likes || [])}
                    style={styles.actionItem}
                  >
                    <Ionicons
                      name={isLiked ? "heart" : "heart-outline"}
                      size={18}
                      color={isLiked ? "red" : "#666"}
                    />
                    <Text style={styles.actionText}>
                      {item.likes?.length || 0}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </TouchableOpacity>
          );
        }}
      />

      <TouchableOpacity
        onPress={() => navigation.navigate("CreatePost")}
        style={styles.fab}
      >
        <Ionicons name="add" size={28} color="#fff" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  header: {
    paddingTop: 50,
    paddingBottom: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 0.5,
    borderBottomColor: "#222",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  logo: {
    color: "#fff",
    fontSize: 26,
    fontWeight: "bold",
    letterSpacing: 1,
  },
  createPost: {
    flexDirection: "row",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 0.5,
    borderBottomColor: "#222",
    alignItems: "center",
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    marginRight: 12,
  },
  placeholder: {
    color: "#666",
    fontSize: 15,
  },
  post: {
    flexDirection: "row",
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 0.5,
    borderBottomColor: "#222",
  },
  avatarPost: {
    width: 46,
    height: 46,
    borderRadius: 23,
    marginRight: 12,
  },
  row: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
  },
  name: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 15,
  },
  username: {
    color: "#666",
    marginLeft: 6,
    fontSize: 14,
  },
  time: {
    color: "#666",
    marginLeft: 6,
    fontSize: 13,
  },
  content: {
    color: "#fff",
    marginTop: 4,
    fontSize: 15,
    lineHeight: 20,
  },
  tagsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: 6,
  },
  tag: {
    color: "#1d9bf0",
    marginRight: 8,
    fontSize: 14,
  },
  postImage: {
    width: "100%",
    height: 220,
    borderRadius: 14,
    marginTop: 10,
  },
  actions: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 12,
    paddingRight: 40,
  },
  actionItem: {
    flexDirection: "row",
    alignItems: "center",
  },
  actionText: {
    color: "#666",
    marginLeft: 6,
    fontSize: 13,
  },
  fab: {
    position: "absolute",
    bottom: 20,
    right: 20,
    backgroundColor: "#1d9bf0",
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#1d9bf0",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 6,
  },
});
