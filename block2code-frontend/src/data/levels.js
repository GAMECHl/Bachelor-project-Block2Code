export const levels = [
  {
    id: 1,
    title: "Допоможи роботу знайти зірку",
    description: "Використай блоки руху та умову if, щоб довести робота до зірки.",
    difficulty: "Початківець",
    emoji: "🤖",
    gridW: 8, gridH: 6,
    robot: { x: 0, y: 2, dir: 'right' },
    goal:  { x: 7, y: 2 },
    walls: [
      { x: 3, y: 0 }, { x: 3, y: 1 }, { x: 3, y: 2 }, { x: 3, y: 3 },
    ],
    lasers: [],
    allowedBlocks: ['move_forward', 'move_backward', 'turn_left','turn_right','if_condition','cond_wall_ahead','cond_edge_ahead','cond_free_ahead','cond_laser_ahead','wait_step','while_loop','checkpoint_define','checkpoint_goto','say_print','repeat_n'],
    maxBlocks: 15,
    validate: (r, g) => r.x === g.x && r.y === g.y,
    explanation: {
      title: "Чудово! Ти щойно вивчив умовний оператор if!",
      subtitle: "Подивись, як це виглядає у справжньому коді",
      concept: {
        name: "Умовний оператор if",
        description: `У цьому завданні ти використав головну ідею програмування — умовне виконання коду. Блок «Якщо» — це оператор if, який є в кожній мові програмування: JavaScript, Python, C++, Java.\n\nІдея проста: певний код виконується ЛИШЕ тоді, коли умова є істинною. Саме завдяки if програми вміють «думати» і приймати рішення залежно від ситуації.`,
        code: `// Так виглядає твоя програма у справжньому коді (JavaScript):

if (isWallAhead(robot)) {
    turnRight(robot);   // виконується тільки якщо стіна
} else {
    moveForward(robot); // виконується якщо шлях вільний
}

// Python виглядає майже так само:
if is_wall_ahead(robot):
    turn_right(robot)
else:
    move_forward(robot)`,
        highlight: "Умовний оператор if — це основа будь-якої логіки у програмуванні. Без нього програми не могли б реагувати на різні ситуації.",
      },
    },
  },

  {
    id: 2,
    title: "Лазерний лабіринт",
    description: "Лазери вмикаються кожен другий хід. Оператор «лазер попереду» і «Зачекати хід» допоможуть не потрапити під промінь.",
    difficulty: "Середній",
    emoji: "⚡",
    gridW: 8, gridH: 6,
    robot: { x: 0, y: 0, dir: 'right' },
    goal:  { x: 7, y: 5 },
    walls: [
      { x: 2, y: 1 }, { x: 2, y: 2 }, { x: 2, y: 3 },
      { x: 5, y: 2 }, { x: 5, y: 3 }, { x: 5, y: 4 },
    ],
    lasers: [
      { x: 3, y: 1, dir: 'v', period: 2 },
      { x: 0, y: 3, dir: 'h', period: 2 },
      { x: 7, y: 1, dir: 'v', period: 2 },
    ],
    allowedBlocks: ['move_forward', 'move_backward', 'turn_left','turn_right','if_condition','cond_wall_ahead','cond_edge_ahead','cond_free_ahead','cond_laser_ahead','wait_step','while_loop','checkpoint_define','checkpoint_goto','say_print','repeat_n'],
    maxBlocks: 20,
    validate: (r, g) => r.x === g.x && r.y === g.y,
    explanation: {
      title: "Чудово! Ти вивчив команду очікування!",
      subtitle: "Подивись, як затримка використовується у програмуванні",
      concept: {
        name: "Затримка виконання (wait / sleep / delay)",
        description: `У цьому завданні ти використав команду «Зачекати хід» щоб синхронізуватися з лазерами. У реальному програмуванні це одна з найважливіших концепцій — керування часом виконання.\n\nЗатримки потрібні скрізь: в іграх для синхронізації анімацій, в мережевих програмах для очікування відповіді сервера, в робототехніці для координації рухів.`,
        code: `// JavaScript — async/await з затримкою:
async function moveRobot() {
    await moveForward(robot);
    await sleep(1000);        // зачекати 1 секунду
    await moveForward(robot); // продовжити після паузи
}

// Python:
import time
move_forward(robot)
time.sleep(1.0)   # зачекати 1 секунду
move_forward(robot)

// Ігрова логіка (Unity C#):
yield return new WaitForSeconds(1f);`,
        highlight: "sleep() / delay() / wait() — ці функції є в кожній мові. Вміння правильно керувати часом виконання критично важливе для ігор, анімацій та робототехніки.",
      },
    },
  },
  {
    id: 3,
    title: "Спіймай кішку",
    description:
      "Кішка відступає від робота на кожному ході. Загони її й підійди на її клітинку, щоб спіймати.",
    difficulty: "Складний",
    emoji: "🐱",
    gridW: 7, gridH: 7,
    robot: { x: 0, y: 0, dir: 'right' },
    goal: null,
    cat: { x: 2, y: 3 },
    walls: [
      { x: 3, y: 0 }, { x: 3, y: 1 }, { x: 3, y: 2 }, { x: 3, y: 3 }, { x: 3, y: 4 },
      { x: 4, y: 0 }, { x: 5, y: 0 }, { x: 6, y: 0 },
      { x: 6, y: 2 }, { x: 6, y: 3 },
      ...Array.from({ length: 7 }, (_, x) => ({ x, y: 6 })),
    ],
    lasers: [],
    allowedBlocks: ['move_forward', 'move_backward', 'turn_left','turn_right','if_condition','cond_wall_ahead','cond_edge_ahead','cond_free_ahead','cond_laser_ahead','wait_step','while_loop','checkpoint_define','checkpoint_goto','say_print','repeat_n'],
    maxBlocks: 28,
    validate: (finalRobot, goal, result) => result && result.catCaught === true,
    explanation: {
      title: "Неймовірно! Ти зрозумів як працюють агенти та стан!",
      subtitle: "Це одна з найважливіших концепцій в програмуванні ігор і ШІ",
      concept: {
        name: "Агенти, стан та реактивна логіка",
        description: `У цьому завданні кішка — це незалежний агент зі своєю логікою поведінки. Вона не просто стоїть, а реагує на твої дії і намагається втекти. Щоб її впіймати, ти мав передбачити її поведінку.\n\nЦе точно так само як працює ШІ у відеоіграх: кожен ворог, союзник чи NPC — це агент із власним станом (де він знаходиться, що він бачить) та логікою реакцій. Програмісти ігор пишуть саме таку логіку.`,
        code: `// Так виглядає поведінка кішки у коді (JavaScript):

class Cat {
  constructor(x, y) {
    this.x = x;
    this.y = y;
  }

  // Викликається після КОЖНОГО ходу гравця
  update(player) {
    const moves = this.getValidMoves();
    // Обираємо хід який максимізує відстань від гравця
    const best = moves.sort((a, b) => {
      return distance(b, player) - distance(a, player);
    })[0];
    this.x = best.x;
    this.y = best.y;
  }
}

// Це називається "greedy AI" — жадібний алгоритм:
// агент завжди обирає локально найкращий хід`,
        highlight: "Агентна поведінка і реактивне програмування — основа розробки ігор, робототехніки та систем штучного інтелекту.",
      },
    },
  },

  {
    id: 4,
    title: 'Кнопка і ящик',
    description:
      'Знизу підштовхни ящик на кнопку — зелені ворота навколо зірки відкриються. Потім дійди до фіналу.',
    difficulty: 'Початківець',
    emoji: '📦',
    gridW: 8,
    gridH: 6,
    robot: { x: 0, y: 5, dir: 'right' },
    goal: { x: 7, y: 2 },
    crates: [
      { x: 1, y: 5 },
    ],
    button: { x: 3, y: 5 },
    stickyGate: true,
    gateWalls: [
      { x: 6, y: 2 },
      { x: 7, y: 1 },
      { x: 7, y: 3 },
    ],
    walls: [],
    lasers: [],
    allowedBlocks: ['move_forward', 'move_backward', 'turn_left','turn_right','if_condition','cond_wall_ahead','cond_edge_ahead','cond_free_ahead','cond_laser_ahead','wait_step','while_loop','checkpoint_define','checkpoint_goto','say_print','repeat_n'],
    maxBlocks: 12,
    validate: (r, g) => r.x === g.x && r.y === g.y,
    explanation: {
      title: 'Супер! Ти керував станом рівня!',
      subtitle: 'Тригери, прапорці та «вмикачі» в іграх і програмах',
      concept: {
        name: 'Стан, тригери та відкриття шляху',
        description:
          'У цьому рівні світ змінюється залежно від дій гравця: ящик на кнопці — це тригер, який змінює стан «ворота відкриті». Так само в програмах: кнопка надсилає подію, змінюється змінна-прапорець, і код виконує іншу гілку.\n\nТи бачиш ту саму ідею, що й у дверей у Minecraft, pressure plates, або unlock door у RPG — одна дія змінює правила для подальших кроків.',
        code: `// Умовна логіка «якщо натиснуто» у грі (псевдокод):

let gateOpen = false;

function onCrateMovedTo(x, y) {
  if (x === button.x && y === button.y) {
    gateOpen = true;   // стан рівня змінився
    openGateMesh();
  }
}

// У веб-формі — обробник події:
button.addEventListener('click', () => {
  panel.classList.add('visible'); // змінюємо UI
});`,
        highlight:
          'Події й зміна стану — це серце інтерактивних програм: від ігор до форм і бекенду з базою даних.',
      },
    },
  },

  {
    id: 5,
    title: 'Пароль біля воріт',
    description:
      'Зелені ворота блокують шлях до зірки. Підійди до панелі біля воріт і «скажи» системі пароль, наприклад 1234. Потім пройди до зірки.',
    difficulty: 'Початківець',
    emoji: '🔐',
    gridW: 8,
    gridH: 6,
    robot: { x: 0, y: 2, dir: 'right' },
    goal: { x: 7, y: 2 },
    walls: [],
    lasers: [],
    gateWalls: [
      { x: 6, y: 2 },
      { x: 7, y: 1 },
      { x: 7, y: 3 },
    ],
    passwordPad: { x: 5, y: 2 },
    gatePassword: '1234',
    allowedBlocks: ['move_forward', 'move_backward', 'turn_left','turn_right','if_condition','cond_wall_ahead','cond_edge_ahead','cond_free_ahead','cond_laser_ahead','wait_step','while_loop','checkpoint_define','checkpoint_goto','say_print','repeat_n'],
    maxBlocks: 8,
    validate: (r, g) => r.x === g.x && r.y === g.y,
    explanation: {
      title: 'Чудово! Ти «вивів» дані у світ!',
      subtitle: 'printf, console.log і повідомлення в програмі',
      concept: {
        name: 'Вивід тексту (print / printf / console.log)',
        description:
          'Команда «Сказати» в грі відповідає тому, що в коді називають виводом: ти передаєш рядок у зовнішній світ — консоль, екран, мережу або (як тут) у систему, яка перевіряє пароль.\n\nУ реальних мовах це `printf` у C, `System.out.println` у Java, `print()` у Python, `console.log()` у JavaScript. Це не «магія» — програма просто надсилає байти тексту туди, де їх читають люди або інші програми.',
        code: `// JavaScript — те саме за ідеєю, що «Сказати»:
console.log("1234");

// Python:
print("1234")

// C:
printf("%s\\n", "1234");

// У грі «Сказати: 1234» на панелі біля воріт
// відкриває шлях, бо інша частина рівня порівнює рядки.`,
        highlight:
          'Вивід тексту — базова навичка: дебаг, логування, повідомлення користувачу та взаємодія з іншими системами починаються з простого рядка.',
      },
    },
  },

  {
    id: 6,
    title: 'Лабіринт і ліміт блоків',
    description:
      'Навчальні рівні позаду — час рухатись далі! Тепер твоє завдання: навчитися використовувати цикл while, щоб пройти лабіринт із мінімальною кількістю блоків.',
    difficulty: 'Середній',
    emoji: '🧩',
    gridW: 8,
    gridH: 6,
    robot: { x: 0, y: 5, dir: 'right' },
    goal: { x: 7, y: 0 },
    walls: [
      { x: 2, y: 5 },
      { x: 2, y: 3 },
      { x: 2, y: 4 },
      { x: 2, y: 1 },
      { x: 2, y: 0 },
      { x: 1, y: 0 },
      { x: 0, y: 0 },
      { x: 0, y: 1 },
      { x: 4, y: 5 },
      { x: 5, y: 5 },
      { x: 6, y: 5 },
      { x: 7, y: 5 },
      { x: 7, y: 4 },
      { x: 7, y: 3 },
      { x: 7, y: 2 },
      { x: 6, y: 3 },
      { x: 5, y: 4 },
      { x: 6, y: 4 },
      { x: 4, y: 0 },
      { x: 4, y: 1 },
      { x: 4, y: 2 },

    ],
    lasers: [],
    allowedBlocks: ['move_forward', 'move_backward', 'turn_left','turn_right','if_condition','cond_wall_ahead','cond_edge_ahead','cond_free_ahead','cond_laser_ahead','wait_step','while_loop','checkpoint_define','checkpoint_goto','say_print','repeat_n'],
    maxBlocks: 16,
    validate: (r, g) => r.x === g.x && r.y === g.y,
    explanation: {
      title: 'Класно! Ти керував циклом while!',
      subtitle: 'Умова продовження, ліміт блоків і свій лабіринт у коді',
      concept: {
        name: 'Цикл while і ліміт ітерацій',
        description:
          'Блок «поки умова — робити» відповідає циклу while: перед кожним проходом перевіряється умова; якщо вона хибна — вихід. У справжніх мовах так само, але там ще важливо не створити нескінченний цикл.\n\nКарту стін можна розширювати в `levels.js` — це той самий принцип, що й рівні з даними в окремому файлі.\n\nУ грі є технічний захист (максимум перевірок циклу), а в житті програміст додає змінні, тайм-аути або гарантує, що щось у тілі циклу змінює умову.',
        code: `// JavaScript — типовий while:
while (isPathFree(robot)) {
  moveForward(robot);
}

// Python:
while is_path_free(robot):
    move_forward(robot)

// У Blockly умова з’єднується в отвір «поки» —
// всередину вкладають блоки, що повторюються.`,
        highlight:
          'while — основа обробки потоків, меню, ігор і парсингу: «роби, доки виконується умова».',
      },
    },
  },

  {
    id: 7,
    title: 'Чотири реле',
    description:
      'На полі чотири кнопки й чотири ящики поруч із ними. Постав ящик на кожну кнопку — зелені ворота біля зірки відкриються лише коли всі чотири «реле» увімкнені.',
    difficulty: 'Складний',
    emoji: '🎛️',
    gridW: 8,
    gridH: 6,
    robot: { x: 0, y: 5, dir: 'right' },
    goal: { x: 7, y: 2 },
    buttons: [
      { x: 2, y: 1 },
      { x: 3, y: 2 },
      { x: 2, y: 2 },
      { x: 3, y: 1 },
    ],
    crates: [
      { x: 2, y: 3 },
      { x: 4, y: 2 },
      { x: 2, y: 4 },
      { x: 1, y: 1 },
    ],
    stickyGate: true,
    gateWalls: [
      { x: 6, y: 2 },
      { x: 6, y: 3 },
      { x: 6, y: 1 },
      { x: 7, y: 1 },
      { x: 7, y: 3 },
    ],
    walls: [],
    lasers: [],
    allowedBlocks: ['move_forward', 'move_backward', 'turn_left','turn_right','if_condition','cond_wall_ahead','cond_edge_ahead','cond_free_ahead','cond_laser_ahead','wait_step','while_loop','checkpoint_define','checkpoint_goto','say_print','repeat_n'],
    maxBlocks: 34,
    validate: (r, g) => r.x === g.x && r.y === g.y,
    explanation: {
      title: 'Фантастика! Усі умови виконано одночасно!',
      subtitle: 'Логічне І (AND) і «спільний ключ» у програмах',
      concept: {
        name: 'Конʼюнкція умов і складний стан',
        description:
          'Щоб відкрити ворота, тобі було недостатньо однієї кнопки — потрібно було виконати ВСІ умови відразу: на кожній із чотирьох точок лежить ящик. У логіці це близько до операції AND: «кнопка1 І кнопка2 І кнопка3 І кнопка4».\n\nУ коді так само: інколи дія дозволена тільки якщо кілька прапорців увімкнені одночасно (наприклад, у формі: всі обов’язкові поля заповнені). У іграх — «збери всі артефакти, щоб відкрити двері» — той самий прийом.',
        code: `// Умова «все зроблено»:
const allOn =
  isPressed(0) && isPressed(1) && isPressed(2) && isPressed(3);

if (allOn) {
  openMainGate();
}

// У JavaScript часто зустрінеш «збір» умов:
const canSubmit = nameOk && emailOk && termsAccepted;`,
        highlight:
          'Складні вимоги в іграх, формах і бекенді — це зазвичай кілька умов, з’єднаних через AND: усе має бути true.',
      },
    },
  },

  {
    id: 8,
    title: 'Лазерний лабіринт 2, складна версiя',
    description:
        'На другому рiвнi лазерного лабiринту ти вже навчився чекати ходу, щоб не потрапити під промінь. Тепер лазери вмикаються з різними періодами, і тобі потрібно синхронізуватися з усіма одразу.',
    difficulty: 'Складний',
    emoji: '💥',
    gridW: 8,
    gridH: 6,
    robot: { x: 0, y: 5, dir: 'right' },
    goal: { x: 7, y: 0 },
    walls: [
      { x: 2, y: 1 },
      { x: 4, y: 4 },
      { x: 3, y: 2 },
      { x: 4, y: 3 },
      { x: 1, y: 3 },
      { x: 0, y: 4 },
      { x: 6, y: 1 },
      { x: 7, y: 1 },
      { x: 7, y: 5 },
    ],
    lasers: [
      { x: 1, y: 4, dir: 'h', period: 3, offset: 1 },
      { x: 5, y: 4, dir: 'h', period: 2, offset: 1 },
      { x: 2, y: 3, dir: 'h', period: 3, offset: 1 },
      { x: 7, y: 3, dir: 'h', period: 3, offset: 1 },
      { x: 0, y: 3, dir: 'h', period: 3, offset: 1 },
      { x: 7, y: 1, dir: 'v', period: 3, offset: 1 },
      { x: 1, y: 0, dir: 'v', period: 2, offset: 1 },
      { x: 3, y: 1, dir: 'v', period: 3, offset: 1 },
      { x: 1, y: 1, dir: 'h', period: 2, offset: 1 },
      { x: 5, y: 1, dir: 'h', period: 3, offset: 2 },
      { x: 5, y: 2, dir: 'h', period: 3, offset: 2 },
    ],
    allowedBlocks: ['move_forward', 'move_backward', 'turn_left','turn_right','if_condition','cond_wall_ahead','cond_edge_ahead','cond_free_ahead','cond_laser_ahead','wait_step','while_loop','checkpoint_define','checkpoint_goto','say_print','repeat_n'],
    maxBlocks: 30,
    validate: (r, g) => r.x === g.x && r.y === g.y,
    explanation: {
      title: 'Блискуче! Ти синхронізувався з кількома ритмами одночасно!',
      subtitle: 'Паралельні процеси і синхронізація — серце операційних систем і ігрових двигунів',
      concept: {
        name: 'Синхронізація паралельних процесів (таймінг і фази)',
        description:
            'На цьому рівні кожен лазер живе за своїм розкладом: одні вмикаються кожні 2 ходи, інші — кожні 3, і кожен може починати з різного моменту (зміщення фази). Щоб пройти, тобі треба було знайти «вікно» — момент, коли одразу кілька лазерів вимкнені.\n\nЦе точна модель того, що відбувається в операційних системах і іграх: десятки процесів виконуються з різними частотами (рендер — 60 разів/сек, фізика — 120, мережа — 20), і програміст мусить узгодити їхні цикли, щоб не виникло конфлікту. Це називається синхронізація.',
        code: `// Лазери в грі — це паралельні «потоки» з різними періодами:
// laser A: period=2, offset=1 → активний на ходах 1, 3, 5, 7...
// laser B: period=3, offset=2 → активний на ходах 2, 5, 8, 11...
// Вікно безпеки — хід, коли обидва сплять:

function isSafeToMove(step) {
  const laserA = (step % 2) === 1; // активний?
  const laserB = (step % 3) === 2;
  return !laserA && !laserB;       // безпечно тільки якщо обидва вимкнені
}

// У реальних системах — те саме, але з потоками:
// JavaScript (Web Workers):
worker.postMessage({ action: 'sync', tick: gameLoop.tick });

// Python (threading):
import threading
lock = threading.Lock()
with lock:
    shared_resource.update() // тільки один потік одночасно`,
        highlight:
            'Синхронізація процесів — один із найскладніших аспектів програмування. Баги, пов\'язані з неправильним таймінгом (race conditions), — одні з найважчих для відтворення і виправлення у реальних системах.',
      },
    },
  },

  {
    id: 9,
    title: 'Склад ящикiв',
    description:
        'Вибачте, при розробцi рівнів я складирував всi ящики тут. Це ж не заважає пройти, правда?',
    difficulty: 'Середній',
    emoji: '🏗️',
    gridW: 8,
    gridH: 6,
    robot: { x: 0, y: 0, dir: 'right' },
    goal: { x: 7, y: 5 },
    crates: [
      { x: 2, y: 0 },
      { x: 3, y: 0 },
      { x: 5, y: 0 },
      { x: 7, y: 0 },
      { x: 1, y: 1 },
      { x: 2, y: 1 },
      { x: 4, y: 1 },
      { x: 6, y: 1 },
      { x: 0, y: 2 },
      { x: 1, y: 2 },
      { x: 3, y: 2 },
      { x: 5, y: 2 },
      { x: 0, y: 3 },
      { x: 2, y: 3 },
      { x: 4, y: 3 },
      { x: 6, y: 3 },
      { x: 7, y: 3 },
      { x: 1, y: 4 },
      { x: 3, y: 4 },
      { x: 5, y: 4 },
      { x: 0, y: 5 },
      { x: 2, y: 5 },
      { x: 5, y: 5 },
    ],
    walls: [],
    allowedBlocks: ['move_forward', 'move_backward', 'turn_left','turn_right','if_condition','cond_wall_ahead','cond_edge_ahead','cond_free_ahead','cond_laser_ahead','wait_step','while_loop','checkpoint_define','checkpoint_goto','say_print','repeat_n'],
    maxBlocks: 30,
    validate: (r, g) => r.x === g.x && r.y === g.y,
    explanation: {
      title: 'Впорався! Ти пройшов крізь цілий склад даних!',
      subtitle: 'Масиви — найпоширеніша структура даних у програмуванні',
      concept: {
        name: 'Масиви (Arrays)',
        description:
            'Цей рівень буквально зроблений із масиву. Кожен ящик на полі — це один елемент у списку координат у коді гри. Замість того щоб описувати кожен ящик окремо, розробник просто написав масив об\'єктів — і движок розставив їх усі автоматично.\n\nМасив — це впорядкований список значень під одним іменем. Замість двадцяти окремих змінних box1, box2, box3... — один масив crates[], де кожен елемент доступний за індексом: crates[0], crates[1] і так далі. Саме так влаштовані рівні в іграх, таблиці в базах даних, списки товарів у магазині та будь-яка колекція однотипних даних.',
        code: `// Ось як виглядає цей рівень у коді гри (спрощено):
const crates = [
  { x: 2, y: 0 },
  { x: 3, y: 0 },
  { x: 5, y: 0 },
  // ... ще 20 ящиків
];

// Python — те саме:
crates = [{"x": 2, "y": 0}, {"x": 3, "y": 0}]`,
        highlight:
            'Масиви — основа всього: пікселі зображення, кадри анімації, повідомлення в чаті, ходи в шахах — усе це масиви. Вміння працювати з ними: перебирати, шукати, змінювати елементи — одна з перших і найважливіших навичок програміста.',
      },
    },
  },

  {
    id: 10,
    title: 'Лазерна сiтуацiя',
    description:
        'Ой-ой, все iгрове поле в лазерах, що ж тепер робити? Не забувай, що обертання навколо не тратить хiд i не вмикає лазери. Успiхiв!',
    difficulty: 'Складний',
    emoji: '💫',
    gridW: 5,
    gridH: 8,
    robot: { x: 2, y: 0, dir: 'down' },
    goal: { x: 2, y: 7 },
    walls: [],
    lasers: [
      { x: 1, y: 0, dir: 'v', period: 3, offset: 3 },
      { x: 2, y: 0, dir: 'v', period: 2, offset: 1 },
      { x: 0, y: 0, dir: 'v', period: 3, offset: 1 },
      { x: 3, y: 0, dir: 'v', period: 3, offset: 3 },
      { x: 4, y: 0, dir: 'v', period: 3, offset: 2 },
    ],
    allowedBlocks: ['move_forward', 'move_backward', 'turn_left','turn_right','if_condition','cond_wall_ahead','cond_edge_ahead','cond_free_ahead','cond_laser_ahead','wait_step','while_loop','checkpoint_define','checkpoint_goto','say_print','repeat_n'],
    maxBlocks: 30,
    validate: (r, g) => r.x === g.x && r.y === g.y,
    explanation: {
      title: 'Фантастика! Ти знайшов безпечне вікно серед хаосу!',
      subtitle: 'Цикли, періоди і НСК — математика, яка керує таймінгом у програмах',
      concept: {
        name: 'Циклічні паттерни і НСК (найменше спільне кратне)',
        description:
            'На цьому рівні п\'ять лазерів, кожен із своїм period і offset. Щоб пройти колонку, тобі треба було знайти хід, коли саме цей лазер вимкнений. А щоб пройти всі — момент, коли вони вимкнені одночасно.\n\nЦя задача має математичну назву: знайти НСК — найменше спільне кратне перiодiв. Лазери з period 2 і period 3 одночасно вимкнені кожні 6 ходів. Саме так комп\'ютер синхронізує таймери, анімації і мережеві пакети — шукає момент, коли кілька циклів збігаються.\n\nOffset — це фаза: два лазери з однаковим period, але різним offsetніколи не сплять одночасно. Це та сама ідея, що й у змінному струмі або в музичних ритмах зі зміщенням.',
        code: `// Лазер активний коли: actionCount % period === offset % period
// Безпечний хід — коли всі лазери в колонці сплять:

const lasers = [
  { period: 2, offset: 1 }, // активний на 1, 3, 5...
  { period: 3, offset: 1 }, // активний на 1, 4, 7...
];

function isSafeStep(step) {
  return lasers.every(l => (step % l.period) !== (l.offset % l.period));
}

// Знайти перше безпечне вікно:
let safeStep = 0;
while (!isSafeStep(safeStep)) safeStep++;

// НСК двох чисел — через НСД (алгоритм Евкліда):
function gcd(a, b) { return b === 0 ? a : gcd(b, a % b); }
function lcm(a, b) { return (a * b) / gcd(a, b); }

lcm(2, 3); // → 6: цикл повторюється кожні 6 ходів`,
        highlight:
            'НСК і циклічні паттерни зустрічаються скрізь у програмуванні: планувальники задач в ОС, синхронізація кадрів у іграх, крипто-алгоритми і навіть стиснення даних — усе це пошук спільного ритму між кількома циклами.',
      },
    },
  },

  {
    id: 11,
    title: 'Miкс всього №1',
    description:
        'Пiсля минулих рiвнiв ти вже освоїв багато концептiв програмування. Час перевiрити, як ти можеш їх поєднати! Цей рівень — це мікс усіх попередніх: лабіринт, ящики, кнопки і лазери з різними періодами.',
    difficulty: 'Середній',
    emoji: '🧩',
    gridW: 8,
    gridH: 7,
    robot: { x: 0, y: 3, dir: 'right' },
    goal: { x: 7, y: 3 },
    walls: [
      { x: 6, y: 3 },
      { x: 5, y: 3 },
      { x: 4, y: 3 },
      { x: 3, y: 3 },
      { x: 5, y: 2 },
      { x: 5, y: 4 }
    ],
    lasers: [
      { x: 4, y: 5, dir: 'v', period: 3, offset: 1 },
      { x: 3, y: 5, dir: 'v', period: 3, offset: 1 },
      { x: 3, y: 0, dir: 'v', period: 3, offset: 2 },
      { x: 4, y: 0, dir: 'v', period: 3, offset: 3 },
    ],
    buttons: [
      { x: 2, y: 1 },
    ],
    crates: [
      { x: 2, y: 3 },
    ],
    stickyGate: true,
    gateWalls: [
      { x: 7, y: 4 },
      { x: 7, y: 2 },
      { x: 6, y: 4 },
      { x: 6, y: 2 },
    ],
    allowedBlocks: ['move_forward', 'move_backward', 'turn_left','turn_right','if_condition','cond_wall_ahead','cond_edge_ahead','cond_free_ahead','cond_laser_ahead','wait_step','while_loop','checkpoint_define','checkpoint_goto','say_print','repeat_n'],
    maxBlocks: 25,
    validate: (r, g) => r.x === g.x && r.y === g.y,
    explanation: {
      title: 'Майстерно! Ти розв\'язав задачу, склавши її з частин!',
      subtitle: 'Декомпозиція — головний інструмент мислення програміста',
      concept: {
        name: 'Декомпозиція задачі',
        description:
            'Цей рівень не давав тобі нової «суперсили» — він перевірив, чи вмієш ти поєднувати все, що вже знаєш. Лабіринт, ящик, кнопка, лазери з різними ритмами — усе це одночасно. Щоб не заплутатись, треба було розбити задачу на кроки: спочатку відкрити ворота, потім знайти безпечний момент, потім дійти до фіналу.\n\nЦей підхід називається декомпозиція — розбиття великої складної задачі на маленькі зрозумілі частини. Це головне вміння програміста. Жодна реальна програма не пишеться «за один раз» — вона завжди розкладається на функції, модулі, кроки. Кожен крок вирішує одну маленьку проблему, і разом вони вирішують велику.',
        code: `// Великий рівень → розбиваємо на підзадачі:

// Крок 1: штовхнути ящик на кнопку
function openGate(robot) {
  moveTo(robot, cratePosition);
  pushCrate(robot, buttonPosition);
}

// Крок 2: дочекатись безпечного вікна в лазерах
function waitForSafeWindow(robot, lasers) {
  while (!isSafe(robot.position, lasers)) {
    wait(robot);
  }
}

// Крок 3: пройти до фіналу
function reachGoal(robot, goal) {
  while (!atGoal(robot, goal)) {
    moveForward(robot);
  }
}

// Головна функція — просто викликає підзадачі по порядку:
function solveLevel(robot) {
  openGate(robot);
  waitForSafeWindow(robot, lasers);
  reachGoal(robot, goal);
}`,
        highlight:
            'Декомпозиція — це не просто техніка, це спосіб мислення. Будь-яка велика програма: браузер, гра, операційна система — це тисячі маленьких функцій, кожна з яких вирішує одну задачу. Вмієш ділити велике на мале — вмієш програмувати.',
      },
    },
  },
  {
    id: 12,
    title: 'Мікс всього №2',
    description:
        'Два ящики, дві кнопки — і тільки після обох ворота відкриються. Лазери не дадуть тобі поспішати. Думай наперед!',
    difficulty: 'Середній',
    emoji: '🧩',
    gridW: 9,
    gridH: 7,
    robot: { x: 0, y: 6, dir: 'right' },
    goal:  { x: 8, y: 0 },
    walls: [
      { x: 0, y: 4 }, { x: 1, y: 4 }, { x: 2, y: 4 },
      { x: 4, y: 2 }, { x: 4, y: 3 }, { x: 4, y: 4 },
      { x: 6, y: 4 }, { x: 7, y: 4 },
    ],
    lasers: [
      { x: 3, y: 0, dir: 'v', period: 2, offset: 1 },
      { x: 6, y: 0, dir: 'v', period: 3, offset: 2 },
    ],
    buttons: [
      { x: 1, y: 2 },
      { x: 7, y: 2 },
    ],
    crates: [
      { x: 1, y: 1 },
      { x: 6, y: 2 },
    ],
    stickyGate: true,
    gateWalls: [
      { x: 8, y: 1 },
      { x: 7, y: 0 },
    ],
    allowedBlocks: ['move_forward', 'move_backward', 'turn_left','turn_right','if_condition','cond_wall_ahead','cond_edge_ahead','cond_free_ahead','cond_laser_ahead','wait_step','while_loop','checkpoint_define','checkpoint_goto','say_print','repeat_n'],
    maxBlocks: 35,
    validate: (r, g) => r.x === g.x && r.y === g.y,
    explanation: {
      title: 'Відмінно! Ти керував двома незалежними процесами одночасно!',
      subtitle: 'Паралельні стани і черга задач — основа будь-якої складної програми',
      concept: {
        name: 'Черга задач і залежні стани',
        description:
            'У цьому рівні ти мав виконати дві незалежні підзадачі (штовхнути два ящики) перш ніж стало можливим зробити третю (пройти через ворота). Це класична задача залежних станів: дія C неможлива, поки не виконані A і B.\n\nСаме так влаштовані системи збірки коду (make, gradle), пайплайни CI/CD і менеджери пакетів: перш ніж запустити програму, треба завантажити залежності; перш ніж задеплоїти — пройти тести. Порядок має значення, і програма сама відстежує, що вже зроблено.',
        code: `// Залежні стани — типовий патерн:

const state = {
  button1Pressed: false,
  button2Pressed: false,
};

function onCrateReachesButton(buttonId) {
  state[\`button\${buttonId}Pressed\`] = true;

  // Ворота відкриваються ТІЛЬКИ коли обидві кнопки натиснуті
  if (state.button1Pressed && state.button2Pressed) {
    openGate();
  }
}

// Те саме у вигляді Promise.all (JavaScript):
await Promise.all([
  pushCrateToButton(crate1, button1),
  pushCrateToButton(crate2, button2),
]);
openGate(); // виконається після обох`,
        highlight:
            'Promise.all, залежні міграції баз даних, граф задач у збірці — скрізь одна ідея: виконай усі передумови, потім рухайся далі. Вміння бачити залежності між задачами — ознака досвідченого розробника.',
      },
    },
  },

  {
    id: 13,
    title: 'Мікс всього №3',
    description:
        'Вузький коридор, лазери з різних боків і ящик прямо на шляху. Місця для помилки немає — кожен хід на рахунку.',
    difficulty: 'Складний',
    emoji: '🧩',
    gridW: 7,
    gridH: 9,
    robot: { x: 0, y: 8, dir: 'up' },
    goal:  { x: 6, y: 0 },
    walls: [
      { x: 1, y: 7 }, { x: 1, y: 6 }, { x: 1, y: 5 },
      { x: 2, y: 5 }, { x: 3, y: 5 },
      { x: 3, y: 4 }, { x: 3, y: 3 },
      { x: 4, y: 3 }, { x: 5, y: 3 },
      { x: 5, y: 2 }, { x: 5, y: 1 },
    ],
    lasers: [
      { x: 0, y: 4, dir: 'h', period: 2, offset: 0 },
      { x: 0, y: 2, dir: 'h', period: 3, offset: 1 },
      { x: 2, y: 0, dir: 'v', period: 2, offset: 1 },
      { x: 4, y: 0, dir: 'v', period: 3, offset: 0 },
    ],
    buttons: [
      { x: 6, y: 2 },
    ],
    crates: [
      { x: 6, y: 3 },
    ],
    stickyGate: true,
    gateWalls: [
      { x: 6, y: 1 },
      { x: 5, y: 0 },
    ],
    allowedBlocks: ['move_forward', 'move_backward', 'turn_left','turn_right','if_condition','cond_wall_ahead','cond_edge_ahead','cond_free_ahead','cond_laser_ahead','wait_step','while_loop','checkpoint_define','checkpoint_goto','say_print','repeat_n'],
    maxBlocks: 40,
    validate: (r, g) => r.x === g.x && r.y === g.y,
    explanation: {
      title: 'Неймовірно! Ти пройшов крізь найскладніший маршрут!',
      subtitle: 'Пошук шляху і графи — серце навігаційних алгоритмів',
      concept: {
        name: 'Пошук шляху (Pathfinding)',
        description:
            'У цьому рівні не було очевидного прямого шляху — треба було знайти єдиний можливий маршрут крізь стіни, лазери і ящик. Ти фактично виконав те, що алгоритми пошуку шляху роблять автоматично.\n\nНайвідоміший з них — алгоритм Дейкстри і його варіант A* (A-star). Вони використовуються скрізь: у картах Google для побудови маршруту, у іграх для руху NPC, у робототехніці для навігації. Ігрове поле — це граф, де кожна клітина є вершиною, а переходи між ними — ребрами. Заблокована клітина просто відсутня як вершина.',
        code: `// Спрощений BFS (пошук у ширину) — знаходить найкоротший шлях:

function findPath(grid, start, goal) {
  const queue = [[start]];
  const visited = new Set([\`\${start.x},\${start.y}\`]);

  while (queue.length > 0) {
    const path = queue.shift();
    const current = path[path.length - 1];

    if (current.x === goal.x && current.y === goal.y) {
      return path; // знайдено!
    }

    for (const neighbor of getNeighbors(grid, current)) {
      const key = \`\${neighbor.x},\${neighbor.y}\`;
      if (!visited.has(key)) {
        visited.add(key);
        queue.push([...path, neighbor]);
      }
    }
  }
  return null; // шляху немає
}

// A* додає евристику — відстань до цілі,
// щоб шукати розумніше, а не у всіх напрямках.`,
        highlight:
            'BFS і A* — одні з найважливіших алгоритмів у CS. Вони використовуються у GPS-навігації, іграх, мережевій маршрутизації і навіть у компіляторах для аналізу залежностей.',
      },
    },
  },

  {
    id: 14,
    title: 'Мікс всього №4',
    description:
        'Велике відкрите поле, але лазери покривають майже кожен рядок. Знайди ритм — і пройди крізь усі хвилі одночасно.',
    difficulty: 'Складний',
    emoji: '🧩',
    gridW: 10,
    gridH: 8,
    robot: { x: 0, y: 7, dir: 'right' },
    goal:  { x: 9, y: 0 },
    walls: [
      { x: 3, y: 7 }, { x: 3, y: 6 },
      { x: 6, y: 1 }, { x: 6, y: 2 },
      { x: 8, y: 5 }, { x: 8, y: 6 },
    ],
    lasers: [
      { x: 0, y: 5, dir: 'h', period: 2, offset: 0 },
      { x: 0, y: 3, dir: 'h', period: 3, offset: 1 },
      { x: 0, y: 1, dir: 'h', period: 2, offset: 1 },
      { x: 4, y: 0, dir: 'v', period: 3, offset: 0 },
      { x: 7, y: 0, dir: 'v', period: 2, offset: 0 },
    ],
    buttons: [
      { x: 5, y: 7 },
    ],
    crates: [
      { x: 5, y: 6 },
    ],
    stickyGate: true,
    gateWalls: [
      { x: 9, y: 1 },
      { x: 8, y: 0 },
    ],
    allowedBlocks: ['move_forward', 'move_backward', 'turn_left','turn_right','if_condition','cond_wall_ahead','cond_edge_ahead','cond_free_ahead','cond_laser_ahead','wait_step','while_loop','checkpoint_define','checkpoint_goto','say_print','repeat_n'],
    maxBlocks: 45,
    validate: (r, g) => r.x === g.x && r.y === g.y,
    explanation: {
      title: 'Блискуче! Ти синхронізувався з п\'ятьма лазерами одразу!',
      subtitle: 'Синхронізація потоків — одна з найскладніших задач у програмуванні',
      concept: {
        name: 'Синхронізація і критичні секції',
        description:
            'Щоб пройти крізь усі лазерні хвилі, тобі треба було знайти момент, коли кілька незалежних циклів одночасно у безпечній фазі. Це точна аналогія синхронізації потоків у програмуванні.\n\nКоли кілька потоків (threads) або процесів звертаються до одного ресурсу, виникає конфлікт. Програміст мусить знайти "безпечне вікно" — момент, коли ресурс вільний. Для цього використовують м\'ютекси, семафори і бар\'єри. Неправильна синхронізація призводить до deadlock — ситуації, коли всі чекають один одного і ніхто не рухається.',
        code: `// М'ютекс — базовий інструмент синхронізації (псевдокод):

const mutex = new Mutex();

async function threadA() {
  await mutex.lock();      // чекає, поки ресурс вільний
  // --- критична секція ---
  sharedResource.update();
  // -----------------------
  mutex.unlock();          // звільняє для інших
}

// Семафор дозволяє N потокам одночасно:
const semaphore = new Semaphore(3); // максимум 3 одночасно

// Бар'єр — всі чекають, поки КОЖЕН досягне точки:
await barrier.wait(); // як "зачекати хід" у грі
// Далі всі рухаються разом`,
        highlight:
            'Помилки синхронізації — одні з найважчих для відлагодження. Race condition і deadlock можуть проявлятися раз на тисячу запусків. Саме тому правильне мислення про паралельні процеси — цінна навичка senior-розробника.',
      },
    },
  },

  {
    id: 15,
    title: 'Мікс всього №5',
    description:
        'Фінальний виклик: три ящики, три кнопки, лазерна сітка і довгий шлях до зірки. Тут знадобиться все, що ти вивчив.',
    difficulty: 'Складний',
    emoji: '🧩',
    gridW: 9,
    gridH: 9,
    robot: { x: 0, y: 8, dir: 'right' },
    goal:  { x: 8, y: 0 },
    walls: [
      { x: 2, y: 8 }, { x: 2, y: 7 }, { x: 2, y: 6 },
      { x: 4, y: 6 }, { x: 4, y: 5 }, { x: 4, y: 4 },
      { x: 6, y: 4 }, { x: 6, y: 3 }, { x: 6, y: 2 },
      { x: 1, y: 4 }, { x: 3, y: 2 }, { x: 7, y: 6 },
    ],
    lasers: [
      { x: 0, y: 6, dir: 'h', period: 2, offset: 1 },
      { x: 0, y: 4, dir: 'h', period: 3, offset: 2 },
      { x: 0, y: 2, dir: 'h', period: 2, offset: 0 },
      { x: 3, y: 0, dir: 'v', period: 3, offset: 1 },
      { x: 6, y: 0, dir: 'v', period: 2, offset: 1 },
      { x: 8, y: 0, dir: 'v', period: 3, offset: 0 },
    ],
    buttons: [
      { x: 1, y: 5 },
      { x: 3, y: 3 },
      { x: 1, y: 0 },
    ],
    crates: [
      { x: 1, y: 6 },
      { x: 3, y: 4 },
      { x: 3, y: 0 },
    ],
    stickyGate: true,
    gateWalls: [
      { x: 8, y: 1 },
      { x: 7, y: 0 },
      { x: 8, y: 2 },
    ],
    allowedBlocks: ['move_forward', 'move_backward', 'turn_left','turn_right','if_condition','cond_wall_ahead','cond_edge_ahead','cond_free_ahead','cond_laser_ahead','wait_step','while_loop','checkpoint_define','checkpoint_goto','say_print','repeat_n'],
    maxBlocks: 55,
    validate: (r, g) => r.x === g.x && r.y === g.y,
    explanation: {
      title: 'Легенда! Ти пройшов найскладніший рівень гри!',
      subtitle: 'Складні системи будуються з простих частин — і ти це довів',
      concept: {
        name: 'Складність і майстерність: від новачка до інженера',
        description:
            'Цей рівень вимагав усього одразу: планування маршруту, синхронізації з лазерами, правильної послідовності штовхання ящиків і терпіння. Жодна окрема навичка не врятувала б — потрібна була їхня комбінація.\n\nСаме так виглядає реальна розробка. Жоден реальний проект не вирішується одним алгоритмом чи патерном. Старші розробники цінні не тому, що знають більше функцій, а тому, що вміють бачити всю картину: де потрібна синхронізація, де декомпозиція, де варто зачекати, а де — діяти швидко.\n\nТи пройшов шлях від першого if до складного пайплайну залежних станів з таймінгом. Це і є програмування.',
        code: `// Реальний проект — це завжди кілька шарів:

// Шар 1: дані і стан
const gameState = {
  crates: [...],
  buttons: [...],
  gatesOpen: false,
  laserPhase: 0,
};

// Шар 2: логіка (правила гри)
function tick(state, action) {
  const next = applyAction(state, action);
  next.laserPhase = (state.laserPhase + 1) % LCM;
  next.gatesOpen = allButtonsPressed(next);
  return next;
}

// Шар 3: стратегія (рішення гравця / AI)
function solve(initialState) {
  // A* по дереву станів з урахуванням лазерних фаз
  return aStar(initialState, isGoalState, heuristic);
}

// Три шари разом = повна система.
// Так само: модель + бізнес-логіка + UI у реальному додатку.`,
        highlight:
            'Архітектура шарів (layered architecture) — один з найстаріших і найнадійніших підходів у розробці. Розділяй дані, логіку і представлення — і будь-яка складна система стане керованою.',
      },
    },
  },
];
