import { useEffect, useState } from 'react';
import Header from '../components/Header.jsx';
import Footer from '../components/Footer.jsx';
import Icon from '../components/Icon.jsx';
import { getShipments } from '../services/api.js';
import '../css/home.css';
import '../css/dashboard.css';

function ClientDashboard({ user, onLogout }) {
    const [shipments, setShipments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [showAll, setShowAll] = useState(false);

    useEffect(() => {
        let active = true;

        async function loadShipments() {
            try {
                const data = await getShipments();

                if (active) {
                    setShipments(data);
                }
            } catch (error) {
                if (active) {
                    setError(error instanceof TypeError
                        ? 'Няма връзка със сървъра.'
                        : error.message
                    );
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        }

        loadShipments();

        return () => {
            active = false;
        };
    }, []);

    const totalShipments = shipments.length;
    const registered = shipments.filter(shipment => shipment.status === 'REGISTERED').length;
    const delivered = shipments.filter(shipment => shipment.status === 'DELIVERED').length;
    const totalPrice = shipments.reduce((sum, shipment) => sum + Number(shipment.price ?? 0), 0);

    const visibleShipments = showAll ? shipments : shipments.slice(0, 5);

    function formatDate(date) {
        if (!date) {
            return '-';
        }

        return new Date(date).toLocaleDateString('bg-BG');
    }

    function getStatusLabel(status) {
        switch (status) {
            case 'REGISTERED':
                return 'Регистрирана';
            case 'DELIVERED':
                return 'Доставена';
            default:
                return status;
        }
    }

    return (
        <div className="public-site">
            <Header user={user} onLogout={onLogout} dashboard />

            <main className="dashboard-main">
                <div className="dashboard-welcome">
                    <div className="section-eyebrow">
                        <span className="eyebrow-line" />
                        КЛИЕНТСКИ ПАНЕЛ
                    </div>

                    <h1>Добре дошли в <span>LOGIS.</span></h1>
                    <p>Управлявайте и проследявайте своите пратки на едно място.</p>
                </div>

                {loading && (
                    <div className="dashboard-loading" role="status">
                        <div className="dashboard-spinner"></div>
                        <p>Зареждане на пратките...</p>
                    </div>
                )}

                {error && (
                    <div className="dashboard-error" role="alert">
                        <p>{error}</p>

                        <button type="button" onClick={() => window.location.reload()}>
                            Опитай отново
                        </button>
                    </div>
                )}

                {!loading && !error && (
                    <>
                        <section className="dashboard-stats">
                            <div className="stat-card">
                                <div className="stat-icon stat-blue">
                                    <Icon name="package" size={26} />
                                </div>

                                <div>
                                    <p>Всички пратки</p>
                                    <h2>{totalShipments}</h2>
                                </div>
                            </div>

                            <div className="stat-card">
                                <div className="stat-icon stat-orange">
                                    <Icon name="clock" size={26} />
                                </div>

                                <div>
                                    <p>Регистрирани</p>
                                    <h2>{registered}</h2>
                                </div>
                            </div>

                            <div className="stat-card">
                                <div className="stat-icon stat-green">
                                    <Icon name="checkCircle" size={26} />
                                </div>

                                <div>
                                    <p>Доставени</p>
                                    <h2>{delivered}</h2>
                                </div>
                            </div>

                            <div className="stat-card">
                                <div className="stat-icon stat-purple">
                                    <span>€</span>
                                </div>

                                <div>
                                    <p>Обща стойност</p>
                                    <h2>{totalPrice.toFixed(2)} €</h2>
                                </div>
                            </div>
                        </section>

                        <section className="dashboard-shipments">
                            <div className="dashboard-table-header">
                                <div>
                                    <h2>{showAll ? 'Моите пратки' : 'Последни пратки'}</h2>
                                    <p>Преглед на изпратените и получените от вас пратки.</p>
                                </div>

                                {shipments.length > 5 && (
                                    <button
                                        type="button"
                                        className="dashboard-link"
                                        onClick={() => setShowAll(!showAll)}
                                    >
                                        {showAll ? 'Покажи по-малко' : 'Виж всички'}
                                        <Icon name="arrowRight" size={17} />
                                    </button>
                                )}
                            </div>

                            {shipments.length === 0 ? (
                                <div className="dashboard-empty">
                                    <div className="dashboard-empty-icon">
                                        <Icon name="package" size={45} />
                                    </div>

                                    <h3>Все още нямате пратки</h3>
                                    <p>Когато изпратите или получите пратка, тя ще се появи тук.</p>
                                </div>
                            ) : (
                                <div className="dashboard-table-wrapper">
                                    <table className="dashboard-table">
                                        <thead>
                                            <tr>
                                                <th>Номер</th>
                                                <th>Подател</th>
                                                <th>Получател</th>
                                                <th>Дата</th>
                                                <th>Цена</th>
                                                <th>Статус</th>
                                            </tr>
                                        </thead>

                                        <tbody>
                                            {visibleShipments.map(shipment => (
                                                <tr key={shipment.id}>
                                                    <td className="dashboard-number">#{shipment.id}</td>
                                                    <td>{shipment.senderName}</td>
                                                    <td>{shipment.receiverName}</td>
                                                    <td>{formatDate(shipment.registeredAt)}</td>
                                                    <td>{Number(shipment.price ?? 0).toFixed(2)} €</td>
                                                    <td>
                                                        <span className={`dashboard-status ${shipment.status}`}>
                                                            {getStatusLabel(shipment.status)}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </section>
                    </>
                )}

                <section className="dashboard-account">
                    <div className="dashboard-account-header">
                        <div className="stat-icon stat-blue">
                            <Icon name="user" size={26} />
                        </div>

                        <div>
                            <h2>Моят профил</h2>
                            <p>Информация за вашия акаунт.</p>
                        </div>
                    </div>

                    <div className="dashboard-account-details">
                        <div>
                            <span>Имейл адрес</span>
                            <strong>{user.email}</strong>
                        </div>

                        <div>
                            <span>Потребителски номер</span>
                            <strong>#{user.id}</strong>
                        </div>

                        <div>
                            <span>Роля</span>
                            <strong>Клиент</strong>
                        </div>
                    </div>
                </section>
            </main>

            <Footer />
        </div>
    );
}

export default ClientDashboard;