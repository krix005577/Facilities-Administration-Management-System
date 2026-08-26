export function todayStr() {
  return new Date().toISOString().split("T")[0];
}
