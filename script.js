const WORKER_URL = "https://nutrifact-api.artem007kosta.workers.dev/";
const HISTORY_STORAGE_KEY = "nutrifact_myth_history_v1";
const MAX_HISTORY_ITEMS = 5;

let currentSuppGroup = "all";
let currentSuppGoal = "all";
let lastRenderedResult = null;

const mythsData = [
    {
        id: 0,
        query: "Протеин вреден для почек",
        category: "Спортпит",
        shortDesc: "Считается, что белковые коктейли перегружают и разрушают почки."
    },
    {
        id: 1,
        query: "От креатина заливает водой и выпадают волосы",
        category: "Спортпит",
        shortDesc: "Популярные страхи вокруг самой изученной добавки для силы."
    },
    {
        id: 2,
        query: "Нельзя есть после 18:00",
        category: "Питание",
        shortDesc: "Утверждение, что вечерний приём пищи автоматически идёт в жир."
    },
    {
        id: 3,
        query: "Детокс-соки очищают организм от шлаков",
        category: "Здоровье",
        shortDesc: "Обещание перезагрузить организм за пару дней на соках."
    },
    {
        id: 4,
        query: "Кардио натощак сжигает в разы больше жира",
        category: "Тренировки",
        shortDesc: "Мнение, что утренний бег на голодный желудок намного эффективнее для похудения."
    }
];

const supplementsData = [
    {
        name: "Креатин моногидрат",
        group: "A",
        goals: ["strength", "recovery"],
        badge: "Группа A • Доказано",
        badgeClass: "badge-green",
        desc: "Повышает силовые показатели и работоспособность при высокоинтенсивных нагрузках.",
        dosage: "3–5 г/день ежедневно (без обязательной загрузки), в любое удобное время.",
        guideUrl: "guides/creatine.html"
    },
    {
        name: "Сывороточный протеин",
        group: "A",
        goals: ["strength", "recovery"],
        badge: "Группа A • Доказано",
        badgeClass: "badge-green",
        desc: "Удобный источник полноценного белка для закрытия суточной потребности.",
        dosage: "20–30 г на порцию после тренировки или в течение дня при нехватке белка из еды.",
        guideUrl: "guides/whey-protein.html"
    },
    {
        name: "Кофеин",
        group: "A",
        goals: ["endurance", "strength"],
        badge: "Группа A • Доказано",
        badgeClass: "badge-green",
        desc: "Снижает субъективное восприятие нагрузки, повышает концентрацию и выносливость.",
        dosage: "3–6 мг/кг массы тела за 30–60 минут до нагрузки (начинать с малых доз).",
        guideUrl: "guides/caffeine.html"
    },
    {
        name: "Бета-аланин",
        group: "B",
        goals: ["endurance"],
        badge: "Группа B • Перспективно",
        badgeClass: "badge-amber",
        desc: "Повышает уровень карнозина в мышцах и помогает буферизовать закисление при нагрузках 1–4 минуты.",
        dosage: "3–6 г/день курсом от 4 недель (возможен безвредный покалывающий эффект — парестезия).",
        guideUrl: "guides/beta-alanine.html"
    },
    {
        name: "L-цитруллин (малат)",
        group: "B",
        goals: ["endurance", "strength"],
        badge: "Группа B • Перспективно",
        badgeClass: "badge-amber",
        desc: "Поддерживает синтез оксида азота и кровоток; данные по росту силовых результатов пока умеренные.",
        dosage: "6–8 г за 45–60 минут до тренировки.",
        guideUrl: "guides/citrulline.html"
    },
    {
        name: "BCAA",
        group: "C",
        goals: ["recovery"],
        badge: "Группа C • Недостаточно данных",
        badgeClass: "badge-red",
        desc: "Не даёт дополнительных преимуществ перед цельным белком или сывороточным протеином при достаточном общем белке.",
        dosage: "Рутинный приём не обязателен, если суточная норма белка уже закрыта.",
        guideUrl: "guides/bcaa.html"
    },
    {
        name: "DMAA (экстракт герани)",
        group: "D",
        goals: ["endurance", "strength"],
        badge: "Группа D • Запрещено / Риск",
        badgeClass: "badge-dark",
        desc: "Стимулятор, запрещённый антидопинговыми кодексами и связанный с рисками для сердечно-сосудистой системы.",
        dosage: "Не рекомендуется к применению.",
        guideUrl: "guides/dmaa.html"
    }
];

