import React, { useState, useEffect } from "react";

interface PlaceBidFormProps {
  minAmount: number;
  minStep: number;
  onBid: (amount: number) => Promise<void>;
  disabled?: boolean;
}

const PlaceBidForm: React.FC<PlaceBidFormProps> = ({
  minAmount,
  minStep,
  onBid,
  disabled,
}) => {
  const [amount, setAmount] = useState<string>(minAmount.toString());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Update amount when minAmount changes (real-time competitive bidding)
  useEffect(() => {
    setAmount(minAmount.toString());
  }, [minAmount]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount < minAmount) {
      setError(`Minimum bid is ${minAmount}`);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      await onBid(numAmount);
      // We don't need to manually update here as the socket will trigger a prop change
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to place bid");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ width: "100%" }}>
      <div style={{ display: "flex", gap: "10px" }}>
        <div style={{ flex: 1 }}>
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            disabled={disabled || loading}
            min={minAmount}
            step={minStep}
            style={{
              width: "100%",
              padding: "12px",
              fontSize: "1.25rem",
              fontWeight: 600,
            }}
          />
        </div>
        <button
          type="submit"
          disabled={disabled || loading}
          style={{
            padding: "0 2rem",
            backgroundColor: disabled ? "#ccc" : "var(--primary)",
            color: "white",
            border: "none",
            borderRadius: "8px",
            fontSize: "1rem",
          }}
        >
          {loading ? "..." : "Place Bid"}
        </button>
      </div>
      {error && (
        <div
          style={{
            color: "var(--danger)",
            marginTop: "8px",
            fontSize: "0.875rem",
          }}
        >
          {error}
        </div>
      )}
    </form>
  );
};

export default PlaceBidForm;
