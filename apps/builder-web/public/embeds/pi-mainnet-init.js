(function () {
  if (!window.Pi) {
    console.warn("Pi SDK not detected. Open this storefront inside Pi Browser.");
    return;
  }

  var API_BASE = window.__JSWEB_API_URL__ || "http://localhost:4000";

  window.Pi.init({ version: "2.0", sandbox: false });

  window.JSWebPiMainnet = {
    authenticate: function () {
      return window.Pi.authenticate(
        ["username", "payments", "wallet_address"],
        function (incompletePayment) {
          return fetch(API_BASE + "/api/pi-network/incomplete", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ paymentId: incompletePayment.identifier }),
          });
        }
      );
    },
    pay: function (opts) {
      window.Pi.createPayment(
        {
          amount: opts.amount,
          memo: opts.memo || "Storefront Mainnet Order",
          metadata: {
            projectId: opts.projectId,
            productId: opts.productId,
            quantity: opts.quantity || 1,
          },
        },
        {
          onReadyForServerApproval: function (paymentId) {
            return fetch(API_BASE + "/api/pi-network/approve", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                paymentId: paymentId,
                projectId: opts.projectId,
                productId: opts.productId,
                amountPi: opts.amount,
                pioneerUid: opts.pioneerUid,
                pioneerUsername: opts.pioneerUsername,
                coupon: opts.coupon,
              }),
            });
          },
          onReadyForServerCompletion: function (paymentId, txid) {
            return fetch(API_BASE + "/api/pi-network/complete", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                paymentId: paymentId,
                txid: txid,
                quantity: opts.quantity || 1,
              }),
            });
          },
          onCancel: function (paymentId) {
            console.warn("Pi Mainnet payment cancelled:", paymentId);
          },
          onError: function (error, payment) {
            console.error("Pi Mainnet payment error:", error, payment);
          },
        }
      );
    },
  };
})();