const articlesData = [
    {
        id: 1,
        tag: "Питание",
        title: "Влияет ли время ужина на набор веса?",
        text: "Ключевое значение имеет суточный баланс калорий, а не сам факт приёма пищи после 18:00.",
        sourceName: "PubMed: Meal timing and weight outcomes",
        sourceUrl: "https://pubmed.ncbi.nlm.nih.gov/28701389/"
    },
    {
        id: 2,
        tag: "Спортпит",
        title: "Вреден ли протеин для здоровых почек?",
        text: "У людей со здоровыми почками умеренно повышенное потребление белка не вызывает их повреждения.",
        sourceName: "PubMed: High-protein diet and kidney function",
        sourceUrl: "https://pubmed.ncbi.nlm.nih.gov/27807480/"
    }
];

function renderMyths() {
    const grid = document.getElementById("mythsGrid");
    if (!grid) return;

    grid.innerHTML = mythsData.map(myth => `
        <div data-myth-id="${myth.id}" class="card myth-card">
            <div>
                <span class="badge badge-gray">${myth.category}</span>
                <h3 class="card-title">${myth.query}</h3>
                <p class="card-text">${myth.shortDesc}</p>
            </div>
            <span class="card-action">Проверить миф →</span>
        </div>
    `).join("");

    grid.querySelectorAll(".myth-card").forEach(card => {
        card.addEventListener("click", () => {
            const id = Number(card.getAttribute("data-myth-id"));
            const found = mythsData.find(item => item.id === id);
            if (found) {
                fillExample(found.query, true);
            }
        });
    });
}

function renderSupplements(group = currentSuppGroup, goal = currentSuppGoal) {
    currentSuppGroup = group;
    currentSuppGoal = goal;

    
    const grid = document.getElementById("supplementsGrid");
    if (!grid) return;

    const filtered = supplementsData.filter(item => {
        const matchesGroup = !group || group === "all" || item.group === group;
        const matchesGoal = !goal || goal === "all" || (Array.isArray(item.goals) && item.goals.includes(goal));
        return matchesGroup && matchesGoal;
    });

    if (!filtered.length) {
        grid.innerHTML = `
            <div class="card">
                <h3 class="card-title">Совпадений не найдено</h3>
                <p class="card-text">Попробуй выбрать другую группу AIS или цель тренировки.</p>
            </div>
        `;
        return;
    }

    grid.innerHTML = filtered.map(item => `
        <div class="card">
            <div>
                <span class="badge ${item.badgeClass}">${item.badge}</span>
                <h3 class="card-title">${item.name}</h3>
                <p class="card-text">${item.desc}</p>
            </div>
            <div class="supp-meta">
                <strong>Ориентир:</strong> ${item.dosage}
            </div>
        </div>
    `).join("");

   grid.innerHTML = filtered.map(item => `
    <div class="card">
        <div>
            <span class="badge ${item.badgeClass}">${item.badge}</span>
            <h3 class="card-title">${item.name}</h3>
            <p class="card-text">${item.desc}</p>
        </div>
        <div class="supp-meta">
            <strong>Ориентир:</strong> ${item.dosage}
            <div style="margin-top: 10px;">
                ${
                    item.guideUrl
                        ? `<a href="${item.guideUrl}" class="card-action">Читать полный разбор →</a>`
                        : `<span class="card-note">Разбор ещё не готов</span>`
                }
            </div>
        </div>
    </div>
`).join("");
}

