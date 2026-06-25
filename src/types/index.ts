// ===================== 全局类型定义 =====================

export interface User {
  id: string;
  username: string;
  name: string;
  role: 'admin' | 'user';
  avatar?: string;
}

export type TaskStatus = 'pending' | 'running' | 'completed' | 'failed';
export type DetectType = 'image' | 'video';

export interface DetectionBox {
  class: string;
  confidence: number;
  x: number;  // 相对坐标 0-1
  y: number;
  width: number;
  height: number;
  color: string;
}

export interface DetectionResult {
  boxes: DetectionBox[];
  inferenceTime: number; // ms
  imageWidth: number;
  imageHeight: number;
  frameIndex?: number;
}

export interface DetectionTask {
  id: string;
  name: string;
  type: DetectType;
  status: TaskStatus;
  fileName: string;
  fileSize: number;
  createdAt: string;
  updatedAt: string;
  duration?: number; // ms
  objectCount?: number;
  topClass?: string;
  confidence?: number;
  thumbnail?: string;
  result?: DetectionResult;
  description?: string;
  tags?: string[];
}

export interface DashboardStats {
  totalTasks: number;
  todayTasks: number;
  totalObjects: number;
  avgConfidence: number;
  successRate: number;
}

export interface ChartDataPoint {
  date: string;
  tasks: number;
  objects: number;
}

export interface ClassDistribution {
  name: string;
  count: number;
  percentage: number;
}
