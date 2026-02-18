import { initializeApp } from "firebase/app";
import { getAuth, signInWithEmailAndPassword } from "firebase/auth";
import {
  addDoc,
  collection,
  doc,
  getDoc,
  getFirestore,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";

const requiredEnv = [
  "NEXT_PUBLIC_FIREBASE_API_KEY",
  "NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN",
  "NEXT_PUBLIC_FIREBASE_PROJECT_ID",
  "NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET",
  "NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID",
  "NEXT_PUBLIC_FIREBASE_APP_ID",
  "SEED_EMAIL",
  "SEED_PASSWORD",
];

const missing = requiredEnv.filter((key) => !process.env[key]);
if (missing.length > 0) {
  console.error(`Missing required env: ${missing.join(", ")}`);
  process.exit(1);
}

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

const region = process.env.SEED_REGION || "서울 마포구";

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

await signInWithEmailAndPassword(auth, process.env.SEED_EMAIL, process.env.SEED_PASSWORD);

if (!auth.currentUser) {
  console.error("Seed auth failed: currentUser is null");
  process.exit(1);
}

const user = auth.currentUser;
const userRef = doc(db, "users", user.uid);
const existingUser = await getDoc(userRef);

const nickname =
  existingUser.exists() && typeof existingUser.data().nickname === "string"
    ? existingUser.data().nickname
    : `seed-${user.uid.slice(0, 6)}`;

await setDoc(
  userRef,
  {
    email: user.email,
    nickname,
    gender: null,
    region,
    createdAt: existingUser.exists() ? existingUser.data().createdAt : serverTimestamp(),
    updatedAt: serverTimestamp(),
    maxBench: 100,
    maxSquat: 140,
    maxDead: 180,
    total3: 420,
  },
  { merge: true },
);

const sampleRecords = [
  { exerciseType: "bench", weight: 90, comment: "벤치 90kg 3회 성공" },
  { exerciseType: "squat", weight: 130, comment: "스쿼트 130kg 폼 안정적" },
  { exerciseType: "dead", weight: 170, comment: "데드 170kg PR 갱신" },
  { exerciseType: "other", weight: 50, comment: "오버헤드프레스 50kg" },
];

for (const item of sampleRecords) {
  await addDoc(collection(db, "records"), {
    userId: user.uid,
    nickname,
    region,
    exerciseType: item.exerciseType,
    weight: item.weight,
    comment: item.comment,
    videoUrl: null,
    videoPath: null,
    likesCount: 0,
    commentsCount: 0,
    createdAt: serverTimestamp(),
  });
}

console.log(`Seed completed for uid=${user.uid}, region=${region}`);