function filterSupps(group, btn) {
    document.querySelectorAll(".supp-filter").forEach(el => {
        el.classList.remove("active");
    });

    if (btn) {
        btn.classList.add("active");
    }

    renderSupplements(group, currentSuppGoal);
}

function filterByGoal(goal) {
    renderSupplements(currentSuppGroup, goal);
}

function renderArticles() {
    const grid = document.getElementById("articlesGrid");
    if (!grid) return;

    grid.innerHTML = articlesData.map(art => `
        <article class="card article-card">
            <div>
                <span class="article-tag">${art.tag}</span>
                <h3 class="card-title">${art.title}</h3>
                <p class="card-text">${art.text}</p>
            </div>
            <button type="button" onclick="openModal(${art.id})" class="article-btn">
                Открыть источник →
            </button>
        </article>
    `).join("");
}

function openModal(id) {
    const art = articlesData.find(item => item.id === id);
    if (!art) return;

    document.getElementById("modalTag").textContent = art.tag;
    document.getElementById("modalTitle").textContent = art.title;
    document.getElementById("modalBody").textContent = art.text;

    const link = document.getElementById("modalLink");
    link.textContent = art.sourceName;
    link.href = art.sourceUrl;

    document.getElementById("articleModal").classList.remove("hidden");
}

function closeModal() {
    document.getElementById("articleModal").classList.add("hidden");
}

function fillExample(text, shouldScroll) {
    const input = document.getElementById("mythInput");
    if (!input) return;
    input.value = text;
    checkMyth();

    if (shouldScroll) {
        const target = document.getElementById("myth-buster");
        if (target) {
            target.scrollIntoView({ behavior: "smooth" });
        }
    }
}

function setVerdictBadge(verdictText, type) {
    const badge = document.getElementById("verdictBadge");
    if (!badge) return;

    badge.className = "verdict-badge";

    if (type === "myth") {
        badge.classList.add("verdict-myth");
    } else if (type === "partial") {
        badge.classList.add("verdict-partial");
    } else {
        badge.classList.add("badge-green");
    }

    badge.textContent = verdictText;
}

function getOfflineFallback(query) {
    const q = query.toLowerCase();

    if (q.includes("протеин") || q.includes("почк") || q.includes("белок")) {
        return {
            verdict: "НАУЧНЫЙ КОНСЕНСУС",
            type: "truth",
            explanation: "Сывороточный протеин — это концентрированный пищевой белок из молочной сыворотки. Клинические исследования показывают, что потребление 1.6–2.2 г белка на кг веса безопасно для здоровых почек и помогает добирать суточную норму белка.",
            sources: [
                { name: "PubMed: High-protein diet and kidney function (PMID: 27807480)", url: "https://pubmed.ncbi.nlm.nih.gov/27807480/" },
                { name: "ISSN Position Stand: Protein and Exercise", url: "https://pubmed.ncbi.nlm.nih.gov/28642676/" }
            ]
        };
    }

    if (q.includes("креатин") || q.includes("волос") || q.includes("вод")) {
        return {
            verdict: "ЧАСТИЧНО МИФ",
            type: "partial",
            explanation: "Креатин задерживает воду внутри мышечных клеток (это улучшает гидратацию мышц и синтез белка, а не вызывает отёки под кожей). Связь с выпадением волос опирается лишь на одно исследование 2009 года и не подтвердилась в последующих работах.",
            sources: [
                { name: "PubMed: Common questions about creatine (PMID: 33557850)", url: "https://pubmed.ncbi.nlm.nih.gov/33557850/" }
            ]
        };
    }

    if (q.includes("18:00") || q.includes("после 6") || q.includes("ужин")) {
        return {
            verdict: "МИФ",
            type: "myth",
            explanation: "Организм не имеет «таймера», превращающего еду в жир после шести вечера. Набор или снижение веса зависят от общего суточного и недельного баланса калорий.",
            sources: [
                { name: "PubMed: Meal timing and weight loss outcomes (PMID: 28701389)", url: "https://pubmed.ncbi.nlm.nih.gov/28701389/" }
            ]
        };
    }

    if (q.includes("детокс") || q.includes("шлак")) {
        return {
            verdict: "МИФ",
            type: "myth",
            explanation: "Понятия «шлаки» в доказательной медицине не существует. За нейтрализацию и выведение продуктов обмена отвечают печень, почки и ЖКТ.",
            sources: [
                { name: "NCCIH: Detoxes and Cleanses", url: "https://www.nccih.nih.gov/health/detoxes-and-cleanses-what-you-need-to-know" }
            ]
        };
    }

    if (q.includes("кардио") || q.includes("натощак")) {
        return {
            verdict: "МИФ",
            type: "myth",
            explanation: "Мета-анализы показывают, что при одинаковом дефиците калорий за сутки утреннее кардио на голодный желудок не даёт преимущества в потере жира.",
            sources: [
                { name: "PubMed: Fasted vs fed aerobic exercise (PMID: 25429252)", url: "https://pubmed.ncbi.nlm.nih.gov/25429252/" }
            ]
        };
    }

    return {
        verdict: "ТРЕБУЕТ УТОЧНЕНИЯ",
        type: "partial",
        explanation: "Серверы ИИ сейчас недоступны или модель не найдена. Попробуй повторить запрос позже — пока работает локальный справочный режим.",
        sources: [
            { name: "База биомедицинских исследований PubMed", url: "https://pubmed.ncbi.nlm.nih.gov/" }
        ]
    };
}

