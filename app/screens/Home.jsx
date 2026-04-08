import { View, Text, FlatList, StyleSheet, Image } from "react-native";

const dummyPosts = [
  {
    id: "1",
    username: "hans123",
    content: "Belajar React Native ",
    time: "2h",
  },
  {
    id: "2",
    username: "joko",
    content: "UI nya udah mirip Twitter ",
    time: "5h",
  },
  {
    id: "3",
    username: "andi",
    content: "GraphQL next step nih ",
    time: "1d",
  },
];

export default function HomeScreen() {
  function renderItem({ item }) {
    return (
      <View style={styles.card}>
        <Image
          source={{ uri: "https://i.pravatar.cc/150" }}
          style={styles.avatar}
        />

        <View style={{ flex: 1 }}>
          <View style={styles.header}>
            <Text style={styles.username}>{item.username}</Text>
            <Text style={styles.time}> · {item.time}</Text>
          </View>

          <Text style={styles.content}>{item.content}</Text>

          <View style={styles.actions}>
            <Text>💬</Text>
            <Text>🔁</Text>
            <Text>❤️</Text>
          </View>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Home</Text>

      <FlatList
        data={dummyPosts}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    paddingTop: 40,
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    paddingHorizontal: 15,
    marginBottom: 10,
  },
  card: {
    flexDirection: "row",
    padding: 15,
    borderBottomWidth: 1,
    borderColor: "#eee",
  },
  avatar: {
    width: 45,
    height: 45,
    borderRadius: 50,
    marginRight: 10,
  },
  header: {
    flexDirection: "row",
    marginBottom: 5,
  },
  username: {
    fontWeight: "bold",
  },
  time: {
    color: "gray",
  },
  content: {
    marginBottom: 10,
  },
  actions: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "60%",
  },
});
