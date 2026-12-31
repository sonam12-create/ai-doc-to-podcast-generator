const COLORS = {
  reset: "\x1b[0m",
  bold: "\x1b[1m",
  blue: "\x1b[34m",
  green: "\x1b[32m",
  yellow: "\x1b[33m",
  red: "\x1b[31m",
  cyan: "\x1b[36m",
  gray: "\x1b[90m",
  magenta: "\x1b[35m",
};

function paint(text, color) {
  return `${color}${text}${COLORS.reset}`;
}

const LINE = "=".repeat(52);
const THIN_LINE = "-".repeat(52);

export function createLogger() {
  const lines = [];
  const startTime = Date.now();

  function record(plainMessage) {
    lines.push(plainMessage);
  }

  function log(message) {
    console.log(paint(`[✓] ${message}`, COLORS.green));
    record(`[✓] ${message}`);
  }

  function error(message) {
    console.error(paint(`[✗] ${message}`, COLORS.red + COLORS.bold));
    record(`${message}`);
  }

  function getLines() {
    return [...lines];
  }

  function banner(title) {
    console.log("");
    console.log(paint(LINE, COLORS.blue + COLORS.bold));
    console.log(paint(title, COLORS.blue + COLORS.bold));
    console.log(paint(LINE, COLORS.blue + COLORS.bold));
    console.log("");
    record(title);
  }

  function phase(title) {
    console.log("");
    console.log(paint(LINE, COLORS.blue));
    console.log(paint(title, COLORS.blue + COLORS.bold));
    console.log(paint(LINE, COLORS.blue));
    console.log("");
    record(`— ${title} —`);
  }

  function running(message) {
    console.log(paint(`[…] ${message}`, COLORS.yellow));
    record(`[…] ${message}`);
  }

  function step(message) {
    console.log(paint(`${message}`, COLORS.cyan + COLORS.bold));
    record(`${message}`);
  }

  function detail(message) {
    console.log(paint(`   ${message}`, COLORS.gray));
    record(`${message}`);
  }

  function stepDone(message = "Completed") {
    console.log(paint(`${message}`, COLORS.green));
    record(`${message}`);
  }

  function divider() {
    console.log(paint(THIN_LINE, COLORS.gray));
    record(THIN_LINE);
  }

  function plain(message) {
    console.log(message);
    record(message);
  }

  function elapsedSeconds() {
    return ((Date.now() - startTime) / 1000).toFixed(2);
  }

  return {
    log,
    error,
    getLines,
    banner,
    phase,
    running,
    step,
    detail,
    stepDone,
    divider,
    plain,
    elapsedSeconds,
  };
}
