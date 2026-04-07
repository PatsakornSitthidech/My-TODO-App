import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator
} from "react-native";
import { authService } from "../api/services";
import { db } from "../api/config";
import { doc, setDoc } from "firebase/firestore";
import { useRouter } from "expo-router";

export default function RegisterScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleRegister = async () => {
    if (!email || !password) {
      return Alert.alert("Error", "กรุณากรอกข้อมูลให้ครบ");
    }

    // ✅ เช็ค password 6 ตัว
    if (password.length < 6) {
      return Alert.alert("Error", "รหัสผ่านต้องมีอย่างน้อย 6 ตัว");
    }

    setLoading(true);

    const cleanEmail = email.trim().toLowerCase();
    const cleanPass = password.trim();

    try {
      const res = await authService.register(cleanEmail, cleanPass);

      await setDoc(doc(db, "users", res.user.uid), {
        uid: res.user.uid,
        email: cleanEmail,
        createdAt: Date.now()
      });

      // logout กัน auto login
      await authService.logout();

      Alert.alert("สำเร็จ", "สมัครสมาชิกสำเร็จ กรุณาเข้าสู่ระบบ");

      router.replace("/login");

    } catch (error: any) {
      if (error.code === "auth/email-already-in-use") {
        Alert.alert("Error", "อีเมลนี้ถูกใช้แล้ว");
      } else if (error.code === "auth/weak-password") {
        Alert.alert("Error", "รหัสผ่านต้อง 6 ตัวขึ้นไป");
      } else {
        Alert.alert("Error", error.message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Register</Text>

      <TextInput
        placeholder="Email"
        style={styles.input}
        value={email}
        onChangeText={setEmail}
      />

      {/* ✅ ช่อง password */}
      <TextInput
        placeholder="Password"
        style={styles.input}
        value={password}
        secureTextEntry
        onChangeText={setPassword}
      />

      {/* ✅ ข้อความบอกเงื่อนไข */}
      <Text style={styles.helperText}>
        * รหัสผ่านต้องมีอย่างน้อย 6 ตัว
      </Text>

      {loading ? (
        <ActivityIndicator />
      ) : (
        <TouchableOpacity style={styles.btn} onPress={handleRegister}>
          <Text style={styles.btnText}>Register</Text>
        </TouchableOpacity>
      )}

      <TouchableOpacity onPress={() => router.push("/login")}>
        <Text style={styles.backText}>กลับไป Login</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", padding: 20 },
  title: { fontSize: 24, textAlign: "center", marginBottom: 20 },
  input: {
    borderWidth: 1,
    padding: 10,
    marginBottom: 5,
    borderRadius: 8
  },
  helperText: {
    fontSize: 12,
    color: "#64748b",
    marginBottom: 10
  },
  btn: {
    backgroundColor: "#6366f1",
    padding: 15,
    borderRadius: 10
  },
  btnText: {
    color: "#fff",
    textAlign: "center"
  },
  backText: {
    textAlign: "center",
    marginTop: 10
  }
});