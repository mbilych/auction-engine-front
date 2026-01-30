import React, { useEffect, useState } from "react";
import { auctionsApi } from "../api/auctions.api";
import { Auction, AuctionStatus } from "../types/auction.types";
import { Link } from "react-router-dom";
import { useAuctionSocket } from "../hooks/useAuctionSocket";
import CompactTimer from "../components/CompactTimer";

const AuctionsListPage: React.FC = () => {
  const [auctions, setAuctions] = useState<Auction[]>([]);
  const [loading, setLoading] = useState(true);
  const { subscribeToGlobalUpdates } = useAuctionSocket();

  const fetchAuctions = async () => {
    try {
      const data = await auctionsApi.getAuctions();
      const sorted = [...data].sort(
        (a, b) =>
          new Date(a.createdAt || 0).getTime() -
          new Date(b.createdAt || 0).getTime(),
      );
      setAuctions(sorted);
    } catch (err) {
      console.error("Failed to fetch auctions", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAuctions();
    return subscribeToGlobalUpdates(fetchAuctions);
  }, [subscribeToGlobalUpdates]);

  if (loading)
    return (
      <div style={{ padding: "2rem", textAlign: "center" }}>
        Loading auctions...
      </div>
    );

  return (
    <div className="auction-list-container">
      <div style={{ marginBottom: "2rem" }}>
        <h1 style={{ margin: 0 }}>Live Demo Auctions</h1>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))",
          gap: "1.5rem",
        }}
      >
        {auctions.map((auction) => (
          <div key={auction.id} className="card">
            {auction.thumbnail && (
              <div
                style={{
                  width: "100%",
                  height: "180px",
                  borderRadius: "8px",
                  overflow: "hidden",
                  marginBottom: "1rem",
                  background: "#f1f5f9",
                }}
              >
                <img
                  src={`${import.meta.env.VITE_API_URL || "http://localhost:8555"}${auction.thumbnail}`}
                  alt={auction.title}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                  }}
                />
              </div>
            )}

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
                marginBottom: "1rem",
              }}
            >
              <span
                className={`status-badge status-${auction.status.toLowerCase()}`}
              >
                {auction.status === AuctionStatus.Active && (
                  <span className="live-indicator" />
                )}
                {auction.status}
              </span>
            </div>

            <h3 style={{ margin: "0 0 1.5rem 0", fontSize: "1.25rem" }}>
              {auction.title}
            </h3>

            <div style={{ marginBottom: "1.5rem" }}>
              <p
                style={{
                  margin: 0,
                  color: "var(--text-light)",
                  fontSize: "0.875rem",
                }}
              >
                {auction.status === AuctionStatus.Finished
                  ? "Winning Bid"
                  : "Current Price"}
              </p>
              <p
                style={{
                  margin: 0,
                  fontSize: "1.5rem",
                  fontWeight: 800,
                  color: "var(--primary)",
                }}
              >
                ${auction.currentPrice}
              </p>

              {/* Universal Metadata Field */}
              <div
                style={{
                  marginTop: "0.75rem",
                  fontSize: "0.85rem",
                  color: "var(--text-light)",
                  minHeight: "3rem",
                }}
              >
                {auction.status === AuctionStatus.Active && (
                  <CompactTimer endsAt={auction.endsAt} />
                )}

                {auction.status === AuctionStatus.Finished && (
                  <div>
                    <p style={{ margin: 0 }}>
                      Ended at: {new Date(auction.endsAt).toLocaleTimeString()}
                    </p>
                    {auction.winnerUserId && (
                      <p
                        style={{
                          margin: "0.25rem 0 0 0",
                          color: "var(--primary)",
                          fontWeight: "bold",
                        }}
                      >
                        Winner: User {auction.winnerUserId.slice(0, 8)}
                      </p>
                    )}
                  </div>
                )}

                {auction.status === AuctionStatus.Created && (
                  <p style={{ margin: 0 }}>
                    Starts at: {new Date(auction.startsAt).toLocaleTimeString()}
                  </p>
                )}
              </div>
            </div>

            <Link
              to={`/auction/${auction.id}`}
              style={{ textDecoration: "none" }}
            >
              <button
                style={{
                  width: "100%",
                  padding: "0.75rem",
                  background: "#f1f5f9",
                  color: "var(--text)",
                  border: "none",
                  borderRadius: "8px",
                  fontSize: "0.9rem",
                }}
              >
                View Details
              </button>
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AuctionsListPage;
