// Кейс 1. Пропадает каждый второй логин

// ошибка из-за флага g он ломает проверку 

// Исправленный код:

const loginRegex = /^[a-z0-9_]{3,12}$/;
const users = ['alex_1', 'kate_2', 'mike_3', 'anna_4'];

const validUsers = users.filter((u) => loginRegex.test(u));

console.log(validUsers);

// я убрал флаг g




// Кейс 2. Слипшиеся кавычки

// из-за + строки склеиваются в одну

// Первый способ

const log1 = 'Открыт файл "index.html", затем "style.css"';
const files1 = log1.match(/".+?"/g);
console.log(files1);

// добавил ? после + теперь он не убдет захватывать второй 

// Второй способ

const log2 = 'Открыт файл "index.html", затем "style.css"';
const files2 = log2.match(/"[^"]+"/g);
console.log(files2);

// [^"] будет любой символ кроме " поэтому строки разделятся 




// Кейс 3. Две ошибки в валидации полей формы

// 1. Проверка почтового индекса.

// нужно добавить $ чтобы ужесточить посик тчобы было ровно 6 цифр и только цифр

const postalCodeRegex = /^\d{6}$/;

console.log(postalCodeRegex.test('123456'));       // true
console.log(postalCodeRegex.test('1234567'));      // false

// 2. Проверка русского имени.

// \w не будет распознавать русские буквы


const nameRegex = /^[А-Яа-я]{2,20}$/;

console.log(nameRegex.test('Иван'));      // true
console.log(nameRegex.test('Alex'));      // false

// использовал диапазоны русских букв




// Кейс 4. Падение функции поиска на спецсимволах и пустом результате

// при поиске ++с + вызываетс как спец символ
// если нет совпадение отдает null и не получает длину

function countMatches(text, query) {
    const safeQuery = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

    const regex = new RegExp(safeQuery, 'gi');

    const matches = text.match(regex);

    return matches ? matches.length : 0;
}

console.log(countMatches('Курс по C++', 'C++')); // 1
console.log(countMatches('Курс по JS', 'Python')); // 0

// replace экранирует специальные символы и если нет совпадений функция возвращает 0