function loadHistory() {
    try {
        const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
    } catch (err) {
        return [];
    }
}

function saveToHistory(query, parsed, isFallback) {
    const history = loadHistory().filter(
        item => item.query.toLowerCase() !== query.toLowerCase()
    );

    history.unshift({
        query,
        parsed,
        isFallback
    });

    const trimmed = history.slice(0, MAX_HISTORY_ITEMS);

    try {
        localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(trimmed));
    } catch (err) {
        console.warn("Не удалось сохранить историю в localStorage:", err);
    }

    renderHistory();
}

function clearHistory() {
    try {
        localStorage.removeItem(HISTORY_STORAGE_KEY);
    } catch (err) {
        console.warn("Не удалось очистить историю:", err);
    }
    renderHistory();
}

function renderHistory() {
    const container = document.getElementById("historyContainer");
    const list = document.getElementById("historyList");
    if (!container || !list) return;

    const history = loadHistory();
    if (!history.length) {
        container.classList.add("hidden");
        list.innerHTML = "";
        return;
    }

    container.classList.remove("hidden");
    list.innerHTML = history.map((item, index) => {
        const typeClass = item.parsed?.type === "myth"
            ? "verdict-myth"
            : item.parsed?.type === "partial"
                ? "verdict-partial"
                : "badge-green";

        const verdictLabel = item.parsed?.verdict || "РАЗБОР";

        return `
            <button type="button" class="history-item" data-history-index="${index}">
                <span class="history-verdict ${typeClass}">${verdictLabel}</span>
                <span>${item.query}</span>
            </button>
        `;
    }).join("");

    list.querySelectorAll(".history-item").forEach(btn => {
        btn.addEventListener("click", () => {
            const idx = Number(btn.getAttribute("data-history-index"));
            const selected = history[idx];
            if (!selected) return;

            const input = document.getElementById("mythInput");
            if (input) input.value = selected.query;

            renderResult(selected.query, selected.parsed, selected.isFallback, false);
        });
    });
}

