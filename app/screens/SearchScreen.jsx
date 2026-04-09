import {
  View,
  Text,
  TextInput,
  FlatList,
  StyleSheet,
  Image,
} from "react-native";
import { useState } from "react";

const dummyUsers = [
  { id: "1", username: "hans123", name: "Hans Bungaran" },
  { id: "2", username: "joko", name: "Joko Widodo" },
  { id: "3", username: "andi", name: "Andi Saputra" },
  { id: "4", username: "budi", name: "Budi Santoso" },
];

export default function SearchScreen() {
  const [search, setSearch] = useState("");

  const filteredUsers = dummyUsers.filter((user) =>
    user.username.toLowerCase().includes(search.toLowerCase()),
  );

  function renderItem({ item }) {
    return (
      <View style={styles.card}>
        <Image
          source={{ uri: "https://i.pravatar.cc/150" }}
          style={styles.avatar}
        />

        <View>
          <Text style={styles.name}>{item.name}</Text>
          <Text style={styles.username}>@{item.username}</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* 🔥 SEARCH BAR */}
      <View style={styles.searchBox}>
        <TextInput
          placeholder="Search users"
          value={search}
          onChangeText={setSearch}
          style={styles.input}
        />
      </View>

      {/* 🔥 RESULT LIST */}
      <FlatList
        data={filteredUsers}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        ListEmptyComponent={
          <Text style={styles.empty}>User tidak ditemukan</Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    paddingTop: 50,
  },

  searchBox: {
    paddingHorizontal: 15,
    marginBottom: 10,
  },

  input: {
    backgroundColor: "#f1f1f1",
    borderRadius: 25,
    paddingHorizontal: 15,
    height: 40,
  },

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

  name: {
    fontWeight: "bold",
  },

  username: {
    color: "gray",
  },

  empty: {
    textAlign: "center",
    marginTop: 20,
    color: "gray",
  },
});
