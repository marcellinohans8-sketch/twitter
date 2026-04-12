import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { gql } from "@apollo/client";
import { useMutation } from "@apollo/client/react";
import AsyncStorage from "@react-native-async-storage/async-storage";

const LOGIN = gql`
  mutation Login($username: String, $password: String) {
    login(username: $username, password: $password) {
      access_token
      id
      username
      imgUrl
    }
  }
`;

export default function LoginScreen({ navigation, setIsLogin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [login] = useMutation(LOGIN);
  async function handleLogin() {
    try {
      if (!username || !password) {
        return alert("Username & password wajib diisi");
      }
      setIsSubmitting(true);
      const { data } = await login({
        variables: { username, password },
      });
      const token = data?.login?.access_token;
      const userId = data?.login?.id;
      const imgUrl = data?.login?.imgUrl;
      const usernameLogin = data?.login?.username;
      if (!token) throw new Error("Token tidak ditemukan");
      await AsyncStorage.setItem("access_token", token);
      await AsyncStorage.setItem("userId", userId);
      await AsyncStorage.setItem("imgUrl", imgUrl || "");
      await AsyncStorage.setItem("username", usernameLogin);
      setIsLogin(true);
    } catch (err) {
      alert(err.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isSubmitting) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingLogo}>𝕏</Text>
        <ActivityIndicator size="large" color="#fff" />
      </View>
    );
  }
  return (
    <View style={styles.container}>
      <Text style={styles.logo}>𝕏</Text>
      <Text style={styles.title}>Sign in to X</Text>
      <TextInput
        style={styles.input}
        placeholder="Username"
        placeholderTextColor="#666"
        value={username}
        onChangeText={setUsername}
      />

      <TextInput
        style={styles.input}
        placeholder="Password"
        placeholderTextColor="#666"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />

      <TouchableOpacity style={styles.button} onPress={handleLogin}>
        <Text style={styles.buttonText}>Sign in</Text>
      </TouchableOpacity>
      <View style={styles.footer}>
        <Text style={styles.footerText}>Don't have an account? </Text>
        <TouchableOpacity onPress={() => navigation.navigate("Register")}>
          <Text style={styles.link}>Sign up</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
    justifyContent: "center",
    padding: 30,
  },
  logo: {
    color: "#fff",
    fontSize: 40,
    textAlign: "center",
    marginBottom: 30,
  },
  title: {
    color: "#fff",
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 30,
  },
  input: {
    backgroundColor: "#111",
    color: "#fff",
    borderWidth: 1,
    borderColor: "#333",
    borderRadius: 8,
    padding: 15,
    marginBottom: 15,
  },
  button: {
    backgroundColor: "#1d9bf0",
    borderRadius: 25,
    padding: 15,
    alignItems: "center",
    marginTop: 10,
    marginBottom: 30,
  },
  buttonText: {
    color: "#fff",
    fontWeight: "bold",
  },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
  },
  footerText: {
    color: "#666",
  },
  link: {
    color: "#1d9bf0",
    fontWeight: "bold",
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
