export function generateDocId() {
  return "doc" + Date.now() + Math.floor(Math.random() * 1000);
}

export function todayStr() {
  return new Date().toISOString().split("T")[0];
}
