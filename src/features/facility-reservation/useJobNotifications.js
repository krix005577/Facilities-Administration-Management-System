import { useMemo } from "react";
import { useLocalStorageList } from "./useLocalStorageList.js";
import { JOB_NOTIFICATIONS_KEY } from "./constants.js";
import { generateId } from "./utils.js";

// Notification shape:
// { id, recipient: "admin" | <staff name>, jobOrderId, jobOrderNo, facility,
//   message, createdAt, read }
export function useJobNotifications() {
  const [notifications, setNotifications] = useLocalStorageList(JOB_NOTIFICATIONS_KEY);

  const actions = useMemo(
    () => ({
      notify(recipient, { jobOrderId, jobOrderNo, facility, message }) {
        setNotifications((prev) => [
          {
            id: generateId("nt"),
            recipient,
            jobOrderId,
            jobOrderNo,
            facility,
            message,
            createdAt: new Date().toISOString(),
            read: false,
          },
          ...prev,
        ]);
      },
      markRead(id) {
        setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
      },
      markAllRead(recipient) {
        setNotifications((prev) => prev.map((n) => (n.recipient === recipient ? { ...n, read: true } : n)));
      },
    }),
    [setNotifications]
  );

  return [notifications, actions];
}
