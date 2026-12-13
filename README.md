# Hashiwokakero (Bridges) Puzzle Solver

مشروع فريق (5 أعضاء) لمادة **AI310 / CS361** — Fall 2026.  
حل لعبة الألغاز اليابانية **Hashiwokakero (Bridges)** بثلاث خوارزميات ذكاء اصطناعي:
1. **Backtracking (DFS + Constraint Pruning)**: خوارزمية دقيقة وحتمية تبحث في شجرة الحالات مع تقليم فوري للأغصان المستحيلة.
2. **Genetic Algorithm (GA)**: خوارزمية جينية تطورية تعتمد على Multi-Objective Lexicographical Selection.
3. **Memetic Algorithm (MA = GA + Local Search)**: خوارزمية ميميتية تجمع بين البحث الجيني والاستكشاف المحلي الذكي عبر Problem-Aware Hill Climbing.

المشروع مدعوم بمحرك **Graph Theory** موحد، وخادم **FastAPI** يمرر كافة الحلول عبر بوابة تحقق مستقلة (**Independent Validation Safeguard**)، وواجهة تفاعلية بـ **React + TypeScript + Vite + SVG** تتيح رسم اللغز وتشغيل أي خوارزمية وعرض الجسور ومقاييس الأداء لحظياً.

---

## 🏆 حالة المشروع والإنجازات (Project Status)
* **Python Tests:** **352 / 352 tests passed** ✅ (~1.08s)
* **Frontend Tests:** **8 / 8 Vitest tests passed** ✅
* **TypeScript Compilation:** **0 Errors** ✅ (`tsc --noEmit`)
* **Interactive Process Replay:** مشاهدة خطوات الحل لحظياً (Play/Pause/Step/Speed) + رسم بياني لتطور الـ Fitness (`ConvergenceChart`) + تلوين الجزر والتقاطعات
* **Official PDF 7×7 Benchmark:** اللغز الكامل (24 جزيرة، 34 جسر، جزيرة 8 بالمنتصف) مدمج كـ Preset جاهز ومختبر
* **Sprint 2 Report:** [docs/SPRINT_2_TEST_REPORT.md](docs/SPRINT_2_TEST_REPORT.md)
* **Sprint 3 Algorithm Comparison & Benchmarks:** [docs/ALGORITHM_COMPARISON.md](docs/ALGORITHM_COMPARISON.md)

---

## 🎮 قواعد اللعبة (Game Rules)
1. كل جزيرة تحمل رقماً يمثل عدد الجسور المتصلة بها بدقة (1 إلى 8).
2. الجسور أفقية أو رأسية فقط، وتصل بين أقرب جزيرتين على نفس الصف أو العمود دون وجود جزيرة بينهما.
3. الحد الأقصى بين أي جزيرتين هو **جسران** (جسر مزدوج = 2).
4. **ممنوع تقاطع الجسور نهائياً** (Crossings forbidden).
5. **الشبكة متصلة بالكامل** في الحل الصحيح: كل الجزر تنتمي لمكون متصل واحد (Connected Components = 1).

التفاصيل الكاملة: [docs/PROJECT_REQUIREMENTS.md](docs/PROJECT_REQUIREMENTS.md) • نموذج البيانات: [docs/DATA_MODEL.md](docs/DATA_MODEL.md)

---

## 💻 التقنيات المستخدمة (Tech Stack)
| الجزء | التقنية | الغرض |
|---|---|---|
| **Core & Algorithms** | Python 3.11+ / 3.12 | خوارزميات Backtracking, GA, MA ومحرك Graph Context |
| **API Backend** | FastAPI + Uvicorn + Pydantic | `/solve`, `/validate`, `/candidate-bridges`, `/algorithms` |
| **Frontend UI** | React 18 + TypeScript + Vite | Clean Architecture، رسم SVG تفاعلي، ومقاييس الأداء |
| **Testing** | Pytest (352 tests) + Vitest (8 tests) | Unit, Regression, Integration, E2E Acceptance |
| **Tooling & PM** | Git + GitHub PRs + Trello Board | Agile/Scrum على مدار 4 Sprints |

---

## 🚀 التشغيل السريع (Quick Start)

### 1. تشغيل الـ Backend (FastAPI)
من المجلد الرئيسي للمشروع:
```powershell
# Windows PowerShell:
& "C:\Users\user\AppData\Local\Programs\Python\Python312\python.exe" -m uvicorn api.main:app --reload --port 8000

# أو عند تفعيل البيئة الافتراضية (.venv):
uvicorn api.main:app --reload --port 8000
```
> الخادم سيعمل على: `http://127.0.0.1:8000`  
> فحص الحالة: `http://127.0.0.1:8000/health` (يرجع `{"status": "ok"}`)

### 2. تشغيل الـ Frontend (React + Vite)
في نافذة Terminal منفصلة:
```powershell
cd frontend
npm run dev
```
> الواجهة ستعمل على: `http://localhost:5173/`

### 3. تشغيل كافة الاختبارات
```powershell
# Backend (Pytest)
python -m pytest tests/ -v

# Frontend (Vitest & TypeScript)
cd frontend
npm test
npm run build
```

---

