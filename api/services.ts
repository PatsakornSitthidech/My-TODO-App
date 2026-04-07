import { db, auth } from "./config";
import { 
  collection, addDoc, query, where, onSnapshot, 
  doc, updateDoc, deleteDoc, orderBy, or 
} from "firebase/firestore";
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut 
} from "firebase/auth";
import { Task } from "../types/todo";

const taskCol = collection(db, "tasks");

export const authService = {

  // ✅ FIX login
  login: (email: string, pass: string) => {
    const cleanEmail = email.trim().toLowerCase();
    const cleanPass = pass.trim();
    return signInWithEmailAndPassword(auth, cleanEmail, cleanPass);
  },

  // ✅ FIX register
  register: (email: string, pass: string) => {
    const cleanEmail = email.trim().toLowerCase();
    const cleanPass = pass.trim();
    return createUserWithEmailAndPassword(auth, cleanEmail, cleanPass);
  },

  logout: () => signOut(auth),
};

export const taskService = {
  addTask: (task: Task) => addDoc(taskCol, task),

  subscribeTasks: (userId: string, userEmail: string, callback: (tasks: Task[]) => void) => {
    const q = query(
      taskCol, 
      or(
        where("userId", "==", userId),
        where("assignees", "array-contains", userEmail)
      ),
      orderBy("createdAt", "desc")
    );

    return onSnapshot(q, (snapshot) => {
      const tasks = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as Task));
      callback(tasks);
    }, (error) => {
      console.error("Firestore Query Error:", error);
    });
  },

  toggleStatus: (id: string, currentStatus: string) => {
    const nextStatus = currentStatus === 'done' ? 'pending' : 'done';
    return updateDoc(doc(db, "tasks", id), { status: nextStatus });
  },

  deleteTask: (id: string) => deleteDoc(doc(db, "tasks", id))
};