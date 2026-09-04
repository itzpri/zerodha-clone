import React from "react";

const Apps = () => {
  return (
    <div className="apps-page">
      <h3 className="title">Apps</h3>

      <div className="apps-grid">

        <div className="app-card">
          <h4>Kite</h4>
          <p>
            Trade in stocks, mutual funds, ETFs and more with a simple
            trading platform.
          </p>
          <button>Open</button>
        </div>

        <div className="app-card">
          <h4>Console</h4>
          <p>
            Track your investments, portfolio performance and detailed
            reports.
          </p>
          <button>Open</button>
        </div>

        <div className="app-card">
          <h4>Coin</h4>
          <p>
            Explore and manage your mutual fund investments from one place.
          </p>
          <button>Open</button>
        </div>

      </div>
    </div>
  );
};

export default Apps;