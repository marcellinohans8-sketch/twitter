# X Clone Mobile App

Aplikasi media sosial client-server bergaya X/Twitter. Project ini terdiri dari aplikasi mobile React Native Expo sebagai client dan GraphQL API sebagai server. User dapat register, login, membuat post, melihat timeline, memberi komentar, memberi like, mencari user, follow/unfollow user, serta melihat detail profile beserta followers dan followings.

## Tech Stack

### Mobile App

- React Native
- Expo
- React Navigation
- Apollo Client
- GraphQL
- AsyncStorage
- Expo Secure Store
- Day.js
- Ionicons

### Server

- Node.js
- Apollo Server
- GraphQL
- MongoDB native driver
- Redis / ioredis
- JSON Web Token
- bcryptjs
- dotenv

## Struktur Folder

```txt
.
|-- app/                    # Aplikasi mobile React Native Expo
|   |-- assets/             # Icon, splash screen, favicon
|   |-- config/             # Konfigurasi Apollo Client
|   |-- context/            # Context React
|   |-- screens/            # Halaman aplikasi
|   |-- App.js              # Root navigation dan ApolloProvider
|   |-- app.json            # Konfigurasi Expo
|   `-- package.json
|
|-- server/                 # GraphQL API server
|   |-- config/             # Koneksi MongoDB dan Redis
|   |-- helpers/            # Helper JWT dan bcrypt
|   |-- model/              # Query MongoDB dan business logic
|   |-- schemas/            # TypeDefs dan resolvers GraphQL
|   |-- index.js            # Entry point Apollo Server
|   `-- package.json
|
|-- journey.md
`-- README.md
```

## Fitur

- Register user baru dengan validasi name, username, email, dan password.
- Login menggunakan username dan password.
- Autentikasi menggunakan JWT Bearer Token.
- Membuat post dengan content, tags, dan image URL.
- Menampilkan timeline post terbaru.
- Menampilkan detail post.
- Menambahkan komentar pada post.
- Memberi like pada post.
- Menampilkan jumlah komentar dan like pada setiap post.
- Search user berdasarkan name atau username.
- Follow dan unfollow user.
- Menampilkan followers dan followings pada profile user.
- Menampilkan daftar post milik user tertentu.
- Cache data posts menggunakan Redis.

## Prasyarat

Pastikan sudah menginstall:

- Node.js
- npm
- Expo Go di perangkat mobile, atau Android/iOS simulator
- MongoDB database
- Redis server

## Environment Variables Server

Buat file `.env` di folder `server/`.

```env
PORT=3000
MONGO_URI=mongodb+srv://username:password@cluster-url/database
JWT_SECRET=your_jwt_secret
REDIS_HOST=your_redis_host
REDIS_PORT=your_redis_port
REDIS_PASSWORD=your_redis_password
```

Catatan:

- Database yang digunakan di kode adalah `gc01`.
- Jika memakai MongoDB lokal, contoh `MONGO_URI`:

```env
MONGO_URI=mongodb://127.0.0.1:27017
```

## Instalasi dan Menjalankan Project

Clone repository, lalu install dependency untuk server dan app.

```bash
git clone <repository-url>
cd twitter
```

### Menjalankan Server

```bash
cd server
npm install
node index.js
```

Jika berhasil, server akan berjalan di:

```txt
http://localhost:3000/
```

GraphQL Playground / Apollo Sandbox dapat digunakan melalui URL server tersebut.

### Menjalankan Mobile App

Buka terminal baru dari root project.

```bash
cd app
npm install
npm start
```

Lalu pilih target:

- Scan QR code dengan Expo Go.
- Tekan `a` untuk Android emulator.
- Tekan `i` untuk iOS simulator.
- Jalankan `npm run web` untuk versi web Expo.

## Konfigurasi API Client

Apollo Client dikonfigurasi di:

```txt
app/config/apollo.js
```

Saat ini client mengarah ke:

```js
uri: "https://marcellino10.online/";
```

Untuk development lokal, ubah `uri` sesuai environment:

```js
uri: "http://localhost:3000/";
```

Jika menjalankan di device fisik, gunakan IP lokal komputer, misalnya:

```js
uri: "http://192.168.1.10:3000/";
```

Apollo Client otomatis membaca `access_token` dari AsyncStorage dan mengirimkannya sebagai header:

```txt
Authorization: Bearer <access_token>
```

## GraphQL API

Sebagian besar query dan mutation membutuhkan autentikasi. Setelah login, kirim token melalui header:

```json
{
  "Authorization": "Bearer <access_token>"
}
```

### User

#### Register

```graphql
mutation AddUser(
  $name: String
  $username: String
  $email: String
  $password: String
) {
  addUser(
    name: $name
    username: $username
    email: $email
    password: $password
  ) {
    id
    name
    username
    email
    imgUrl
  }
}
```

#### Login

```graphql
mutation Login($username: String, $password: String) {
  login(username: $username, password: $password) {
    access_token
    id
    username
    imgUrl
  }
}
```

#### Search Users

```graphql
query SearchUsers($keyword: String!) {
  searchUsers(keyword: $keyword) {
    id
    name
    username
    email
    imgUrl
  }
}
```

#### Get User Detail

```graphql
query GetUserById($id: ID!) {
  getUserById(id: $id) {
    id
    name
    username
    email
    imgUrl
    followers {
      id
      name
      username
      imgUrl
    }
    followings {
      id
      name
      username
      imgUrl
    }
  }
}
```

### Post

#### Get Posts

```graphql
query GetPosts {
  getPosts {
    id
    content
    tags
    imgUrl
    authorId
    author {
      id
      username
      imgUrl
    }
    comments {
      content
      username
      imgUrl
      createdAt
    }
    likes {
      username
      createdAt
      updatedAt
    }
    createdAt
    updatedAt
  }
}
```

#### Get Post Detail

```graphql
query GetPostById($id: ID!) {
  getPostById(id: $id) {
    id
    content
    tags
    imgUrl
    authorName
    author {
      id
      username
      imgUrl
    }
    comments {
      content
      username
      imgUrl
      createdAt
    }
    likes {
      username
    }
    createdAt
    updatedAt
  }
}
```

#### Create Post

```graphql
mutation AddPost($content: String, $tags: [String], $imgUrl: String) {
  addPost(content: $content, tags: $tags, imgUrl: $imgUrl) {
    id
    content
    tags
    imgUrl
    authorId
    authorName
    createdAt
  }
}
```

#### Comment Post

```graphql
mutation CommentPost($postId: ID!, $content: String!) {
  commentPost(postId: $postId, content: $content) {
    content
    username
    imgUrl
    createdAt
    updatedAt
  }
}
```

#### Like Post

```graphql
mutation LikePost($postId: ID!) {
  likePost(postId: $postId) {
    username
    createdAt
    updatedAt
  }
}
```

#### Get Posts By User

```graphql
query GetPostsByUser($userId: ID!) {
  getPostsByUser(userId: $userId) {
    id
    content
    imgUrl
    createdAt
  }
}
```

#### Get Following Posts

```graphql
query GetFollowingPosts {
  getFollowingPosts {
    id
    content
    tags
    imgUrl
    authorId
    authorName
    author {
      id
      username
      imgUrl
    }
    likes {
      username
    }
    createdAt
    updatedAt
  }
}
```

### Follow

#### Follow User

```graphql
mutation FollowUser($followingId: ID!) {
  followUser(followingId: $followingId) {
    id
    followerId
    followingId
    createdAt
    updatedAt
  }
}
```

#### Unfollow User

```graphql
mutation UnfollowUser($followingId: ID!) {
  unfollowUser(followingId: $followingId) {
    followerId
    followingId
  }
}
```

## Database Collections

### users

```js
{
  _id: ObjectId,
  name: String,
  username: String,
  email: String,
  password: String,
  imgUrl: String
}
```

### posts

```js
{
  _id: ObjectId,
  content: String,
  tags: [String],
  imgUrl: String,
  authorId: ObjectId,
  comments: [
    {
      content: String,
      userId: ObjectId,
      username: String,
      imgUrl: String,
      createdAt: Date,
      updatedAt: Date
    }
  ],
  likes: [
    {
      userId: ObjectId,
      createdAt: Date,
      updatedAt: Date
    }
  ],
  createdAt: Date,
  updatedAt: Date
}
```

### follows

```js
{
  _id: ObjectId,
  followerId: ObjectId,
  followingId: ObjectId,
  createdAt: Date,
  updatedAt: Date
}
```

## Validasi

### Register

- `name` wajib diisi.
- `username` wajib diisi dan harus unik.
- `email` wajib diisi, harus memiliki format email sederhana, dan harus unik.
- `password` wajib diisi dan minimal 5 karakter.
- Password disimpan dalam bentuk hash menggunakan bcrypt.

### Login

- `username` wajib diisi.
- `password` wajib diisi.
- Kombinasi username/password harus valid.

### Post

- `content` wajib diisi.
- `authorId` diambil dari token user yang sedang login.
- `tags` default menjadi array kosong.
- `imgUrl` default menjadi string kosong.

### Like

- User tidak dapat memberi like pada post yang sama lebih dari sekali.

### Follow

- User yang di-follow harus terdaftar.
- User tidak dapat follow user yang sama lebih dari sekali.

## Cache

Server menggunakan Redis untuk cache query `getPosts`.

Alur cache:

1. Saat `getPosts` dipanggil, server mengecek key `posts` di Redis.
2. Jika cache tersedia, data dikembalikan dari Redis.
3. Jika cache tidak tersedia, data diambil dari MongoDB lalu disimpan ke Redis.
4. Cache `posts` dihapus saat ada post baru, komentar baru, atau like baru.

## Navigation App

Halaman utama aplikasi:

- `LoginScreen` untuk login.
- `RegisterScreen` untuk register.
- `Home` untuk timeline post.
- `CreatePostScreen` untuk membuat post.
- `PostDetailScreen` untuk detail post dan komentar.
- `SearchScreen` untuk pencarian user.
- `ProfileScreen` untuk profile, followers, followings, follow/unfollow, dan post user.

Setelah login, aplikasi menampilkan bottom tab:

- Home
- Search
- Profile

## Scripts

### App

```bash
npm start
npm run android
npm run ios
npm run web
```

### Server

Server belum memiliki script `start` di `package.json`, jadi jalankan dengan:

```bash
node index.js
```

Opsional, tambahkan script berikut pada `server/package.json`:

```json
{
  "scripts": {
    "start": "node index.js"
  }
}
```

## Deployment

Server dapat dideploy ke layanan Node.js hosting seperti Railway, Render, Fly.io, atau VPS. Pastikan environment variables berikut sudah terpasang di platform deployment:

- `MONGO_URI`
- `JWT_SECRET`
- `REDIS_HOST`
- `REDIS_PORT`
- `REDIS_PASSWORD`
- `PORT`

Mobile app menggunakan konfigurasi Expo di `app/app.json` dan sudah memiliki konfigurasi EAS project.

## Catatan Pengembangan

- Semua query/mutation yang berhubungan dengan data user, post, follow, comment, dan like membutuhkan token, kecuali `addUser` dan `login`.
- Header token harus menggunakan format `Bearer <token>`.
- App menyimpan `access_token`, `userId`, `username`, dan `imgUrl` di AsyncStorage setelah login.
- File `app/App.js` saat ini menghapus `access_token` pada saat aplikasi pertama kali dibuka, sehingga session login tidak dipertahankan setelah reload aplikasi.
- Di client terdapat mutation `unlikePost`, tetapi schema server saat ini belum menyediakan mutation tersebut. Fitur unlike perlu ditambahkan di server jika ingin tombol like dapat berfungsi sebagai toggle penuh.

## Author

Project aplikasi media sosial client-server untuk pembelajaran fullstack mobile dengan React Native, GraphQL, MongoDB, dan Redis.
