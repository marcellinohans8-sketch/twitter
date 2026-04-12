import {
  View,
  Text,
  StyleSheet,
  Image,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Modal,
  Alert,
} from "react-native";
import { gql } from "@apollo/client";
import { useQuery, useMutation } from "@apollo/client/react";
import { useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

const GET_USER = gql`
  query GetUser($id: ID!) {
    getUserById(id: $id) {
      id
      name
      username
      imgUrl
      followers {
        id
        username
        imgUrl
      }
      followings {
        id
        username
        imgUrl
      }
    }
  }
`;

const GET_POSTS_BY_USER = gql`
  query GetPostsByUser($userId: ID!) {
    getPostsByUser(userId: $userId) {
      id
      content
      imgUrl
      createdAt
    }
  }
`;

const FOLLOW_USER = gql`
  mutation FollowUser($followingId: ID!) {
    followUser(followingId: $followingId) {
      id
    }
  }
`;

const UNFOLLOW_USER = gql`
  mutation UnfollowUser($followingId: ID!) {
    unfollowUser(followingId: $followingId) {
      id
    }
  }
`;

export default function ProfileScreen({ route }) {
  const [myId, setMyId] = useState(null);
  const [showFollowModal, setShowFollowModal] = useState(false);
  const [followType, setFollowType] = useState("followers");
  const [selectedPost, setSelectedPost] = useState(null);
  const [followUser] = useMutation(FOLLOW_USER);
  const [unfollowUser] = useMutation(UNFOLLOW_USER);

  useEffect(() => {
    AsyncStorage.getItem("userId").then(setMyId);
  }, []);

  const profileId = route?.params?.id;
  const targetId = profileId || myId;
  const { data, loading, refetch } = useQuery(GET_USER, {
    variables: { id: targetId },
    skip: !targetId,
  });

  const { data: postData, loading: postLoading } = useQuery(GET_POSTS_BY_USER, {
    variables: { userId: targetId },
    skip: !targetId,
    fetchPolicy: "cache-and-network",
  });

  if (!targetId || loading || postLoading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.logo}>𝕏</Text>
        <ActivityIndicator size="small" color="#1d9bf0" />
      </View>
    );
  }

  const user = data?.getUserById;
  const isMe = String(user.id) === String(myId);
  const isFollowing =
    user.followers?.some((f) => String(f.id) === String(myId)) || false;
  const handleFollow = async () => {
    if (isFollowing) {
      Alert.alert("Unfollow", `Unfollow @${user.username}?`, [
        { text: "Cancel", style: "cancel" },
        {
          text: "Unfollow",
          style: "destructive",
          onPress: async () => {
            await unfollowUser({
              variables: { followingId: user.id },
            });
            refetch();
          },
        },
      ]);
    } else {
      await followUser({
        variables: { followingId: user.id },
      });
      refetch();
    }
  };

  const followList =
    followType === "followers" ? user.followers : user.followings;
  return (
    <View style={styles.container}>
      <FlatList
        data={postData?.getPostsByUser || []}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={
          <View>
            <View style={styles.cover} />
            <Image source={{ uri: user.imgUrl }} style={styles.avatar} />
            {!isMe && (
              <TouchableOpacity
                style={[styles.followBtn, isFollowing && styles.unfollowBtn]}
                onPress={handleFollow}
              >
                <Text
                  style={[styles.followText, isFollowing && { color: "#fff" }]}
                >
                  {isFollowing ? "Following" : "Follow"}
                </Text>
              </TouchableOpacity>
            )}
            <View style={styles.info}>
              <Text style={styles.name}>{user.name}</Text>
              <Text style={styles.username}>@{user.username}</Text>
              <View style={styles.statsContainer}>
                <TouchableOpacity
                  style={styles.statBox}
                  onPress={() => {
                    setFollowType("followings");
                    setShowFollowModal(true);
                  }}
                >
                  <Text style={styles.statNumber}>
                    {user.followings.length}
                  </Text>
                  <Text style={styles.statLabel}>Following</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.statBox}
                  onPress={() => {
                    setFollowType("followers");
                    setShowFollowModal(true);
                  }}
                >
                  <Text style={styles.statNumber}>{user.followers.length}</Text>
                  <Text style={styles.statLabel}>Followers</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        }
        renderItem={({ item }) => (
          <TouchableOpacity onPress={() => setSelectedPost(item)}>
            <View style={styles.postCard}>
              {item.imgUrl && (
                <Image source={{ uri: item.imgUrl }} style={styles.postImage} />
              )}
              <Text style={styles.postContent}>{item.content}</Text>
            </View>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <Text style={styles.empty}>Belum ada postingan</Text>
        }
      />

      <Modal visible={showFollowModal} animationType="slide">
        <View style={styles.modal}>
          <Text style={styles.modalTitle}>{followType}</Text>

          <FlatList
            data={followList}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => {
              const isMySelf = String(item.id) === String(myId);

              const isAlreadyFollowing = user.followings?.some(
                (f) => String(f.id) === String(item.id),
              );

              return (
                <View style={styles.cardUser}>
                  <Image
                    source={{
                      uri: item.imgUrl || "https://i.pravatar.cc/150",
                    }}
                    style={styles.avatarModern}
                  />

                  <View style={{ flex: 1 }}>
                    <Text style={styles.usernameModern}>{item.username}</Text>
                    <Text style={styles.subModern}>@{item.username}</Text>
                  </View>

                  {!isMySelf && (
                    <TouchableOpacity
                      style={[
                        styles.btnModern,
                        isAlreadyFollowing && styles.btnFollowing,
                      ]}
                      onPress={async () => {
                        if (isAlreadyFollowing) {
                          Alert.alert(
                            "Unfollow",
                            `Unfollow @${item.username}?`,
                            [
                              {
                                text: "Cancel",
                                style: "cancel",
                              },
                              {
                                text: "Unfollow",
                                style: "destructive",
                                onPress: async () => {
                                  await unfollowUser({
                                    variables: {
                                      followingId: item.id,
                                    },
                                  });
                                  refetch();
                                },
                              },
                            ],
                          );
                        } else {
                          await followUser({
                            variables: {
                              followingId: item.id,
                            },
                          });
                          refetch();
                        }
                      }}
                    >
                      <Text style={styles.btnText}>
                        {isAlreadyFollowing ? "Following" : "Follow"}
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>
              );
            }}
          />
          <TouchableOpacity onPress={() => setShowFollowModal(false)}>
            <Text style={styles.close}>Close</Text>
          </TouchableOpacity>
        </View>
      </Modal>

      <Modal visible={!!selectedPost} animationType="slide">
        <View style={styles.modal}>
          {selectedPost?.imgUrl && (
            <Image
              source={{ uri: selectedPost.imgUrl }}
              style={styles.postImage}
            />
          )}
          <Text style={styles.postContent}>{selectedPost?.content}</Text>
          <TouchableOpacity onPress={() => setSelectedPost(null)}>
            <Text style={styles.close}>Close</Text>
          </TouchableOpacity>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: "#000",
    justifyContent: "center",
    alignItems: "center",
  },
  logo: {
    color: "#fff",
    fontSize: 42,
    fontWeight: "bold",
    marginBottom: 12,
  },
  cover: {
    height: 140,
    backgroundColor: "#1a1a1a",
  },
  avatar: {
    width: 90,
    height: 90,
    borderRadius: 50,
    position: "absolute",
    top: 95,
    left: 15,
    borderWidth: 4,
    borderColor: "#000",
  },
  followBtn: {
    position: "absolute",
    right: 15,
    top: 150,
    backgroundColor: "#fff",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  unfollowBtn: {
    backgroundColor: "#000",
    borderWidth: 1,
    borderColor: "#555",
  },
  followText: {
    color: "#000",
    fontWeight: "bold",
  },
  info: {
    marginTop: 60,
    padding: 15,
  },
  name: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "bold",
  },
  username: {
    color: "#888",
    marginTop: 2,
  },
  statsContainer: {
    flexDirection: "row",
    marginTop: 15,
    gap: 10,
  },
  statBox: {
    flex: 1,
    backgroundColor: "#111",
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#222",
  },
  statNumber: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  statLabel: {
    color: "#888",
    fontSize: 12,
    marginTop: 3,
  },
  postCard: {
    padding: 15,
    borderBottomWidth: 0.5,
    borderColor: "#222",
  },
  postImage: {
    width: "100%",
    height: 200,
    borderRadius: 10,
    marginBottom: 10,
  },
  postContent: {
    color: "#fff",
    fontSize: 15,
  },
  empty: {
    textAlign: "center",
    marginTop: 20,
    color: "#666",
  },
  modal: {
    flex: 1,
    backgroundColor: "#000",
    padding: 20,
  },
  modalTitle: {
    color: "#fff",
    fontSize: 20,
    marginBottom: 10,
    fontWeight: "bold",
  },
  cardUser: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#111",
    padding: 12,
    borderRadius: 12,
    marginBottom: 10,
  },
  avatarModern: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: 12,
  },
  usernameModern: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  subModern: {
    color: "#888",
    fontSize: 12,
  },
  btnModern: {
    backgroundColor: "#1d9bf0",
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
  },
  btnFollowing: {
    backgroundColor: "#333",
  },
  btnText: {
    color: "#fff",
    fontWeight: "bold",
  },
  close: {
    color: "red",
    textAlign: "center",
    marginTop: 20,
  },
});
