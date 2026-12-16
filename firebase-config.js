// এখানে আপনার Firebase প্রজেক্টের তথ্য বসান (SETUP.txt-এর ধাপ ৫ দেখুন)।
window.KOTHA_CONFIG = {
  firebase: {
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_PROJECT.firebaseapp.com",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_PROJECT.appspot.com",
    messagingSenderId: "YOUR_SENDER_ID",
    appId: "YOUR_APP_ID"
  },

  // "open"  = শুধু নম্বর দিলেই ঢোকা যাবে, কোড লাগবে না (পরীক্ষার জন্য)
  // "phone" = নম্বরে এসএমএস কোড যাবে (আসল ব্যবহারের জন্য)
  authMode: "open",

  // ভিডিও কল দুজনের নেটওয়ার্ক আলাদা হলে অনেক সময় TURN সার্ভার ছাড়া চলে না।
  // TURN সেবা নিলে নিচের লাইন চালু করে তথ্য বসান:
  // turn: { urls: "turn:YOUR_TURN_HOST:3478", username: "USER", credential: "PASSWORD" }
};
