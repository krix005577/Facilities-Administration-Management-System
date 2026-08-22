import { useCallback, useEffect, useMemo, useState } from "react";
import api from "../../lib/api.js";

function transformVisitor(visitor) {
  const latestVisit = visitor.visits?.[0] || null;
  const visitorCard = latestVisit?.visitor_card || null;

  return {
    id: visitor.id,

    visitorId: visitor.visitor_id || "",

    firstName: visitor.first_name || "",
    lastName: visitor.last_name || "",
    contact: visitor.contact || "",
    email: visitor.email || "",
    company: visitor.company || "",

    type: visitor.type || "",
    purpose: visitor.purpose || "",
    employeeToVisit: visitor.employee_to_visit || "",
    department: visitor.department || "",

    date: visitor.date
      ? String(visitor.date).slice(0, 10)
      : "",

    time: visitor.start_time || "",
    endTime: visitor.end_time || "",

    idPresented: visitor.id_presented || "",

    checkedInAt: visitor.checked_in_at || "",
    checkedOutAt: visitor.checked_out_at || "",

    status: visitor.status || "Expected",
    remarks: visitor.remarks || "",

    // Visitor Card
    cardCode: visitorCard?.card_code || "",
    qrToken: visitorCard?.qr_token || "",
  };
}

export function useVisitors() {
  const [visitors, setVisitors] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchVisitors = useCallback(async () => {
    try {
      setLoading(true);

      const response = await api.get("/visitors");

      const data = Array.isArray(response.data)
        ? response.data
        : response.data.data || [];

      setVisitors(data.map(transformVisitor));
    } catch (error) {
      console.error("Failed to fetch visitors:", error);

      alert(
        error.response?.data?.message ||
          "Failed to fetch visitors."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchVisitors();
  }, [fetchVisitors]);

  const actions = useMemo(
    () => ({
      async add(fields) {
        try {
          const response = await api.post("/visitors", {
            first_name: fields.firstName,
            last_name: fields.lastName,
            contact: fields.contact,
            email: fields.email || null,
            company: fields.company || null,

            type: fields.type,
            purpose: fields.purpose,
            employee_to_visit: fields.employeeToVisit || null,
            department: fields.department || null,

            date: fields.date,
            start_time: fields.time,
            end_time: fields.endTime || null,

            id_presented: fields.idPresented || null,
            remarks: fields.remarks || null,
          });

          const newVisitor = transformVisitor(
            response.data.data
          );

          setVisitors((prev) => [
            ...prev,
            newVisitor,
          ]);

          return newVisitor;
        } catch (error) {
          console.error("Failed to register visitor:", error);

          alert(
            error.response?.data?.message ||
              "Failed to register visitor."
          );

          throw error;
        }
      },

      async update(id, fields) {
        try {
          const response = await api.put(
            `/visitors/${id}`,
            {
              first_name: fields.firstName,
              last_name: fields.lastName,
              contact: fields.contact,
              email: fields.email || null,
              company: fields.company || null,

              type: fields.type,
              purpose: fields.purpose,
              employee_to_visit:
                fields.employeeToVisit || null,
              department: fields.department || null,

              date: fields.date,
              start_time: fields.time,
              end_time: fields.endTime || null,

              id_presented:
                fields.idPresented || null,

              remarks: fields.remarks || null,
            }
          );

          const updatedVisitor = transformVisitor(
            response.data.data
          );

          setVisitors((prev) =>
            prev.map((visitor) =>
              visitor.id === id
                ? updatedVisitor
                : visitor
            )
          );

          return updatedVisitor;
        } catch (error) {
          console.error("Failed to update visitor:", error);

          alert(
            error.response?.data?.message ||
              "Failed to update visitor."
          );

          throw error;
        }
      },

      async checkIn(id) {
        try {
          const response = await api.post(
            `/visitors/${id}/check-in`
          );

          const checkedInVisitor = transformVisitor(
            response.data.data
          );

          setVisitors((prev) =>
            prev.map((visitor) =>
              visitor.id === id
                ? checkedInVisitor
                : visitor
            )
          );

          // Sync again with database
          await fetchVisitors();

          return checkedInVisitor;
        } catch (error) {
          console.error(
            "Failed to check in visitor:",
            error
          );

          alert(
            error.response?.data?.message ||
              "Failed to check in visitor."
          );

          throw error;
        }
      },

      async checkOut(id) {
        try {
          const response = await api.post(
            `/visitors/${id}/check-out`
          );

          const checkedOutVisitor = transformVisitor(
            response.data.data
          );

          setVisitors((prev) =>
            prev.map((visitor) =>
              visitor.id === id
                ? checkedOutVisitor
                : visitor
            )
          );

          // Important:
          // This makes sure the UI reflects the
          // latest database state.
          await fetchVisitors();

          return checkedOutVisitor;
        } catch (error) {
          console.error(
            "Failed to check out visitor:",
            error
          );

          alert(
            error.response?.data?.message ||
              "Failed to check out visitor."
          );

          throw error;
        }
      },

      async remove(id) {
        try {
          await api.delete(`/visitors/${id}`);

          // Refresh instead of relying only
          // on local React state.
          await fetchVisitors();
        } catch (error) {
          console.error(
            "Failed to delete visitor:",
            error
          );

          alert(
            error.response?.data?.message ||
              "Failed to delete visitor."
          );

          throw error;
        }
      },

      refresh: fetchVisitors,
    }),
    [fetchVisitors]
  );

  return [
    visitors,
    {
      ...actions,
      loading,
    },
  ];
}