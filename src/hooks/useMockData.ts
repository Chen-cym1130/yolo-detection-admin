// ===================== Mock 数据服务 =====================
import type { DetectionTask, DashboardStats, ChartDataPoint, ClassDistribution, DetectionBox } from '@/types';

// COCO 80类标签
export const COCO_CLASSES = [
  'person','bicycle','car','motorcycle','airplane','bus','train','truck','boat',
  'traffic light','fire hydrant','stop sign','parking meter','bench','bird','cat',
  'dog','horse','sheep','cow','elephant','bear','zebra','giraffe','backpack',
  'umbrella','handbag','tie','suitcase','frisbee','skis','snowboard','sports ball',
  'kite','baseball bat','baseball glove','skateboard','surfboard','tennis racket',
  'bottle','wine glass','cup','fork','knife','spoon','bowl','banana','apple',
  'sandwich','orange','broccoli','carrot','hot dog','pizza','donut','cake','chair',
  'couch','potted plant','bed','dining table','toilet','tv','laptop','mouse',
  'remote','keyboard','cell phone','microwave','oven','toaster','sink','refrigerator',
  'book','clock','vase','scissors','teddy bear','hair drier','toothbrush'
];

const BOX_COLORS = [
  '#EF4444','#3B82F6','#10B981','#F59E0B','#8B5CF6',
  '#EC4899','#06B6D4','#84CC16','#F97316','#6366F1'
];

export function generateMockBoxes(count = 3): DetectionBox[] {
  return Array.from({ length: count }, (_, i) => {
    const cls = COCO_CLASSES[Math.floor(Math.random() * 20)];
    const x = Math.random() * 0.6;
    const y = Math.random() * 0.6;
    return {
      class: cls,
      confidence: 0.6 + Math.random() * 0.38,
      x, y,
      width: 0.1 + Math.random() * 0.3,
      height: 0.1 + Math.random() * 0.3,
      color: BOX_COLORS[i % BOX_COLORS.length],
    };
  });
}

// 生成模拟任务列表
function makeTask(id: number): DetectionTask {
  const types = ['image', 'video'] as const;
  const statuses = ['completed', 'completed', 'completed', 'failed', 'running', 'pending'] as const;
  const type = types[id % 2];
  const status = statuses[id % statuses.length];
  const now = new Date(Date.now() - id * 3600000 * 2);
  const boxes = generateMockBoxes(2 + (id % 5));
  const topBox = boxes.reduce((a, b) => a.confidence > b.confidence ? a : b);
  return {
    id: String(id),
    name: `检测任务-${String(id).padStart(4, '0')}`,
    type,
    status,
    fileName: type === 'image' ? `image_${id}.jpg` : `video_${id}.mp4`,
    fileSize: type === 'image' ? 1024 * (200 + id * 30) : 1024 * 1024 * (5 + id),
    createdAt: now.toISOString(),
    updatedAt: new Date(now.getTime() + 5000).toISOString(),
    duration: status === 'completed' ? 800 + id * 120 : undefined,
    objectCount: status === 'completed' ? boxes.length : undefined,
    topClass: status === 'completed' ? topBox.class : undefined,
    confidence: status === 'completed' ? topBox.confidence : undefined,
    result: status === 'completed' ? {
      boxes,
      inferenceTime: 120 + id * 15,
      imageWidth: 640,
      imageHeight: 480,
    } : undefined,
    description: `由系统自动生成的${type === 'image' ? '图像' : '视频'}检测任务`,
    tags: ['YOLOv3', type === 'image' ? '图像' : '视频', status === 'completed' ? '已完成' : '进行中'],
  };
}

export const MOCK_TASKS: DetectionTask[] = Array.from({ length: 42 }, (_, i) => makeTask(i + 1));

export function getDashboardStats(): DashboardStats {
  const completed = MOCK_TASKS.filter(t => t.status === 'completed');
  const totalObjects = completed.reduce((s, t) => s + (t.objectCount ?? 0), 0);
  const avgConf = completed.reduce((s, t) => s + (t.confidence ?? 0), 0) / (completed.length || 1);
  const today = new Date().toDateString();
  const todayTasks = MOCK_TASKS.filter(t => new Date(t.createdAt).toDateString() === today).length;
  return {
    totalTasks: MOCK_TASKS.length,
    todayTasks,
    totalObjects,
    avgConfidence: avgConf,
    successRate: completed.length / MOCK_TASKS.length,
  };
}

export function getTrendData(): ChartDataPoint[] {
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(Date.now() - (6 - i) * 86400000);
    return {
      date: `${d.getMonth() + 1}/${d.getDate()}`,
      tasks: 3 + Math.floor(Math.random() * 8),
      objects: 10 + Math.floor(Math.random() * 30),
    };
  });
}

export function getClassDistribution(): ClassDistribution[] {
  const counts: Record<string, number> = {};
  MOCK_TASKS.forEach(t => {
    if (t.topClass) counts[t.topClass] = (counts[t.topClass] ?? 0) + 1;
  });
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([name, count]) => ({ name, count, percentage: count / total }));
}
