import { useCallback, useEffect, useState } from "react";
import api from "../../lib/api.js";

export function useReservationActivityLogs(enabled = false) {
  const [activityLogs, setActivityLogs] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchActivityLogs = useCallback(async () => {
    if (!enabled) return;

    try {
      setLoading(true);

      const response = await api.get("/reservation-activity-logs");

      setActivityLogs(response.data);
    } catch (error) {
      console.error(
        "Failed to fetch reservation activity logs:",
        error
      );
    } finally {
      setLoading(false);
    }
  }, [enabled]);

  useEffect(() => {
    fetchActivityLogs();
  }, [fetchActivityLogs]);

  return {
    activityLogs,
    loading,
    refresh: fetchActivityLogs,
  };
}