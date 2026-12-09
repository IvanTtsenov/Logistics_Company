
import "../css/admin.css";

import Header from "../components/Header.jsx";
import Footer from "../components/Footer.jsx";

import { getUsers } from "../services/api";
import { useEffect, useState } from "react";
import { Link } from "react-router";

function AdminPage({ user, onLogout }) {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let active = true;

        async function loadUsers() {
            try {
                const data = await getUsers();

                if (!Array.isArray(data)) {
                    throw new Error("Невалиден отговор от сървъра.");
                }

                if (active) {
                    setUsers(
                        [...data].sort(
                            (a, b) => Number(a.id) - Number(b.id)
                        )
                    );
                }
            } catch (err) {
                if (active) {
                    setError(err.message);
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        }

        loadUsers();

        return () => {
            active = false;
        };
    }, []);

    return (
        <div className="admin-shell">

            <Header user={user} onLogout={onLogout} />

            <main className="admin-content">

                <div className="admin-title">
                    <div>
                        <h1>Управление на потребители</h1>
                        <p>Списък с всички регистрирани потребители</p>
                    </div>

                    {!loading && !error && (
                        <span className="admin-count">
                            Общо: {users.length}
                        </span>
                    )}
                </div>

                <section className="admin-list-container">

                    {loading && (
                        <p className="admin-message">
                            Зареждане на потребителите...
                        </p>
                    )}

                    {error && (
                        <p className="admin-error" role="alert">
                            {error}
                        </p>
                    )}

                    {!loading && !error && users.length === 0 && (
                        <p className="admin-message">
                            Няма регистрирани потребители.
                        </p>
                    )}

                    {!loading && !error && users.length > 0 && (
                        <ol className="admin-employee-list">
                            {users.map(user => (
                                <li
                                    className="admin-employee-item"
                                    key={user.id}
                                >
                                    <div className="admin-employee-info">
                                        <span className="admin-employee-name">
                                            {user.email}
                                        </span>

                                        <span className="admin-employee-id">
                                            ID: {user.id}
                                        </span>
                                    </div>

                                    <span className="admin-role">
                                        {user.role}
                                    </span>

                                    <Link
                                        to={`/admin/users/${user.id}/role`}
                                        className="admin-change-role"
                                    >
                                        Промени роля
                                    </Link>
                                </li>
                            ))}
                        </ol>
                    )}

                </section>

            </main>

            <Footer />

        </div>
    );
}

export default AdminPage;
