import { Button } from "./Button";
import { normalizeParamValue, parseOptionsJson, validateParam } from "../../lib/skillParam";
import type { ParamDraft } from "../../lib/skillParam";

function getErrorText(error?: string) {
  return error ? <span className="error-text">{error}</span> : null;
}

export function ParamEditor({ params, onChange }: { params: ParamDraft[]; onChange: (next: ParamDraft[]) => void }) {
  const updateParam = (index: number, patch: Partial<ParamDraft>) => onChange(params.map((param, paramIndex) => (paramIndex === index ? { ...param, ...patch } : param)));
  const addParam = () => onChange([...params, { key: "", label: "", type: "string", value: "", required: false, optionsInput: "" }]);
  const removeParam = (index: number) => onChange(params.filter((_, paramIndex) => paramIndex !== index));

  return (
    <div className="param-editor">
      <div className="panel-header compact">
        <h4>Params</h4>
        <Button variant="ghost" onClick={addParam}>添加参数</Button>
      </div>
      {params.length === 0 ? <p className="hero-text">暂无参数，点击添加参数。</p> : null}
      {params.map((param, index) => {
        const error = validateParam(param);
        return (
          <div className="param-row" key={index}>
            <input placeholder="key，例如 query" value={param.key} onChange={(e) => updateParam(index, { key: e.target.value })} />
            {getErrorText(error.key)}
            <input placeholder="label，例如 搜索词" value={param.label} onChange={(e) => updateParam(index, { label: e.target.value })} />
            {getErrorText(error.label)}
            <select
              value={param.type}
              onChange={(e) => {
                const nextType = e.target.value as ParamDraft["type"];
                updateParam(index, {
                  type: nextType,
                  value: nextType === "boolean" ? false : nextType === "number" ? 0 : "",
                  options: nextType === "select" ? param.options ?? [] : undefined,
                  optionsInput: nextType === "select" ? param.optionsInput ?? "[]" : undefined,
                });
              }}
            >
              <option value="string">string</option>
              <option value="number">number</option>
              <option value="boolean">boolean</option>
              <option value="select">select</option>
            </select>
            {param.type === "boolean" ? (
              <label className="inline-check">
                <input type="checkbox" checked={!!param.value} onChange={(e) => updateParam(index, { value: e.target.checked })} />
                {param.value ? "true" : "false"}
              </label>
            ) : (
              <>
                <input
                  placeholder={param.type === "number" ? "0" : "value"}
                  value={String(param.value ?? "")}
                  onChange={(e) => updateParam(index, { value: normalizeParamValue(param.type, e.target.value) })}
                />
                {getErrorText(error.value)}
              </>
            )}
            {param.type === "select" ? (
              <>
                <input
                  placeholder='options JSON，例如 ["A", "B"]'
                  value={param.optionsInput ?? JSON.stringify(param.options ?? [])}
                  onChange={(e) => {
                    const { value, error: optionsError } = parseOptionsJson(e.target.value);
                    updateParam(index, { options: value, optionsInput: e.target.value, optionsError });
                  }}
                />
                {getErrorText(error.options || param.optionsError || undefined)}
              </>
            ) : null}
            <input placeholder="description（可选）" value={param.description ?? ""} onChange={(e) => updateParam(index, { description: e.target.value })} />
            {getErrorText(error.description)}
            <label className="inline-check">
              <input type="checkbox" checked={param.required} onChange={(e) => updateParam(index, { required: e.target.checked })} /> required
            </label>
            <Button variant="ghost" onClick={() => removeParam(index)}>删除</Button>
          </div>
        );
      })}
    </div>
  );
}
