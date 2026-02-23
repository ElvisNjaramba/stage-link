import api from "../api/axios";

export default function Payment() {
  const pay = async () => {
    try {
      await api.post("payments/mpesa/");
      alert("Check your phone to approve payment");
    } catch (err) {
      alert(
        err.response?.data?.error ||
        "Payment failed. Check console."
      );
      console.error(err.response?.data);
    }
  };

  return (
    <button onClick={pay}>
      Pay KES 1000 to become Creator
    </button>
  );
}

