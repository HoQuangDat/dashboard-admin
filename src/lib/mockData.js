// Mock Data for EduCenter Pro - Frontend Demo Mode
export const mockData = {
  auth: {
    login: (email) => {
      const role = email.includes('admin') ? 'admin' : email.includes('teacher') ? 'teacher' : 'staff';
      return {
        success: true,
        token: 'mock-jwt-token',
        user: { id: 'u1', name: role === 'admin' ? 'Admin Demo' : role === 'teacher' ? 'Lê Văn Thành' : 'Staff Demo', email, role }
      };
    }
  },
  dashboard: {
    stats: {
      kpis: {
        totalStudents: 156, activeStudents: 142,
        totalClasses: 12, activeClasses: 8,
        monthlyRevenue: 125000000, lastMonthRevenue: 110000000,
        attendanceRate: 94, overdueCount: 3
      },
      monthlyStats: [
        { month: 'Oct 2025', revenue: 95000000, newStudents: 12, sessions: 140 },
        { month: 'Nov 2025', revenue: 105000000, newStudents: 15, sessions: 155 },
        { month: 'Dec 2025', revenue: 115000000, newStudents: 10, sessions: 150 },
        { month: 'Jan 2026', revenue: 110000000, newStudents: 18, sessions: 160 },
        { month: 'Feb 2026', revenue: 120000000, newStudents: 22, sessions: 175 },
        { month: 'Mar 2026', revenue: 125000000, newStudents: 14, sessions: 165 },
      ]
    }
  },
  students: {
    list: [
      { _id: 's1', name: 'Nguyễn Minh Anh', code: 'HS0001', dob: '2008-05-12', gender: 'female', phone: '0901234567', email: 'anh.n@gmail.com', status: 'active', enrolledClasses: [{ _id: 'c1', name: 'Toán Nâng Cao' }, { _id: 'c2', name: 'Tiếng Anh' }] },
      { _id: 's2', name: 'Trần Văn Bình', code: 'HS0002', dob: '2008-11-20', gender: 'male', phone: '0907654321', email: 'binh.tv@yahoo.com', status: 'active', enrolledClasses: [{ _id: 'c1', name: 'Toán Nâng Cao' }] },
      { _id: 's3', name: 'Lê Thị Cẩm', code: 'HS0003', dob: '2009-02-15', gender: 'female', phone: '0912345678', email: 'cam.lt@gmail.com', status: 'active', enrolledClasses: [{ _id: 'c2', name: 'Tiếng Anh' }] },
      { _id: 's4', name: 'Phạm Hồng Đăng', code: 'HS0004', dob: '2008-08-05', gender: 'male', phone: '0987654321', email: 'dang.ph@gmail.com', status: 'inactive', enrolledClasses: [] },
      { _id: 's5', name: 'Hoàng Minh Đức', code: 'HS0005', dob: '2009-01-10', gender: 'male', phone: '0922334455', email: 'duc.hm@gmail.com', status: 'active', enrolledClasses: [{ _id: 'c1', name: 'Toán Nâng Cao' }] },
    ],
    pagination: { total: 45, page: 1, limit: 10, pages: 5 }
  },
  classes: {
    list: [
      { _id: 'c1', name: 'Toán Nâng Cao K10', code: 'LH0001', subject: 'Toán', teacher: { _id: 't1', name: 'Lê Văn Thành' }, status: 'active', capacity: 30, enrolled: 24, fee: 1500000, schedule: [{ day: 'monday', startTime: '08:00', endTime: '10:00', room: 'P.101' }, { day: 'wednesday', startTime: '08:00', endTime: '10:00', room: 'P.101' }] },
      { _id: 'c2', name: 'Tiếng Anh Giao Tiếp', code: 'LH0002', subject: 'Anh Văn', teacher: { _id: 't2', name: 'Phạm Thị Lan' }, status: 'active', capacity: 25, enrolled: 22, fee: 1800000, schedule: [{ day: 'tuesday', startTime: '14:00', endTime: '16:00', room: 'P.201' }, { day: 'thursday', startTime: '14:00', endTime: '16:00', room: 'P.201' }] },
      { _id: 'c3', name: 'Vật Lý Cơ Bản', code: 'LH0003', subject: 'Vật Lý', teacher: { _id: 't1', name: 'Lê Văn Thành' }, status: 'upcoming', capacity: 20, enrolled: 12, fee: 1200000, schedule: [{ day: 'friday', startTime: '09:00', endTime: '11:00', room: 'P.102' }] },
    ],
    pagination: { total: 8, page: 1, limit: 10, pages: 1 }
  },
  teachers: {
    list: [
      { _id: 't1', name: 'Lê Văn Thành', email: 'thanh.lv@center.vn', role: 'teacher', phone: '0912345678', classCount: 3 },
      { _id: 't2', name: 'Phạm Thị Lan', email: 'lan.pt@center.vn', role: 'teacher', phone: '0923456789', classCount: 2 },
      { _id: 't3', name: 'Nguyễn Hoàng Nam', email: 'nam.nh@center.vn', role: 'teacher', phone: '0934567890', classCount: 1 },
    ],
    pagination: { total: 3, page: 1, limit: 10, pages: 1 }
  },
  payments: {
    list: [
      { _id: 'p1', receiptNo: 'HD000123', student: { name: 'Nguyễn Minh Anh', code: 'HS0001' }, type: 'tuition', amount: 1500000, dueDate: '2026-03-31', status: 'paid', paidDate: '2026-03-25' },
      { _id: 'p2', receiptNo: 'HD000124', student: { name: 'Trần Văn Bình', code: 'HS0002' }, type: 'tuition', amount: 1500000, dueDate: '2026-03-31', status: 'pending' },
      { _id: 'p3', receiptNo: 'HD000125', student: { name: 'Lê Thị Cẩm', code: 'HS0003' }, type: 'tuition', amount: 1800000, dueDate: '2026-03-20', status: 'overdue' },
    ],
    summary: { totalRevenue: 450000000 },
    pagination: { total: 120, page: 1, limit: 10, pages: 12 },
    monthlyRevenue: Array.from({ length: 12 }, (_, i) => ({
      _id: { month: i + 1 },
      revenue: 80000000 + Math.random() * 50000000,
      count: 20 + Math.floor(Math.random() * 10)
    }))
  },
  notifications: {
    list: [
      { _id: 'n1', title: 'Upcoming Class', titleVi: 'Lớp học sắp diễn ra', message: 'Math class starts in 30 mins', messageVi: 'Lớp Toán bắt đầu sau 30 phút', type: 'info', createdAt: new Date().toISOString() },
      { _id: 'n2', title: 'Payment Recieved', titleVi: 'Xác nhận nộp tiền', message: 'Payment for Student HS0001 confirmed', messageVi: 'Đã xác nhận nộp tiền cho học sinh HS0001', type: 'success', createdAt: new Date().toISOString() },
    ],
    unreadCount: 2
  }
};
