import React from "react";
import { useNotification } from "../context/NotificationContext";

const Snackbar: React.FC = () => {
  const { notifications, hideNotification } = useNotification();

  if (notifications.length === 0) return null;

  return (
    <div
      style={{
        position: "fixed",
        bottom: "24px",
        left: "24px",
        display: "flex",
        flexDirection: "column",
        gap: "12px",
        zIndex: 9999,
        pointerEvents: "none",
      }}
    >
      {notifications.map((notification) => (
        <div
          key={notification.id}
          onClick={() => hideNotification(notification.id)}
          style={{
            minWidth: "300px",
            maxWidth: "450px",
            padding: "16px 20px",
            borderRadius: "12px",
            backgroundColor:
              notification.type === "error"
                ? "#ef4444"
                : notification.type === "success"
                  ? "#10b981"
                  : "#334155",
            color: "white",
            boxShadow:
              "0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            cursor: "pointer",
            pointerEvents: "auto",
            animation: "slideIn 0.3s ease-out forwards",
            fontSize: "0.95rem",
            fontWeight: 500,
          }}
        >
          <span>{notification.message}</span>
          <button
            style={{
              background: "none",
              border: "none",
              color: "white",
              cursor: "pointer",
              marginLeft: "12px",
              opacity: 0.7,
              fontSize: "1.25rem",
              lineHeight: 1,
            }}
          >
            ×
          </button>
        </div>
      ))}
      <style>{`
        @keyframes slideIn {
          from {
            transform: translateX(-100%);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
      `}</style>
    </div>
  );
};

export default Snackbar;
