export interface Project {
  sessionId: string;
  name: string;
  createdAt: string; // ISO 8601
  thumbnailPath: string;
  frameCount: number;
  duration: number; // seconds
}
