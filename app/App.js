import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";
import { ApolloProvider } from "@apollo/client/react";
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import HomeScreen from "./screens/Home";
import SearchScreen from "./screens/SearchScreen";
import ProfileScreen from "./screens/ProfileScreen";
import PostDetail from "./screens/PostDetailScreen";
import CreatePost from "./screens/CreatePostScreen";
import LoginScreen from "./screens/LoginScreen";
import RegisterScreen from "./screens/RegisterScreen";
import client from "./config/apollo";

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();
function MainTabs({ setIsLogin }) {
  const insets = useSafeAreaInsets();
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarShowLabel: false,
        tabBarActiveTintColor: "#1d9bf0",
        tabBarInactiveTintColor: "#888",
        tabBarStyle: {
          backgroundColor: "#000",
          borderTopWidth: 0.5,
          borderTopColor: "#222",
          height: 60 + insets.bottom,
          paddingBottom: insets.bottom,
          paddingTop: 6,
        },
        tabBarIcon: ({ color }) => {
          let iconName;
          if (route.name === "HomeTab") iconName = "home";
          else if (route.name === "SearchTab") iconName = "search";
          else if (route.name === "ProfileTab") iconName = "person";
          return <Ionicons name={iconName} size={24} color={color} />;
        },
      })}
    >
      <Tab.Screen name="HomeTab">
        {(props) => <HomeScreen {...props} setIsLogin={setIsLogin} />}
      </Tab.Screen>
      <Tab.Screen name="SearchTab" component={SearchScreen} />
      <Tab.Screen name="ProfileTab" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

export default function App() {
  const [loading, setLoading] = useState(true);
  const [isLogin, setIsLogin] = useState(false);
  useEffect(() => {
    const init = async () => {
      await AsyncStorage.removeItem("access_token");
      setIsLogin(false);
      setLoading(false);
    };
    init();
  }, []);

  if (loading) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: "#000",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <Ionicons name="logo-twitter" size={40} color="#fff" />
        <ActivityIndicator color="#1d9bf0" style={{ marginTop: 10 }} />
      </View>
    );
  }

  return (
    <ApolloProvider client={client}>
      <SafeAreaProvider>
        <NavigationContainer>
          <Stack.Navigator screenOptions={{ headerShown: false }}>
            {!isLogin ? (
              <>
                <Stack.Screen name="Login">
                  {(props) => (
                    <LoginScreen {...props} setIsLogin={setIsLogin} />
                  )}
                </Stack.Screen>
                <Stack.Screen name="Register" component={RegisterScreen} />
              </>
            ) : (
              <>
                <Stack.Screen name="Main">
                  {(props) => <MainTabs {...props} setIsLogin={setIsLogin} />}
                </Stack.Screen>
                <Stack.Screen name="PostDetail" component={PostDetail} />
                <Stack.Screen name="CreatePost" component={CreatePost} />
                <Stack.Screen
                  name="Profile"
                  component={ProfileScreen}
                  options={{
                    headerShown: true,
                    headerTitle: "",
                    headerTintColor: "#1d9bf0",
                    headerStyle: { backgroundColor: "#000" },
                  }}
                />
              </>
            )}
          </Stack.Navigator>
        </NavigationContainer>
      </SafeAreaProvider>
    </ApolloProvider>
  );
}
