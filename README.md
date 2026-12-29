# Mr. Buffalo · Я выбираю сам

[Открыть прототип](https://evgenyponomarevnova.github.io/mrbuffalo.ru/) · [Выбрать упаковку и сторону](https://evgenyponomarevnova.github.io/mrbuffalo.ru/#qr) · [Первый концепт](https://evgenyponomarevnova.github.io/mrbuffalo.ru/v1/)

Один адаптивный лендинг, восемь героев и шестнадцать входов с упаковок. Ветка `gh-pages` содержит статический прототип для GitHub Pages. У него нет доступа к хостингу бренда или CMS.

## Как посмотреть

На главном экране можно открыть «Все герои», использовать стрелки или провести пальцем в сторону. В карточке корма кнопка «Все корма» позволяет сменить продукт, оставаясь в описании.

| Упаковка | Герой | Рацион | Переходы в прототипе |
|---|---|---|---|
| 01 | Виталий | Индейка для кошек с чувствительным пищеварением | [Лицо](https://evgenyponomarevnova.github.io/mrbuffalo.ru/q/01/f/) · [Оборот](https://evgenyponomarevnova.github.io/mrbuffalo.ru/q/01/b/) |
| 02 | Денис | Курица для кошек | [Лицо](https://evgenyponomarevnova.github.io/mrbuffalo.ru/q/02/f/) · [Оборот](https://evgenyponomarevnova.github.io/mrbuffalo.ru/q/02/b/) |
| 03 | Константин | Лосось для стерилизованных кошек | [Лицо](https://evgenyponomarevnova.github.io/mrbuffalo.ru/q/03/f/) · [Оборот](https://evgenyponomarevnova.github.io/mrbuffalo.ru/q/03/b/) |
| 04 | Дмитрий | Индейка для котят, беременных и кормящих кошек | [Лицо](https://evgenyponomarevnova.github.io/mrbuffalo.ru/q/04/f/) · [Оборот](https://evgenyponomarevnova.github.io/mrbuffalo.ru/q/04/b/) |
| 05 | Владимир | Индейка для собак средних и крупных пород с чувствительным пищеварением | [Лицо](https://evgenyponomarevnova.github.io/mrbuffalo.ru/q/05/f/) · [Оборот](https://evgenyponomarevnova.github.io/mrbuffalo.ru/q/05/b/) |
| 06 | Сергей | Говядина для собак средних и крупных пород | [Лицо](https://evgenyponomarevnova.github.io/mrbuffalo.ru/q/06/f/) · [Оборот](https://evgenyponomarevnova.github.io/mrbuffalo.ru/q/06/b/) |
| 07 | Максим | Ягнёнок для собак мелких пород с чувствительным пищеварением | [Лицо](https://evgenyponomarevnova.github.io/mrbuffalo.ru/q/07/f/) · [Оборот](https://evgenyponomarevnova.github.io/mrbuffalo.ru/q/07/b/) |
| 08 | Андрей | Ягнёнок для щенков, беременных и кормящих собак | [Лицо](https://evgenyponomarevnova.github.io/mrbuffalo.ru/q/08/f/) · [Оборот](https://evgenyponomarevnova.github.io/mrbuffalo.ru/q/08/b/) |

На экране «Переходы с упаковки» нажмите нужную сторону. Сканирование самих QR открывает постоянные адреса на `www.mrbuffalo.ru`. Демонстрация на GitHub не настраивает переадресацию на домене бренда.

## Устройство страницы

- `index.html` задаёт общую структуру. В `lineup.js` собраны восемь вариантов. Двузначный идентификатор связывает героя, историю, видеомакет, упаковку, продукт и цвет.
- `?product=06` открывает героя. `?product=06#description` сразу показывает описание. Кнопки браузера и перезагрузка сохраняют выбранный вариант. При неизвестном номере открывается выбор героя.
- Статические входы GitHub Pages `q/NN/f/` и `q/NN/b/` иллюстрируют поведение будущего обработчика. Лицевая сторона запускает беззвучную историю в первом экране, если браузер допускает автозапуск. С включённым сокращением движения или экономией трафика ролик можно открыть вручную. Оборотная сторона ведёт прямо к корму.
- При подключении CMS можно перенести восемь записей в один инфоблок и выводить их общим шаблоном. Адреса напечатанных кодов `https://www.mrbuffalo.ru/q/NN/f` и `https://www.mrbuffalo.ru/q/NN/b` нужно сохранить при любых изменениях конечных страниц.
- Публикуется корень ветки `gh-pages`. Для просмотра локально достаточно статического HTTP-сервера в корне ветки. Сборка и подключение к базе данных не нужны.

## Материалы

Портреты, сцены с питомцами и макеты пачек реконструированы с помощью генерации изображений по мотивам упаковок. Это демонстрационные иллюстрации. Восемь историй и их 20-секундные видеомакеты с титрами, каждый в двух ориентациях, служат примером до получения согласованных текстов и видео.

Логотип и [ролик бренда](https://www.mrbuffalo.ru/site/assets/videos/cat01.mp4) сохранены из первого концепта. Ссылки Ozon и Wildberries взяты из [раздела «Где купить»](https://www.mrbuffalo.ru/gde-kupit/online/) и открывают подборки бренда. Вопрос можно скопировать вместе с названием корма. Данные формы остаются в браузере, отправки на сервер нет.

## Шрифты, иконки и библиотеки

- Oswald, Golos Text и Caveat распространяются по SIL Open Font License. Тексты лицензий лежат рядом со шрифтами в `assets/` и `assets/campaign/`.
- Иконки [Solar от 480 Design](https://icon-sets.iconify.design/solar/) по [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Выбранные иконки объединены в SVG-спрайт, идентификаторы сокращены.
- [GSAP 3.13.0](https://gsap.com/standard-license) и [Lenis 1.3.15](https://github.com/darkroomengineering/lenis) (MIT).
