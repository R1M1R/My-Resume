# Резюме Эмира Усеинова

Статический сайт без сборки: `index.html`, `style.css`, `data.js`, `script.js`.
Два профиля и два языка: `?track=education|builder` и `?lang=ru|en`.

Адрес после включения GitHub Pages: https://r1m1r.github.io/My-Resume/

## Перед отправкой рекрутеру

- [ ] В `data.js`, объект `person`: заменить `[ВСТАВИТЬ EMAIL]` и `[ВСТАВИТЬ @USERNAME]`.
- [ ] LinkedIn: вписать полный `https://…` в `person.linkedin`. Пустая строка скрывает пункт.
- [ ] В блоках `education` обоих треков и языков заменить `[ВУЗ, год]` и `[University, year]`.
- [ ] Фото уже можно положить как `avatar.jpg` (или `avatar.jpeg` / `avatar.png` / `avatar.webp`) рядом с `index.html`. Круг обрежет кадр по лицу. Если файла нет, остаётся монограмма EU.
- [ ] Не переносить описание Skulpt на Цифролаб 7. Интерпретатор Python лежит в репозитории `Urok-script` (ПайтонЛаб 7).

## Ссылки для HR

Параметр `lock=1` скрывает переключатель второго профиля. Язык и тема остаются.

- https://r1m1r.github.io/My-Resume/?track=education&lang=ru&lock=1
- https://r1m1r.github.io/My-Resume/?track=education&lang=en&lock=1
- https://r1m1r.github.io/My-Resume/?track=builder&lang=ru&lock=1
- https://r1m1r.github.io/My-Resume/?track=builder&lang=en&lock=1

## Проверка PDF

1. Открыть нужную связку трека и языка.
2. Нажать «Скачать PDF» / Download PDF (это печать браузера).
3. Формат A4, поля по умолчанию. В диалоге печати отключить колонтитулы браузера, иначе в шапку попадёт имя файла.
4. Имя файла берётся из заголовка вкладки: `Emir_Useinov_CV_Education_RU`, `Emir_Useinov_CV_Education_EN`, `Emir_Useinov_CV_EdTech_Builder_RU`, `Emir_Useinov_CV_EdTech_Builder_EN`.
5. На бумаге остаются только активный профиль и язык, без переключателей. У проектов напечатан короткий URL.

## GitHub Pages

Репозиторий: https://github.com/R1M1R/My-Resume

1. Закоммитить и отправить ветку `main`.
2. Settings → Pages → Build and deployment → Deploy from a branch.
3. Branch: `main`, folder: `/ (root)`, Save.
4. Через минуту открыть https://r1m1r.github.io/My-Resume/
5. Проверить четыре комбинации трека и языка, `lock=1` и печать.

Проекты на странице только из публичных репозиториев. GitHub API при открытии страницы обновляет язык и год последнего push; если API недоступен, остаются значения из `data.js`.
