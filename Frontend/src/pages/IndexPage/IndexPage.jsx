import "../../components/EditPanel/styles.css";
import "../../components/SelectTable/styles.css";
import "./styles.css";

import { useCallback, useEffect, useState } from "react";

import Button from "../../components/Button/Button.jsx";
import Card from "../../components/Card/Card.jsx";
import Modal from "../../components/Modal/Modal.jsx";
import PageLayout from "../../components/PageLayout/PageLayout.jsx";
import TtsResultForm from "../../components/TtsResultForm/TtsResultForm.jsx";
import {
  addResult,
  comparisonStatusesApi,
  getResults,
  ttsModelsApi,
  validateResultData,
} from "../../utils/api/ttsResults.js";
import EditResult from "./EditResult.jsx";
import ResultFilters from "./ResultFilters.jsx";

const columns = [
  { key: "title", title: "Название эксперимента" },
  { key: "model_id", title: "TTS-модель" },
  { key: "status_id", title: "Статус" },
  { key: "rank", title: "Место в рейтинге" },
  { key: "created_at", title: "Дата создания" },
];

const IndexPage = () => {
  const [sort, setSort] = useState({ field: "id", direction: "asc" });
  const [filters, setFilters] = useState({});
  const [resultList, setResultList] = useState({ items: [], total: 0 });
  const [models, setModels] = useState([]);
  const [statuses, setStatuses] = useState([]);
  const [currentResultId, setCurrentResultId] = useState(null);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [newResult, setNewResult] = useState({});
  const [addErrors, setAddErrors] = useState({});
  const [addError, setAddError] = useState("");

  useEffect(() => {
    ttsModelsApi.list().then(setModels);
    comparisonStatusesApi.list().then(setStatuses);
  }, []);

  const modelName = (id) => models.find((m) => m.id === id)?.name ?? "";
  const statusName = (id) => statuses.find((s) => s.id === id)?.name ?? "";

  const openAddDialog = () => {
    setNewResult({});
    setAddErrors({});
    setAddError("");
    setIsAddOpen(true);
  };

  const closeAddDialog = () => setIsAddOpen(false);

  const changeNewResult = (key, value) => {
    setNewResult((prev) => ({ ...prev, [key]: value }));
  };

  const updateResultList = useCallback(() => {
    getResults({ sort, filters }).then((data) => {
      setResultList(data);
      setCurrentResultId((prev) => (data.items.some((r) => r.id === prev) ? prev : (data.items[0]?.id ?? null)));
    });
  }, [sort, filters]);

  useEffect(() => {
    void updateResultList();
  }, [updateResultList]);

  const toggleSort = (field) => {
    setSort((prev) => ({ field, direction: prev.field === field && prev.direction === "asc" ? "desc" : "asc" }));
  };

  const saveNewResult = () => {
    const validation = validateResultData(newResult);

    if (Object.keys(validation).length) {
      setAddErrors(validation);
      return;
    }

    setAddErrors({});
    setAddError("");
    addResult(newResult)
      .then(() => {
        closeAddDialog();
        updateResultList();
      })
      .catch((e) => setAddError(e.message));
  };

  return (
    <>
      <PageLayout title="Результаты TTS-сравнения">
        <div className="main-table">
          <Card>
            <div className="table-title">
              <h3>Результаты экспериментов</h3>
              <Button type="secondary" onClick={openAddDialog}>
                +
              </Button>
            </div>
            <ResultFilters
              onApply={(newFilters) => {
                setFilters(newFilters);
              }}
            />
            <table className="item-table">
              <thead>
                <tr>
                  {columns.map((col) => (
                    <th key={col.key} className="sortable" onClick={() => toggleSort(col.key)}>
                      {col.title} {sort.field === col.key && (sort.direction === "asc" ? "↑" : "↓")}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {resultList.items.map((r) => (
                  <tr
                    key={r.id}
                    onClick={() => setCurrentResultId(r.id)}
                    className={r.id === currentResultId ? "selected" : ""}
                  >
                    <td>{r.title}</td>
                    <td>{modelName(r.model_id)}</td>
                    <td>{statusName(r.status_id)}</td>
                    <td>{r.rank ?? "—"}</td>
                    <td>{r.created_at}</td>
                  </tr>
                ))}
                {resultList.items.length === 0 && (
                  <tr>
                    <td colSpan={columns.length}>Записи не найдены</td>
                  </tr>
                )}
              </tbody>
            </table>
          </Card>
        </div>
        <EditResult resultId={currentResultId} onUpdate={updateResultList} />
      </PageLayout>
      {isAddOpen && (
        <Modal title="Новый эксперимент" onClose={closeAddDialog}>
          <TtsResultForm record={newResult} errors={addErrors} onChange={changeNewResult} />
          {addError && <p className="save-error">{addError}</p>}
          <div className="edit-buttons-section">
            <Button type="secondary" onClick={closeAddDialog}>
              Отмена
            </Button>
            <Button type="success" onClick={saveNewResult}>
              Сохранить
            </Button>
          </div>
        </Modal>
      )}
    </>
  );
};

export default IndexPage;
