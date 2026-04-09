import { View, Text, StyleSheet, Image, FlatList } from "react-native";

const dummyUser = {
  id: "1",
  name: "Hans Bungaran",
  username: "hans123",
  bio: "React Native Enthusiast 🚀",
  followers: 120,
  following: 80,
};

const dummyPosts = [
  { id: "1", content: "Post pertama!" },
  { id: "2", content: "Belajar GraphQL 🔥" },
];

export default function ProfileScreen() {
  function renderItem({ item }) {
    return (
      <View style={styles.postCard}>
        <Text>{item.content}</Text>
      </View>
    );
  }

  return (
    <FlatList
      ListHeaderComponent={
        <>
          {/* 🔥 PROFILE HEADER */}
          <View style={styles.header}>
            <Image
              source={{ uri: "https://i.pravatar.cc/150" }}
              style={styles.avatar}
            />

            <Text style={styles.name}>{dummyUser.name}</Text>
            <Text style={styles.username}>@{dummyUser.username}</Text>
            <Text style={styles.bio}>{dummyUser.bio}</Text>

            {/* 🔥 FOLLOW INFO */}
            <View style={styles.followRow}>
              <Text>
                <Text style={styles.bold}>{dummyUser.following}</Text> Following
              </Text>
              <Text>
                <Text style={styles.bold}>{dummyUser.followers}</Text> Followers
              </Text>
            </View>
          </View>
        </>
      }
      data={dummyPosts}
      keyExtractor={(item) => item.id}
      renderItem={renderItem}
    />
  );
}

const styles = StyleSheet.create({
  header: {
    padding: 20,
    borderBottomWidth: 0.5,
    borderColor: "#ddd",
  },

  avatar: {
    width: 80,
    height: 80,
    borderRadius: 50,
    marginBottom: 10,
  },

  name: {
    fontSize: 18,
    fontWeight: "bold",
  },

  username: {
    color: "gray",
    marginBottom: 5,
  },

  bio: {
    marginBottom: 10,
  },

  followRow: {
    flexDirection: "row",
    gap: 15,
  },

  bold: {
    fontWeight: "bold",
  },

  postCard: {
    padding: 15,
    borderBottomWidth: 0.5,
    borderColor: "#eee",
  },
});
