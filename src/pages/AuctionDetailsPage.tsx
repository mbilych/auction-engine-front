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
      (newBid: Bid) => {
        setAuction((prev) => {
          if (!prev) return prev;
          const currentBids = prev.bids || [];
          if (currentBids.some((b) => b.id === newBid.id)) return prev;

          return {
            ...prev,
            currentPrice: newBid.amount,
            bids: [newBid, ...currentBids],
            endsAt: prev.endsAt,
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
      <div style={{ padding: "2rem", textAlign: "center" }}>
        Loading details...
      </div>
    );
  if (!auction)
    return (
      <div style={{ padding: "2rem", textAlign: "center" }}>
        Not found. <Link to="/">Go back</Link>
      </div>
    );

  const isFinished = auction.status === AuctionStatus.Finished;
  const isCreated = auction.status === AuctionStatus.Created;
  const isActive = auction.status === AuctionStatus.Active;

  return (
    <div style={{ maxWidth: "900px", margin: "0 auto" }}>
      <Link
        to="/"
        style={{
          textDecoration: "none",
          color: "var(--text-light)",
          display: "inline-flex",
          alignItems: "center",
          marginBottom: "1.5rem",
        }}
      >
        ← Back to all auctions
      </Link>

      <div className="card" style={{ padding: "2.5rem" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            marginBottom: "2rem",
          }}
        >
          <div>
            <span
              className={`status-badge status-${auction.status.toLowerCase()}`}
              style={{ marginBottom: "1rem", display: "inline-block" }}
            >
              {isActive && <span className="live-indicator" />}
              {auction.status}
            </span>
            <h1 style={{ margin: 0, fontSize: "2.25rem" }}>{auction.title}</h1>
          </div>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "2rem",
            marginBottom: "2rem",
          }}
        >
          <div>
            {auction.thumbnail && (
              <div
                style={{
                  width: "100%",
                  height: "300px",
                  borderRadius: "12px",
                  overflow: "hidden",
                  marginBottom: "1.5rem",
                  background: "#f8fafc",
                }}
              >
                <img
                  src={`http://localhost:8555${auction.thumbnail}`}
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
                background: "#f8fafc",
                padding: "1.5rem",
                borderRadius: "12px",
              }}
            >
              <p
                style={{
                  margin: 0,
                  color: "var(--text-light)",
                  fontWeight: 600,
                }}
              >
                {isFinished ? "Winning Bid" : "Current Price"}
              </p>
              <p
                style={{
                  margin: 0,
                  fontSize: "3rem",
                  fontWeight: 800,
                  color: "var(--primary)",
                }}
              >
                ${auction.currentPrice}
              </p>
            </div>

            {/* Universal Metadata Row */}
            <div
              style={{
                marginTop: "1rem",
                paddingLeft: "0.5rem",
                fontSize: "1rem",
                color: "var(--text-light)",
              }}
            >
              {isActive && (
                <div
                  style={{
                    background: "#fef2f2",
                    padding: "0.75rem",
                    borderRadius: "8px",
                    border: "1px solid #fee2e2",
                  }}
                >
                  <AuctionTimer endsAt={auction.endsAt} />
                </div>
              )}
              {isCreated && (
                <p style={{ margin: 0 }}>
                  Starts at: {new Date(auction.startsAt).toLocaleTimeString()}
                </p>
              )}
              {isFinished && (
                <p style={{ margin: 0, color: "#64748b" }}>
                  Ended at: {new Date(auction.endsAt).toLocaleTimeString()}
                </p>
              )}
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "flex-start",
              paddingTop: "0.5rem",
            }}
          >
            {isActive && (
              <PlaceBidForm
                minAmount={
                  Number(auction.currentPrice) + Number(auction.minStep)
                }
                minStep={Number(auction.minStep)}
                onBid={handlePlaceBid}
              />
            )}
            {isFinished && (
              <div
                style={{
                  width: "100%",
                  padding: "1.5rem",
                  background: "var(--primary)",
                  color: "white",
                  borderRadius: "12px",
                  textAlign: "center",
                }}
              >
                <h2 style={{ margin: 0 }}>Auction Finished</h2>
                {auction.winnerUserId ? (
                  <p
                    style={{
                      fontSize: "1.1rem",
                      marginTop: "0.5rem",
                      opacity: 0.9,
                    }}
                  >
                    Winner:{" "}
                    <span style={{ fontWeight: 800 }}>
                      User {auction.winnerUserId.slice(0, 8)}
                    </span>
                  </p>
                ) : (
                  <p style={{ marginTop: "0.5rem", opacity: 0.9 }}>
                    No bids were placed.
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <div style={{ marginTop: "3rem" }}>
        <BidList bids={auction.bids || []} />
      </div>
    </div>
  );
};

export default AuctionDetailsPage;
