import React, { useEffect, useState, useRef } from "react"; // เพิ่ม useRef
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  Dimensions,
  Platform,
  Animated, // เพิ่ม Animated
} from "react-native";
import { taskService, authService } from "../../api/services";
import { auth } from "../../api/config";
import { Task } from "../../types/todo";
import {
  CheckCircle2,
  Circle,
  Trash2,
  Search,
  LogOut,
  LayoutDashboard,
  Tag,
  Clock,
  CheckCircle,
  ListTodo,
} from "lucide-react-native";

export default function DashboardScreen() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  // สร้างตัวแปรสำหรับอนิเมชั่น
  const animatedWidth = useRef(new Animated.Value(0)).current;

  const user = auth.currentUser;
  const categories = ["All", "Work", "Personal", "Study", "Urgent"];

  useEffect(() => {
    const unsubscribeAuth = auth.onAuthStateChanged((currentUser) => {
      if (currentUser && currentUser.email) {
        const unsubscribeTasks = taskService.subscribeTasks(
          currentUser.uid,
          currentUser.email.toLowerCase(),
          (data) => {
            setTasks(data);
          },
        );
        return () => unsubscribeTasks();
      }
    });
    return () => unsubscribeAuth();
  }, []);

  // คำนวณสถิติ
  const totalTasks = tasks.length;
  const doneTasks = tasks.filter((t) => t.status === "done").length;
  const pendingTasks = tasks.filter((t) => t.status === "pending").length;
  const percent = totalTasks > 0 ? (doneTasks / totalTasks) * 100 : 0;

  // เอฟเฟกต์สำหรับทำให้ Progress Bar เลื่อนสมูท
  useEffect(() => {
    Animated.timing(animatedWidth, {
      toValue: percent,
      duration: 600, // ความเร็วในการเลื่อน (600ms)
      useNativeDriver: false, // ต้องเป็น false เพราะเราอนิเมท width (layout)
    }).start();
  }, [percent]); // ทำงานทุกครั้งที่ค่า percent เปลี่ยน

  // แปลงค่า Animated เป็นหน่วย % สำหรับ Style
  const progressStyle = {
    width: animatedWidth.interpolate({
      inputRange: [0, 100],
      outputRange: ["0%", "100%"],
    }),
  };

  const handleDelete = (id: string) => {
    if (Platform.OS === "web") {
      const confirmed = window.confirm("คุณต้องการลบงานนี้ใช่หรือไม่?");
      if (confirmed) taskService.deleteTask(id);
    } else {
      Alert.alert("ลบงาน", "ต้องการลบงานนี้ใช่หรือไม่?", [
        { text: "ยกเลิก", style: "cancel" },
        {
          text: "ลบ",
          onPress: () => taskService.deleteTask(id),
          style: "destructive",
        },
      ]);
    }
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "อรุณสวัสดิ์";
    if (hour < 17) return "สวัสดีตอนบ่าย";
    return "สวัสดีตอนเย็น";
  };

  const filteredTasks = tasks.filter((t) => {
    const matchSearch =
      (t.title?.toLowerCase() || "").includes(search.toLowerCase()) ||
      (t.category?.toLowerCase() || "").includes(search.toLowerCase());
    const matchCategory =
      selectedCategory === "All" || t.category === selectedCategory;
    return matchSearch && matchCategory;
  });

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.welcomeText}>{getGreeting()} ✨</Text>
          <Text style={styles.headerTitle}>
            {user?.email?.split("@")[0] || "User"}
          </Text>
        </View>
        <TouchableOpacity
          onPress={() => authService.logout()}
          style={styles.logoutBtn}
        >
          <LogOut color="#ef4444" size={20} />
        </TouchableOpacity>
      </View>

      {/* Progress Card (เลื่อนแบบสมูทแล้ว) */}
      <View style={styles.progressCard}>
        <View style={styles.progressInfo}>
          <View>
            <Text style={styles.progressTitle}>ภาพรวมความสำเร็จ</Text>
            <Text style={styles.progressSub}>
              {doneTasks}/{totalTasks} งานที่เสร็จสิ้น
            </Text>
          </View>
          <Text style={styles.progressPercent}>{Math.round(percent)}%</Text>
        </View>
        <View style={styles.progressBarBg}>
          {/* ใช้ Animated.View แทน View ปกติ */}
          <Animated.View style={[styles.progressBarFill, progressStyle]} />
        </View>
      </View>

      {/* Stats Mini Grid */}
      <View style={styles.statsRow}>
        <View style={[styles.miniCard, { backgroundColor: "#e0e7ff" }]}>
          <ListTodo color="#6366f1" size={20} />
          <Text style={[styles.miniNumber, { color: "#6366f1" }]}>
            {pendingTasks}
          </Text>
          <Text style={styles.miniLabel}>รอดำเนินการ</Text>
        </View>
        <View style={[styles.miniCard, { backgroundColor: "#dcfce7" }]}>
          <CheckCircle color="#22c55e" size={20} />
          <Text style={[styles.miniNumber, { color: "#22c55e" }]}>
            {doneTasks}
          </Text>
          <Text style={styles.miniLabel}>สำเร็จแล้ว</Text>
        </View>
      </View>

      {/* Search */}
      <View style={styles.searchContainer}>
        <Search color="#94a3b8" size={20} />
        <TextInput
          style={styles.searchInput}
          placeholder="ค้นหางานของคุณ..."
          value={search}
          onChangeText={setSearch}
        />
      </View>

      {/* Categories */}
      <View style={{ marginBottom: 15 }}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {categories.map((cat) => (
            <TouchableOpacity
              key={cat}
              onPress={() => setSelectedCategory(cat)}
              style={[
                styles.filterTab,
                selectedCategory === cat && styles.filterTabActive,
              ]}
            >
              <Text
                style={[
                  styles.filterText,
                  selectedCategory === cat && { color: "#fff" },
                ]}
              >
                {cat}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Task List */}
      <FlatList
        data={filteredTasks}
        keyExtractor={(item) => item.id!}
        contentContainerStyle={{ paddingBottom: 100 }}
        renderItem={({ item }) => (
          <View style={styles.taskCard}>
            <TouchableOpacity
              style={styles.taskInfo}
              onPress={() => taskService.toggleStatus(item.id!, item.status)}
            >
              {item.status === "done" ? (
                <CheckCircle2 color="#22c55e" size={26} />
              ) : (
                <Circle color="#cbd5e1" size={26} />
              )}
              <View style={{ marginLeft: 15, flex: 1 }}>
                <Text
                  style={[
                    styles.taskTitle,
                    item.status === "done" && styles.taskDoneText,
                  ]}
                >
                  {item.title}
                </Text>
                <View style={styles.taskMetaRow}>
                  <View style={styles.metaBadge}>
                    <Tag size={12} color="#6366f1" />
                    <Text style={styles.metaText}>{item.category}</Text>
                  </View>
                  <View style={[styles.metaBadge, { marginLeft: 10 }]}>
                    <Clock size={12} color="#64748b" />
                    <Text style={styles.metaText}>{item.deadline}</Text>
                  </View>
                </View>
                {item.assignees?.length > 0 && (
                  <Text style={styles.assigneeText}>
                    👤 {item.assignees.join(", ")}
                  </Text>
                )}
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => handleDelete(item.id!)}
              style={styles.deleteBtn}
              hitSlop={{ top: 15, bottom: 15, left: 15, right: 15 }}
            >
              <Trash2 color="#fca5a5" size={20} />
            </TouchableOpacity>
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <LayoutDashboard color="#cbd5e1" size={80} strokeWidth={1} />
            <Text style={styles.emptyText}>ไม่มีรายการงาน</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fdfdfd",
    paddingHorizontal: 20,
    paddingTop: 60,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  welcomeText: { fontSize: 14, color: "#64748b", fontWeight: "500" },
  headerTitle: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#1e293b",
    textTransform: "capitalize",
  },
  logoutBtn: {
    padding: 10,
    backgroundColor: "#fff",
    borderRadius: 15,
    borderWidth: 1,
    borderColor: "#f1f5f9",
  },
  progressCard: {
    backgroundColor: "#1e293b",
    padding: 20,
    borderRadius: 25,
    marginBottom: 20,
  },
  progressInfo: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
  },
  progressTitle: { color: "#fff", fontSize: 16, fontWeight: "600" },
  progressSub: { color: "#94a3b8", fontSize: 12, marginTop: 2 },
  progressPercent: { color: "#fff", fontSize: 24, fontWeight: "bold" },
  progressBarBg: {
    height: 8,
    backgroundColor: "#334155",
    borderRadius: 4,
    overflow: "hidden",
  },
  progressBarFill: { height: 8, backgroundColor: "#6366f1", borderRadius: 4 }, // ไม่ต้องใส่ width ตรงนี้เพราะ Animated จะมาคุม
  statsRow: { flexDirection: "row", gap: 15, marginBottom: 20 },
  miniCard: {
    flex: 1,
    padding: 15,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  miniNumber: { fontSize: 20, fontWeight: "bold", marginTop: 5 },
  miniLabel: { fontSize: 12, color: "#64748b", marginTop: 2 },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f1f5f9",
    paddingHorizontal: 15,
    borderRadius: 15,
    marginBottom: 15,
  },
  searchInput: { flex: 1, paddingVertical: 12, marginLeft: 10, fontSize: 15 },
  filterTab: {
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: "#fff",
    marginRight: 8,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  filterTabActive: { backgroundColor: "#1e293b", borderColor: "#1e293b" },
  filterText: { color: "#64748b", fontWeight: "600", fontSize: 13 },
  taskCard: {
    backgroundColor: "#fff",
    padding: 18,
    borderRadius: 22,
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.02,
    shadowRadius: 10,
    elevation: 2,
  },
  taskInfo: { flexDirection: "row", alignItems: "center", flex: 1 },
  taskTitle: { fontSize: 16, fontWeight: "600", color: "#334155" },
  taskDoneText: { textDecorationLine: "line-through", color: "#94a3b8" },
  taskMetaRow: { flexDirection: "row", alignItems: "center", marginTop: 6 },
  metaBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f8fafc",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  metaText: { fontSize: 11, color: "#64748b", marginLeft: 4 },
  assigneeText: {
    fontSize: 11,
    color: "#94a3b8",
    marginTop: 6,
    fontStyle: "italic",
  },
  deleteBtn: { padding: 10, zIndex: 10 },
  emptyContainer: { alignItems: "center", marginTop: 50 },
  emptyText: { marginTop: 15, color: "#94a3b8", fontSize: 14 },
});
