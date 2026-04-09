import { useEffect } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { gql } from "@apollo/client";
import { useQuery } from "@apollo/client/react";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";

const GET_POSTS = gql`
  query GetPosts {
    getPosts {
      id
      content
      authorName
      createdAt
    }
  }
`;

export default function HomeScreen({ navigation }) {
  const { data, loading, error, refetch } = useQuery(GET_POSTS, {
    fetchPolicy: "network-only",
  });

  useEffect(() => {
    AsyncStorage.getItem("access_token").then((res) =>
      console.log("TOKEN:", res),
    );
  }, []);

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
        onRefresh={refetch}
        refreshing={loading}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <View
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

              <Text
                style={{
                  color: "#fff",
                  marginTop: 4,
                  fontSize: 15,
                  lineHeight: 20,
                }}
              >
                {item.content}
              </Text>
            </View>
          </View>
        )}
      />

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
