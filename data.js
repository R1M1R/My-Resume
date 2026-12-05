/* Resume content. Four versions: education|builder × ru|en.
   Contacts, universities and the photo are placeholders — see README.md.
   Public projects were checked against github.com/R1M1R on 5 Dec 2026.
   Skulpt lives in Urok-script (ПайтонЛаб 7), not in 7-kl-Model (Цифролаб 7). */
window.RESUME = {
  person: {
    name: { ru: "Эмир Усеинов", en: "Emir Useinov" },
    monogram: "EU",
    avatar: "avatar.jpg",
    email: "[ВСТАВИТЬ EMAIL]",
    telegram: "[ВСТАВИТЬ @USERNAME]",
    linkedin: "",
    github: "https://github.com/R1M1R",
    githubUser: "R1M1R",
    site: "https://r1m1r.github.io/My-Resume/"
  },
  ui: {
    ru: {
      skip: "К содержанию",
      brand: "Резюме",
      tracks: { education: "Образование / Школы", builder: "EdTech / AI & Продукты" },
      langLabel: "Язык",
      themeLight: "Включить тёмную тему",
      themeDark: "Включить светлую тему",
      print: "Скачать PDF",
      all: "Все",
      task: "Задача",
      solution: "Решение",
      result: "Результат",
      tags: {
        lesson: "Урок",
        assessment: "Оценивание",
        python: "Python",
        offline: "Офлайн",
        ai: "AI",
        pwa: "PWA",
        automation: "Автоматизация",
        product: "Продукт",
        game: "Игра",
        lxd: "LXD"
      },
      education: "Образование",
      languages: "Языки и формат",
      projects: "Проекты",
      skills: "Навыки",
      experience: "Опыт",
      contactEmail: "Почта",
      contactTelegram: "Telegram",
      contactGithub: "GitHub",
      contactLinkedin: "LinkedIn"
    },
    en: {
      skip: "Skip to content",
      brand: "CV",
      tracks: { education: "Education / Schools", builder: "EdTech / AI & Automation" },
      langLabel: "Language",
      themeLight: "Switch to dark theme",
      themeDark: "Switch to light theme",
      print: "Download PDF",
      all: "All",
      task: "Task",
      solution: "Solution",
      result: "Result",
      tags: {
        lesson: "Classroom",
        assessment: "Assessment",
        python: "Python",
        offline: "Offline",
        ai: "AI",
        pwa: "PWA",
        automation: "Automation",
        product: "Product",
        game: "Game",
        lxd: "LXD"
      },
      education: "Education",
      languages: "Languages and availability",
      projects: "Selected work",
      skills: "Skills",
      experience: "Experience",
      contactEmail: "Email",
      contactTelegram: "Telegram",
      contactGithub: "GitHub",
      contactLinkedin: "LinkedIn"
    }
  },
  education: {
    ru: {
      eyebrow: "Школы · очно и онлайн",
      title: "Учитель информатики • EdTech-интегратор • Преподаватель программирования и Digital Design",
      summary: "Преподаватель информатики с международным опытом работы и высшим образованием в сферах IT-педагогики и дизайна. Проектирую практико-ориентированные учебные модули, внедряю прикладной ИИ в уроки и разрабатываю собственные интерактивные веб-инструменты (PWA, системы автооценивания, офлайн-уроки для 4K-досок), превращая даже минимально оснащённый класс в цифровую лабораторию.",
      impact: [
        { value: "5+ лет", label: "Преподавание информатики и программирования: очно за рубежом и онлайн" },
        { value: "87,5%", label: "Независимая предметная STEM-аттестация учителей информатики, 2025" },
        { value: "10 классов", label: "Параллельные 7-е классы в 2026–2027 учебном году по авторской практике" },
        { value: "BYOD & Offline", label: "Свои PWA и автономные уроки там, где мало ПК и пропадает сеть" }
      ],
      valueTitle: "Ценность для школы",
      value: [
        { title: "BYOD и offline-first", text: "Практику по Python и моделированию запускаю со смартфонов учеников и с автономной доски, когда в кабинете несколько рабочих ПК и нет стабильного интернета." },
        { title: "Автоматизация оценивания", text: "Веб-тесты сами отправляют итог и разбор по темам в Google Sheets. Часы уходят на ученика, а не на перенос бланков." },
        { title: "Прикладная AI-грамотность", text: "ИИ входит в урок и в проект как задание с правилами: отдельное занятие про нейросети и этику, а не разовый рассказ." },
        { title: "Информатика, дизайн и техника класса", text: "Закрываю информатику, визуальные и STEM-проекты и базовое обслуживание школьных ПК, системы и периферии." }
      ],
      experience: [
        {
          role: "Учитель информатики",
          org: "ОШ №3, Бишкек · международный проект «Российский учитель за рубежом», ФГБОУ ЦМС Минпросвещения России",
          when: "2024 — н.в.",
          points: [
            {
              task: "В 2026–2027 учебном году — 10 параллельных 7-х классов; раньше также 6-е и 9-е. В кабинете 6 рабочих ПК и офлайн-доска.",
              solution: "Авторские практические материалы плюс свои инструменты: Цифролаб 7, ПайтонЛаб 7, НЕОН-7 и автономные HTML-уроки для доски и телефонов.",
              result: "Практика идёт с устройств учеников и с доски, без очереди к шести компьютерам."
            },
            {
              task: "Контрольные и экзамены 6, 7 и 9 классов забирали время на перенос отметок.",
              solution: "Внедрил IKR9: веб-тест, отдельная запись в Google Apps Script на каждый класс, резервный код, если отправка не прошла, и фиксация ухода со вкладки.",
              result: "Оценка и разбор по темам попадают в таблицу без ручного ввода бланков."
            },
            {
              task: "Общешкольные события нужно провести, а не только объявить.",
              solution: "Соорганизатор «Дня науки» и просветительских междисциплинарных встреч.",
              result: "«День науки» для 164 учеников 9–10 классов; события для 80+ педагогов."
            }
          ],
          note: "Независимая предметная STEM-аттестация учителей информатики — 87,5% (ноябрь 2025)."
        },
        {
          role: "Преподаватель программирования",
          org: "Онлайн-школа Skyeng",
          when: "Фев 2024 — фев 2025 и фев 2021 — окт 2022",
          points: [
            {
              task: "Школьники приходят с разными целями внутри большой онлайн-школы.",
              solution: "Индивидуальные и групповые занятия по программированию и цифровой грамотности, трекинг прогресса, программа под цель ученика.",
              result: "Два контракта, суммарно 2,5+ года."
            }
          ]
        },
        {
          role: "Частный преподаватель информатики и IT-ментор",
          org: "Частная практика",
          when: "2021 — н.в.",
          points: [
            {
              task: "Подготовка к ОГЭ и ЕГЭ и запрос студентов на основы тестирования программ.",
              solution: "Индивидуальные занятия по информатике и менторство по основам тестирования ПО на Python.",
              result: "Практика идёт с 2021 года, параллельно школе и Skyeng."
            }
          ]
        }
      ],
      projectsTitle: "Инструменты, которые открываются на уроке",
      projects: [
        {
          repo: "7-kl-Model",
          title: "Цифролаб 7",
          language: "JavaScript",
          year: "2026",
          tags: ["lesson", "assessment"],
          stack: ["HTML", "CSS", "JavaScript", "Firebase"],
          points: [
            { task: "Четыре темы моделирования и формализации по ФГОС, 7 класс, в кабинете, где компьютеров меньше, чем учеников.", solution: "Четыре миссии по 40–45 минут в браузере: теория, тренажёр, блиц. Числа в задачах считаются из фамилии и класса, поэтому у соседа другой вариант. Журнал и рейтинг группы — Firebase. Учитель сверяет код результата, а не скриншот.", result: "Урок открывается с телефона. Баллы, дневник и домашняя работа уходят в журнал группы без ручного сбора. Логика урока живёт и без CDN; запись в журнал нужна сеть." }
          ],
          links: [
            { kind: "demo", label: "Живой урок", href: "https://r1m1r.github.io/7-kl-Model/", short: "r1m1r.github.io/7-kl-Model" },
            { kind: "github", label: "GitHub", href: "https://github.com/R1M1R/7-kl-Model", short: "github.com/R1M1R/7-kl-Model" }
          ]
        },
        {
          repo: "IKR9",
          title: "IKR9 — экзамен и контрольные",
          language: "HTML",
          year: "2026",
          tags: ["assessment", "automation"],
          stack: ["HTML", "JavaScript", "Google Apps Script"],
          points: [
            { task: "Итоговые работы по информатике в 6, 7 и 9 классах разбирались руками.", solution: "Один веб-экзамен. У каждого класса свой приёмник Google Apps Script. Если отправка не прошла, на экране остаётся резервный код. Уход со вкладки записывается.", result: "Оценка, разбор по темам и число уходов собираются в таблицу. Платная витрина и отдельный сервер не нужны." }
          ],
          links: [
            { kind: "demo", label: "Живой экзамен", href: "https://r1m1r.github.io/IKR9/", short: "r1m1r.github.io/IKR9" },
            { kind: "github", label: "GitHub", href: "https://github.com/R1M1R/IKR9", short: "github.com/R1M1R/IKR9" }
          ]
        },
        {
          repo: "Urok-script",
          title: "ПайтонЛаб 7",
          language: "JavaScript",
          year: "2026",
          tags: ["lesson", "python"],
          stack: ["HTML", "JavaScript", "Skulpt", "Google Apps Script"],
          points: [
            { task: "Курс Python на 27 часов (уроки 21–47, семь глав) там, где нельзя поставить интерпретатор на каждый телефон.", solution: "Мобильный курс в браузере. Код ученика исполняет Skulpt, прогресс хранится на устройстве, вставка чужого кода в задачах отключена. На экране «Итог» одна строка уходит в Google Таблицу через Apps Script вместе с проверочным кодом.", result: "Главы 1–2 открыты сразу, следующая — после оценки не ниже 3. Python запускается без установки. Сайт: 27 уроков от print до циклов и зачёта." }
          ],
          links: [
            { kind: "demo", label: "Живой курс", href: "https://r1m1r.github.io/Urok-script/", short: "r1m1r.github.io/Urok-script" },
            { kind: "github", label: "GitHub", href: "https://github.com/R1M1R/Urok-script", short: "github.com/R1M1R/Urok-script" }
          ]
        },
        {
          repo: "Practicum-7kl",
          title: "НЕОН-7 — логические операции",
          language: "JavaScript",
          year: "2026",
          tags: ["lesson", "offline", "pwa"],
          stack: ["HTML", "CSS", "JavaScript", "PWA"],
          points: [
            { task: "Два урока логики (НЕ, И, ИЛИ, XOR, следование) в кабинете, где сеть после первого открытия может сесть.", solution: "PWA: манифест и service worker. Прогресс хранится в телефоне по псевдониму. Для разбора на проекторе к ссылке добавляется ?demo=1.", result: "После первого открытия по HTTPS повторный запуск берётся из кэша браузера. Оценка в журнал появляется, когда закрыты обязательные части: 5 — от 85 баллов, 4 — от 70, 3 — от 50." }
          ],
          links: [
            { kind: "demo", label: "Живой урок", href: "https://r1m1r.github.io/Practicum-7kl/", short: "r1m1r.github.io/Practicum-7kl" },
            { kind: "github", label: "GitHub", href: "https://github.com/R1M1R/Practicum-7kl", short: "github.com/R1M1R/Practicum-7kl" }
          ]
        },
        {
          repo: "Lesson3_ai_mobile",
          title: "Уроки «доска + смартфон»",
          language: "HTML",
          year: "2026",
          tags: ["lesson", "offline", "ai"],
          stack: ["HTML5", "CSS", "JavaScript"],
          points: [
            { task: "Объяснение на большой доске и практика на телефонах без отдельного сервера и без зависимости от Wi-Fi.", solution: "Три автономных HTML-файла: роль ОС и сенсоры телефона, основы ИИ, нейросети и этика, практикум «условия и циклы». Урок про сенсоры читает датчики устройства. Сборки не требуют.", result: "Урок запускается с GitHub Pages или как локальный файл на доске. Сеть нужна только чтобы один раз открыть страницу." }
          ],
          links: [
            { kind: "demo", label: "ИИ и этика", href: "https://r1m1r.github.io/Lesson3_ai_mobile/", short: "r1m1r.github.io/Lesson3_ai_mobile" },
            { kind: "demo", label: "ОС и сенсоры", href: "https://r1m1r.github.io/lesson2_os_sensors_mobile/", short: "r1m1r.github.io/lesson2_os_sensors_mobile" },
            { kind: "demo", label: "Условия и циклы", href: "https://r1m1r.github.io/7OpenPracti/", short: "r1m1r.github.io/7OpenPracti" },
            { kind: "github", label: "Исходники", href: "https://github.com/R1M1R/Lesson3_ai_mobile", short: "github.com/R1M1R/Lesson3_ai_mobile" }
          ]
        },
        {
          repo: "9-",
          title: "IT-проекты, 9 класс",
          language: "HTML",
          year: "2026",
          tags: ["lesson", "offline"],
          stack: ["HTML", "CSS", "JavaScript"],
          points: [
            { task: "Четвертной командный проект разъезжается: роли, тема и прогресс живут в чате.", solution: "Один офлайн-HTML: вход команды, доска в логике Agile, роли, выбор темы на четверть и выгрузка прогресса в CSV.", result: "Занятие идёт без бэкенда. Учитель забирает сводку файлом, а не перепиской." }
          ],
          links: [
            { kind: "demo", label: "Живая платформа", href: "https://r1m1r.github.io/9-/", short: "r1m1r.github.io/9-" },
            { kind: "github", label: "GitHub", href: "https://github.com/R1M1R/9-", short: "github.com/R1M1R/9-" }
          ]
        },
        {
          repo: "teacher-tools",
          title: "Проверка тестов и сводка оценок",
          language: "Python",
          year: "2025",
          tags: ["automation", "python"],
          stack: ["Python", "pandas", "openpyxl", "matplotlib"],
          points: [
            { task: "Сверка ответов с эталоном и разбор оценок из Excel делались вручную.", solution: "test_checker.py ставит верно/неверно по столбцам файла. grades_analyzer.py собирает PDF: среднее, мода, медиана и диаграммы.", result: "Отчёт получается из таблицы. Это настольные скрипты, не сайт: живого демо нет, есть репозиторий." }
          ],
          links: [
            { kind: "github", label: "GitHub", href: "https://github.com/R1M1R/teacher-tools", short: "github.com/R1M1R/teacher-tools" }
          ]
        },
        {
          repo: "ai_game_promt",
          title: "AI Indie Promo Kit",
          language: "JavaScript",
          year: "2026",
          tags: ["ai"],
          stack: ["HTML", "CSS", "JavaScript", "OpenAI API"],
          points: [
            { task: "На уроке про ИИ нужен понятный пример: из короткого описания получается набор рабочих текстов, а не «магия чата».", solution: "Страница принимает название, жанр, стиль и механику игры. По ключу OpenAI, который остаётся в браузере пользователя, собирает промпты для баннера и меню, стиль и текст для Suno, описание для Steam и пост. Есть история наборов и экспорт в Markdown.", result: "Один сценарий показывает весь пайплайн. Картинки и музыку страница сама не рисует — она готовит задания для этих инструментов." }
          ],
          links: [
            { kind: "demo", label: "Открыть инструмент", href: "https://r1m1r.github.io/ai_game_promt/", short: "r1m1r.github.io/ai_game_promt" },
            { kind: "github", label: "GitHub", href: "https://github.com/R1M1R/ai_game_promt", short: "github.com/R1M1R/ai_game_promt" }
          ]
        }
      ],
      skills: [
        { title: "Педагогика и методика", items: ["Информатика и ICT/CS", "Python в школьном курсе", "Практические модули и PBL", "AI-грамотность на уроке"] },
        { title: "EdTech-разработка", items: ["HTML5, CSS3, JavaScript", "PWA", "Skulpt", "Google Apps Script", "Firebase", "Cursor"] },
        { title: "Дизайн и визуал", items: ["Учебные материалы и интерфейс урока", "Дизайн-мышление", "Базовое высшее образование в дизайне"] },
        { title: "IT-инфраструктура класса", items: ["Windows и Linux Mint", "Ventoy / WinPE", "Скрипты PowerShell", "Настройка ПК и принтеров"] }
      ],
      education: [
        { title: "Высшее образование", detail: "Профессиональное обучение (информационные технологии), квалификация — учитель информатики. [ВУЗ, год]" },
        { title: "Высшее образование", detail: "Профессиональное обучение (дизайн интерьера). [ВУЗ, год]" },
        { title: "Профессиональная переподготовка", detail: "Информатика и технологии в образовании — МАПК / «Педкампус»." },
        { title: "Курс", detail: "«Python-разработчик» — Яндекс Практикум." },
        { title: "Аттестация", detail: "Независимая предметная STEM-аттестация по информатике — 87,5% (ноябрь 2025)." }
      ],
      languages: [
        { name: "Русский", level: "Родной" },
        { name: "Английский", level: "A2, Elementary. Готовлюсь к B2: читаю техническую документацию, работаю в англоязычных AI- и IT-инструментах, веду письменную переписку." }
      ],
      format: "Бишкек. Открыт к релокации (ОАЭ, Азия, международные школы) и к дистанционному преподаванию. Часовой пояс UTC+6."
    },
    en: {
      eyebrow: "Schools · classroom and online",
      title: "Computer Science & ICT Educator • EdTech Integrator • Coding & Digital Design Specialist",
      summary: "Computer science teacher with international classroom experience and higher education in IT pedagogy and design. I design practice-first modules, bring applied AI into lessons, and build the tools a class can actually open: PWAs, assessments that file themselves, and offline lessons for a 4K board. A room with a handful of PCs still runs as a digital lab.",
      impact: [
        { value: "5+ years", label: "Teaching CS and programming, in person abroad and online" },
        { value: "87.5%", label: "Independent STEM subject attestation for CS teachers, 2025" },
        { value: "10 classes", label: "Parallel grade-7 groups in 2026–27 on an original practical programme" },
        { value: "BYOD & Offline", label: "Own PWAs and self-contained lessons where PCs and Wi-Fi are scarce" }
      ],
      valueTitle: "What a school gets",
      value: [
        { title: "BYOD and offline-first practice", text: "Python and modelling run on student phones and on a self-contained board lesson when the room has few working PCs and the network drops." },
        { title: "Assessment that files itself", text: "Web tests post the score and a topic breakdown to Google Sheets, so the hour goes to the student rather than to retyping scripts." },
        { title: "Applied AI literacy", text: "AI sits inside the lesson as a task with rules — including a board-and-phone class on neural nets and ethics — not as a one-off talk." },
        { title: "CS, design, and the room itself", text: "I cover computer science, visual and STEM project work, and basic care of school PCs and peripherals." }
      ],
      experience: [
        {
          role: "Computer science teacher",
          org: "School No. 3, Bishkek · international project “A Russian Teacher Abroad”, FGBOU TSMS, Ministry of Education of Russia",
          when: "2024 – present",
          points: [
            {
              task: "In 2026–27 I teach 10 parallel grade-7 classes; before that, grades 6 and 9 as well. The room has 6 working PCs and an offline board.",
              solution: "Original practical materials, plus tools I built: Digital Lab 7, Python Lab 7, NEON-7, and self-contained HTML lessons for the board and phones.",
              result: "Practice runs on student devices and on the board, without a queue for six computers."
            },
            {
              task: "Tests and exams in grades 6, 7 and 9 were eating time on transferring marks.",
              solution: "I put IKR9 in the room: a web exam, a separate Google Apps Script endpoint per grade, a fallback code if the post fails, and a log of tab switches.",
              result: "The score and the topic breakdown land in a spreadsheet with no manual retyping."
            },
            {
              task: "Whole-school events have to actually happen.",
              solution: "Co-organised Science Day and cross-subject sessions for staff.",
              result: "Science Day for 164 students in grades 9–10; sessions for 80+ teachers."
            }
          ],
          note: "Independent STEM subject attestation for computer science teachers — 87.5% (November 2025)."
        },
        {
          role: "Programming teacher",
          org: "Skyeng, online school",
          when: "Feb 2024 – Feb 2025 and Feb 2021 – Oct 2022",
          points: [
            {
              task: "School students arrive with different goals inside a large online product.",
              solution: "One-to-one and group lessons in programming and digital literacy, progress tracking, and a programme adjusted to the student.",
              result: "Two contracts, 2.5+ years in total."
            }
          ]
        },
        {
          role: "Private CS tutor and IT mentor",
          org: "Independent practice",
          when: "2021 – present",
          points: [
            {
              task: "State exam prep (OGE, EGE) and university students who need the basics of software testing.",
              solution: "Individual computer science lessons, and mentoring on testing fundamentals in Python.",
              result: "Ongoing since 2021, alongside school and Skyeng."
            }
          ]
        }
      ],
      projectsTitle: "Tools that open in class",
      projects: [
        {
          repo: "7-kl-Model",
          title: "Digital Lab 7",
          language: "JavaScript",
          year: "2026",
          tags: ["lesson", "assessment"],
          stack: ["HTML", "CSS", "JavaScript", "Firebase"],
          points: [
            { task: "Four grade-7 modelling and formalisation topics, in a room with fewer computers than students.", solution: "Four 40–45 minute browser missions: theory, a trainer, a timed quiz. Task numbers are derived from the student’s name and class, so a neighbour gets a different variant. The class journal and group rating sit in Firebase. The teacher checks a result code, not a screenshot.", result: "The lesson opens on a phone. Scores, the learning diary and homework reach the group journal without manual collection. Lesson logic still runs if the CDN is down; writing to the journal needs a network." }
          ],
          links: [
            { kind: "demo", label: "Live lesson", href: "https://r1m1r.github.io/7-kl-Model/", short: "r1m1r.github.io/7-kl-Model" },
            { kind: "github", label: "GitHub", href: "https://github.com/R1M1R/7-kl-Model", short: "github.com/R1M1R/7-kl-Model" }
          ]
        },
        {
          repo: "IKR9",
          title: "IKR9 — exams and tests",
          language: "HTML",
          year: "2026",
          tags: ["assessment", "automation"],
          stack: ["HTML", "JavaScript", "Google Apps Script"],
          points: [
            { task: "End-of-term computer science papers in grades 6, 7 and 9 were marked and transferred by hand.", solution: "One web exam. Each grade posts to its own Google Apps Script web app. If the post fails, a fallback code stays on screen. Leaving the tab is recorded.", result: "Score, topic breakdown and tab-switch count land in a spreadsheet. No paid host and no separate server." }
          ],
          links: [
            { kind: "demo", label: "Live exam", href: "https://r1m1r.github.io/IKR9/", short: "r1m1r.github.io/IKR9" },
            { kind: "github", label: "GitHub", href: "https://github.com/R1M1R/IKR9", short: "github.com/R1M1R/IKR9" }
          ]
        },
        {
          repo: "Urok-script",
          title: "Python Lab 7",
          language: "JavaScript",
          year: "2026",
          tags: ["lesson", "python"],
          stack: ["HTML", "JavaScript", "Skulpt", "Google Apps Script"],
          points: [
            { task: "A 27-hour Python course (lessons 21–47, seven chapters) in a room where you cannot install an interpreter on every phone.", solution: "A mobile course in the browser. Student code runs on Skulpt, progress stays on the device, and pasting someone else’s code into tasks is blocked. The summary screen posts one row to Google Sheets through Apps Script, with a verification code.", result: "Chapters 1–2 are open; the next one unlocks at grade 3 or better. Python runs with nothing to install." }
          ],
          links: [
            { kind: "demo", label: "Live course", href: "https://r1m1r.github.io/Urok-script/", short: "r1m1r.github.io/Urok-script" },
            { kind: "github", label: "GitHub", href: "https://github.com/R1M1R/Urok-script", short: "github.com/R1M1R/Urok-script" }
          ]
        },
        {
          repo: "Practicum-7kl",
          title: "NEON-7 — logic operations",
          language: "JavaScript",
          year: "2026",
          tags: ["lesson", "offline", "pwa"],
          stack: ["HTML", "CSS", "JavaScript", "PWA"],
          points: [
            { task: "Two lessons on logic (NOT, AND, OR, XOR, implication) in a room where the network may die after the first load.", solution: "A PWA with a manifest and a service worker. Progress stays on the phone under a nickname. Adding ?demo=1 widens the layout for the projector.", result: "After the first HTTPS open, the next launch comes from the browser cache. The journal mark appears once the required parts are done: 5 from 85 points, 4 from 70, 3 from 50." }
          ],
          links: [
            { kind: "demo", label: "Live lesson", href: "https://r1m1r.github.io/Practicum-7kl/", short: "r1m1r.github.io/Practicum-7kl" },
            { kind: "github", label: "GitHub", href: "https://github.com/R1M1R/Practicum-7kl", short: "github.com/R1M1R/Practicum-7kl" }
          ]
        },
        {
          repo: "Lesson3_ai_mobile",
          title: "Board + phone lessons",
          language: "HTML",
          year: "2026",
          tags: ["lesson", "offline", "ai"],
          stack: ["HTML5", "CSS", "JavaScript"],
          points: [
            { task: "Teach on a large display and let students practise on phones, with no app server and no dependence on Wi-Fi.", solution: "Three self-contained HTML files: the OS and phone sensors, neural nets and ethics, and a conditions-and-loops practicum. The sensors lesson reads the device’s own sensors. There is no build step.", result: "A lesson opens from GitHub Pages or as a local file on the board. The network is only needed for the first open." }
          ],
          links: [
            { kind: "demo", label: "AI and ethics", href: "https://r1m1r.github.io/Lesson3_ai_mobile/", short: "r1m1r.github.io/Lesson3_ai_mobile" },
            { kind: "demo", label: "OS and sensors", href: "https://r1m1r.github.io/lesson2_os_sensors_mobile/", short: "r1m1r.github.io/lesson2_os_sensors_mobile" },
            { kind: "demo", label: "Conditions and loops", href: "https://r1m1r.github.io/7OpenPracti/", short: "r1m1r.github.io/7OpenPracti" },
            { kind: "github", label: "Source", href: "https://github.com/R1M1R/Lesson3_ai_mobile", short: "github.com/R1M1R/Lesson3_ai_mobile" }
          ]
        },
        {
          repo: "9-",
          title: "IT projects, grade 9",
          language: "HTML",
          year: "2026",
          tags: ["lesson", "offline"],
          stack: ["HTML", "CSS", "JavaScript"],
          points: [
            { task: "A term-long team project falls apart when roles, the topic and progress live in a chat.", solution: "One offline HTML file: team sign-in, an Agile-style board, roles, a topic for the term, and a CSV export of progress.", result: "The class runs without a backend. The teacher takes a file, not a thread." }
          ],
          links: [
            { kind: "demo", label: "Live board", href: "https://r1m1r.github.io/9-/", short: "r1m1r.github.io/9-" },
            { kind: "github", label: "GitHub", href: "https://github.com/R1M1R/9-", short: "github.com/R1M1R/9-" }
          ]
        },
        {
          repo: "teacher-tools",
          title: "Test checking and grade reports",
          language: "Python",
          year: "2025",
          tags: ["automation", "python"],
          stack: ["Python", "pandas", "openpyxl", "matplotlib"],
          points: [
            { task: "Checking answers against a key, and summarising grades from Excel, was manual.", solution: "test_checker.py marks a spreadsheet row by row. grades_analyzer.py builds a PDF with mean, mode, median and charts.", result: "The report comes from the spreadsheet. These are desktop scripts, not a site: there is a repository and no live demo." }
          ],
          links: [
            { kind: "github", label: "GitHub", href: "https://github.com/R1M1R/teacher-tools", short: "github.com/R1M1R/teacher-tools" }
          ]
        },
        {
          repo: "ai_game_promt",
          title: "AI Indie Promo Kit",
          language: "JavaScript",
          year: "2026",
          tags: ["ai"],
          stack: ["HTML", "CSS", "JavaScript", "OpenAI API"],
          points: [
            { task: "An AI lesson needs a concrete pipeline: a short brief becomes a set of working texts, not a vague chat demo.", solution: "The page takes a game’s title, genre, look and mechanic. With the visitor’s own OpenAI key, kept in the browser, it returns image prompts, a Suno style and lyric, Steam copy and a social post. Kits can be restored from a local history and exported as Markdown.", result: "One flow shows the whole pipeline. The page does not render the art or the music; it prepares the briefs for those tools." }
          ],
          links: [
            { kind: "demo", label: "Open the tool", href: "https://r1m1r.github.io/ai_game_promt/", short: "r1m1r.github.io/ai_game_promt" },
            { kind: "github", label: "GitHub", href: "https://github.com/R1M1R/ai_game_promt", short: "github.com/R1M1R/ai_game_promt" }
          ]
        }
      ],
      skills: [
        { title: "Teaching and curriculum", items: ["Computer science / ICT", "Python in a school course", "Practice-first modules and PBL", "AI literacy in the lesson"] },
        { title: "EdTech build", items: ["HTML5, CSS3, JavaScript", "PWA", "Skulpt", "Google Apps Script", "Firebase", "Cursor"] },
        { title: "Design and visual work", items: ["Learning materials and lesson UI", "Design thinking", "Formal training in design"] },
        { title: "Classroom IT", items: ["Windows and Linux Mint", "Ventoy / WinPE", "PowerShell scripts", "PCs and printers"] }
      ],
      education: [
        { title: "Higher education", detail: "Vocational Education (Information Technology), qualification: computer science teacher. [University, year]" },
        { title: "Higher education", detail: "Vocational Education (Interior Design). [University, year]" },
        { title: "Professional retraining", detail: "Computer Science and Technology in Education — MAPK / Pedcampus." },
        { title: "Course", detail: "Python Developer — Yandex Practicum." },
        { title: "Attestation", detail: "Independent STEM subject attestation in computer science — 87.5% (November 2025)." }
      ],
      languages: [
        { name: "Russian", level: "Native" },
        { name: "English", level: "A2, Elementary, preparing for B2. I read technical documentation, work in English-language AI and IT tools, and handle written correspondence." }
      ],
      format: "Based in Bishkek. Open to relocation (UAE, Asia, international schools) and to remote teaching. Time zone UTC+6."
    }
  },
  builder: {
    ru: {
      eyebrow: "Удалённо · EdTech, AI, автоматизация",
      title: "EdTech Product Builder • AI-прототипировщик • Специалист по веб-автоматизации и LXD",
      summary: "Проектирую и быстро запускаю рабочие веб-продукты, интерактивные учебные тренажёры, PWA и системы автоматизации с AI-workflow (Cursor, LLM). В одном лице сходятся три вещи: визуал и пользовательский сценарий (диплом дизайнера), методика (5+ лет в преподавании и EdTech) и сборка до деплоя на GitHub Pages, Vercel, Firebase и Google Apps Script. Макеты без адреса не сдаю.",
      impact: [
        { value: "Идея → MVP", label: "Сборка и деплой PWA, веб-инструментов и прототипов через AI-workflow" },
        { value: "Full-cycle LXD", label: "От педагогического сценария и интерфейса до кода, который открывается в браузере" },
        { value: "Автоматизация", label: "Google Apps Script, Firebase, Python-скрипты. Без ручного переноса таблиц" },
        { value: "5+ лет", label: "EdTech на практике: Skyeng, школьный проект за рубежом, свои тренажёры" }
      ],
      valueTitle: "Какие задачи закрываю удалённо",
      value: [
        { title: "EdTech и Learning Experience Design", text: "Сухую методичку превращаю в веб-тренажёр, симуляцию, мобильный сценарий или тест, который проверяется сам. Сценарий и интерфейс делаю вместе с кодом." },
        { title: "AI-assisted MVP и веб-приложения", text: "Быстро собираю и выкладываю рабочие прототипы: промо-инструменты, кабинеты и PWA на HTML5/JS, Next.js, Firebase, GitHub Pages и Vercel. Это прототипы с адресом, не слайды." },
        { title: "Автоматизация и EdTech Ops", text: "Убираю ручной перенос: приём ответов и журналы на Google Apps Script, данные в Firebase, отчёты скриптами на Python." },
        { title: "Интерактив и браузерные игры", text: "Игровые механики и браузерные игры для вовлечения. Интерфейс опирается на дизайн-образование: сетка, тип, состояние, а не случайный неон." }
      ],
      experience: [
        {
          role: "Независимый EdTech и AI product builder",
          org: "Свои веб-решения для урока и публичные прототипы",
          when: "2024 — н.в.",
          points: [
            {
              task: "Учебным и прикладным сценариям не хватало инструмента, который можно открыть, а не описать.",
              solution: "Полный цикл сам: сценарий, интерфейс, код, деплой. Цифролаб 7, ПайтонЛаб 7, IKR9, офлайн-HTML, кабинеты на Vercel, игра «Аурелия», PWA-дневник. Черновики собираю в Cursor с LLM.",
              result: "Школьные инструменты стоят на уроке. Остальные выложены как рабочие демо на GitHub Pages и Vercel."
            },
            {
              task: "Данные контрольных, журналов и отчётов не должны жить в переписке.",
              solution: "Приём на Google Apps Script, журнал класса в Firebase, проверка тестов и PDF-сводки скриптами на Python.",
              result: "Результат ученика или отчёт появляется в таблице или файле без ручного переноса каждой строки."
            }
          ]
        },
        {
          role: "EdTech-интегратор и преподаватель информатики",
          org: "ОШ №3, Бишкек · международный проект ФГБОУ ЦМС Минпросвещения России",
          when: "2024 — н.в.",
          points: [
            {
              task: "Ежедневная информатика в 10 классах без готовой цифровой среды.",
              solution: "Модули с нуля и внедрение своих инструментов в обычный урок, плюс соорганизация общешкольных событий.",
              result: "Инструменты стоят в расписании. «День науки» — 164 ученика 9–10 классов; встречи для 80+ педагогов."
            }
          ],
          note: "Предметная STEM-аттестация — 87,5% (ноябрь 2025). Это проверка знания предмета, не грейд инженера."
        },
        {
          role: "Онлайн-преподаватель программирования и ментор",
          org: "Skyeng и частная практика",
          when: "2021 — 2025",
          points: [
            {
              task: "Понять онлайн-обучение изнутри продукта: внимание, шаг урока, прогресс.",
              solution: "2,5+ года преподавателем программирования в Skyeng (фев 2021 — окт 2022 и фев 2024 — фев 2025) и менторство студентов по основам тестирования на Python.",
              result: "Этот опыт переносится в тренажёры: короткий цикл, видимый прогресс, задание, которое можно сдать с телефона."
            }
          ]
        }
      ],
      projectsTitle: "Кейсы: задача, стек, что получилось",
      projects: [
        {
          repo: "IKR9",
          title: "IKR9 — приём ответов без хостинга",
          language: "HTML",
          year: "2026",
          tags: ["automation", "product", "lxd"],
          stack: ["HTML", "JavaScript", "Google Apps Script"],
          points: [
            { task: "Принять экзамен 6, 7 и 9 классов и сложить итог в таблицу, не оплачивая сервер.", solution: "Одностраничный интерфейс отправляет ответ в веб-приложение Apps Script: у каждой параллели свой URL. В строке — балл, темы и число уходов со вкладки. Если сеть отвалилась, на экране остаётся код для ручной сдачи.", result: "Автоматический приём, подсчёт и строка в таблице. Отдельной базы и платного хостинга нет." }
          ],
          links: [
            { kind: "demo", label: "Live demo", href: "https://r1m1r.github.io/IKR9/", short: "r1m1r.github.io/IKR9" },
            { kind: "github", label: "GitHub", href: "https://github.com/R1M1R/IKR9", short: "github.com/R1M1R/IKR9" }
          ]
        },
        {
          repo: "Urok-script",
          title: "ПайтонЛаб 7 — Python в браузере",
          language: "JavaScript",
          year: "2026",
          tags: ["product", "lxd", "python"],
          stack: ["HTML", "JavaScript", "Skulpt", "Google Apps Script"],
          points: [
            { task: "Перенести курс Python на телефон ученика без установки среды.", solution: "Лёгкое веб-приложение: Skulpt исполняет код в браузере, прогресс лежит на устройстве, итог одной строкой уходит в таблицу. Главы открываются по порогу оценки.", result: "Нулевой порог установки. 27 уроков, семь глав, живой адрес на GitHub Pages." }
          ],
          links: [
            { kind: "demo", label: "Live demo", href: "https://r1m1r.github.io/Urok-script/", short: "r1m1r.github.io/Urok-script" },
            { kind: "github", label: "GitHub", href: "https://github.com/R1M1R/Urok-script", short: "github.com/R1M1R/Urok-script" }
          ]
        },
        {
          repo: "7-kl-Model",
          title: "Цифролаб 7 — миссии и журнал",
          language: "JavaScript",
          year: "2026",
          tags: ["product", "lxd"],
          stack: ["HTML", "CSS", "JavaScript", "Firebase"],
          points: [
            { task: "Оцениваемая практика по моделированию, где у каждого ученика свои числа, а учителю нужен журнал, а не папка скриншотов.", solution: "Статический фронтенд на GitHub Pages и Firebase для журнала и рейтинга группы. Код результата связывает балл с учеником. Запасные стили работают без CDN.", result: "Четыре миссии открываются с телефона. Журнал ведёт Firebase. Исполнение Python — отдельный продукт, ПайтонЛаб 7." }
          ],
          links: [
            { kind: "demo", label: "Live demo", href: "https://r1m1r.github.io/7-kl-Model/", short: "r1m1r.github.io/7-kl-Model" },
            { kind: "github", label: "GitHub", href: "https://github.com/R1M1R/7-kl-Model", short: "github.com/R1M1R/7-kl-Model" }
          ]
        },
        {
          repo: "ai_game_promt",
          title: "AI Indie Promo Kit",
          language: "JavaScript",
          year: "2026",
          tags: ["ai", "product"],
          stack: ["HTML", "CSS", "JavaScript", "OpenAI API"],
          points: [
            { task: "Из одного брифа игры получить пакет промо-текстов: картинка, музыка, страница магазина, пост.", solution: "Форма на GitHub Pages. Ключ OpenAI вводит владелец и он остаётся в localStorage, на мой сервер не уходит — сервера нет. На выходе промпты Midjourney, стиль и текст Suno, текст Steam и пост, плюс экспорт в Markdown и локальная история.", result: "Рабочий инструмент, а не обёртка над чатом. Генерацию медиа он не подменяет: готовит точные задания для неё." }
          ],
          links: [
            { kind: "demo", label: "Live demo", href: "https://r1m1r.github.io/ai_game_promt/", short: "r1m1r.github.io/ai_game_promt" },
            { kind: "github", label: "GitHub", href: "https://github.com/R1M1R/ai_game_promt", short: "github.com/R1M1R/ai_game_promt" }
          ]
        },
        {
          repo: "NEW-GAME-SDC",
          title: "Аурелия",
          language: "JavaScript",
          year: "2026",
          tags: ["game", "product"],
          stack: ["JavaScript", "Canvas", "i18n", "Yandex Games SDK"],
          points: [
            { task: "Собрать казуальную RPG в браузере, в том числе с заделом под Яндекс Игры, а не одним файлом-демкой.", solution: "Модули game, graphics, rpg, audio, i18n и promo-studio, сцена на canvas, SDK Яндекс Игр подключён в странице.", result: "Играбельная сборка на GitHub Pages. В клиенте подключён SDK Яндекс Игр." }
          ],
          links: [
            { kind: "demo", label: "Live demo", href: "https://r1m1r.github.io/NEW-GAME-SDC/", short: "r1m1r.github.io/NEW-GAME-SDC" },
            { kind: "github", label: "GitHub", href: "https://github.com/R1M1R/NEW-GAME-SDC", short: "github.com/R1M1R/NEW-GAME-SDC" }
          ]
        },
        {
          repo: "duty-free-erp-system",
          title: "Duty Free ERP — прототип кассы",
          language: "TypeScript",
          year: "2026",
          tags: ["product"],
          stack: ["Next.js", "React", "TypeScript", "Tailwind"],
          points: [
            { task: "Показать двуязычную кассу duty-free: чек, склад, смены, лимиты, роли.", solution: "Next.js-приложение. Состояние в браузере (localStorage), интерфейс RU/EN, четыре роли. Серверной базы в этой версии нет — так и написано в репозитории. Демо-вход: PIN 0000.", result: "Живое демо на Vercel для прохода по сценарию. Это прототип интерфейса и правил, не касса аэропорта в проде." }
          ],
          links: [
            { kind: "demo", label: "Live demo", href: "https://duty-free-erp-system.vercel.app/", short: "duty-free-erp-system.vercel.app" },
            { kind: "github", label: "GitHub", href: "https://github.com/R1M1R/duty-free-erp-system", short: "github.com/R1M1R/duty-free-erp-system" }
          ]
        },
        {
          repo: "auca-summer-app",
          title: "AUCA Summer — расписание и дневник",
          language: "TypeScript",
          year: "2026",
          tags: ["product", "pwa"],
          stack: ["React", "TypeScript", "Vite", "Firebase", "i18next", "PWA"],
          points: [
            { task: "Одно приложение для студента и принимающей семьи, включая старые Android WebView, не ломая уже живущую схему Firestore.", solution: "React, TypeScript, Vite, Firebase, интерфейс RU/EN, разные роли и демо-режим, если Firebase недоступен. Отдельная legacy-сборка для Android 5+.", result: "PWA на Vercel: расписание, дневник и обзор для семьи." }
          ],
          links: [
            { kind: "demo", label: "Live demo", href: "https://auca-summer-app.vercel.app/", short: "auca-summer-app.vercel.app" },
            { kind: "github", label: "GitHub", href: "https://github.com/R1M1R/auca-summer-app", short: "github.com/R1M1R/auca-summer-app" }
          ]
        },
        {
          repo: "Caring-Diary",
          title: "Caring Diary — офлайн-PWA",
          language: "HTML",
          year: "2026",
          tags: ["pwa", "product"],
          stack: ["HTML", "CSS", "JavaScript", "IndexedDB", "PWA"],
          points: [
            { task: "Личный дневник, который должен открываться с экрана «Домой» и не ронять вкладку большими фото с камеры.", solution: "Клиентское PWA без аккаунта и без сервера. Записи в localStorage, фото в IndexedDB после сжатия в JPEG на устройстве. Есть экспорт JSON.", result: "Портфельная сборка на GitHub Pages и отдельная на Vercel. Записи и фото остаются на устройстве." }
          ],
          links: [
            { kind: "demo", label: "Live demo", href: "https://r1m1r.github.io/Caring-Diary/", short: "r1m1r.github.io/Caring-Diary" },
            { kind: "github", label: "GitHub", href: "https://github.com/R1M1R/Caring-Diary", short: "github.com/R1M1R/Caring-Diary" }
          ]
        }
      ],
      skills: [
        { title: "AI-workflow и быстрые прототипы", items: ["Cursor", "Сборка MVP с LLM", "Промпт-пайплайны в вебе", "Деплой в тот же день, когда сценарий ясен"] },
        { title: "Веб, боты и автоматизация", items: ["HTML5, CSS3, vanilla JS", "Mobile-first и PWA", "Next.js", "Python: Aiogram, FastAPI, SQLite, Skulpt", "Google Apps Script", "Firebase", "GitHub Pages и Vercel", "Базово Docker"] },
        { title: "EdTech, LXD и UI", items: ["Интерактивные курсы и тренажёры", "Игровые механики", "Интерфейс веб-продукта", "Дизайн-образование", "Генеративные медиа как часть пайплайна, не как замена продукту"] },
        { title: "Системная автоматизация", items: ["PowerShell для развёртывания", "Windows", "Linux Mint", "Диагностика рабочих станций"] }
      ],
      education: [
        { title: "Высшее образование", detail: "Профессиональное обучение (информационные технологии), квалификация — учитель информатики. [ВУЗ, год]" },
        { title: "Высшее образование", detail: "Профессиональное обучение (дизайн интерьера). [ВУЗ, год]" },
        { title: "Профессиональная переподготовка", detail: "Информатика и технологии в образовании — МАПК / «Педкампус»." },
        { title: "Курс", detail: "«Python-разработчик» — Яндекс Практикум." },
        { title: "Аттестация", detail: "Независимая предметная STEM-аттестация по информатике — 87,5% (ноябрь 2025)." }
      ],
      languages: [
        { name: "Русский", level: "Родной" },
        { name: "Английский", level: "A2, Elementary. Готовлюсь к B2: читаю техническую документацию, работаю в англоязычных AI- и IT-инструментах, веду письменную переписку." }
      ],
      format: "Удалённо: полная занятость, частичная или проект. Часовой пояс UTC+6. Английский в работе — переписка и документация."
    },
    en: {
      eyebrow: "Remote · EdTech, AI, automation",
      title: "EdTech Product Builder • AI-Assisted Rapid Prototyper • Automation & LXD Specialist",
      summary: "I design and ship working web products, interactive learning tools, PWAs and small automations, using an AI workflow (Cursor, LLMs) to move from a brief to a URL. Three things sit in one person: a design degree, five-plus years of teaching and EdTech, and deployment to GitHub Pages, Vercel, Firebase or Google Apps Script.",
      impact: [
        { value: "Idea → MVP", label: "PWAs, web tools and prototypes built and deployed with an AI workflow" },
        { value: "Full-cycle LXD", label: "From the learning scenario and the interface to code that runs in the browser" },
        { value: "Automation", label: "Google Apps Script, Firebase, Python scripts — no retyping into sheets" },
        { value: "5+ years", label: "EdTech in practice: Skyeng, a school project abroad, and my own trainers" }
      ],
      valueTitle: "What I take on remotely",
      value: [
        { title: "EdTech and learning experience design", text: "I turn a dry outline into a web trainer, a simulation, a phone flow or a test that marks itself. The scenario, the interface and the code are one job." },
        { title: "AI-assisted MVPs and web apps", text: "I ship working prototypes quickly: promo tools, cabinets and PWAs on HTML5/JS, Next.js, Firebase, GitHub Pages and Vercel. They have a URL. They are not slides." },
        { title: "Automation and EdTech ops", text: "I remove manual transfer: answer intake and journals on Google Apps Script, class data in Firebase, and Python scripts for reports." },
        { title: "Interaction and browser games", text: "Game mechanics and browser games where engagement is the point. The interface comes from design training: grid, type, state — not a random neon skin." }
      ],
      experience: [
        {
          role: "Independent EdTech and AI product builder",
          org: "Web tools used in class, and public prototypes",
          when: "2024 – present",
          points: [
            {
              task: "Teaching and applied workflows needed something you can open, not something you can only describe.",
              solution: "I run the whole loop: scenario, interface, code, deploy. Digital Lab 7, Python Lab 7, IKR9, offline HTML, Vercel apps, the game Aurelia, a diary PWA. Drafts are built in Cursor with an LLM.",
              result: "The school tools are used in lessons. The others are public working demos on GitHub Pages and Vercel."
            },
            {
              task: "Exam scores, journals and reports should not live in a chat thread.",
              solution: "Intake via Google Apps Script, a class journal in Firebase, and Python scripts that mark tests and build a PDF summary.",
              result: "A student result or a report shows up in a sheet or a file without retyping each row."
            }
          ]
        },
        {
          role: "EdTech integrator and computer science teacher",
          org: "School No. 3, Bishkek · international project, FGBOU TSMS, Ministry of Education of Russia",
          when: "2024 – present",
          points: [
            {
              task: "Daily computer science for 10 classes, with no ready-made digital environment.",
              solution: "Modules written from scratch, my own tools in the ordinary lesson, and co-organisation of whole-school events.",
              result: "The tools sit in the timetable. Science Day reached 164 students in grades 9–10; sessions reached 80+ teachers."
            }
          ],
          note: "STEM subject attestation — 87.5% (November 2025). That is a subject check, not an engineering grade."
        },
        {
          role: "Online programming teacher and mentor",
          org: "Skyeng and private practice",
          when: "2021 – 2025",
          points: [
            {
              task: "Learn online teaching from inside a product: attention, the lesson step, visible progress.",
              solution: "2.5+ years as a programming teacher at Skyeng (Feb 2021 – Oct 2022 and Feb 2024 – Feb 2025), plus mentoring university students on testing basics in Python.",
              result: "The same habits move into trainers: a short loop, visible progress, and a task you can finish on a phone."
            }
          ]
        }
      ],
      projectsTitle: "Cases: task, stack, outcome",
      projects: [
        {
          repo: "IKR9",
          title: "IKR9 — answer intake without a host",
          language: "HTML",
          year: "2026",
          tags: ["automation", "product", "lxd"],
          stack: ["HTML", "JavaScript", "Google Apps Script"],
          points: [
            { task: "Run exams for grades 6, 7 and 9 and land the result in a spreadsheet, without paying for a server.", solution: "A single-page UI posts to a Google Apps Script web app, one URL per grade. The row carries the score, topics and tab-switch count. If the network fails, a fallback code stays on screen.", result: "Automatic intake, scoring and a row in a sheet. No separate database and no paid host." }
          ],
          links: [
            { kind: "demo", label: "Live demo", href: "https://r1m1r.github.io/IKR9/", short: "r1m1r.github.io/IKR9" },
            { kind: "github", label: "GitHub", href: "https://github.com/R1M1R/IKR9", short: "github.com/R1M1R/IKR9" }
          ]
        },
        {
          repo: "Urok-script",
          title: "Python Lab 7 — Python in the browser",
          language: "JavaScript",
          year: "2026",
          tags: ["product", "lxd", "python"],
          stack: ["HTML", "JavaScript", "Skulpt", "Google Apps Script"],
          points: [
            { task: "Put a Python course on a student phone without installing a runtime.", solution: "A light web app: Skulpt runs the code in the browser, progress stays on the device, and the summary posts one row to a sheet. Chapters unlock on a grade threshold.", result: "Nothing to install. 27 lessons, seven chapters, a live URL on GitHub Pages." }
          ],
          links: [
            { kind: "demo", label: "Live demo", href: "https://r1m1r.github.io/Urok-script/", short: "r1m1r.github.io/Urok-script" },
            { kind: "github", label: "GitHub", href: "https://github.com/R1M1R/Urok-script", short: "github.com/R1M1R/Urok-script" }
          ]
        },
        {
          repo: "7-kl-Model",
          title: "Digital Lab 7 — missions and a journal",
          language: "JavaScript",
          year: "2026",
          tags: ["product", "lxd"],
          stack: ["HTML", "CSS", "JavaScript", "Firebase"],
          points: [
            { task: "Graded modelling practice where each student gets different numbers, and the teacher needs a journal rather than a folder of screenshots.", solution: "A static front end on GitHub Pages and Firebase for the journal and the group rating. A result code binds the score to the student. Fallback CSS still works if the CDN is down.", result: "Four missions open on a phone. Firebase keeps the journal. In-browser Python is the separate product, Python Lab 7." }
          ],
          links: [
            { kind: "demo", label: "Live demo", href: "https://r1m1r.github.io/7-kl-Model/", short: "r1m1r.github.io/7-kl-Model" },
            { kind: "github", label: "GitHub", href: "https://github.com/R1M1R/7-kl-Model", short: "github.com/R1M1R/7-kl-Model" }
          ]
        },
        {
          repo: "ai_game_promt",
          title: "AI Indie Promo Kit",
          language: "JavaScript",
          year: "2026",
          tags: ["ai", "product"],
          stack: ["HTML", "CSS", "JavaScript", "OpenAI API"],
          points: [
            { task: "Turn one game brief into a promo pack: image, music, store page, social post.", solution: "A form on GitHub Pages. The OpenAI key belongs to the visitor and stays in localStorage — there is no server of mine to send it to. Output is Midjourney prompts, a Suno style and lyric, Steam copy and a post, plus Markdown export and a local history.", result: "A working tool, not a chat wrapper. It does not generate the media; it writes the briefs for the tools that do." }
          ],
          links: [
            { kind: "demo", label: "Live demo", href: "https://r1m1r.github.io/ai_game_promt/", short: "r1m1r.github.io/ai_game_promt" },
            { kind: "github", label: "GitHub", href: "https://github.com/R1M1R/ai_game_promt", short: "github.com/R1M1R/ai_game_promt" }
          ]
        },
        {
          repo: "NEW-GAME-SDC",
          title: "Aurelia",
          language: "JavaScript",
          year: "2026",
          tags: ["game", "product"],
          stack: ["JavaScript", "Canvas", "i18n", "Yandex Games SDK"],
          points: [
            { task: "Build a casual renovation RPG in the browser, including a path toward Yandex Games, not a single-file sketch.", solution: "Separate modules for game, graphics, rpg, audio, i18n and a promo studio, a canvas scene, and the Yandex Games SDK loaded by the page.", result: "A playable build on GitHub Pages, with the Yandex Games SDK loaded in the client." }
          ],
          links: [
            { kind: "demo", label: "Live demo", href: "https://r1m1r.github.io/NEW-GAME-SDC/", short: "r1m1r.github.io/NEW-GAME-SDC" },
            { kind: "github", label: "GitHub", href: "https://github.com/R1M1R/NEW-GAME-SDC", short: "github.com/R1M1R/NEW-GAME-SDC" }
          ]
        },
        {
          repo: "duty-free-erp-system",
          title: "Duty Free ERP — checkout prototype",
          language: "TypeScript",
          year: "2026",
          tags: ["product"],
          stack: ["Next.js", "React", "TypeScript", "Tailwind"],
          points: [
            { task: "Show a bilingual duty-free checkout: receipt, stock, shifts, limits, roles.", solution: "A Next.js app. State lives in the browser (localStorage), the UI is RU/EN, and there are four roles. This version has no server database — the repository says so. Demo sign-in: PIN 0000.", result: "A live Vercel demo you can click through. It is an interface and rules prototype, not an airport till in production." }
          ],
          links: [
            { kind: "demo", label: "Live demo", href: "https://duty-free-erp-system.vercel.app/", short: "duty-free-erp-system.vercel.app" },
            { kind: "github", label: "GitHub", href: "https://github.com/R1M1R/duty-free-erp-system", short: "github.com/R1M1R/duty-free-erp-system" }
          ]
        },
        {
          repo: "auca-summer-app",
          title: "AUCA Summer — schedule and diary",
          language: "TypeScript",
          year: "2026",
          tags: ["product", "pwa"],
          stack: ["React", "TypeScript", "Vite", "Firebase", "i18next", "PWA"],
          points: [
            { task: "One app for a student and a host family, including old Android WebViews, without renaming a Firestore schema that was already live.", solution: "React, TypeScript, Vite, Firebase, RU/EN copy, separate roles, and a demo mode if Firebase is absent. A legacy bundle covers Android 5+.", result: "A PWA on Vercel: schedule, diary, and a family view." }
          ],
          links: [
            { kind: "demo", label: "Live demo", href: "https://auca-summer-app.vercel.app/", short: "auca-summer-app.vercel.app" },
            { kind: "github", label: "GitHub", href: "https://github.com/R1M1R/auca-summer-app", short: "github.com/R1M1R/auca-summer-app" }
          ]
        },
        {
          repo: "Caring-Diary",
          title: "Caring Diary — offline PWA",
          language: "HTML",
          year: "2026",
          tags: ["pwa", "product"],
          stack: ["HTML", "CSS", "JavaScript", "IndexedDB", "PWA"],
          points: [
            { task: "A private diary that installs to the home screen and does not crash the tab on large camera photos.", solution: "A client-side PWA with no account and no server. Notes stay in localStorage; photos go to IndexedDB after on-device JPEG compression. JSON export is included.", result: "A portfolio build on GitHub Pages and another on Vercel. Notes and photos stay on the device." }
          ],
          links: [
            { kind: "demo", label: "Live demo", href: "https://r1m1r.github.io/Caring-Diary/", short: "r1m1r.github.io/Caring-Diary" },
            { kind: "github", label: "GitHub", href: "https://github.com/R1M1R/Caring-Diary", short: "github.com/R1M1R/Caring-Diary" }
          ]
        }
      ],
      skills: [
        { title: "AI workflow and rapid prototypes", items: ["Cursor", "MVP assembly with an LLM", "Prompt pipelines in the browser", "Deploy the day the scenario is clear"] },
        { title: "Web, bots and automation", items: ["HTML5, CSS3, vanilla JS", "Mobile-first and PWA", "Next.js", "Python: Aiogram, FastAPI, SQLite, Skulpt", "Google Apps Script", "Firebase", "GitHub Pages and Vercel", "Basic Docker"] },
        { title: "EdTech, LXD and UI", items: ["Interactive courses and trainers", "Game mechanics", "Web product interface", "Formal design training", "Generative media as a step in the pipeline, not a substitute for the product"] },
        { title: "Systems automation", items: ["PowerShell for setup", "Windows", "Linux Mint", "Workstation diagnosis"] }
      ],
      education: [
        { title: "Higher education", detail: "Vocational Education (Information Technology), qualification: computer science teacher. [University, year]" },
        { title: "Higher education", detail: "Vocational Education (Interior Design). [University, year]" },
        { title: "Professional retraining", detail: "Computer Science and Technology in Education — MAPK / Pedcampus." },
        { title: "Course", detail: "Python Developer — Yandex Practicum." },
        { title: "Attestation", detail: "Independent STEM subject attestation in computer science — 87.5% (November 2025)." }
      ],
      languages: [
        { name: "Russian", level: "Native" },
        { name: "English", level: "A2, Elementary, preparing for B2. I read technical documentation, work in English-language AI and IT tools, and handle written correspondence." }
      ],
      format: "Remote: full-time, part-time or project-based. Time zone UTC+6. English at work means written correspondence and documentation."
    }
  }
};
