import "./styles.css";

import { useEffect, useState } from "react";

import EditPanel from "../../components/EditPanel/EditPanel.jsx";
import TtsResultForm from "../../components/TtsResultForm/TtsResultForm.jsx";
import { deleteResult, getResult, updateResult, validateResultData } from "../../utils/api/ttsResults.js";

const EditResult = ({ resultId, onUpdate }) => {
  const [loaded, setLoaded] = useState({ id: null, record: null });
  const [errors, setErrors] = useState({});
  const [saveError, setSaveError] = useState("");

  useEffect(() => {
    if (!resultId) {
      return;
    }

    let actual = true;

    getResult(resultId).then((data) => {
      if (actual && data) {
        setLoaded({ id: resultId, record: data });
        setErrors({});
      }
    });

    return () => {
      actual = false;
    };
  }, [resultId]);

  const currentResult = loaded.id === resultId ? loaded.record : null;

  const changeResult = (key, value) => {
    setLoaded((prev) => ({ ...prev, record: { ...prev.record, [key]: value } }));
  };

  const saveResultHandler = () => {
    const validation = validateResultData(currentResult);

    if (Object.keys(validation).length) {
      setErrors(validation);
      return;
    }

    setErrors({});
    setSaveError("");
    updateResult(currentResult.id, currentResult)
      .then(() => onUpdate())
      .catch((e) => setSaveError(e.message));
  };

  const deleteResultHandler = (id) => {
    setSaveError("");
    deleteResult(id)
      .then(() => onUpdate())
      .catch((e) => setSaveError(e.message));
  };

  return (
    <div className="edit-section">
      {currentResult && (
        <EditPanel
          title="Редактирование записи"
          error={saveError}
          onSave={saveResultHandler}
          onDelete={() => deleteResultHandler(resultId)}
        >
          <TtsResultForm record={currentResult} errors={errors} onChange={changeResult} />
        </EditPanel>
      )}
    </div>
  );
};

export default EditResult;
