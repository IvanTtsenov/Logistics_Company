import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import Header from '../components/Header.jsx';
import Footer from '../components/Footer.jsx';
import Icon from '../components/Icon.jsx';
import { getShipments } from '../services/api.js';
import '../css/home.css';
import '../css/dashboard.css';
import '../css/myShipments.css';

function MyShipments({ user, onLogout }) {
    const [shipments, setShipments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [search, setSearch] = useState('');
    const [status, setStatus] = useState('ALL');
    const [sort, setSort] = useState('NEWEST');
    const [currentPage, setCurrentPage] = useState(1);

    const itemsPerPage = 10;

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

    function handleSearch(event) {
        setSearch(event.target.value);
        setCurrentPage(1);
    }

    function handleStatus(event) {
        setStatus(event.target.value);
        setCurrentPage(1);
    }

    function handleSort(event) {
        setSort(event.target.value);
        setCurrentPage(1);
    }

    function clearFilters() {
        setSearch('');
        setStatus('ALL');
        setSort('NEWEST');
        setCurrentPage(1);
    }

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

    function sortShipments(a, b) {
        switch (sort) {
            case 'OLDEST':
                return new Date(a.registeredAt) - new Date(b.registeredAt);

            case 'PRICE_ASC':
                return a.price - b.price;

            case 'PRICE_DESC':
                return b.price - a.price;

            case 'WEIGHT_ASC':
                return a.weightKg - b.weightKg;

            case 'WEIGHT_DESC':
                return b.weightKg - a.weightKg;

            default:
                return new Date(b.registeredAt) - new Date(a.registeredAt);
        }
    }

    const searchText = search.trim().toLowerCase();

    const filteredShipments = shipments.filter(shipment => {
        const shipmentNumber = `#${shipment.id}`;
        const sender = (shipment.senderName || '').toLowerCase();
        const receiver = (shipment.receiverName || '').toLowerCase();

        const matchesSearch =
            shipmentNumber.includes(searchText) ||
            sender.includes(searchText) ||
            receiver.includes(searchText);

        const matchesStatus = status === 'ALL' || shipment.status === status;

        return matchesSearch && matchesStatus;
    });

    filteredShipments.sort(sortShipments);

    const totalPages = Math.ceil(filteredShipments.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;

    const visibleShipments = filteredShipments.slice(startIndex, endIndex);

    return (
        <div className="public-site">
            <Header user={user} onLogout={onLogout} dashboard />

            <main className="dashboard-main">
                <div className="dashboard-welcome">
                    <div className="section-eyebrow">
                        <span className="eyebrow-line" />
                        КЛИЕНТСКИ ПАНЕЛ
                    </div>

                    <h1>Моите <span>пратки</span></h1>
                    <p>Преглеждайте и проследявайте всички изпратени и получени пратки.</p>
                </div>

                <Link to="/dashboard" className="shipments-back">
                    ← Обратно към профила
                </Link>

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
                        <section className="shipments-filters">
                            <div className="shipments-field">
                                <label htmlFor="search">Търсене</label>

                                <input id="search" type="search"
                                    placeholder="Номер, подател или получател"
                                    value={search}
                                    onChange={handleSearch} />
                            </div>

                            <div className="shipments-field">
                                <label htmlFor="status">Статус</label>

                                <select id="status" value={status} onChange={handleStatus}>
                                    <option value="ALL">Всички статуси</option>
                                    <option value="REGISTERED">Регистрирана</option>
                                    <option value="DELIVERED">Доставена</option>
                                </select>
                            </div>

                            <div className="shipments-field">
                                <label htmlFor="sort">Сортиране</label>

                                <select id="sort" value={sort} onChange={handleSort}>
                                    <option value="NEWEST">Най-нови</option>
                                    <option value="OLDEST">Най-стари</option>
                                    <option value="PRICE_ASC">Цена: възходящо</option>
                                    <option value="PRICE_DESC">Цена: низходящо</option>
                                    <option value="WEIGHT_ASC">Тегло: възходящо</option>
                                    <option value="WEIGHT_DESC">Тегло: низходящо</option>
                                </select>
                            </div>

                            <button type="button" className="shipments-clear" onClick={clearFilters}>
                                <Icon name="x" size={17} />
                                Изчисти
                            </button>
                        </section>

                        <section className="dashboard-shipments">
                            <div className="dashboard-table-header">
                                <div>
                                    <h2>Списък с пратки</h2>
                                    <p>Преглед на вашите пратки и техния текущ статус.</p>
                                </div>

                                <span className="shipments-count">
                                    Резултати: {filteredShipments.length}
                                </span>
                            </div>

                            {visibleShipments.length === 0 ? (
                                <div className="dashboard-empty">
                                    <div className="dashboard-empty-icon">
                                        <Icon name="package" size={45} />
                                    </div>

                                    {shipments.length === 0 ? (
                                        <>
                                            <h3>Все още нямате пратки</h3>
                                            <p>Вашите пратки ще се появят тук.</p>
                                        </>
                                    ) : (
                                        <>
                                            <h3>Няма намерени резултати</h3>
                                            <p>Променете търсенето или избраните филтри.</p>

                                            <button type="button" className="shipments-reset"
                                                onClick={clearFilters}>
                                                Изчисти филтрите
                                            </button>
                                        </>
                                    )}
                                </div>
                            ) : (
                                <div className="dashboard-table-wrapper">
                                    <table className="dashboard-table my-shipments-table">
                                        <thead>
                                            <tr>
                                                <th>Номер</th>
                                                <th>Подател</th>
                                                <th>Получател</th>
                                                <th>Дата</th>
                                                <th>Тегло</th>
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
                                                    <td>{shipment.weightKg} кг</td>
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

                            {totalPages > 1 && (
                                <div className="shipments-pagination">
                                    <button type="button"
                                        disabled={currentPage === 1}
                                        onClick={() => setCurrentPage(currentPage - 1)}>
                                        ← Предишна
                                    </button>

                                    <span>Страница {currentPage} от {totalPages}</span>

                                    <button type="button"
                                        disabled={currentPage === totalPages}
                                        onClick={() => setCurrentPage(currentPage + 1)}>
                                        Следваща →
                                    </button>
                                </div>
                            )}
                        </section>
                    </>
                )}
            </main>

            <Footer />
        </div>
    );
}

export default MyShipments;