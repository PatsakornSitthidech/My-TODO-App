import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { authService } from '../api/services';
import { useRouter } from 'expo-router';
import { Mail, Lock, LogIn, UserPlus } from 'lucide-react-native';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async () => {
    if (!email || !password) {
      return Alert.alert("Error", "กรุณากรอกข้อมูลให้ครบ");
    }

    setLoading(true);

    const cleanEmail = email.trim().toLowerCase();
    const cleanPass = password.trim();

    try {
      await authService.login(cleanEmail, cleanPass);

      // ✅ login สำเร็จ → เข้า app
      router.replace("/");

    } catch (error: any) {
      if (error.code === "auth/invalid-credential") {
        Alert.alert("Login Failed", "อีเมลหรือรหัสผ่านไม่ถูกต้อง");
      } else {
        Alert.alert("Error", error.message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>My To-Do</Text>
        <Text style={styles.subtitle}>จัดการงานของคุณอย่างเป็นระบบ</Text>
      </View>

      <View style={styles.inputContainer}>
        <Mail color="#64748b" size={20} style={styles.icon} />
        <TextInput 
          placeholder="Email" 
          style={styles.input} 
          value={email} 
          onChangeText={setEmail} 
          autoCapitalize="none"
          keyboardType="email-address"
        />
      </View>

      <View style={styles.inputContainer}>
        <Lock color="#64748b" size={20} style={styles.icon} />
        <TextInput 
          placeholder="Password" 
          style={styles.input} 
          value={password} 
          onChangeText={setPassword} 
          secureTextEntry 
        />
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#6366f1" style={{ marginTop: 20 }} />
      ) : (
        <>
          {/* ✅ ปุ่ม login */}
          <TouchableOpacity style={styles.btnPrimary} onPress={handleLogin}>
            <LogIn color="#fff" size={20} />
            <Text style={styles.btnText}>เข้าสู่ระบบ</Text>
          </TouchableOpacity>

          {/* ✅ ปุ่มไปหน้า register */}
          <TouchableOpacity 
            style={styles.btnSecondary} 
            onPress={() => router.push("/register")}
          >
            <UserPlus color="#6366f1" size={20} />
            <Text style={[styles.btnText, { color: '#6366f1' }]}>
              สมัครสมาชิกใหม่
            </Text>
          </TouchableOpacity>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 30, justifyContent: 'center', backgroundColor: '#f8fafc' },
  header: { alignItems: 'center', marginBottom: 40 },
  title: { fontSize: 32, fontWeight: 'bold', color: '#1e293b' },
  subtitle: { color: '#64748b', marginTop: 5 },
  inputContainer: { 
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', 
    borderRadius: 12, marginBottom: 15, paddingHorizontal: 15,
    borderWidth: 1, borderColor: '#e2e8f0'
  },
  icon: { marginRight: 10 },
  input: { flex: 1, paddingVertical: 15, fontSize: 16 },
  btnPrimary: { 
    flexDirection: 'row', backgroundColor: '#6366f1', padding: 16, 
    borderRadius: 12, justifyContent: 'center', alignItems: 'center', gap: 10, marginTop: 10
  },
  btnSecondary: { 
    flexDirection: 'row', padding: 16, justifyContent: 'center', 
    alignItems: 'center', gap: 10, marginTop: 10
  },
  btnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' }
});