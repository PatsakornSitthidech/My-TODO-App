import { Tabs } from 'expo-router';
import { LayoutDashboard, PlusCircle } from 'lucide-react-native';

export default function TabLayout() {
  return (
    <Tabs screenOptions={{ 
      tabBarActiveTintColor: '#6366f1',
      headerShown: false,
      tabBarStyle: { height: 60, paddingBottom: 10 }
    }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'หน้าหลัก',
          tabBarIcon: ({ color }) => <LayoutDashboard color={color} size={24} />,
        }}
      />
      <Tabs.Screen
        name="add"
        options={{
          title: 'เพิ่มงาน',
          tabBarIcon: ({ color }) => <PlusCircle color={color} size={24} />,
        }}
      />
    </Tabs>
  );
}