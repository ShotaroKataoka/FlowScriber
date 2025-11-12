export interface Project {
  sessionId: string;
  name: string;
  createdAt: string; // ISO 8601
  thumbnailPath: string;
  frameCount: number;
  duration: number; // seconds
}

export interface TrashMetadata {
  deletedAt: string;
  deletedFrom: string;
  originalPath: string;
}

export interface TrashedProject {
  sessionId: string;
  name: string;
  deletedAt: string;
  thumbnailPath: string;
  frameCount: number;
  duration: number;
}
