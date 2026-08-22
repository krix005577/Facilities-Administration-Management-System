import { useCallback, useEffect, useState } from "react";
import api from "../../lib/api.js";

function transformReservation(reservation) {
  return {
    id: reservation.id,
    userId: reservation.user_id,
    created_at: reservation.created_at,
    updated_at: reservation.updated_at,

    applicant: reservation.user?.name || "",
    department: reservation.user?.department || "",

    facility: reservation.facility?.name || "",
    facilityId: reservation.facility_id,

    date: reservation.date
      ? reservation.date.slice(0, 10)
      : "",

    time: reservation.start_time || "",
    endTime: reservation.end_time || "",

    participants: reservation.participants ?? "",
    purpose: reservation.purpose || "",
    remarks: reservation.remarks || "",

    status: reservation.status || "Pending",
    rejectionReason: reservation.rejection_reason || "",

  };
}

export function useReservations() {
  const [reservations, setReservations] = useState([]);
 
  const [loading, setLoading] = useState(true);

  const fetchReservations = useCallback(async () => {
    try {
      setLoading(true);

      const response = await api.get("/reservations");

      const transformed = response.data
        .filter((reservation) => reservation.status !== "Archived")
        .map(transformReservation);

      setReservations(transformed);
    } catch (error) {
      console.error("Failed to fetch reservations:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReservations();
  }, [fetchReservations]);

  const add = async (fields) => {
    try {
      const response = await api.post("/reservations", {
        facility_id: fields.facilityId,
        date: fields.date,
        start_time: fields.time,
        end_time: fields.endTime,
        participants: fields.participants || null,
        purpose: fields.purpose,
        remarks: fields.remarks || null,
      });

      const newReservation = transformReservation(response.data.data);

      setReservations((prev) => [
        newReservation,
        ...prev,
      ]);

      return newReservation;
    } catch (error) {
      console.error("Failed to create reservation:", error);

      alert(
        error.response?.data?.message ||
          "Failed to create reservation."
      );

      throw error;
    }
  };

  const update = async (id, fields) => {
    try {
      const response = await api.put(
        `/reservations/${id}`,
        {
          facility_id: fields.facilityId,
          date: fields.date,
          start_time: fields.time,
          end_time: fields.endTime,
          participants: fields.participants || null,
          purpose: fields.purpose,
          remarks: fields.remarks || null,
        }
      );

      const updatedReservation = transformReservation(
        response.data.data
      );

      setReservations((prev) =>
        prev.map((reservation) =>
          reservation.id === id
            ? updatedReservation
            : reservation
        )
      );

      return updatedReservation;
    } catch (error) {
      console.error("Failed to update reservation:", error);

      alert(
        error.response?.data?.message ||
          "Failed to update reservation."
      );

      throw error;
    }
  };

  const remove = async (id) => {
    try {
      await api.delete(`/reservations/${id}`);

      setReservations((prev) =>
        prev.filter((reservation) => reservation.id !== id)
      );
    } catch (error) {
      console.error("Failed to archive reservation:", error);

      alert(
        error.response?.data?.message ||
          "Failed to archive reservation."
      );

      throw error;
    }
  };

  const setStatus = async (id, status, rejectionReason = null) => {
    try {
      const payload = {
        status,
      };

      if (status === "Rejected") {
        payload.rejection_reason = rejectionReason;
      }

      const response = await api.put(
        `/reservations/${id}`,
        payload
      );

      const updatedReservation = transformReservation(
        response.data.data
      );

      setReservations((prev) =>
        prev.map((reservation) =>
          reservation.id === id
            ? updatedReservation
            : reservation
        )
      );

      return updatedReservation;
    } catch (error) {
      console.error("Failed to update reservation status:", error);

      alert(
        error.response?.data?.message ||
          "Failed to update reservation status."
      );

      throw error;
    }
  };

  return [
    reservations,
    {
      add,
      update,
      remove,
      setStatus,
      refresh: fetchReservations,
      loading,
    },
  ];
}