use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Project {
    pub session_id: String,
    pub name: String,
    pub created_at: String, // ISO 8601
    pub thumbnail_path: String,
    pub frame_count: usize,
    pub duration: f64, // seconds
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ProjectMetadata {
    pub name: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct TrashMetadata {
    pub deleted_at: String,
    pub deleted_from: String,
    pub original_path: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct TrashedProject {
    pub session_id: String,
    pub name: String,
    pub deleted_at: String,
    pub thumbnail_path: String,
    pub frame_count: usize,
    pub duration: f64,
}
