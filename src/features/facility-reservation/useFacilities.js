import { useState } from "react";

// Fills in any fields missing from partial records so the UI never
// has to guard against undefined — every facility always has the full shape.
function normalize(list) {
  if (!Array.isArray(list) || list.length === 0) return [];
  return list.map((f, i) => ({
    id: f.id || `FAC-${String(i + 1).padStart(3, "0")}`,
    name: f.name || "Untitled Facility",
    category: f.category || "General",
    description: f.description || "",
    location: f.location || "",
    capacity: f.capacity === "" || f.capacity == null ? "—" : f.capacity,
    availableHours: f.availableHours || "",
    image: f.image || "",
    equipment: f.equipment || "",
    status: f.status || "Available",
  }));
}

function nextId(facilities) {
  const nums = facilities
    .map((f) => parseInt(String(f.id).replace(/\D/g, ""), 10))
    .filter((n) => !Number.isNaN(n));
  const next = (nums.length ? Math.max(...nums) : 0) + 1;
  return `FAC-${String(next).padStart(3, "0")}`;
}

export function useFacilities() {
  const [facilities, setFacilities] = useState([]);

  const addFacility = (fields) => {
    const newFacility = {
      id: nextId(facilities),
      name: fields.name.trim(),
      category: fields.category || "General",
      description: fields.description || "",
      location: fields.location || "",
      capacity: fields.capacity === "" ? "—" : parseInt(fields.capacity, 10),
      availableHours: fields.availableHours || "",
      image: fields.image || "",
      equipment: fields.equipment || "",
      status: fields.status || "Available",
    };
    setFacilities((prev) => [...prev, newFacility]);
    return newFacility;
  };

  // Per the Edit Facility spec, only Name, Description, Capacity, Schedule
  // (available hours), Image, and Status can be changed after creation —
  // Category, Location, and Equipment stay as set when the facility was added.
  const editFacility = (id, fields) => {
    setFacilities((prev) =>
      prev.map((f) =>
        f.id === id
          ? {
              ...f,
              name: fields.name.trim(),
              description: fields.description || "",
              capacity: fields.capacity === "" ? "—" : parseInt(fields.capacity, 10),
              availableHours: fields.availableHours || "",
              image: fields.image || "",
              status: fields.status || f.status,
            }
          : f
      )
    );
  };

  const deleteFacility = (id) => {
    setFacilities((prev) => prev.filter((f) => f.id !== id));
  };

  return [
    facilities,
    {
      add: addFacility,
      edit: editFacility,
      delete: deleteFacility,
    },
  ];
}
