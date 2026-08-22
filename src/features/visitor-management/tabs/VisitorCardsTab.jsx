import { useState } from "react";
import { QRCodeCanvas } from "qrcode.react";
import { useVisitorCards } from "../useVisitorCards.js";

export default function VisitorCardsTab() {
  const {
    cards,
    loading,
    createCard,
    removeCard,
  } = useVisitorCards();

  const [creating, setCreating] = useState(false);
  const [selectedCard, setSelectedCard] = useState(null);

  async function handleCreate() {
    try {
      setCreating(true);

      const card = await createCard();

      setSelectedCard(card);
    } finally {
      setCreating(false);
    }
  }

  function getVisitorUrl(card) {
    return `${window.location.origin}/visitor/${card.qrToken}`;
  }

  function handlePrint(card) {
    setSelectedCard(card);

    setTimeout(() => {
      window.print();
    }, 100);
  }

  async function handleDelete(card) {
    if (card.status === "Issued") {
      alert("This visitor card is currently issued.");
      return;
    }

    const confirmed = window.confirm(
      `Delete visitor card ${card.cardCode}?`
    );

    if (!confirmed) return;

    await removeCard(card.id);

    if (selectedCard?.id === card.id) {
      setSelectedCard(null);
    }
  }

  return (
    <div className="card-panel">
      <div
        className="toolbar-row"
        style={{
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <div>
          <h2 style={{ margin: 0 }}>Visitor Cards</h2>

          <p
            style={{
              margin: "4px 0 0",
              color: "var(--text-muted)",
            }}
          >
            Create and manage reusable physical visitor cards.
          </p>
        </div>

        <button
          className="btn btn-primary"
          onClick={handleCreate}
          disabled={creating}
        >
          {creating ? "Creating..." : "+ Create Visitor Card"}
        </button>
      </div>

      {loading ? (
        <div style={{ padding: 24 }}>
          Loading visitor cards...
        </div>
      ) : cards.length === 0 ? (
        <div
          style={{
            padding: 40,
            textAlign: "center",
            color: "var(--text-muted)",
          }}
        >
          No visitor cards found.
        </div>
      ) : (
        <div className="table-container">
          <table className="core-table">
            <thead>
              <tr>
                <th>Card</th>
                <th>QR Token</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {cards.map((card) => (
                <tr key={card.id}>
                  <td>
                    <strong>{card.cardCode}</strong>
                  </td>

                  <td>
                    <code
                      style={{
                        fontSize: 11,
                        wordBreak: "break-all",
                      }}
                    >
                      {card.qrToken}
                    </code>
                  </td>

                  <td>
                    <span
                      className={`badge-status ${card.status
                        .toLowerCase()
                        .replace(/\s+/g, "-")}`}
                    >
                      {card.status}
                    </span>
                  </td>

                  <td>
                    <button
                      className="btn btn-secondary btn-sm"
                      onClick={() => setSelectedCard(card)}
                    >
                      View QR
                    </button>{" "}

                    <button
                      className="btn btn-secondary btn-sm"
                      onClick={() => handlePrint(card)}
                    >
                      Print Card
                    </button>{" "}

                    {card.status !== "Issued" && (
                      <button
                        className="btn btn-secondary btn-sm"
                        onClick={() => handleDelete(card)}
                      >
                        Delete
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selectedCard && (
        <VisitorCardModal
          card={selectedCard}
          getVisitorUrl={getVisitorUrl}
          onClose={() => setSelectedCard(null)}
          onPrint={() => handlePrint(selectedCard)}
        />
      )}
    </div>
  );
}

function VisitorCardModal({
  card,
  getVisitorUrl,
  onClose,
  onPrint,
}) {
  const visitorUrl = getVisitorUrl(card);

  return (
    <div
      className="modal-overlay show"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="modal-box" style={{ maxWidth: 420 }}>
        <div className="modal-header">
          <h2>Visitor Card</h2>

          <button
            className="modal-close"
            onClick={onClose}
          >
            ✕
          </button>
        </div>

        <div className="modal-body">
        <div
          className="visitor-card-print"
          style={{
            border: "1px solid #ddd",
            borderRadius: 16,
            padding: 24,
            textAlign: "center",
            background: "#fff",
          }}
        >
          <div
            style={{
              fontSize: 13,
              fontWeight: 700,
              letterSpacing: 2,
              marginBottom: 8,
            }}
          >
            VISITOR CARD
          </div>

          <div
            style={{
              fontSize: 30,
              fontWeight: 800,
              marginBottom: 20,
            }}
          >
            {card.cardCode}
          </div>

          <QRCodeCanvas
            value={visitorUrl}
            size={220}
            level="H"
            includeMargin
          />

          <div
            style={{
              marginTop: 16,
              fontSize: 12,
              color: "#666",
              wordBreak: "break-all",
            }}
          >
            Scan this QR code to register a visitor.
          </div>

          
              <div
                  style={{
                  marginTop: 14,
                  fontWeight: 600,
                  }}
              >
          Please return this card to the reception or security desk.
        </div>
            
          
        </div>
      </div>

        <div className="modal-footer">
          <button
            className="btn btn-secondary"
            onClick={onClose}
          >
            Close
          </button>

          <button
            className="btn btn-primary"
            onClick={onPrint}
          >
            Print Card
          </button>
        </div>
      </div>
    </div>
  );
}