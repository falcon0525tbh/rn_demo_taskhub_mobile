export interface Task {
  id: string;
  title: string;
  description: string;
  status: number;
  priority: number;
  dueDate: string;
  assigneeId: string;
  assigneeName: string;
  createdBy: string;
  createdByName: string;
  createdAt: string;
  updatedAt: string;
}