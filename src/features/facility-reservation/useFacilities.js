import { useCallback, useEffect, useState } from "react";
import axios from "axios";

const API_URL = "http://127.0.0.1:8000/api/facilities";

function transformFacility(facility) {
  return {
    id: facility.id,
    facilityCode: facility.facility_code,
    name: facility.name,
    category: facility.category,
    description: facility.description || "",
    location: facility.location || "",
    capacity: facility.capacity ?? "—",
    availableHours: facility.available_hours || "",
    image: facility.image_path
      ? `http://127.0.0.1:8000/storage/${facility.image_path}`
      : "",
    imagePath: facility.image_path || "",
    equipment: facility.equipment || "",
    status: facility.status || "Available",
  };
}

function createFormData(fields, includeCreateOnlyFields = false) {
  const formData = new FormData();

  formData.append("name", fields.name.trim());

  // Always send editable fields, even when blank,
  // so the backend can clear their previous values.
  formData.append("description", fields.description || "");

  if (fields.capacity === "" || fields.capacity === "—") {
    formData.append("capacity", "");
  } else {
    formData.append("capacity", fields.capacity);
  }

  formData.append("available_hours", fields.availableHours || "");

  formData.append("status", fields.status || "Available");

  if (includeCreateOnlyFields) {
    
    formData.append("category", fields.category || "General");

    if (fields.location) {
      formData.append("location", fields.location);
    }

    if (fields.equipment) {
      formData.append("equipment", fields.equipment);
    }
  }

  if (fields.image instanceof File) {
    formData.append("image", fields.image);
  }

  return formData;
}

// error kasi si react ang gumawa ng facility code dapat si laravel controller
// function generateFacilityCode(facilities) {
//   const numbers = facilities
//     .map((facility) => {
//       const code = facility.facilityCode || "";
//       const match = code.match(/\d+/);

//       return match ? parseInt(match[0], 10) : 0;
//     })
//     .filter((number) => !Number.isNaN(number));

//   const nextNumber = numbers.length > 0
//     ? Math.max(...numbers) + 1
//     : 1;

//   return `FAC-${String(nextNumber).padStart(3, "0")}`;
// }

export function useFacilities() {
  const [facilities, setFacilities] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchFacilities = useCallback(async () => {
    try {
      setLoading(true);

      const response = await axios.get(API_URL);

      setFacilities(response.data.map(transformFacility));
    } catch (error) {
      console.error("Failed to fetch facilities:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchFacilities();
  }, [fetchFacilities]);

    const addFacility = async (fields) => {
      const formData = createFormData(fields, true);
  // const facilityCode = generateFacilityCode(facilities);

  // const formData = createFormData(
  //   {
  //     ...fields,
  //     facilityCode,
  //   },
  //   true
  // );

    console.log(
      "Sending facility code:",
      formData.get("facility_code")
    );

    try {
      const response = await axios.post(API_URL, formData);

      const newFacility = transformFacility(response.data.data);

      setFacilities((prev) => [newFacility, ...prev]);

      return newFacility;
    } catch (error) {
  console.error("Failed to add facility:", error);
  console.log("Laravel error response:", error.response?.data);
  console.log("Validation errors:", error.response?.data?.errors);

  alert(
    error.response?.data?.message ||
      "Failed to add facility."
  );

  throw error;
}
  };

  const editFacility = async (id, fields) => {
    const formData = createFormData(fields, false);

    try {
      // Laravel-compatible update request
      formData.append("_method", "PUT");

      const response = await axios.post(
        `${API_URL}/${id}`,
        formData
      );

      const updatedFacility = transformFacility(response.data.data);

      setFacilities((prev) =>
        prev.map((facility) =>
          facility.id === id ? updatedFacility : facility
        )
      );

      return updatedFacility;
    } catch (error) {
      console.error("Failed to update facility:", error);
      alert(
        error.response?.data?.message ||
          "Failed to update facility."
      );
      throw error;
    }
  };

  const deleteFacility = async (id) => {
    try {
      await axios.delete(`${API_URL}/${id}`);

      setFacilities((prev) =>
        prev.filter((facility) => facility.id !== id)
      );
    } catch (error) {
      console.error("Failed to archive facility:", error);
      alert(
        error.response?.data?.message ||
          "Failed to archive facility."
      );
      throw error;
    }
  };

  return [
    facilities,
    {
      add: addFacility,
      edit: editFacility,
      delete: deleteFacility,
      refresh: fetchFacilities,
      loading,
    },
  ];
}

