import { useCallback, useEffect, useState } from "react";
import api from "../../lib/api.js";

function transformCard(card) {
  return {
    id: card.id,
    cardCode: card.card_code || "",
    qrToken: card.qr_token || "",
    status: card.status || "Available",
    createdAt: card.created_at || "",
  };
}

export function useVisitorCards() {
  const [cards, setCards] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchCards = useCallback(async () => {
    try {
      setLoading(true);

      const response = await api.get("/visitor-cards");

      const data = Array.isArray(response.data)
        ? response.data
        : response.data.data || [];

      setCards(data.map(transformCard));
    } catch (error) {
      console.error("Failed to fetch visitor cards:", error);

      alert(
        error.response?.data?.message ||
          "Failed to fetch visitor cards."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCards();
  }, [fetchCards]);

  async function createCard() {
    try {
      const response = await api.post("/visitor-cards");

      const newCard = transformCard(response.data.data);

      setCards((prev) => [newCard, ...prev]);

      return newCard;
    } catch (error) {
      console.error("Failed to create visitor card:", error);

      alert(
        error.response?.data?.message ||
          "Failed to create visitor card."
      );

      throw error;
    }
  }

  async function removeCard(id) {
    try {
      await api.delete(`/visitor-cards/${id}`);

      setCards((prev) =>
        prev.filter((card) => card.id !== id)
      );
    } catch (error) {
      console.error("Failed to delete visitor card:", error);

      alert(
        error.response?.data?.message ||
          "Failed to delete visitor card."
      );

      throw error;
    }
  }

  return {
    cards,
    loading,
    createCard,
    removeCard,
    refresh: fetchCards,
  };
}