import { useEffect } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { gql } from "@apollo/client";
import { useQuery, useMutation } from "@apollo/client/react";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";

const GET_POSTS = gql`
  query GetPosts {
    getPosts {
      id
      content
      authorName
      createdAt
      likes {
        username
      }
      comments {
        content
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

export default function HomeScreen({ navigation }) {
  const { data, loading, error } = useQuery(GET_POSTS, {
    fetchPolicy: "cache-and-network",
  });

  const [likePost] = useMutation(LIKE_POST);

  const handleLike = async (id) => {
    try {
      await likePost({
        variables: { postId: id },

        optimisticResponse: {
          likePost: {
            __typename: "Likes",
            username: "You",
          },
        },

        update: (cache, { data: { likePost } }) => {
          const existing = cache.readQuery({ query: GET_POSTS });

          const newPosts = existing.getPosts.map((p) => {
            if (p.id === id) {
              return {
                ...p,
                likes: [...p.likes, likePost],
              };
            }
            return p;
          });

          cache.writeQuery({
            query: GET_POSTS,
            data: { getPosts: newPosts },
          });
        },
      });
    } catch (err) {
      if (err.message !== "Already liked") {
        alert(err.message);
      }
    }
  };

  if (loading) {
    return (
      <View
        style={{ flex: 1, backgroundColor: "#000", justifyContent: "center" }}
      >
        <ActivityIndicator size="large" color="#1d9bf0" />
      </View>
    );
  }

  if (error) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: "#000",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <Text style={{ color: "red" }}>{error.message}</Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: "#000" }}>
      <View
        style={{
          paddingTop: 50,
          paddingBottom: 10,
          borderBottomWidth: 0.5,
          borderBottomColor: "#222",
          alignItems: "center",
        }}
      >
        <Text style={{ color: "#fff", fontSize: 18, fontWeight: "bold" }}>
          Home
        </Text>
      </View>

      <FlatList
        data={data.getPosts}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => {
          const isLiked = item.likes.some((l) => l.username === "You");

          return (
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => navigation.navigate("PostDetail", { id: item.id })}
              style={{
                flexDirection: "row",
                padding: 12,
                borderBottomWidth: 0.5,
                borderBottomColor: "#222",
              }}
            >
              <View
                style={{
                  width: 45,
                  height: 45,
                  borderRadius: 25,
                  backgroundColor: "#333",
                  marginRight: 10,
                }}
              />

              <View style={{ flex: 1 }}>
                <View style={{ flexDirection: "row", alignItems: "center" }}>
                  <Text style={{ color: "#fff", fontWeight: "bold" }}>
                    {item.authorName}
                  </Text>

                  <Text style={{ color: "#666", marginLeft: 6 }}>
                    @{item.authorName}
                  </Text>

                  <Text style={{ color: "#666", marginLeft: 6 }}>
                    · {new Date(item.createdAt).toLocaleDateString()}
                  </Text>
                </View>

                <Text style={{ color: "#fff", marginTop: 4 }}>
                  {item.content}
                </Text>

                <View
                  style={{
                    flexDirection: "row",
                    marginTop: 10,
                    width: "60%",
                    justifyContent: "space-between",
                  }}
                >
                  <TouchableOpacity
                    onPress={(e) => {
                      e.stopPropagation();
                      navigation.navigate("PostDetail", { id: item.id });
                    }}
                    style={{ flexDirection: "row", alignItems: "center" }}
                  >
                    <Ionicons
                      name="chatbubble-outline"
                      size={18}
                      color="#666"
                    />
                    <Text style={{ color: "#666", marginLeft: 5 }}>
                      {item.comments.length}
                    </Text>
                  </TouchableOpacity>

                  {/* LIKE */}
                  <TouchableOpacity
                    onPress={(e) => {
                      e.stopPropagation();
                      handleLike(item.id);
                    }}
                    style={{ flexDirection: "row", alignItems: "center" }}
                  >
                    <Ionicons
                      name={isLiked ? "heart" : "heart-outline"}
                      size={18}
                      color={isLiked ? "red" : "#666"}
                    />
                    <Text style={{ color: "#666", marginLeft: 5 }}>
                      {item.likes.length}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </TouchableOpacity>
          );
        }}
      />

      {/* FLOAT */}
      <TouchableOpacity
        onPress={() => navigation.navigate("CreatePost")}
        style={{
          position: "absolute",
          bottom: 25,
          right: 20,
          backgroundColor: "#1d9bf0",
          width: 55,
          height: 55,
          borderRadius: 30,
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <Ionicons name="create-outline" size={24} color="#fff" />
      </TouchableOpacity>
    </View>
  );
}
