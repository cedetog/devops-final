# КТ 4. Итоговый проект DevOps

Установка: npm ci. Проверка: npm run lint и npm test. Запуск: npm start.
Маршруты: GET / и GET /health, а также GET /metrics.

GitHub Actions запускает lint при push и pull request в main и develop. Затем test поднимает PostgreSQL, запускает Jest и проверяет подключение к базе. Публикация образа в GHCR выполняется после успешных проверок только при push в main. Образ получает теги latest и SHA коммита.

Для локального запуска стека сначала собрать образ: docker build -t devops-final:local .
Запустить сервисы: docker compose up -d. Prometheus доступен на http://localhost:9090/targets. Grafana доступна на http://localhost:3001. Источник данных Prometheus добавляется из конфигурации Compose.

Развёртывание: ansible-playbook -i localhost, deploy.yml. При запуске с образом из GHCR передать переменную app_image через -e. Плейбук копирует параметры в /opt/devops-final и поднимает стек.

## Проверка после развёртывания

Команда docker compose ps показывает состояние трёх служб. Проверяйте цель app на странице Prometheus /targets.
