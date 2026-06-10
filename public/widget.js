// Ce fichier sera accessible sur: https://api.votreplateforme.com/widget.js

(function () {
  const API_URL = "https://api.votreplateforme.com/api";

  class CryptoPaymentWidget {
    constructor(config) {
      this.apiKey = config.apiKey;
      this.amount = config.amount;
      this.orderReference = config.orderReference;
      this.buttonText = config.buttonText || "Payer en Crypto";
      this.buttonColor = config.buttonColor || "#3B82F6";
      this.successUrl = config.successUrl || window.location.href;
      this.cancelUrl = config.cancelUrl || window.location.href;
    }

    async render(containerId) {
      const container = document.getElementById(containerId);
      if (!container) {
        console.error(`Container #${containerId} non trouvé`);
        return;
      }

      const button = document.createElement("button");
      button.textContent = this.buttonText;
      button.style.backgroundColor = this.buttonColor;
      button.style.color = "white";
      button.style.border = "none";
      button.style.padding = "12px 24px";
      button.style.borderRadius = "8px";
      button.style.cursor = "pointer";
      button.style.fontSize = "16px";
      button.style.fontWeight = "600";
      button.style.transition = "transform 0.2s";

      button.onmouseenter = () => (button.style.transform = "translateY(-2px)");
      button.onmouseleave = () => (button.style.transform = "translateY(0)");

      button.onclick = () => this.initiatePayment();

      container.innerHTML = "";
      container.appendChild(button);
    }

    async initiatePayment() {
      try {
        const response = await fetch(`${API_URL}/payments/initiate`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            order_reference: this.orderReference,
            amount: this.amount,
            merchant_api_key: this.apiKey,
          }),
        });

        const data = await response.json();

        if (data.success) {
          window.location.href = `${API_URL}/checkout/${
            data.transaction_id
          }?return_url=${encodeURIComponent(
            this.successUrl,
          )}&cancel_url=${encodeURIComponent(this.cancelUrl)}`;
        } else {
          alert("Erreur: " + data.message);
        }
      } catch (error) {
        console.error("Erreur:", error);
        alert("Erreur lors de l'initiation du paiement");
      }
    }
  }

  window.CryptoPayment = {
    init: (config, containerId) => {
      const widget = new CryptoPaymentWidget(config);
      widget.render(containerId);
      return widget;
    },
  };
})();
