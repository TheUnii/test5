
const envInput = document.getElementById("envInput");
const results = document.getElementById("results");
const statistics = document.getElementById("statistics");
const filter = document.getElementById("filter");
const output = document.getElementById("output");
const message = document.getElementById("message");

const testEnv = `# Основные настройки сервера
NODE_ENV=production
PORT=3000
appName=MyService
BACKUP_PORT=70000

# Сеть и контакты
API_URL=https://api.myapp.ru
WRONG_URL=ftp://files.local
ADMIN_EMAIL=dev@company.ru
SUPPORT_EMAIL=broken-mail@site

# Секреты и ключи
JWT_SECRET=Str0ng!Pass99
DB_PASSWORD=qwerty
STRIPE_API_KEY="Sk_Live_987654321"
NODE_ENV=staging
BROKEN LINE WITHOUT EQUALS`;

document.getElementById("testButton").addEventListener("click", function () {
    envInput.value = testEnv;
});

document.getElementById("checkButton").addEventListener("click", checkConfig);

function checkConfig() {
    results.textContent = "";

    const lines = envInput.value.split(/\r?\n/);
    const checked = [];
    const keys = new Set();

    let valid = 0;
    let errors = 0;
    let syntaxErrors = 0;
    let total = 0;

    lines.forEach(function (line, index) {
        const trimmed = line.trim();

        if (trimmed === "" || trimmed.startsWith("#")) {
            return;
        }

        total++;
        const match = trimmed.match(/^(?<key>[^=\s]+)\s*=\s*(?<value>.*)$/);

        if (!match) {
            checked.push({
                number: index + 1,
                key: "-",
                value: trimmed,
                status: "Синтаксическая ошибка",
                error: true,
                syntax: true
            });

            errors++;
            syntaxErrors++;
            return;
        }

        const key = match.groups.key;
        let value = match.groups.value.trim();

        value = value.replace(/^["']|["']$/g, "").trim();

        const problems = [];

        if (keys.has(key)) {
            problems.push("Дубликат ключа");
        } else {
            keys.add(key);
        }

        if (!/^[A-Z][A-Z0-9_]*$/.test(key)) {
            problems.push("Неверный формат ключа");
        }

        if (value === "") {
            problems.push("Пустое значение");
        }

        if (/PORT$/.test(key)) {
            if (!/^\d+$/.test(value) || Number(value) < 1 || Number(value) > 65535) {
                problems.push("Неверный порт (1-65535)");
            }
        }

        if (/URL$/.test(key)) {
            const urlRegex = /^https?:\/\/(?:localhost(?::\d+)?|(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]*[a-zA-Z0-9])?\.)+[a-zA-Z]{2,})(?::\d+)?(?:\/[^\s]*)?$/;

            if (!urlRegex.test(value)) {
                problems.push("Неверный URL");
            }
        }

        if (key.includes("EMAIL")) {
            const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)*\.[a-zA-Z]{2,}$/;

            if (!emailRegex.test(value)) {
                problems.push("Неверный email");
            }
        }

        if (/(SECRET|PASSWORD|TOKEN|KEY)$/.test(key)) {
            const secretRegex = /^(?=.{10,}$)(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?!.*\s).+$/;

            if (!secretRegex.test(value)) {
                problems.push("Секрет должен содержать минимум 10 символов, строчную и заглавную буквы, цифру и не содержать пробелов");
            }
        }

        const isError = problems.length > 0;

        if (isError) {
            errors++;
        } else {
            valid++;
        }

        checked.push({
            number: index + 1,
            key: key,
            value: value,
            status: isError ? problems.join("; ") : "Валидно",
            error: isError,
            syntax: false
        });
    });

    window.checkedResults = checked;

    statistics.textContent =
        `Всего настроек: ${total} | ` +
        `Валидных: ${valid} | ` +
        `С ошибками: ${errors} | ` +
        `Синтаксических ошибок: ${syntaxErrors}`;

    showResults();
}

function showResults() {
    results.textContent = "";

    const checked = window.checkedResults || [];

    const filtered = checked.filter(function (item) {
        return filter.value === "all" || item.error;
    });

    filtered.forEach(function (item) {
        const tr = document.createElement("tr");

        const number = document.createElement("td");
        const key = document.createElement("td");
        const value = document.createElement("td");
        const status = document.createElement("td");

        number.textContent = item.number;
        key.textContent = item.key;
        value.textContent = item.value;
        status.textContent = item.status;

        tr.append(number, key, value, status);

        results.appendChild(tr);
    });
}

filter.addEventListener("change", showResults);

document.getElementById("generateButton").addEventListener("click", function () {
    let example = envInput.value;

    example = example.replace(
        /^([ \t]*[A-Z][A-Z0-9_]*(?:SECRET|PASSWORD|TOKEN|KEY)[ \t]*=).*$/gm,
        "$1CHANGE_ME"
    );

    example = example.replace(
        /^([ \t]*[A-Z][A-Z0-9_]*EMAIL[A-Z0-9_]*[ \t]*=).*$/gm,
        "$1admin@example.com"
    );

    output.textContent = example;
    message.textContent = ".env.example успешно создан!";
});

document.getElementById("copyButton").addEventListener("click", function () {
    navigator.clipboard.writeText(output.textContent)
        .then(function () {
            message.textContent = "Скопировано!";
        })
        .catch(function () {
            message.textContent = "Не удалось скопировать текст.";
        });
});

document.getElementById("downloadButton").addEventListener("click", function () {
    const blob = new Blob([output.textContent], {
        type: "text/plain;charset=utf-8"
    });

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = ".env.example";
    link.click();

    URL.revokeObjectURL(url);

    message.textContent = "Файл скачивается.";
});
