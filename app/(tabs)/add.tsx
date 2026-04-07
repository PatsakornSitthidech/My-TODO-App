import React, { useState } from 'react';
import { 
  View, Text, TextInput, TouchableOpacity, 
  StyleSheet, Alert, ScrollView, Platform 
} from 'react-native';
import { taskService } from '../../api/services';
import { auth, db } from '../../api/config';
import { collection, query, where, getDocs, limit } from 'firebase/firestore';
import { useRouter } from 'expo-router';
import DateTimePicker from '@react-native-community/datetimepicker';
import { 
  FileText, Tag as TagIcon, Users, 
  Calendar as CalendarIcon, Save, X 
} from 'lucide-react-native';

export default function AddTaskScreen() {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Work');
  const [assigneeInput, setAssigneeInput] = useState('');
  const [assignees, setAssignees] = useState<string[]>([]);
  const [date, setDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  
  const router = useRouter();
  const categories = ['Work', 'Personal', 'Study', 'Urgent', 'General'];

  const onDateChange = (event: any, selectedDate?: Date) => {
    if (Platform.OS === 'android') {
      setShowDatePicker(false);
    }
    if (event.type === 'set' && selectedDate) {
      setDate(selectedDate);
    } else if (event.type === 'dismissed') {
      setShowDatePicker(false);
    }
  };

  const handleAddAssignee = async () => {
    const email = assigneeInput.toLowerCase().trim();
    if (!email.includes('@')) return Alert.alert("Error", "กรุณากรอกอีเมลที่ถูกต้อง");
    if (assignees.includes(email)) return setAssigneeInput('');

    try {
      const usersRef = collection(db, "users");
      const q = query(usersRef, where("email", "==", email), limit(1));
      const querySnapshot = await getDocs(q);

      if (querySnapshot.empty) {
        Alert.alert("ไม่พบผู้ใช้", "อีเมลนี้ยังไม่ได้สมัครสมาชิก");
      } else {
        setAssignees([...assignees, email]);
        setAssigneeInput('');
      }
    } catch (error) {
      Alert.alert("Error", "ไม่สามารถค้นหาผู้ใช้ได้");
    }
  };

  const handleSave = async () => {
    if (!title) return Alert.alert("ข้อมูลไม่ครบ", "กรุณาระบุชื่องาน");

    try {
      const user = auth.currentUser;
      if (!user) return;

      await taskService.addTask({
        userId: user.uid,
        title,
        category,
        status: 'pending',
        assignees: assignees,
        deadline: date.toISOString().split('T')[0],
        createdAt: Date.now()
      });

      Alert.alert("สำเร็จ", "เพิ่มงานเรียบร้อยแล้ว", [
        { text: "ตกลง", onPress: () => {
          setTitle(''); setAssignees([]); setDate(new Date());
          router.push("/");
        }}
      ]);
    } catch (error) {
      Alert.alert("Error", "บันทึกไม่สำเร็จ");
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 50 }}>
      <Text style={styles.headerTitle}>สร้างงานใหม่ ✨</Text>

      {/* ชื่องาน */}
      <View style={styles.inputGroup}>
        <View style={styles.labelRow}><FileText size={18} color="#6366f1" /><Text style={styles.label}>ชื่องาน</Text></View>
        <TextInput style={styles.input} placeholder="เช่น ออกแบบ UI หน้า Dashboard" value={title} onChangeText={setTitle} />
      </View>

      {/* หมวดหมู่ */}
      <View style={styles.inputGroup}>
        <View style={styles.labelRow}><TagIcon size={18} color="#6366f1" /><Text style={styles.label}>หมวดหมู่</Text></View>
        <View style={styles.categoryContainer}>
          {categories.map((cat) => (
            <TouchableOpacity 
              key={cat} 
              onPress={() => setCategory(cat)}
              style={[styles.catChip, category === cat && styles.catChipActive]}
            >
              <Text style={[styles.catText, category === cat && {color: '#fff'}]}>{cat}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* ผู้เกี่ยวข้อง */}
      <View style={styles.inputGroup}>
        <View style={styles.labelRow}><Users size={18} color="#6366f1" /><Text style={styles.label}>ผู้เกี่ยวข้อง (อีเมลเพื่อน)</Text></View>
        <View style={styles.searchRow}>
          <TextInput 
            style={[styles.input, { flex: 1 }]} 
            placeholder="friend@mail.com" 
            value={assigneeInput}
            onChangeText={setAssigneeInput}
            autoCapitalize="none"
          />
          <TouchableOpacity style={styles.addBtn} onPress={handleAddAssignee}>
            <Text style={{color: '#fff', fontWeight: 'bold'}}>เพิ่ม</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.tagWrapper}>
          {assignees.map((email, index) => (
            <TouchableOpacity key={index} style={styles.tag} onPress={() => setAssignees(assignees.filter(e => e !== email))}>
              <Text style={styles.tagText}>{email}</Text>
              <X size={12} color="#475569" style={{marginLeft: 5}} />
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* กำหนดส่ง (ปุ่มปฏิทินแยก) */}
      <View style={styles.inputGroup}>
        <View style={styles.labelRow}><CalendarIcon size={18} color="#6366f1" /><Text style={styles.label}>กำหนดส่ง</Text></View>
        <View style={styles.dateSelectorRow}>
          <View style={styles.dateDisplayBox}>
            <Text style={styles.dateText}>
              {date.toLocaleDateString('th-TH', { year: 'numeric', month: 'long', day: 'numeric' })}
            </Text>
          </View>
          <TouchableOpacity 
            style={styles.calendarIconButton} 
            onPress={() => setShowDatePicker(true)}
          >
            <CalendarIcon size={24} color="#fff" />
          </TouchableOpacity>
        </View>
        
        {showDatePicker && (
          <DateTimePicker 
            value={date} 
            mode="date" 
            display={Platform.OS === 'ios' ? 'inline' : 'calendar'} 
            onChange={onDateChange}
            minimumDate={new Date()}
          />
        )}
      </View>

      <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
        <Save color="#fff" size={20} />
        <Text style={styles.saveBtnText}>บันทึกงานทั้งหมด</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fdfdfd', padding: 25, paddingTop: 60 },
  headerTitle: { fontSize: 28, fontWeight: 'bold', color: '#1e293b', marginBottom: 25 },
  inputGroup: { marginBottom: 24 },
  labelRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 10, gap: 8 },
  label: { fontSize: 14, fontWeight: '600', color: '#64748b' },
  input: { backgroundColor: '#fff', padding: 15, borderRadius: 15, borderWidth: 1, borderColor: '#e2e8f0', fontSize: 16, color: '#1e293b' },
  categoryContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  catChip: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 12, backgroundColor: '#fff', borderWidth: 1, borderColor: '#e2e8f0' },
  catChipActive: { backgroundColor: '#6366f1', borderColor: '#6366f1' },
  catText: { color: '#64748b', fontWeight: '600', fontSize: 13 },
  searchRow: { flexDirection: 'row', gap: 12 },
  addBtn: { backgroundColor: '#1e293b', paddingHorizontal: 20, borderRadius: 15, justifyContent: 'center' },
  tagWrapper: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 12, gap: 8 },
  tag: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f1f5f9', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10 },
  tagText: { fontSize: 13, color: '#475569', fontWeight: '500' },
  
  // Date Picker Custom Style
  dateSelectorRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  dateDisplayBox: { flex: 1, backgroundColor: '#f8fafc', padding: 15, borderRadius: 15, borderWidth: 1, borderColor: '#e2e8f0' },
  dateText: { fontSize: 16, color: '#1e293b', fontWeight: '500' },
  calendarIconButton: { backgroundColor: '#6366f1', padding: 15, borderRadius: 15, elevation: 4, shadowColor: '#6366f1', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 5 },
  
  saveBtn: { backgroundColor: '#6366f1', padding: 18, borderRadius: 20, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 12, marginTop: 10 },
  saveBtnText: { color: '#fff', fontSize: 18, fontWeight: 'bold' }
});