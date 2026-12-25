#!/bin/bash

echo "=== Запуск локальной разработки ==="
echo "1. Проверка запущенного MongoDB..."
if ! pgrep -f mongod > /dev/null; then
    echo "Ошибка: MongoDB не запущена!"
    echo "Запустите MongoDB командой: mongod --dbpath /Users/paulpetrash/.local/share/awamed-local/mongodb"
    exit 1
fi

echo "MongoDB запущена"

echo "2. Запуск бэкенда..."
cd /Users/paulpetrash/work/ITRUM/itk-platform-en/interviews/api
npm start &

echo "Бэкенд запущен на порту 6058"

echo "3. Запуск фронтенда..."
cd /Users/paulpetrash/work/ITRUM/inter-ca/admin
npm start &

echo "Фронтенд запущен на порту 8004"
echo ""
echo "=== Готово! ==="
echo "Для входа в систему используйте:"
echo "Логин: sup_admin"
echo "Пароль: test"
echo ""
echo "Откройте браузер по адресу: http://localhost:8004"