function renderResult(query, parsed, isFallback = false, shouldSave = true) {
    const resultBox = document.getElementById("aiResultContainer");
    const sourcesList = document.getElementById("resultSources");

    const badgeText = isFallback ? `${parsed.verdict} (Локальная база)` : parsed.verdict;
    setVerdictBadge(badgeText || "РАЗБОР", parsed.type || "partial");

    document.getElementById("resultQuery").textContent = "Запрос: " + query;
    document.getElementById("resultExplanation").textContent =
        parsed.explanation || "Ответ получен, но объяснение не указано.";

    const sources = Array.isArray(parsed.sources) ? parsed.sources : [];
    sourcesList.innerHTML = sources
        .filter(s => s && s.name && s.url)
        .map(s => `<li><a href="${s.url}" target="_blank" rel="noopener noreferrer">${s.name}</a></li>`)
        .join("");

    lastRenderedResult = {
        query,
        verdict: badgeText || "РАЗБОР",
        explanation: parsed.explanation || "",
        sources: sources.filter(s => s && s && s.name && s.url)
    };

    const copyBtn = document.getElementById("copyResultBtn");
    if (copyBtn) {
        copyBtn.classList.remove("copied");
        copyBtn.textContent = "Скопировать разбор";
    }

    resultBox.classList.remove("hidden");

    if (shouldSave) {
        saveToHistory(query, parsed, isFallback);
    }
}

async function copyCurrentResult() {
    if (!lastRenderedResult) return;

    const sourcesText = lastRenderedResult.sources.length
        ? "\nИсточники:\n" + lastRenderedResult.sources.map(s => `- ${s.name}: ${s.url}`).join("\n")
        : "";

    const formattedText = [
        `Запрос: ${lastRenderedResult.query}`,
        `Вердикт: ${lastRenderedResult.verdict}`,
        `Объяснение: ${lastRenderedResult.explanation}`,
        sourcesText.trim()
    ].filter(Boolean).join("\n\n");

    const btn = document.getElementById("copyResultBtn");

    try {
        await navigator.clipboard.writeText(formattedText);
    } catch (err) {
        const tempArea = document.createElement("textarea");
        tempArea.value = formattedText;
        document.body.appendChild(tempArea);
        tempArea.select();
        document.execCommand("copy");
        document.body.removeChild(tempArea);
    }

    if (btn) {
        const oldText = "Скопировать разбор";
        btn.textContent = "Скопировано!";
        btn.classList.add("copied");
        setTimeout(() => {
            btn.textContent = oldText;
            btn.classList.remove("copied");
        }, 1800);
    }
}

async function fetchMythFromWorker(query) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort("Timeout"), 45000);

    try {
        const response = await fetch(WORKER_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            signal: controller.signal,
            body: JSON.stringify({ query })
        });

        clearTimeout(timeoutId);

        if (!response.ok) {
            const errBody = await response.text();
            throw new Error(`HTTP ${response.status}: ${errBody}`);
        }

        const parsed = await response.json();
        if (!parsed || typeof parsed.explanation !== "string") {
            throw new Error("Некорректный формат ответа от воркера");
        }

        return parsed;
    } catch (err) {
        clearTimeout(timeoutId);
        throw err;
    }
}

async function checkMyth() {
    const input = document.getElementById("mythInput");
    const btn = document.querySelector(".search-box .btn-primary");

    if (!input) return;
    const query = input.value.trim();
    if (!query) return;

    const oldBtnText = btn ? btn.textContent : "Проверить";
    if (btn) {
        btn.disabled = true;
        btn.textContent = "Проверяем ИИ...";
    }

    try {
        const parsed = await fetchMythFromWorker(query);
        renderResult(query, parsed, false);
    } catch (err) {
        console.warn("Воркер недоступен, переключаемся на локальную базу:", err);
        renderResult(query, getOfflineFallback(query), true);
    } finally {
        if (btn) {
            btn.disabled = false;
            btn.textContent = oldBtnText;
        }
    }
}

