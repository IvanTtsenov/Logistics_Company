
import "../css/shipment.css";

import Header from "../components/Header.jsx";
import Footer from "../components/Footer.jsx";

import { createShipment } from "../services/api";
import { useNavigate } from "react-router";
import { useState } from "react";

function ShipmentForm({ user, onLogout }) {
    const navigate = useNavigate();

    const [error, setError] = useState("");
    const [deliveryType, setDeliveryType] = useState("TO_OFFICE");
    const [submitting, setSubmitting] = useState(false);

    async function handleSubmit(e) {
        e.preventDefault();

        const data = Object.fromEntries(new FormData(e.currentTarget));

        const senderId = Number(data.senderId);
        const receiverId = Number(data.receiverId);
        const weightKg = Number(data.weightKg);

        if (!Number.isInteger(senderId) || senderId <= 0) {
            setError("Невалидно ID на подателя");
            return;
        }

        if (!Number.isInteger(receiverId) || receiverId <= 0) {
            setError("Невалидно ID на получателя");
            return;
        }

        if (!Number.isFinite(weightKg) || weightKg <= 0) {
            setError("Теглото трябва да бъде положително число");
            return;
        }

        let deliveryOfficeId = null;
        let deliveryAddress = null;

        if (deliveryType === "TO_OFFICE") {
            deliveryOfficeId = Number(data.deliveryOfficeId);

            if (!Number.isInteger(deliveryOfficeId) || deliveryOfficeId <= 0) {
                setError("Въведете валидно ID на офис");
                return;
            }
        } else {
            deliveryAddress = data.deliveryAddress?.trim();

            if (!deliveryAddress) {
                setError("Въведете адрес за доставка");
                return;
            }
        }

        const shipment = {
            senderId,
            receiverId,
            weightKg,
            deliveryType,
            deliveryOfficeId,
            deliveryAddress
        };

        try {
            setError("");
            setSubmitting(true);

            await createShipment(shipment);

            navigate("/dashboard");
        } catch (err) {
            setError(err.message || "Възникна грешка при регистрацията на пратката");
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <div className="shipment-shell">
            <Header user={user} onLogout={onLogout} />

            <div className="shipment-page">
                <form className="shipment-form" onSubmit={handleSubmit}>
                    <h2>Регистрация на пратка</h2>

                    <label htmlFor="senderId">ID на подателя</label>
                    <div className="shipment-input-wrapper">
                        <input
                            id="senderId"
                            type="number"
                            name="senderId"
                            min="1"
                            step="1"
                            required
                        />
                    </div>

                    <label htmlFor="receiverId">ID на получателя</label>
                    <div className="shipment-input-wrapper">
                        <input
                            id="receiverId"
                            type="number"
                            name="receiverId"
                            min="1"
                            step="1"
                            required
                        />
                    </div>

                    <label htmlFor="weightKg">Тегло (кг)</label>
                    <div className="shipment-input-wrapper">
                        <input
                            id="weightKg"
                            type="number"
                            name="weightKg"
                            min="0.01"
                            step="0.01"
                            placeholder="Например: 2.5"
                            required
                        />
                    </div>

                    <label htmlFor="deliveryType">Тип доставка</label>
                    <div className="shipment-input-wrapper">
                        <select
                            id="deliveryType"
                            name="deliveryType"
                            value={deliveryType}
                            onChange={e => setDeliveryType(e.target.value)}
                            required
                        >
                            <option value="TO_OFFICE">До офис</option>
                            <option value="TO_ADDRESS">До адрес</option>
                        </select>
                    </div>

                    {deliveryType === "TO_OFFICE" && (
                        <>
                            <label htmlFor="deliveryOfficeId">
                                ID на офиса
                            </label>

                            <div className="shipment-input-wrapper">
                                <input
                                    id="deliveryOfficeId"
                                    type="number"
                                    name="deliveryOfficeId"
                                    min="1"
                                    step="1"
                                    required
                                />
                            </div>
                        </>
                    )}

                    {deliveryType === "TO_ADDRESS" && (
                        <>
                            <label htmlFor="deliveryAddress">
                                Адрес за доставка
                            </label>

                            <div className="shipment-input-wrapper">
                                <input
                                    id="deliveryAddress"
                                    type="text"
                                    name="deliveryAddress"
                                    placeholder="Град, улица, номер..."
                                    required
                                />
                            </div>
                        </>
                    )}

                    <button type="submit" disabled={submitting}>
                        {submitting ? "Регистриране..." : "Регистрирай пратка"}
                    </button>

                    {error && (
                        <div className="shipment-error" role="alert">
                            {error}
                        </div>
                    )}
                </form>
            </div>

            <Footer />
        </div>
    );
}

export default ShipmentForm;
