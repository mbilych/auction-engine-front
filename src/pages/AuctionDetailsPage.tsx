import React, { useEffect, useState, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import { auctionsApi } from "../api/auctions.api";
import { AuctionStatus } from "../types/auction.types";
import type { Auction, Bid } from "../types/auction.types";
import AuctionTimer from "../components/AuctionTimer";
import BidList from "../components/BidList";
import PlaceBidForm from "../components/PlaceBidForm";
import { useAuctionSocket } from "../hooks/useAuctionSocket";

const AuctionDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [auction, setAuction] = useState<Auction | null>(null);
  const [loading, setLoading] = useState(true);
  const { subscribeToAuctionUpdates } = useAuctionSocket(id);

  const userId = localStorage.getItem("userId") || "anon";

  const fetchAuction = useCallback(async () => {
    if (!id) return;
    try {
      const data = await auctionsApi.getAuction(id);
      setAuction(data);
    } catch (err) {
      console.error("Failed to fetch auction", err);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchAuction();

    return subscribeToAuctionUpdates(
      (newBid: Bid & { auctionEndsAt?: string }) => {
        setAuction((prev) => {
          if (!prev) return prev;
          const currentBids = prev.bids || [];
          if (currentBids.some((b) => b.id === newBid.id)) return prev;

          return {
            ...prev,
            currentPrice: newBid.amount,
            bids: [newBid, ...currentBids],
            endsAt: newBid.auctionEndsAt || prev.endsAt,
          };
        });
      },
      (data: {
        status: AuctionStatus;
        winnerBidId?: string;
        winnerUserId?: string;
      }) => {
        setAuction((prev) =>
          prev
            ? {
                ...prev,
                status: data.status,
                winnerBidId: data.winnerBidId,
                winnerUserId: data.winnerUserId,
              }
            : prev,
        );
      },
    );
  }, [id, fetchAuction, subscribeToAuctionUpdates]);

  const handlePlaceBid = async (amount: number) => {
    if (!id) return;
    await auctionsApi.placeBid(id, userId, amount);
  };

  if (loading)
    return (
      <div style={{ padding: "4rem", textAlign: "center" }}>
        Loading details...
      </div>
    );
  if (!auction)
    return (
      <div style={{ padding: "4rem", textAlign: "center" }}>
        Not found. <Link to="/">Go back</Link>
      </div>
    );

  const isFinished = auction.status === AuctionStatus.Finished;
  const isCreated = auction.status === AuctionStatus.Created;
  const isActive = auction.status === AuctionStatus.Active;

  return (
    <div style={{ maxWidth: "1100px", margin: "0 auto", padding: "1rem" }}>
      <Link
        to="/"
        style={{
          textDecoration: "none",
          color: "var(--text-light)",
          display: "inline-flex",
          alignItems: "center",
          marginBottom: "2rem",
          fontSize: "0.95rem",
          fontWeight: 500,
          transition: "color 0.2s",
        }}
        onMouseOver={(e) => (e.currentTarget.style.color = "var(--primary)")}
        onMouseOut={(e) => (e.currentTarget.style.color = "var(--text-light)")}
      >
        ← Back to all auctions
      </Link>

      <div
        className="card"
        style={{
          padding: "2.5rem",
          borderRadius: "24px",
          boxShadow: "0 20px 40px rgba(0,0,0,0.05)",
        }}
      >
        {/* Header Section */}
        <div style={{ marginBottom: "2.5rem" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "1rem",
              marginBottom: "0.75rem",
            }}
          >
            <span
              className={`status-badge status-${auction.status.toLowerCase()}`}
              style={{ margin: 0 }}
            >
              {isActive && <span className="live-indicator" />}
              {auction.status}
            </span>
            {isActive && (
              <span
                style={{
                  fontSize: "0.85rem",
                  color: "#64748b",
                  fontWeight: 500,
                }}
              >
                Live Bidding
              </span>
            )}
          </div>
          <h1
            style={{
              margin: 0,
              fontSize: "2.5rem",
              fontWeight: 800,
              color: "var(--text)",
              letterSpacing: "-0.02em",
            }}
          >
            {auction.title}
          </h1>
        </div>

        {/* Main Grid Section */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1.2fr 0.8fr",
            gap: "3rem",
          }}
        >
          {/* Left Column: Image Area */}
          <div>
            {auction.thumbnail && (
              <div
                style={{
                  width: "100%",
                  height: "450px",
                  borderRadius: "20px",
                  overflow: "hidden",
                  background: "#f8fafc",
                  boxShadow: "inset 0 0 0 1px rgba(0,0,0,0.05)",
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
          </div>

          {/* Right Column: Pricing & Actions */}
          <div
            style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}
          >
            {/* Price Card */}
            <div
              style={{
                background: "#f8fafc",
                padding: "2rem",
                borderRadius: "20px",
                border: "1px solid #e2e8f0",
              }}
            >
              <p
                style={{
                  margin: "0 0 0.5rem 0",
                  color: "#64748b",
                  fontWeight: 600,
                  fontSize: "0.9rem",
                  textTransform: "uppercase",
                  letterSpacing: "0.05em",
                }}
              >
                {isFinished ? "Final Winning Bid" : "Current Price"}
              </p>
              <div
                style={{
                  display: "flex",
                  alignItems: "baseline",
                  gap: "0.5rem",
                }}
              >
                <span
                  style={{
                    fontSize: "3.5rem",
                    fontWeight: 900,
                    color: "var(--primary)",
                    lineHeight: 1,
                  }}
                >
                  ${auction.currentPrice}
                </span>
                <span style={{ color: "#94a3b8", fontWeight: 500 }}>USD</span>
              </div>

              {/* Status Meta Indicator */}
              <div
                style={{
                  marginTop: "2rem",
                  borderTop: "1px solid #e2e8f0",
                  paddingTop: "1.5rem",
                }}
              >
                {isActive && (
                  <div
                    style={{
                      background: "#fff",
                      padding: "1rem",
                      borderRadius: "12px",
                      border: "1px solid #fee2e2",
                      boxShadow: "0 4px 12px rgba(239, 68, 68, 0.05)",
                    }}
                  >
                    <AuctionTimer endsAt={auction.endsAt} />
                  </div>
                )}
                {isCreated && (
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "0.5rem",
                      color: "#64748b",
                    }}
                  >
                    <span
                      style={{
                        width: "8px",
                        height: "8px",
                        borderRadius: "50%",
                        background: "#94a3b8",
                      }}
                    />
                    <span style={{ fontWeight: 600 }}>
                      Starts at:{" "}
                      {new Date(auction.startsAt).toLocaleTimeString()}
                    </span>
                  </div>
                )}
                {isFinished && (
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "0.5rem",
                      color: "#ef4444",
                    }}
                  >
                    <span
                      style={{
                        width: "8px",
                        height: "8px",
                        borderRadius: "50%",
                        background: "#ef4444",
                      }}
                    />
                    <span style={{ fontWeight: 600 }}>
                      Ended at: {new Date(auction.endsAt).toLocaleTimeString()}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Participation Area */}
            <div style={{ flex: 1 }}>
              {isActive && (
                <div style={{ padding: "0.5rem" }}>
                  <PlaceBidForm
                    minAmount={
                      Number(auction.currentPrice) + Number(auction.minStep)
                    }
                    minStep={Number(auction.minStep)}
                    onBid={handlePlaceBid}
                  />
                  <p
                    style={{
                      marginTop: "1rem",
                      fontSize: "0.8rem",
                      color: "#94a3b8",
                      textAlign: "center",
                    }}
                  >
                    * Minimum increment of ${auction.minStep} required
                  </p>
                </div>
              )}

              {isFinished && (
                <div
                  style={{
                    padding: "2rem",
                    background:
                      "linear-gradient(135deg, var(--primary) 0%, #1e1b4b 100%)",
                    color: "white",
                    borderRadius: "20px",
                    textAlign: "center",
                    boxShadow: "0 10px 25px rgba(67, 56, 202, 0.2)",
                  }}
                >
                  <h3
                    style={{
                      margin: "0 0 0.5rem 0",
                      fontSize: "1.25rem",
                      opacity: 0.9,
                    }}
                  >
                    Auction Closed
                  </h3>
                  {auction.winnerUserId ? (
                    <>
                      <div
                        style={{
                          fontSize: "0.9rem",
                          opacity: 0.8,
                          marginBottom: "0.5rem",
                        }}
                      >
                        Winner ID
                      </div>
                      <div style={{ fontSize: "1.5rem", fontWeight: 800 }}>
                        User {auction.winnerUserId.slice(0, 8)}
                      </div>
                    </>
                  ) : (
                    <p style={{ margin: 0, opacity: 0.9 }}>
                      No valid bids were placed.
                    </p>
                  )}
                </div>
              )}

              {isCreated && (
                <div
                  style={{
                    padding: "2rem",
                    background: "#f8fafc",
                    color: "#64748b",
                    borderRadius: "20px",
                    textAlign: "center",
                    border: "2px dashed #e2e8f0",
                  }}
                >
                  <h3 style={{ margin: 0, fontSize: "1.1rem" }}>
                    Bidding will open soon
                  </h3>
                  <p style={{ margin: "0.5rem 0 0 0", fontSize: "0.9rem" }}>
                    Get your strategy ready!
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* History Section */}
      <div style={{ marginTop: "4rem" }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "1rem",
            marginBottom: "1rem",
          }}
        >
          <h2 style={{ margin: 0, fontSize: "1.75rem", fontWeight: 800 }}>
            Bid History
          </h2>
          <span
            style={{
              padding: "0.25rem 0.75rem",
              background: "#f1f5f9",
              borderRadius: "20px",
              fontSize: "0.85rem",
              fontWeight: 600,
              color: "#64748b",
            }}
          >
            {auction.bids?.length || 0} bids
          </span>
        </div>
        <BidList bids={auction.bids || []} />
      </div>
    </div>
  );
};

export default AuctionDetailsPage;
