import type { SkillFormValue, SkillParam } from "../types";

export type ParamDraft = SkillParam & { optionsInput?: string; optionsError?: string | null };

export type ParamError = {
  key?: string;
  label?: string;
  value?: string;
  options?: string;
  description?: string;
  required?: string;
};

export type FormError = {
  agentId?: string;
  name?: string;
  description?: string;
  tags?: string;
  params?: ParamError[];
};

export function normalizeTags(raw: string) {
  return raw.split(",").map((tag) => tag.trim()).filter(Boolean);
}

export function normalizeParamValue(type: SkillParam["type"], rawValue: string): string | number | boolean {
  if (type === "number") return Number(rawValue) || 0;
  if (type === "boolean") return rawValue === "true";
  return rawValue;
}

export function parseOptionsJson(raw: string): { value: string[] | undefined; error: string | null } {
  if (!raw.trim()) return { value: undefined, error: null };
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || !parsed.every((item) => typeof item === "string")) return { value: undefined, error: "options 必须是字符串数组，例如 [\"A\", \"B\"]" };
    return { value: parsed, error: null };
  } catch {
    return { value: undefined, error: "options 不是合法 JSON，请检查引号、逗号和括号" };
  }
}

export function validateParam(param: ParamDraft): ParamError {
  const errors: ParamError = {};
  if (!param.key.trim()) errors.key = "key 不能为空";
  else if (!/^[a-zA-Z_][a-zA-Z0-9_-]*$/.test(param.key.trim())) errors.key = "key 只能包含字母、数字、下划线或连字符，且不能以数字开头";
  if (!param.label.trim()) errors.label = "label 不能为空";
  if (param.type === "number" && Number.isNaN(Number(param.value))) errors.value = "number 类型必须是数字";
  if (param.type === "boolean" && typeof param.value !== "boolean") errors.value = "boolean 类型必须是 true 或 false";
  if (param.type === "select") {
    if (!param.options || param.options.length === 0) errors.options = "select 类型至少需要 1 个选项";
    if (!param.optionsInput?.trim()) errors.options = errors.options ?? "请输入 select 选项 JSON";
  }
  if (param.description && param.description.length > 120) errors.description = "description 不建议超过 120 个字符";
  return errors;
}

export function validateSkillForm(form: SkillFormValue, params: ParamDraft[]): FormError {
  const errors: FormError = { params: [] };
  if (!form.agentId) errors.agentId = "请选择所属 Agent";
  if (!form.name.trim()) errors.name = "名称不能为空";
  if (form.name.trim().length < 2) errors.name = errors.name ?? "名称至少 2 个字符";
  if (!form.description.trim()) errors.description = "描述不能为空";
  if (normalizeTags(form.tags).length === 0) errors.tags = "请至少添加 1 个标签，便于搜索和维护";
  params.forEach((param, index) => {
    const paramError = validateParam(param);
    if (Object.keys(paramError).length > 0) errors.params![index] = paramError;
  });
  return errors;
}
