export type UserRole = 'ADMIN' | 'MANAGER' | 'EMPLOYEE';
export type UserStatus = 'ACTIVE' | 'INACTIVE';

export interface User {
  id: string;
  orgId: string;
  email: string;
  fullName: string;
  avatarUrl?: string;
  role: UserRole;
  departmentId?: string;
  departmentName?: string;
  phone?: string;
  jobTitle?: string;
  status: UserStatus;
  createdAt: string;
}

export interface Department {
  id: string;
  name: string;
  description?: string;
  headId?: string;
  headName?: string;
  memberCount: number;
  createdAt: string;
}

export type ProjectStatus = 'PLANNING' | 'IN_PROGRESS' | 'ON_HOLD' | 'COMPLETED' | 'CANCELLED';

export interface Project {
  id: string;
  name: string;
  description?: string;
  status: ProjectStatus;
  startDate?: string;
  endDate?: string;
  managerId?: string;
  managerName?: string;
  progress: number;
  activeTasks: number;
  completedTasks: number;
  totalTasks?: number;
  members?: User[];
  createdAt: string;
}

export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'IN_REVIEW' | 'COMPLETED';
export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface Task {
  id: string;
  projectId?: string;
  projectName?: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  assigneeId?: string;
  assigneeName?: string;
  assigneeAvatar?: string;
  createdById?: string;
  createdByName?: string;
  dueDate?: string;
  commentCount: number;
  attachmentCount: number;
  createdAt: string;
}

export interface TaskComment {
  id: string;
  taskId: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  content: string;
  createdAt: string;
}

export interface Notification {
  id: string;
  type: string;
  title: string;
  message: string;
  metadata?: string;
  isRead: boolean;
  createdAt: string;
}

export interface ActivityLog {
  id: string;
  userId?: string;
  userName: string;
  userAvatar?: string;
  entityType: string;
  entityId: string;
  action: string;
  details: string;
  createdAt: string;
}

export type LeaveType = 'VACATION' | 'SICK' | 'PERSONAL' | 'OTHER';
export type ApprovalStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface LeaveRequest {
  id: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  leaveType: LeaveType;
  startDate: string;
  endDate: string;
  reason?: string;
  status: ApprovalStatus;
  approverId?: string;
  approverName?: string;
  reviewerNotes?: string;
  createdAt: string;
}

export interface ApprovalRequest {
  id: string;
  requesterId: string;
  requesterName: string;
  requesterAvatar?: string;
  type: string;
  status: ApprovalStatus;
  data?: string;
  notes?: string;
  createdAt: string;
}

export interface DashboardStats {
  activeProjects: number;
  totalEmployees: number;
  taskCompletionRate: number;
  totalTasks: number;
  completedTasks: number;
  pendingApprovals: number;
  myPendingTasks: number;
  projectStatusDistribution: Array<{ name: string; value: number }>;
  taskPriorityDistribution: Array<{ name: string; value: number }>;
  monthlyCompletionTrend: Array<{ month: string; completed: number; created: number }>;
}

export interface UserSettings {
  theme: 'light' | 'dark';
  notificationEmail: boolean;
  notificationPush: boolean;
  notificationTaskAssigned: boolean;
  notificationProjectUpdates: boolean;
  notificationDeadlineReminders: boolean;
  notificationApprovalUpdates: boolean;
}

export interface TimeEntry {
  id: string;
  userId: string;
  userName?: string;
  taskId?: string;
  taskTitle?: string;
  projectId?: string;
  projectName?: string;
  description: string;
  date: string;
  hoursLogged: number;
  createdAt: string;
}

export interface TimesheetStats {
  totalHoursThisWeek: number;
  totalHoursThisMonth: number;
  avgHoursPerDay: number;
  topProject: string;
  dailyBreakdown: Array<{ day: string; hours: number }>;
}
