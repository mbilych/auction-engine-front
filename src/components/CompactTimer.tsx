import React, { useEffect, useState, useCallback } from "react";
import { differenceInSeconds } from "date-fns";

interface CompactTimerProps {
  endsAt: string;
}

const CompactTimer: React.FC<CompactTimerProps> = ({ endsAt }) => {
  const calculateTimeLeft = useCallback(() => {
    const seconds = differenceInSeconds(new Date(endsAt), new Date());
    return seconds > 0 ? seconds : 0;
  }, [endsAt]);

  const [timeLeft, setTimeLeft] = useState<number>(calculateTimeLeft);

  useEffect(() => {
    const updateTime = () => {
      setTimeLeft(calculateTimeLeft());
    };

    const timer = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, [calculateTimeLeft]);

  const formatTime = (totalSeconds: number) => {
    const m = Math.floor(totalSeconds / 60);
    const s = totalSeconds % 60;
    return `${m}m ${s}s`;
  };

  return (
    <span
      style={{ color: timeLeft < 30 && timeLeft > 0 ? "#ef4444" : "inherit" }}
    >
      {timeLeft > 0 ? `Ends in: ${formatTime(timeLeft)}` : "Finalizing..."}
    </span>
  );
};

export default CompactTimer;
