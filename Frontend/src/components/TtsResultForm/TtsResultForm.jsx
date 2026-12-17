import { useEffect, useId, useState } from "react";

import { comparisonStatusesApi, ttsModelsApi } from "../../utils/api/ttsResults.js";
import Label from "../Label/Label.jsx";

import "./styles.css";

const TtsResultForm = ({ record, errors = {}, onChange }) => {
  const [models, setModels] = useState([]);
  const [statuses, setStatuses] = useState([]);
  const formId = useId();

  useEffect(() => {
    ttsModelsApi.list().then(setModels);
    comparisonStatusesApi.list().then(setStatuses);
  }, []);

  const setField = (key) => (e) => onChange(key, e.target.value);
  const errorText = (key) => errors[key]?.join(" ");
  const fieldId = (key) => `${formId}-${key}`;

  const onFileChange = (e) => {
    const file = e.target.files?.[0];
    onChange("source_file_name", file ? file.name : "");
    onChange("source_file", file ?? null);
  };

  return (
    <div className="tts-result-form-container">
      <Label htmlFor={fieldId("title")} text="Название эксперимента" errorText={errorText("title")} />
      <input id={fieldId("title")} type="text" value={record.title ?? ""} onChange={setField("title")} />

      <Label
        htmlFor={fieldId("source_file_name")}
        text="Исходная аудиозапись"
        errorText={errorText("source_file_name")}
      />
      <input
        id={fieldId("source_file_name")}
        className="file-field"
        type="file"
        accept="audio/*"
        onChange={onFileChange}
      />
      {record.source_file_name && <p className="file-name">Выбран файл: {record.source_file_name}</p>}

      <Label
        htmlFor={fieldId("source_transcription")}
        text="Транскрипция исходной записи"
        errorText={errorText("source_transcription")}
      />
      <textarea
        id={fieldId("source_transcription")}
        value={record.source_transcription ?? ""}
        onChange={setField("source_transcription")}
      />

      <Label htmlFor={fieldId("synthesis_text")} text="Текст для синтеза" errorText={errorText("synthesis_text")} />
      <textarea
        id={fieldId("synthesis_text")}
        value={record.synthesis_text ?? ""}
        onChange={setField("synthesis_text")}
      />

      <Label htmlFor={fieldId("model_id")} text="TTS-модель" errorText={errorText("model_id")} />
      <select
        id={fieldId("model_id")}
        value={record.model_id ?? ""}
        onChange={(e) => onChange("model_id", Number(e.target.value))}
      >
        <option value="">Не выбрано</option>
        {models.map((m) => (
          <option key={m.id} value={m.id}>
            {m.name}
          </option>
        ))}
      </select>

      <Label htmlFor={fieldId("status_id")} text="Статус" errorText={errorText("status_id")} />
      <select
        id={fieldId("status_id")}
        value={record.status_id ?? ""}
        onChange={(e) => onChange("status_id", Number(e.target.value))}
      >
        <option value="">Не выбрано</option>
        {statuses.map((s) => (
          <option key={s.id} value={s.id}>
            {s.name}
          </option>
        ))}
      </select>

      <Label htmlFor={fieldId("rank")} text="Место в рейтинге" errorText={errorText("rank")} />
      <input
        id={fieldId("rank")}
        type="number"
        min={1}
        value={record.rank ?? ""}
        onChange={(e) => onChange("rank", e.target.value === "" ? null : Number(e.target.value))}
      />
    </div>
  );
};

export default TtsResultForm;
