"use client";

import { useEffect, useState } from "react";
import {
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
} from "firebase/auth";
import {
  collection,
  addDoc,
  query,
  where,
  onSnapshot,
  deleteDoc,
  doc,
  serverTimestamp,
} from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import { useAuthState } from "react-firebase-hooks/auth";

export default function Home() {
  const [user, loading] = useAuthState(auth);
  const [mounted, setMounted] = useState(false);
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [bookmarks, setBookmarks] = useState<any[]>([]);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, "bookmarks"),
      where("userId", "==", user.uid)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setBookmarks(data);
    });

    return () => unsubscribe();
  }, [user]);

  if (!mounted || loading) return null;

  const login = async () => {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });
    await signInWithPopup(auth, provider);
  };

  const logout = async () => {
    await signOut(auth);
  };

  const addBookmark = async () => {
    if (!title || !url) return;

    await addDoc(collection(db, "bookmarks"), {
      title,
      url,
      userId: user?.uid,
      createdAt: serverTimestamp(),
    });

    setTitle("");
    setUrl("");
  };

  const deleteBookmark = async (id: string) => {
    await deleteDoc(doc(db, "bookmarks", id));
  };

  if (!user) {
    return (
      <div className="relative flex h-screen items-center justify-center bg-gradient-to-br from-purple-400 via-pink-500 to-red-500 overflow-hidden">
        {/* Floating background circles */}
        <div className="absolute top-[-50px] left-[-50px] w-60 h-60 bg-white opacity-10 rounded-full animate-ping"></div>
        <div className="absolute bottom-[-80px] right-[-60px] w-72 h-72 bg-white opacity-10 rounded-full animate-pulse"></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-white opacity-5 rounded-full animate-pulse"></div>

        {/* Floating sign-in card */}
        <div className="z-10 bg-white bg-opacity-90 backdrop-blur-md rounded-3xl p-10 flex flex-col items-center shadow-2xl animate-fadeIn">
          <h1 className="text-3xl font-bold text-purple-700 mb-6">
            Welcome to Your Bookmarks
          </h1>
          <p className="text-gray-600 mb-6 text-center">
            Organize your favorite links in one place.
          </p>
          <button
            onClick={login}
            className="bg-purple-600 hover:bg-purple-700 text-white px-8 py-3 rounded-xl shadow-lg font-semibold transition transform duration-200 hover:scale-105 active:scale-95"
          >
            Sign in with Google
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto p-10 bg-gray-50 min-h-screen">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-800">
          Welcome, {user.displayName}
        </h1>
        <button
          onClick={logout}
          className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-xl shadow-md transition transform duration-200 hover:scale-105 active:scale-95"
        >
          Logout
        </button>
      </div>

      {/* Add Bookmark */}
      <div className="mb-8 space-y-4 p-6 bg-white rounded-2xl shadow-lg">
        <input
          type="text"
          placeholder="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full border-2 border-gray-300 p-3 rounded-xl focus:ring-2 focus:ring-purple-400 focus:outline-none transition duration-200"
        />
        <input
          type="text"
          placeholder="URL"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          className="w-full border-2 border-gray-300 p-3 rounded-xl focus:ring-2 focus:ring-purple-400 focus:outline-none transition duration-200"
        />
        <button
          onClick={addBookmark}
          className="w-full bg-purple-600 hover:bg-purple-700 text-white font-semibold py-3 rounded-xl shadow-md transition transform duration-200 hover:scale-105 active:scale-95"
        >
          Add Bookmark
        </button>
      </div>

      {/* Bookmark List */}
      <div className="space-y-4">
        {bookmarks.map((bookmark, index) => (
          <div
            key={bookmark.id}
            className="flex justify-between items-center p-4 bg-white rounded-2xl shadow-md hover:shadow-xl transition duration-200 transform opacity-0 animate-fade-in-up"
            style={{ animationDelay: `${index * 100}ms`, animationFillMode: "forwards" }}
          >
            <a
              href={bookmark.url}
              target="_blank"
              className="text-purple-600 font-medium hover:underline transition-colors duration-200"
            >
              {bookmark.title}
            </a>
            <button
              onClick={() => deleteBookmark(bookmark.id)}
              className="text-red-500 hover:text-red-600 font-semibold transition transform duration-200 hover:scale-110 active:scale-95"
            >
              Delete
            </button>
          </div>
        ))}
      </div>

      {/* Tailwind keyframes using built-in utilities */}
      <style jsx>{`
        @layer utilities {
          @keyframes fade-in-up {
            0% { opacity: 0; transform: translateY(20px); }
            100% { opacity: 1; transform: translateY(0); }
          }
          .animate-fade-in-up {
            animation: fade-in-up 0.4s ease-out forwards;
          }
          @keyframes fade-in {
            from { opacity: 0; }
            to { opacity: 1; }
          }
          .animate-fadeIn {
            animation: fade-in 0.5s ease-out forwards;
          }
        }
      `}</style>
    </div>
  );
}