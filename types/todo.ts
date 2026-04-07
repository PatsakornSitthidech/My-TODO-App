export interface Task {
  id?: string;
  userId: string;
  title: string;
  category: string;
  status: 'pending' | 'doing' | 'done';
  assignees: string[]; // รายชื่ออีเมลหรือชื่อผู้เกี่ยวข้อง
  deadline: string;    // เก็บเป็น ISO String หรือ YYYY-MM-DD
  createdAt: number;
}