## 📁 هيكل المشروع (Project Architecture)
```
hashiwokakero-solver/
├── algorithms/                 # واجهات وتنفيذ الخوارزميات
│   ├── backtracking.py         # واجهة Backtracking
│   ├── genetic.py              # واجهة Genetic Algorithm
│   ├── memetic.py              # واجهة Memetic Algorithm
│   ├── ga/                     # Chromosome, Fitness, Modular Operators
│   └── ma/                     # Local Search, Hill Climbing, Memetic Loop
├── api/                        # طبقة الـ API (FastAPI)
│   └── main.py                 # الـ Endpoints موصولة بـ Algorithm Runner
├── core/                       # محرك القواعد ونموذج البيانات المشترك
│   ├── algorithm_runner.py     # Unified Runner مع فحص التحقق المستقل
│   ├── candidate_generator.py  # توليد الجسور المرشحة بترتيب حتمي E1..En
│   ├── crossing_detector.py    # كشف التقاطعات الهندسية الصارمة
│   ├── degree_validator.py     # حساب درجات الجزر والتحقق الجزئي/النهائي
│   ├── connectivity_checker.py # كشف المكونات المتصلة عبر BFS/DFS
│   ├── graph_context.py        # خرائط الجوار والتقاطعات السريعة O(1)
│   └── solution_validator.py   # البوابة المركزية لاعتماد الحل النهائي
├── frontend/                   # واجهة React المقسمة معمارياً (Clean Architecture)
│   └── src/
│       ├── app/                # App Shell & Global Styles
│       ├── pages/SolverPage/   # SolverPage Coordinator, Header, Sidebar, Workspace
│       ├── components/         # PuzzleGrid (SVG), ProcessPlayer, ConvergenceChart, SolverPanel, AlgorithmSelector
│       ├── hooks/              # usePuzzleEditor, useSolvePuzzle (with replay engine), useBackendHealth
│       ├── config/             # presets.ts (P1 3x3, P2 cross, P3 5x5, PDF 7x7), algorithms, statuses
│       ├── api/                # solver.api.ts, health.api.ts
│       └── devtools/           # BackendDebugPanel (DEV-only)
├── docs/                       # التوثيق والتقارير الشاملة
│   ├── ALGORITHM_COMPARISON.md # التقرير المقارن ونتائج ضبط المتغيرات (Sprint 3)
│   ├── SPRINT_2_TEST_REPORT.md # تقرير اختبارات وتكامل Sprint 2
│   ├── DATA_MODEL.md           # نموذج البيانات المجمد والموحد
│   └── SYSTEM_ARCHITECTURE.md  # معمارية النظام وتدفق البيانات
├── scripts/                    # سكريبتات المقارنة والـ Benchmarking
│   └── benchmark_runner.py     # المشغل التلقائي للتجارب الإحصائية
└── tests/                      # 352 اختبار يغطي كافة أجزاء النظام ومتطلبات الـ PDF
```

---

## 📊 ملخص مقارنة الخوارزميات (Benchmark Summary)

تم اختبار الخوارزميات الثلاث على ألغاز موحدة وثابتة بحدود تشغيل عادلة و 5 بذور عشوائية (Seeds):

| اللغز (Fixture) | الأبعاد والجزر | Backtracking (M3) | Genetic Algorithm (M4) | Memetic Algorithm (M5) |
|---|---|---|---|---|
| **P1_3x3** | 3×3 (4 جزر) | **0.09 ms** (100% نجاح) | 1.05 ms (100% نجاح) | 0.84 ms (100% نجاح) |
| **P2_CROSSING** | 3×5 (تقاطع مستحيل) | **0.04 ms** (`UNSATISFIABLE`) | `NO_VALID_SOLUTION` | `NO_VALID_SOLUTION` |
| **DISCONNECTED**| 4×6 (مجموعات منفصلة)| **0.06 ms** (`UNSATISFIABLE`) | `NO_VALID_SOLUTION` | `NO_VALID_SOLUTION` |
| **P3_5x5** | 5×5 (7 جزر) | **0.12 ms** (100% نجاح) | 12.37 ms (100% نجاح) | **5.50 ms** (2.25× أسرع) |
| **P4_7x7** | 7×7 (10 جزر) | **0.29 ms** (100% نجاح) | 158.07 ms (40% نجاح) | **138.21 ms** (80% نجاح) |

> التفاصيل والتحليل الرياضي الكامل متاح في: [docs/ALGORITHM_COMPARISON.md](docs/ALGORITHM_COMPARISON.md)

---

## 👥 الفريق والمسؤوليات (Team Members & Roles)
| العضو | الدور | المسؤولية الرئيسية |
|---|---|---|
| **Mostafa Elsonny** | Project Manager & Tech Lead (M1) | Data Model, System Architecture, Algorithm Runner, Integration, Code Review |
| **Monzer Hassan** | Core Graph Engine (M2) | `candidate_generator.py`, `crossing_detector.py`, `graph_context.py` |
| **Ebrahim** | Validation & Backtracking (M3) | `degree_validator.py`, `connectivity_checker.py`, `backtracking_solver.py` |
| **Rovan Rafaat** | Genetic Algorithm (M4) | Chromosome Encoding, Lexicographical Fitness, GA Evolution Loop |
| **Febronia Adel** | Memetic Algorithm & UI (M5) | Hill Climbing Local Search, Memetic Evolution Loop, Frontend Architecture |
