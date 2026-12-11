import "../css/admin.css";

import Header from "../components/Header.jsx";
import Footer from "../components/Footer.jsx";

import { changeUserRole, getUsers } from "../services/api";
import { useEffect, useState } from "react";

function AdminPage({ user, onLogout }) {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [selectedUser, setSelectedUser] = useState(null);
    const [newRole, setNewRole] = useState("CLIENT");
    const [saving, setSaving] = useState(false);
    const [saveError, setSaveError] = useState("");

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

    useEffect(() => {
        if (!selectedUser) return;

        function handleKeyDown(e) {
            if (e.key === "Escape" && !saving) {
                setSelectedUser(null);
            }
        }

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [selectedUser, saving]);

    function openModal(u) {
        setSelectedUser(u);
        setNewRole(u.role);
        setSaveError("");
    }

    function closeModal() {
        if (!saving) {
            setSelectedUser(null);
        }
    }

    // NEW: PUT /api/users/{id}/role
    async function handleSaveRole(e) {
        e.preventDefault();

        try {
            setSaving(true);
            setSaveError("");

            const updated = await changeUserRole(selectedUser.id, newRole);

            // обновяваме реда в списъка без ново зареждане
            setUsers(list =>
                list.map(u => (u.id === updated.id ? { ...u, role: updated.role } : u))
            );
            setSelectedUser(null);
        } catch (err) {
            setSaveError(err.message);
        } finally {
            setSaving(false);
        }
    }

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

                                    <button
                                        type="button"
                                        className="admin-change-role"
                                        onClick={() => openModal(user)}
                                    >
                                        Промени роля
                                    </button>
                                </li>
                            ))}
                        </ol>
                    )}

                </section>

            </main>

            <Footer />

            {selectedUser && (
                <div className="admin-modal-overlay" onClick={closeModal}>
                    <form
                        className="admin-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="role-modal-title"
                        onClick={(e) => e.stopPropagation()}
                        onSubmit={handleSaveRole}
                    >
                        <h2 id="role-modal-title">Промяна на роля</h2>
                        <p className="admin-modal-user">{selectedUser.email}</p>

                        <label htmlFor="newRole">Нова роля</label>
                        <select
                            id="newRole"
                            value={newRole}
                            onChange={(e) => setNewRole(e.target.value)}
                            disabled={saving}
                        >
                            <option value="CLIENT">CLIENT</option>
                            <option value="EMPLOYEE">EMPLOYEE</option>
                            <option value="ADMIN">ADMIN</option>
                        </select>

                        {saveError && (
                            <p className="admin-error" role="alert">
                                {saveError}
                            </p>
                        )}

                        <div className="admin-modal-actions">
                            <button
                                type="button"
                                className="admin-modal-cancel"
                                onClick={closeModal}
                                disabled={saving}
                            >
                                Отказ
                            </button>
                            <button
                                type="submit"
                                className="admin-modal-save"
                                disabled={saving || newRole === selectedUser.role}
                            >
                                {saving ? "Запазване..." : "Запази"}
                            </button>
                        </div>
                    </form>
                </div>
            )}

        </div>
    );
}

export default AdminPage;