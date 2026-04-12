import {
  View,
  Text,
  TextInput,
  FlatList,
  StyleSheet,
  Image,
  ActivityIndicator,
  TouchableOpacity,
  Keyboard,
} from "react-native";
import { useState, useEffect } from "react";
import { gql } from "@apollo/client";
import { useQuery } from "@apollo/client/react";
import AsyncStorage from "@react-native-async-storage/async-storage";

const SEARCH_USERS = gql`
  query SearchUsers($keyword: String!) {
    searchUsers(keyword: $keyword) {
      id
      name
      username
      imgUrl
    }
  }
`;

export default function SearchScreen({ navigation }) {
  const [search, setSearch] = useState("");
  const [debounced, setDebounced] = useState("");
  const [history, setHistory] = useState([]);
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebounced(search);
    }, 400);
    return () => clearTimeout(timer);
  }, [search]);
  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    const data = await AsyncStorage.getItem("search_history");
    if (data) setHistory(JSON.parse(data));
  };
  const saveHistory = async (user) => {
    let newHistory = [user, ...history.filter((h) => h.id !== user.id)];
    if (newHistory.length > 5) newHistory = newHistory.slice(0, 5);
    setHistory(newHistory);
    await AsyncStorage.setItem("search_history", JSON.stringify(newHistory));
  };

  const { data, loading, error } = useQuery(SEARCH_USERS, {
    variables: { keyword: debounced || "" },
  });
  function handlePress(item) {
    Keyboard.dismiss();
    setSearch("");
    saveHistory(item);
    navigation.getParent()?.navigate("Profile", { id: item.id });
  }

  function renderUser({ item }) {
    return (
      <TouchableOpacity style={styles.card} onPress={() => handlePress(item)}>
        <Image
          source={{
            uri: item.imgUrl || "https://i.pravatar.cc/150?img=12",
          }}
          style={styles.avatar}
        />
        <View>
          <Text style={styles.name}>{item.name}</Text>
          <Text style={styles.username}>@{item.username}</Text>
        </View>
      </TouchableOpacity>
    );
  }

  function renderHistory({ item }) {
    return (
      <TouchableOpacity
        style={styles.card}
        onPress={() => setSearch(item.username)}
      >
        <Image source={{ uri: item.imgUrl }} style={styles.avatar} />
        <View>
          <Text style={styles.name}>{item.name}</Text>
          <Text style={styles.username}>@{item.username}</Text>
        </View>
      </TouchableOpacity>
    );
  }
  const showHistory = search.length === 0 && history.length > 0;
  return (
    <View style={styles.container}>
      <View style={styles.searchBox}>
        <TextInput
          placeholder="Search users..."
          placeholderTextColor="#666"
          value={search}
          onChangeText={setSearch}
          style={styles.input}
        />
      </View>
      {showHistory && (
        <>
          <Text style={styles.sectionTitle}>Recent Searches</Text>
          <FlatList
            data={history}
            keyExtractor={(item) => item.id}
            renderItem={renderHistory}
          />
        </>
      )}
      <Text style={styles.sectionTitle}>
        {search ? "Search Result" : "Suggested Users"}
      </Text>
      {loading && (
        <ActivityIndicator color="#1d9bf0" style={{ marginTop: 10 }} />
      )}
      {error && <Text style={{ color: "red" }}>{error.message}</Text>}
      <FlatList
        data={data?.searchUsers || []}
        keyExtractor={(item) => item.id}
        renderItem={renderUser}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: 100 }}
        ListEmptyComponent={
          !loading && <Text style={styles.empty}>User tidak ditemukan</Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
    paddingTop: 50,
  },
  searchBox: {
    paddingHorizontal: 15,
    marginBottom: 10,
  },
  input: {
    backgroundColor: "#111",
    color: "#fff",
    borderRadius: 25,
    paddingHorizontal: 15,
    height: 42,
    borderWidth: 1,
    borderColor: "#222",
  },
  sectionTitle: {
    color: "#888",
    marginLeft: 15,
    marginTop: 10,
    marginBottom: 5,
    fontSize: 12,
  },
  card: {
    flexDirection: "row",
    padding: 15,
    borderBottomWidth: 0.5,
    borderColor: "#222",
    alignItems: "center",
  },
  avatar: {
    width: 45,
    height: 45,
    borderRadius: 50,
    marginRight: 10,
  },
  name: {
    color: "#fff",
    fontWeight: "bold",
  },
  username: {
    color: "#666",
  },
  empty: {
    textAlign: "center",
    marginTop: 20,
    color: "#666",
  },
});