function calculateKbju(event) {
    if (event) event.preventDefault();

    const gender = document.getElementById("calcGender")?.value || "male";
    const age = Number(document.getElementById("calcAge")?.value) || 20;
    const weight = Number(document.getElementById("calcWeight")?.value) || 70;
    const height = Number(document.getElementById("calcHeight")?.value) || 175;
    const activity = Number(document.getElementById("calcActivity")?.value) || 1.55;
    const goal = document.getElementById("calcGoal")?.value || "maintain";

    const baseBmr = gender === "male"
        ? (10 * weight) + (6.25 * height) - (5 * age) + 5
        : (10 * weight) + (6.25 * height) - (5 * age) - 161;

    let targetCalories = baseBmr * activity;
    if (goal === "cut") targetCalories *= 0.85;
    if (goal === "bulk") targetCalories *= 1.15;

    const caloriesRounded = Math.round(targetCalories / 10) * 10;
    const proteinPerKg = goal === "cut" ? 2.0 : 1.8;
    const proteinGrams = Math.round(weight * proteinPerKg);
    const scoopsNeeded = Math.max(1, Math.round((proteinGrams * 0.3) / 22));

    const calEl = document.getElementById("resCalories");
    const protEl = document.getElementById("resProtein");
    const tipEl = document.getElementById("resTip");

    if (calEl) calEl.textContent = `${caloriesRounded} ккал`;
    if (protEl) protEl.textContent = `${proteinGrams} г`;
    if (tipEl) {
        tipEl.textContent =
            `Ориентир по белку — ${proteinPerKg} г/кг массы тела. Основную часть лучше набрать из цельных продуктов (мясо, рыба, яйца, творог, бобовые), а около 20–30% суточной нормы при необходимости удобно закрыть 1–2 порциями протеина (~${scoopsNeeded} мерн. ложка).`;
    }
}

(function () {
  const burger = document.querySelector(".burger-btn");
  const nav = document.querySelector(".nav-links");
  if (!burger || !nav) return;

  burger.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("is-open");
    burger.setAttribute("aria-expanded", String(isOpen));
    burger.textContent = isOpen ? "✕" : "☰";
  });

  // Закрываем меню после клика по ссылке
  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      nav.classList.remove("is-open");
      burger.setAttribute("aria-expanded", "false");
      burger.textContent = "☰";
    });
  });
})();

(function () {
  const sidebar = document.querySelector(".library-sidebar");
  const toggle = document.querySelector(".sidebar-toggle");
  if (!sidebar || !toggle) return;

  toggle.addEventListener("click", () => {
    const isOpen = sidebar.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", String(isOpen));
  });

  (function () {
  // 1. Бургер-меню в шапке
  const burger = document.querySelector(".burger-btn");
  const nav = document.querySelector(".nav-links");

  if (burger && nav) {
    burger.addEventListener("click", () => {
      const isOpen = nav.classList.toggle("is-open");
      burger.setAttribute("aria-expanded", String(isOpen));
      burger.textContent = isOpen ? "✕" : "☰";
    });

    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        nav.classList.remove("is-open");
        burger.setAttribute("aria-expanded", "false");
        burger.textContent = "☰";
      });
    });
  }

  // 2. Сворачиваемое боковое меню в библиотеке на мобильных
  const sidebar = document.querySelector(".library-sidebar");
  const sidebarToggle = document.querySelector(".sidebar-toggle");

  if (sidebar && sidebarToggle) {
    sidebarToggle.addEventListener("click", () => {
      const isOpen = sidebar.classList.toggle("is-open");
      sidebarToggle.setAttribute("aria-expanded", String(isOpen));
    });
  }

  // 3. Кнопка «↑ вверх» при прокрутке вниз
  const scrollBtn = document.querySelector(".scroll-top-btn");

  if (scrollBtn) {
    const toggleScrollBtn = () => {
      if (window.scrollY > 350) {
        scrollBtn.classList.add("is-visible");
      } else {
        scrollBtn.classList.remove("is-visible");
      }
    };

    window.addEventListener("scroll", toggleScrollBtn, { passive: true });
    toggleScrollBtn();

    scrollBtn.addEventListener("click", (e) => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }
})();
})();
renderMyths();
renderSupplements("all", "all");
renderArticles();
renderHistory();
calculateKbju();