import { useMemo } from "react";
import { useEmbeddedDataList } from "./useEmbeddedDataList.js";
import { RESERVATIONS_KEY } from "./constants.js";

export function useReservations() {
  const [reservations, setReservations] = useEmbeddedDataList(RESERVATIONS_KEY);

  const actions = useMemo(
    () => ({
      add(fields) {
        setReservations((prev) => [...prev, { ...fields, status: "Pending" }]);
      },
      update(index, fields) {
        setReservations((prev) =>
          prev.map((item, i) => (i === index ? { ...item, ...fields } : item))
        );
      },
      remove(index) {
        setReservations((prev) => prev.filter((_, i) => i !== index));
      },
      setStatus(index, status) {
        setReservations((prev) =>
          prev.map((item, i) => (i === index ? { ...item, status } : item))
        );
      },
    }),
    [setReservations]
  );

  return [reservations, actions];
}
