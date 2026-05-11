use serde::{Deserialize, Serialize};
use std::fs;
use std::path::{Path, PathBuf};

const SKILL_MD_TEMPLATE: &str = r#"---
id: <skill-id>
agentId: <agent-id>
name: <skill-name>
description: <short-description>
category: retrieval
status: draft
tags:
  - tag-a
  - tag-b
params: []
filePath: ""
callCount: 0
avgLatencyMs: 0
createdAt: 1970-01-01T00:00:00.000Z
updatedAt: 1970-01-01T00:00:00.000Z
---

# <skill-name>

## Description

<short-description>

## Implementation

Write the skill implementation here.
"#;

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SkillParam {
    pub key: String,
    pub label: String,
    pub r#type: String,
    pub value: serde_json::Value,
    pub options: Option<Vec<String>>,
    pub description: Option<String>,
    pub required: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Skill {
    pub id: String,
    pub agent_id: String,
    pub name: String,
    pub description: String,
    pub category: String,
    pub status: String,
    pub tags: Vec<String>,
    pub params: Vec<SkillParam>,
    pub file_path: Option<String>,
    pub call_count: i64,
    pub avg_latency_ms: i64,
    pub created_at: String,
    pub updated_at: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Agent {
    pub id: String,
    pub name: String,
    pub description: String,
    pub icon: String,
    pub color: String,
    pub status: String,
    pub skill_ids: Vec<String>,
    pub created_at: String,
    pub updated_at: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SkillStoreSnapshot {
    pub agents: Vec<Agent>,
    pub skills: Vec<Skill>,
    pub selected_agent_id: Option<String>,
    pub selected_skill_id: Option<String>,
    pub search_query: String,
    pub active_category: String,
    pub is_new_skill_open: bool,
    pub is_edit_skill_open: bool,
    pub loading: bool,
    pub error: Option<String>,
    #[serde(default)]
    pub parse_errors: Vec<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SaveAgentsArgs {
    pub agents: Vec<Agent>,
    pub dir_path: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct LoadSkillsArgs {
    pub dir_path: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SaveSkillArgs {
    pub skill: Skill,
    pub dir_path: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct RunSkillArgs {
    pub skill_id: String,
    pub input: std::collections::HashMap<String, serde_json::Value>,
    pub skill_dir_path: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct RunSkillResult {
    pub success: bool,
    pub output: String,
    pub error: Option<String>,
    pub latency_ms: u128,
    pub skill_name: String,
    pub file_found: bool,
}

fn agents_json_path(dir_path: &str) -> PathBuf {
    Path::new(dir_path).join("agents.json")
}

fn load_agents_from_disk(dir_path: &str) -> Option<Vec<Agent>> {
    let path = agents_json_path(dir_path);
    let contents = fs::read_to_string(&path).ok()?;
    serde_json::from_str::<Vec<Agent>>(&contents).ok()
}

fn save_agents_to_disk(agents: &[Agent], dir_path: &str) -> Result<(), String> {
    let path = agents_json_path(dir_path);
    if let Some(parent) = path.parent() {
        fs::create_dir_all(parent).map_err(|e| e.to_string())?;
    }
    let json = serde_json::to_string_pretty(agents).map_err(|e| e.to_string())?;
    fs::write(&path, json).map_err(|e| e.to_string())
}

fn empty_snapshot() -> SkillStoreSnapshot {
    SkillStoreSnapshot {
        agents: Vec::new(),
        skills: Vec::new(),
        selected_agent_id: None,
        selected_skill_id: None,
        search_query: String::new(),
        active_category: "all".into(),
        is_new_skill_open: false,
        is_edit_skill_open: false,
        loading: false,
        error: None,
        parse_errors: Vec::new(),
    }
}

fn derive_agents_from_skills(skills: &[Skill]) -> Vec<Agent> {
    use std::collections::BTreeMap;
    let empty_date = "1970-01-01T00:00:00.000Z".to_string();
    let mut groups: BTreeMap<String, Vec<String>> = BTreeMap::new();
    for skill in skills {
        groups.entry(skill.agent_id.clone()).or_default().push(skill.id.clone());
    }
    groups
        .into_iter()
        .map(|(agent_id, skill_ids)| {
            let (name, description, icon, color) = if agent_id == "default" {
                ("默认 Agent".to_string(), "未归类的技能".to_string(), "DF".to_string(), "blue".to_string())
            } else {
                let title = agent_id.replace('-', " ");
                (title.clone(), format!("从 {} 派生", agent_id), agent_id.chars().take(2).collect::<String>().to_uppercase(), "purple".to_string())
            };
            Agent {
                id: agent_id,
                name,
                description,
                icon,
                color,
                status: "active".into(),
                skill_ids,
                created_at: empty_date.clone(),
                updated_at: empty_date.clone(),
            }
        })
        .collect()
}

fn find_skill_md_files(dir: &Path, files: &mut Vec<PathBuf>) -> Result<(), String> {
    for entry in fs::read_dir(dir).map_err(|e| e.to_string())? {
        let entry = entry.map_err(|e| e.to_string())?;
        let path = entry.path();
        if path.is_dir() {
            find_skill_md_files(&path, files)?;
        } else if path.file_name().and_then(|n| n.to_str()) == Some("SKILL.md") {
            files.push(path);
        }
    }
    Ok(())
}

#[derive(Debug, Clone, Default, Serialize, Deserialize)]
#[serde(default, rename_all = "camelCase")]
struct SkillFrontmatter {
    id: String,
    agent_id: String,
    name: String,
    description: String,
    category: String,
    status: String,
    tags: Vec<String>,
    params: Vec<SkillParam>,
    file_path: String,
    call_count: i64,
    avg_latency_ms: i64,
    created_at: String,
    updated_at: String,
}

#[derive(Debug, Clone, Default)]
struct SkillFileContent {
    frontmatter: Option<SkillFrontmatter>,
    body: String,
}

fn default_skill_frontmatter(path: Option<&Path>) -> SkillFrontmatter {
    let file_path = path.map(|p| p.to_string_lossy().to_string()).unwrap_or_default();
    SkillFrontmatter {
        id: String::new(),
        agent_id: String::new(),
        name: String::new(),
        description: String::new(),
        category: "other".into(),
        status: "draft".into(),
        tags: Vec::new(),
        params: Vec::new(),
        file_path,
        call_count: 0,
        avg_latency_ms: 0,
        created_at: "1970-01-01T00:00:00.000Z".into(),
        updated_at: "1970-01-01T00:00:00.000Z".into(),
    }
}

fn split_frontmatter(contents: &str) -> Option<SkillFileContent> {
    let trimmed = contents.trim_start();
    let rest = trimmed.strip_prefix("---")?;
    let rest = rest.strip_prefix('\n').or_else(|| rest.strip_prefix("\r\n")).unwrap_or(rest);
    let (frontmatter, body) = rest.split_once("\n---\n")
        .or_else(|| rest.split_once("\r\n---\r\n"))
        .or_else(|| rest.split_once("\n---\r\n"))
        .or_else(|| rest.split_once("\r\n---\n"))
        .or_else(|| {
            let idx = rest.rfind("\n---")?;
            Some((&rest[..idx], &rest[idx + 4..]))
        })?;
    let normalized = frontmatter.replace("\r\n", "\n");
    let parsed = serde_yaml::from_str::<SkillFrontmatter>(&normalized).ok();
    Some(SkillFileContent { frontmatter: parsed, body: body.trim().to_string() })
}

fn normalize_body_description(body: &str) -> String {
    body.lines().map(str::trim).find(|line| !line.is_empty() && !line.starts_with('#')).unwrap_or_default().to_string()
}

fn parse_skill_file(path: &Path) -> Option<Skill> {
    let contents = fs::read_to_string(path).ok()?;
    let content = split_frontmatter(&contents).unwrap_or_default();
    let mut fm = content.frontmatter.unwrap_or_else(|| default_skill_frontmatter(Some(path)));
    if fm.id.is_empty() {
        fm.id = path
            .parent()
            .and_then(|p| p.file_name())
            .and_then(|n| n.to_str())
            .map(String::from)
            .or_else(|| path.file_stem().and_then(|s| s.to_str()).map(String::from))?;
    }
    if fm.agent_id.is_empty() {
        fm.agent_id = "default".into();
    }
    if fm.name.is_empty() {
        fm.name = fm.id.clone();
    }
    if fm.category.is_empty() {
        fm.category = "other".into();
    }
    if fm.status.is_empty() {
        fm.status = "active".into();
    }
    if fm.description.trim().is_empty() {
        fm.description = normalize_body_description(&content.body);
    }
    Some(Skill {
        id: fm.id,
        agent_id: fm.agent_id,
        name: fm.name,
        description: fm.description,
        category: fm.category,
        status: fm.status,
        tags: fm.tags,
        params: fm.params,
        file_path: Some(path.to_string_lossy().to_string()),
        call_count: fm.call_count,
        avg_latency_ms: fm.avg_latency_ms,
        created_at: fm.created_at,
        updated_at: fm.updated_at,
    })
}

fn serialize_frontmatter(skill: &Skill, body: Option<&str>) -> String {
    let body = body.unwrap_or(&skill.description);
    let frontmatter = SkillFrontmatter {
        id: skill.id.clone(),
        agent_id: skill.agent_id.clone(),
        name: skill.name.clone(),
        description: skill.description.clone(),
        category: skill.category.clone(),
        status: skill.status.clone(),
        tags: skill.tags.clone(),
        params: skill.params.clone(),
        file_path: skill.file_path.clone().unwrap_or_default(),
        call_count: skill.call_count,
        avg_latency_ms: skill.avg_latency_ms,
        created_at: skill.created_at.clone(),
        updated_at: skill.updated_at.clone(),
    };
    let mut yaml = serde_yaml::to_string(&frontmatter).unwrap_or_default();
    if !yaml.ends_with('\n') {
        yaml.push('\n');
    }
    format!("---\n{}---\n\n# {}\n\n## Description\n\n{}\n\n## Implementation\n\n{}\n", yaml, skill.name, skill.description, body)
}

#[tauri::command]
fn load_skills(dir_path: String) -> Result<SkillStoreSnapshot, String> {
    let root = Path::new(&dir_path);
    if !root.exists() {
        return Ok(empty_snapshot());
    }
    let mut files = Vec::new();
    find_skill_md_files(root, &mut files)?;

    let mut snapshot = empty_snapshot();

    if files.is_empty() {
        if let Some(disk_agents) = load_agents_from_disk(&dir_path) {
            snapshot.selected_agent_id = disk_agents.first().map(|a| a.id.clone());
            snapshot.agents = disk_agents;
        }
        return Ok(snapshot);
    }

    let mut loaded_skills = Vec::new();
    let mut parse_errors = Vec::new();
    let now = "1970-01-01T00:00:00.000Z".to_string();
    for path in files {
        let path_str = path.to_string_lossy().to_string();
        let file_name = path.file_stem().and_then(|s| s.to_str()).unwrap_or("unknown");
        match parse_skill_file(&path) {
            Some(skill) => loaded_skills.push(skill),
            None => {
                let error_msg = format!("解析失败: {}", path_str);
                parse_errors.push(error_msg.clone());
                loaded_skills.push(Skill {
                    id: format!("parse-error-{}", file_name),
                    agent_id: "default".into(),
                    name: format!("[解析失败] {}", file_name),
                    description: error_msg,
                    category: "other".into(),
                    status: "disabled".into(),
                    tags: vec!["parse-error".into()],
                    params: Vec::new(),
                    file_path: Some(path_str),
                    call_count: 0,
                    avg_latency_ms: 0,
                    created_at: now.clone(),
                    updated_at: now.clone(),
                });
            }
        }
    }

    let agents = load_agents_from_disk(&dir_path)
        .unwrap_or_else(|| derive_agents_from_skills(&loaded_skills));

    snapshot.agents = agents;
    snapshot.skills = loaded_skills;
    snapshot.selected_agent_id = snapshot.agents.first().map(|a| a.id.clone());
    snapshot.selected_skill_id = snapshot.skills.first().map(|s| s.id.clone());
    snapshot.parse_errors = parse_errors;
    Ok(snapshot)
}

#[tauri::command]
fn save_skill(skill: Skill, dir_path: String) -> Result<(), String> {
    let skill_dir = Path::new(&dir_path).join(&skill.agent_id).join(&skill.id);
    fs::create_dir_all(&skill_dir).map_err(|e| e.to_string())?;
    let file_path = skill_dir.join("SKILL.md");
    let mut skill = skill;
    let previous_body = skill.description.clone();
    skill.file_path = Some(file_path.to_string_lossy().to_string());
    let payload = serialize_frontmatter(&skill, Some(&previous_body));
    fs::write(&file_path, payload).map_err(|e| e.to_string())?;

    let mut agents = load_agents_from_disk(&dir_path).unwrap_or_else(Vec::new);
    let agent = agents.iter_mut().find(|a| a.id == skill.agent_id);
    if let Some(agent) = agent {
        if !agent.skill_ids.contains(&skill.id) {
            agent.skill_ids.push(skill.id.clone());
        }
    }
    save_agents_to_disk(&agents, &dir_path)?;

    Ok(())
}

#[tauri::command]
fn build_skill_payload(skill: Skill) -> String {
    serialize_frontmatter(&skill, None)
}

#[tauri::command]
fn skill_md_template() -> String {
    SKILL_MD_TEMPLATE.to_string()
}

#[tauri::command]
fn run_skill(skill_id: String, input: std::collections::HashMap<String, serde_json::Value>, skill_dir_path: Option<String>) -> Result<RunSkillResult, String> {
    let started = std::time::Instant::now();

    if let Some(dir_path) = &skill_dir_path {
        let root = Path::new(dir_path);
        let mut files = Vec::new();
        let _ = find_skill_md_files(root, &mut files);

        for path in &files {
            if let Some(skill) = parse_skill_file(path) {
                if skill.id == skill_id {
                    let contents = fs::read_to_string(path).unwrap_or_default();
                    let body = split_frontmatter(&contents)
                        .map(|c| c.body)
                        .unwrap_or_default();
                    let impl_section = body.split("## Implementation")
                        .nth(1)
                        .map(|s| s.trim())
                        .unwrap_or("");
                    let summary = if impl_section.is_empty() {
                        format!("技能 {} 已找到文件，但无 Implementation 部分", skill.name)
                    } else {
                        let first_lines: Vec<&str> = impl_section.lines().take(5).collect();
                        format!("技能: {}\n文件: {}\nImplementation 预览:\n{}", skill.name, path.to_string_lossy(), first_lines.join("\n"))
                    };
                    return Ok(RunSkillResult {
                        success: true,
                        output: summary,
                        error: None,
                        latency_ms: started.elapsed().as_millis(),
                        skill_name: skill.name,
                        file_found: true,
                    });
                }
            }
        }
    }

    Ok(RunSkillResult {
        success: true,
        output: format!("Skill {} executed with {} input field(s) (未找到磁盘文件，使用默认输出)", skill_id, input.len()),
        error: None,
        latency_ms: started.elapsed().as_millis(),
        skill_name: skill_id.clone(),
        file_found: false,
    })
}

#[tauri::command]
fn delete_skill_file(file_path: String, agent_id: String, skill_id: String, dir_path: String) -> Result<(), String> {
    let path = Path::new(&file_path);
    if path.exists() {
        fs::remove_file(path).map_err(|e| e.to_string())?;
        let parent = path.parent();
        if let Some(dir) = parent {
            if dir.is_dir() {
                let _ = fs::remove_dir(dir);
            }
        }
    }

    let mut agents = load_agents_from_disk(&dir_path).unwrap_or_else(Vec::new);
    let agent = agents.iter_mut().find(|a| a.id == agent_id);
    if let Some(agent) = agent {
        agent.skill_ids.retain(|id| id != &skill_id);
    }
    save_agents_to_disk(&agents, &dir_path)?;

    Ok(())
}

#[tauri::command]
fn save_agents(agents: Vec<Agent>, dir_path: String) -> Result<(), String> {
    save_agents_to_disk(&agents, &dir_path)
}

#[tauri::command]
fn load_agents(dir_path: String) -> Result<Vec<Agent>, String> {
    match load_agents_from_disk(&dir_path) {
        Some(agents) => Ok(agents),
        None => Ok(Vec::new()),
    }
}

#[tauri::command]
fn get_default_skill_dir() -> String {
    if let Some(home) = dirs::home_dir() {
        let claude_skills = home.join(".claude").join("skills");
        if claude_skills.exists() {
            return claude_skills.to_string_lossy().to_string();
        }
    }
    let base = dirs::data_local_dir()
        .or_else(|| dirs::home_dir())
        .unwrap_or_else(|| PathBuf::from("."));
    base.join("skillhub").to_string_lossy().to_string()
}

#[tauri::command]
fn greet(name: &str) -> String {
    format!("Hello, {}! You've been greeted from Rust!", name)
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_dialog::init())
        .invoke_handler(tauri::generate_handler![greet, load_skills, save_skill, run_skill, skill_md_template, build_skill_payload, delete_skill_file, get_default_skill_dir, save_agents, load_agents])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn parse_minimal_frontmatter() {
        let yaml = "name: angular-migration\ndescription: Migrate from AngularJS to Angular.";
        let result = serde_yaml::from_str::<SkillFrontmatter>(yaml);
        assert!(result.is_ok(), "Failed to parse: {:?}", result.err());
        let fm = result.unwrap();
        assert_eq!(fm.name, "angular-migration");
        assert_eq!(fm.description, "Migrate from AngularJS to Angular.");
    }

    #[test]
    fn parse_full_claude_skill_md() {
        let content = "---\nname: writing-plans\ndescription: Use when you have a spec.\n---\n\n# Writing Plans\n\n## Overview\n\nSome content.";
        let result = split_frontmatter(content);
        assert!(result.is_some(), "split_frontmatter returned None");
        let parsed = result.unwrap();
        assert!(parsed.frontmatter.is_some(), "frontmatter is None");
        let fm = parsed.frontmatter.unwrap();
        assert_eq!(fm.name, "writing-plans");
        assert_eq!(fm.id, ""); // default
    }

    #[test]
    fn parse_skill_file_from_claude_dir() {
        let path = Path::new(r"C:\Users\sunjie\.claude\skills\writing-plans\SKILL.md");
        if !path.exists() {
            eprintln!("Skipping test: file not found");
            return;
        }
        let result = parse_skill_file(path);
        assert!(result.is_some(), "parse_skill_file returned None for {:?}", path);
        let skill = result.unwrap();
        assert_eq!(skill.name, "writing-plans");
    }
}
