import React, { useEffect, useState, useCallback } from "react";
import { differenceInSeconds } from "date-fns";

interface AuctionTimerProps {
  endsAt: string;
  onEnd?: () => void;
}

const AuctionTimer: React.FC<AuctionTimerProps> = ({ endsAt, onEnd }) => {
  const calculateTimeLeft = useCallback(() => {
    const seconds = differenceInSeconds(new Date(endsAt), new Date());
    return seconds > 0 ? seconds : 0;
  }, [endsAt]);

  const [timeLeft, setTimeLeft] = useState<number>(calculateTimeLeft);

  useEffect(() => {
    const timer = setInterval(() => {
      const seconds = calculateTimeLeft();
      setTimeLeft(seconds);
      if (seconds <= 0) {
        clearInterval(timer);
        onEnd?.();
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [calculateTimeLeft, onEnd]);

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h > 0 ? h + "h " : ""}${m}m ${s}s`;
  };

  return (
    <div
      style={{
        fontSize: "1.5rem",
        fontWeight: "bold",
        color: timeLeft < 30 && timeLeft > 0 ? "red" : "inherit",
      }}
    >
      {timeLeft > 0
        ? `Time remaining: ${formatTime(timeLeft)}`
        : "Finalizing..."}
    </div>
  );
};

export default AuctionTimer;
