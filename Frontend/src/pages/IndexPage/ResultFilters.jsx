import { useState } from "react";

import Button from "../../components/Button/Button.jsx";

import "./styles.css";

const emptyFilters = { search: "" };

const ResultFilters = ({ onApply }) => {
  const [draft, setDraft] = useState(emptyFilters);

  const setField = (field) => (e) => setDraft((prev) => ({ ...prev, [field]: e.target.value }));

  return (
    <div className="table-filters">
      <div className="table-inputs">
        <div className="name-search">
          <input placeholder="Поиск по названию эксперимента" value={draft.search} onChange={setField("search")} />
        </div>
      </div>
      <Button type="secondary" onClick={() => onApply(draft)}>
        Применить фильтры
      </Button>
    </div>
  );
};

export default ResultFilters;
