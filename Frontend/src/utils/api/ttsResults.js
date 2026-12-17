// Демонстрационный API-сервис результатов TTS-сравнения.
// Работает так же, как будет работать PostgREST: те же функции, те же данные.
// При появлении реальных таблиц в PostgreSQL функции заменяются на fetch-запросы,
// а компоненты менять не нужно.

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const clone = (value) => JSON.parse(JSON.stringify(value));

let demoNextId = 4;

const demoModels = [
  { id: 1, name: "Silero" },
  { id: 2, name: "Piper" },
  { id: 3, name: "Vosk-TTS" },
];

const demoStatuses = [
  { id: 1, name: "Черновик" },
  { id: 2, name: "В обработке" },
  { id: 3, name: "Завершён" },
];

const demoResults = [
  {
    id: 1,
    title: "Сравнение моделей на новостном тексте",
    source_file_name: "news_original.wav",
    source_transcription: "Сегодня в городе ожидается переменная облачность без осадков.",
    synthesis_text: "Сегодня в городе ожидается переменная облачность без осадков.",
    model_id: 1,
    status_id: 3,
    rank: 1,
    created_at: "2026-12-01",
  },
  {
    id: 2,
    title: "Чтение сказки вслух",
    source_file_name: "fairytale_original.wav",
    source_transcription: "Жили-были старик со старухою у самого синего моря.",
    synthesis_text: "Жили-были старик со старухою у самого синего моря.",
    model_id: 2,
    status_id: 2,
    rank: 2,
    created_at: "2026-12-05",
  },
  {
    id: 3,
    title: "Короткие фразы навигатора",
    source_file_name: "navigator_original.wav",
    source_transcription: "Через двести метров поверните направо.",
    synthesis_text: "Через двести метров поверните направо.",
    model_id: 3,
    status_id: 1,
    rank: null,
    created_at: "2026-12-10",
  },
];

const demoDictionaryApi = (demoItems) => ({
  list: async () => {
    await delay(100);
    return clone(demoItems);
  },
  add: async (record) => {
    await delay(100);

    demoItems.push({ id: demoNextId++, ...record });
  },
  update: async (id, changes) => {
    await delay(100);
    const item = demoItems.find((i) => i.id === id);

    if (item) {
      Object.assign(item, changes);
    }
  },
  remove: async (id) => {
    await delay(100);

    const index = demoItems.findIndex((i) => i.id === id);

    if (index !== -1) {
      demoItems.splice(index, 1);
    }
  },
});

export const ttsModelsApi = demoDictionaryApi(demoModels);
export const comparisonStatusesApi = demoDictionaryApi(demoStatuses);

export const dictionaries = [
  { key: "tts_models", title: "TTS-модели", api: ttsModelsApi },
  { key: "comparison_statuses", title: "Статусы экспериментов", api: comparisonStatusesApi },
];

const applySearch = (items, search) => {
  const query = (search ?? "").trim().toLowerCase();

  if (!query) {
    return items;
  }

  return items.filter((item) => item.title.toLowerCase().includes(query));
};

const sortItems = (items, sort) => {
  const direction = sort.direction === "desc" ? -1 : 1;

  return [...items].sort((a, b) => {
    const aValue = a[sort.field] ?? "";
    const bValue = b[sort.field] ?? "";

    if (aValue < bValue) {
      return -1 * direction;
    }

    if (aValue > bValue) {
      return 1 * direction;
    }

    return a.id - b.id;
  });
};

export const getResults = async ({ sort = { field: "id", direction: "asc" }, filters = {} } = {}) => {
  await delay(100);
  const items = sortItems(applySearch(clone(demoResults), filters.search), sort);
  return { items, total: items.length };
};

export const getResult = async (id) => {
  await delay(100);
  const [item] = demoResults.filter((r) => r.id === id);
  return item ? clone(item) : null;
};

export const deleteResult = async (id) => {
  await delay(100);

  const index = demoResults.findIndex((r) => r.id === id);

  if (index !== -1) {
    demoResults.splice(index, 1);
  }
};

export const addResult = async (record) => {
  await delay(100);
  demoResults.push({ id: demoNextId++, created_at: new Date().toISOString().slice(0, 10), ...record });
};

export const updateResult = async (id, record) => {
  await delay(100);

  const item = demoResults.find((r) => r.id === id);

  if (item) {
    Object.assign(item, record);
  }
};

export const validateResultData = (record) => {
  const errors = {};
  const title = (record.title ?? "").trim();
  const sourceTranscription = (record.source_transcription ?? "").trim();
  const synthesisText = (record.synthesis_text ?? "").trim();
  const rank = record.rank;

  if (!title) {
    errors["title"] = ["Название эксперимента должно быть заполнено"];
  } else if (title.length > 128) {
    errors["title"] = ["Название эксперимента слишком длинное (>128)"];
  }

  if (!record.source_file_name) {
    errors["source_file_name"] = ["Исходная аудиозапись должна быть выбрана"];
  }

  if (!sourceTranscription) {
    errors["source_transcription"] = ["Транскрипция исходной записи должна быть заполнена"];
  } else if (sourceTranscription.length > 2000) {
    errors["source_transcription"] = ["Транскрипция слишком длинная (>2000)"];
  }

  if (!synthesisText) {
    errors["synthesis_text"] = ["Текст для синтеза должен быть заполнен"];
  } else if (synthesisText.length > 2000) {
    errors["synthesis_text"] = ["Текст для синтеза слишком длинный (>2000)"];
  }

  if (!record.model_id) {
    errors["model_id"] = ["TTS-модель должна быть выбрана"];
  }

  if (!record.status_id) {
    errors["status_id"] = ["Статус должен быть выбран"];
  }

  if (rank !== null && rank !== undefined && rank !== "" && !(Number.isInteger(Number(rank)) && Number(rank) > 0)) {
    errors["rank"] = ["Место в рейтинге должно быть целым положительным числом"];
  }

  return errors;
};
