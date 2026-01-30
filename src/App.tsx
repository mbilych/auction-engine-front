import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import AuctionsListPage from "./pages/AuctionsListPage";
import AuctionDetailsPage from "./pages/AuctionDetailsPage";
import { useEffect } from "react";
import { v4 as uuidv4 } from "uuid";

import { NotificationProvider } from "./context/NotificationContext";
import Snackbar from "./components/Snackbar";

function App() {
  useEffect(() => {
    // Simple mock auth
    if (!localStorage.getItem("userId")) {
      localStorage.setItem("userId", uuidv4());
    }
  }, []);

  return (
    <NotificationProvider>
      <BrowserRouter>
        <div className="App">
          <header
            style={{
              padding: "1rem",
              background: "#333",
              color: "#fff",
              textAlign: "center",
            }}
          >
            <h1>Real-Time Auction Showcase</h1>
            <p style={{ fontSize: "0.8rem" }}>
              User ID: {localStorage.getItem("userId")?.slice(0, 8)}
            </p>
          </header>

          <main>
            <Routes>
              <Route path="/" element={<AuctionsListPage />} />
              <Route path="/auction/:id" element={<AuctionDetailsPage />} />
              <Route path="*" element={<Navigate to="/" />} />
            </Routes>
          </main>
          <Snackbar />
        </div>
      </BrowserRouter>
    </NotificationProvider>
  );
}

export default App;
