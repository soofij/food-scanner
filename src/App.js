import { useState, useEffect, useRef } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import './App.css';

function App() {
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(false);
  const [scanning, setScanning] = useState(false);
  const scannerRef = useRef(null);

  const scoreCards = product
    ? [
        {
          label: 'Nutri-Score',
          value: product.nutriscore_grade?.toUpperCase() || 'N/B',
        },
        {
          label: 'NOVA-groep',
          value: product.nova_group || 'N/B',
        },
        {
          label: 'Eco-Score',
          value: product.ecoscore_grade?.toUpperCase() || 'N/B',
        },
      ]
    : [];

  useEffect(() => {
    if (scanning) {
      const scanner = new Html5QrcodeScanner('reader', {
        qrbox: { width: 250, height: 250 },
        fps: 10,
      });

      scanner.render(
        async (barcode) => {
          scanner.clear();
          setScanning(false);
          setLoading(true);
          const response = await fetch(
            `https://world.openfoodfacts.net/api/v2/product/${barcode}.json`
          );
          const data = await response.json();
          setProduct(data.product);
          setLoading(false);
        },
        (error) => console.log(error)
      );

      scannerRef.current = scanner;
    }

    return () => {
      if (scannerRef.current) {
        scannerRef.current.clear().catch(() => {});
      }
    };
  }, [scanning]);

  return (
    <div className="app-shell">
      <main className="app-card">
        <header className="top-header">
          <p className="eyebrow">Slim boodschappen doen</p>
          <h1>🥦 Food Scanner</h1>
          <p className="subtitle">
            Scan een barcode en krijg direct inzicht in voedingswaarde en duurzaamheid.
          </p>
        </header>

        <button
          className="scan-button"
          onClick={() => {
            setScanning(true);
            setProduct(null);
          }}
        >
          📷 Scan barcode
        </button>

        {scanning && (
          <section className="scanner-panel">
            <div id="reader" />
          </section>
        )}

        {loading && <p className="loading-text">Productgegevens laden...</p>}

        {product && (
          <section className="product-panel">
            <div className="product-header">
              {product.image_front_url ? (
                <img
                  src={product.image_front_url}
                  alt={product.product_name || 'Productfoto'}
                  className="product-image"
                />
              ) : (
                <div className="image-placeholder">Geen foto</div>
              )}

              <div className="product-meta">
                <h2>{product.product_name || 'Naam onbekend'}</h2>
                <p>
                  <strong>Merk:</strong> {product.brands || 'Niet beschikbaar'}
                </p>
              </div>
            </div>

            <div className="score-grid">
              {scoreCards.map((card) => (
                <article key={card.label} className="score-card">
                  <p className="score-label">{card.label}</p>
                  <p className="score-value">{card.value}</p>
                </article>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

export default App;