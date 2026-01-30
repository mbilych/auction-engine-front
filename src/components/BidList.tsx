import React from "react";
import { Bid } from "../types/auction.types";
import { format } from "date-fns";

interface BidListProps {
  bids: Bid[];
}

const BidList: React.FC<BidListProps> = ({ bids }) => {
  const sortedBids = [...bids].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );

  return (
    <div style={{ marginTop: "20px" }}>
      <h3>Bids History</h3>
      <ul style={{ listStyle: "none", padding: 0 }}>
        {sortedBids.map((bid) => (
          <li
            key={bid.id}
            style={{
              padding: "10px",
              borderBottom: "1px solid #ccc",
              display: "flex",
              justifyContent: "space-between",
            }}
          >
            <span>
              <strong>${bid.amount}</strong> by user {bid.userId.slice(0, 8)}
            </span>
            <span style={{ fontSize: "0.8rem", color: "#666" }}>
              {format(new Date(bid.createdAt), "HH:mm:ss")}
            </span>
          </li>
        ))}
        {sortedBids.length === 0 && <li>No bids yet.</li>}
      </ul>
    </div>
  );
};

export default BidList;
