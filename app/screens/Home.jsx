import {
  View,
  Text,
  FlatList,
  StyleSheet,
  Image,
  TouchableOpacity,
} from "react-native";

const dummyPosts = [
  {
    id: "1",
    username: "hans123",
    content: "Belajar React Native",
    time: "2h",
  },
  {
    id: "2",
    username: "joko",
    content: "UI nya udah mirip Twitter",
    time: "5h",
  },
  {
    id: "3",
    username: "andi",
    content: "GraphQL next step nih",
    time: "1d",
  },
];

export default function HomeScreen({ navigation }) {
  function renderItem({ item }) {
    return (
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={() => navigation.navigate("PostDetail", { post: item })}
      >
        <View style={styles.card}>
          <Image
            source={{ uri: "https://i.pravatar.cc/150" }}
            style={styles.avatar}
          />

          <View style={styles.contentContainer}>
            <View style={styles.headerRow}>
              {/* 🔥 CLICK USERNAME */}
              <TouchableOpacity
                onPress={() =>
                  navigation.navigate("ProfileDetail", {
                    user: item.username,
                  })
                }
              >
                <Text style={styles.username}>{item.username}</Text>
              </TouchableOpacity>

              <Text style={styles.time}> · {item.time}</Text>
            </View>

            <Text style={styles.content}>{item.content}</Text>

            <View style={styles.actions}>
              <Text style={styles.action}>💬</Text>
              <Text style={styles.action}>🔁</Text>
              <Text style={styles.action}>❤️</Text>
              <Text style={styles.action}>📤</Text>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <View style={styles.container}>
      {/* 🔥 HEADER */}
      <View style={styles.topBar}>
        <Text style={styles.title}>Home</Text>

        <View style={{ flexDirection: "row", gap: 15 }}>
          {/* 🔥 FIX NAVIGATION */}
          <TouchableOpacity onPress={() => navigation.navigate("SearchTab")}>
            <Text style={styles.icon}>🔍</Text>
          </TouchableOpacity>

          <Text style={styles.icon}>✨</Text>
        </View>
      </View>

      {/* 🔥 LIST */}
      <FlatList
        data={dummyPosts}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
      />

      {/* 🔥 FAB */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate("CreatePost")}
      >
        <Text style={styles.fabText}>＋</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },

  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 50,
    paddingHorizontal: 15,
    paddingBottom: 10,
    borderBottomWidth: 0.5,
    borderColor: "#ddd",
  },

  title: { fontSize: 20, fontWeight: "bold" },
  icon: { fontSize: 18 },

  card: {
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

  contentContainer: { flex: 1 },

  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 3,
  },

  username: { fontWeight: "bold", fontSize: 15 },
  time: { color: "#666", fontSize: 13 },

  content: {
    fontSize: 15,
    marginBottom: 10,
    lineHeight: 20,
  },

  actions: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingRight: 40,
  },

  action: {
    fontSize: 16,
    color: "#555",
  },

  fab: {
    position: "absolute",
    bottom: 20,
    right: 20,
    backgroundColor: "#1d9bf0",
    width: 55,
    height: 55,
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center",
    elevation: 5,
  },

  fabText: {
    color: "#fff",
    fontSize: 28,
    fontWeight: "bold",
  },
});
