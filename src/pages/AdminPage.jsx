
import "../css/admin.css";

import Header from "../components/Header.jsx";
import Footer from "../components/Footer.jsx";

import { changeUserRole, getUsers } from "../services/api";
import { useEffect, useRef, useState } from "react";

const PAGE_SIZE_OPTIONS = [10, 25, 50];
const MAX_SEARCH_RESULTS = 8;

// Returns the page numbers that should be displayed.
function getPageItems(current, total) {
    const pages = [];

    if (total <= 7) {
        for (let i = 1; i <= total; i++) {
            pages.push(i);
        }
        return pages;
    }

    pages.push(1);

    const start = Math.max(2, current - 1);
    const end = Math.min(total - 1, current + 1);

    if (start > 2) {
        pages.push("dots-start");
    }

    for (let i = start; i <= end; i++) {
        pages.push(i);
    }

    if (end < total - 1) {
        pages.push("dots-end");
    }

    pages.push(total);

    return pages;
}

// Highlights the part of the email that matches the search.
function highlightMatch(text, query) {
    if (!query) {
        return text;
    }

    const index = text.toLowerCase().indexOf(query.toLowerCase());

    if (index === -1) {
        return text;
    }

    return (
        <>
            {text.slice(0, index)}
            <mark>{text.slice(index, index + query.length)}</mark>
            {text.slice(index + query.length)}
        </>
    );
}

function AdminPage({ user, onLogout }) {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [selectedUser, setSelectedUser] = useState(null);
    const [newRole, setNewRole] = useState("CLIENT");
    const [saving, setSaving] = useState(false);
    const [saveError, setSaveError] = useState("");

    // Pagination
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const listTopRef = useRef(null);

    // Search
    const [searchText, setSearchText] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");
    const [searchOpen, setSearchOpen] = useState(false);
    const [activeIndex, setActiveIndex] = useState(-1);
    const searchRef = useRef(null);

    // Load users when the component opens.
    useEffect(() => {
        let active = true;

        async function loadUsers() {
            try {
                const data = await getUsers();

                if (!Array.isArray(data)) {
                    throw new Error("Невалиден отговор от сървъра.");
                }

                // Sort users by ID.
                data.sort((a, b) => Number(a.id) - Number(b.id));

                if (active) {
                    setUsers(data);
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

    // Close the modal when Escape is pressed.
    useEffect(() => {
        if (!selectedUser) {
            return;
        }

        function handleKeyDown(e) {
            if (e.key === "Escape" && !saving) {
                setSelectedUser(null);
            }
        }

        window.addEventListener("keydown", handleKeyDown);

        return () => {
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, [selectedUser, saving]);

    // Wait 200ms after typing before updating the search.
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(searchText.trim().toLowerCase());
        }, 200);

        return () => clearTimeout(timer);
    }, [searchText]);

    // Close the search results when clicking outside the search field.
    useEffect(() => {
        function handleMouseDown(e) {
            if (searchRef.current && !searchRef.current.contains(e.target)) {
                setSearchOpen(false);
            }
        }

        document.addEventListener("mousedown", handleMouseDown);

        return () => {
            document.removeEventListener("mousedown", handleMouseDown);
        };
    }, []);

    // Open the role-changing modal.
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

    // Save the new user role.
    async function handleSaveRole(e) {
        e.preventDefault();

        try {
            setSaving(true);
            setSaveError("");

            const updated = await changeUserRole(selectedUser.id, newRole);

            // Update the user in the list without loading all users again.
            const updatedUsers = users.map(u => {
                if (u.id === updated.id) {
                    return { ...u, role: updated.role };
                }

                return u;
            });

            setUsers(updatedUsers);
            setSelectedUser(null);
        } catch (err) {
            setSaveError(err.message);
        } finally {
            setSaving(false);
        }
    }

    // Search through all users by email.
    const searchResults = users.filter(u => {
        return (u.email ?? "").toLowerCase().includes(debouncedSearch);
    });

    const visibleResults = searchResults.slice(0, MAX_SEARCH_RESULTS);

    const searching = searchText.trim().toLowerCase() !== debouncedSearch;
    const showDropdown = searchOpen && searchText.trim() !== "";

    function handleSearchChange(e) {
        setSearchText(e.target.value);
        setSearchOpen(true);
        setActiveIndex(-1);
    }

    // Open the modal when a search result is selected.
    function pickResult(u) {
        setSearchOpen(false);
        openModal(u);
    }

    // Navigate through search results with the keyboard.
    function handleSearchKeyDown(e) {
        if (e.key === "ArrowDown") {
            e.preventDefault();

            if (visibleResults.length > 0) {
                setSearchOpen(true);
                setActiveIndex(Math.min(activeIndex + 1, visibleResults.length - 1));
            }
        } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setActiveIndex(Math.max(activeIndex - 1, 0));
        } else if (e.key === "Enter") {
            const picked = visibleResults[activeIndex];

            if (showDropdown && !searching && picked) {
                e.preventDefault();
                pickResult(picked);
            }
        } else if (e.key === "Escape") {
            setSearchOpen(false);
        }
    }

    // Calculate pagination.
    const totalPages = Math.max(1, Math.ceil(users.length / pageSize));
    const currentPage = Math.min(page, totalPages);

    const startIndex = (currentPage - 1) * pageSize;
    const pageUsers = users.slice(startIndex, startIndex + pageSize);

    function changePage(newPage) {
        setPage(Math.min(Math.max(newPage, 1), totalPages));

        listTopRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    }

    function changePageSize(e) {
        setPageSize(Number(e.target.value));
        setPage(1);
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

                {/* Search */}
                {!loading && !error && (
                    <div className="admin-search" ref={searchRef}>
                        <input
                            type="search"
                            className="admin-search-input"
                            placeholder="Търсене по имейл..."
                            aria-label="Търсене на потребител по имейл"
                            autoComplete="off"
                            value={searchText}
                            onChange={handleSearchChange}
                            onFocus={() => setSearchOpen(true)}
                            onKeyDown={handleSearchKeyDown}
                            role="combobox"
                            aria-expanded={showDropdown}
                            aria-controls="admin-search-results"
                            aria-autocomplete="list"
                            aria-activedescendant={
                                showDropdown && visibleResults[activeIndex]
                                    ? `admin-search-option-${visibleResults[activeIndex].id}`
                                    : undefined
                            }
                        />

                        {showDropdown && (
                            <div className="admin-search-dropdown">
                                {visibleResults.length > 0 && !searching && (
                                    <ul
                                        id="admin-search-results"
                                        className="admin-search-results"
                                        role="listbox"
                                    >
                                        {visibleResults.map((u, index) => (
                                            <li
                                                key={u.id}
                                                id={`admin-search-option-${u.id}`}
                                                role="option"
                                                aria-selected={index === activeIndex}
                                                className={
                                                    "admin-search-result" +
                                                    (index === activeIndex ? " is-active" : "")
                                                }
                                                onMouseEnter={() => setActiveIndex(index)}
                                                onMouseDown={e => {
                                                    e.preventDefault();
                                                    pickResult(u);
                                                }}
                                            >
                                                <span className="admin-search-main">
                                                    <span className="admin-search-id">
                                                        ID: {u.id}
                                                    </span>

                                                    <span className="admin-search-email">
                                                        {highlightMatch(u.email ?? "", debouncedSearch)}
                                                    </span>
                                                </span>

                                                <span className="admin-role">
                                                    {u.role}
                                                </span>
                                            </li>
                                        ))}
                                    </ul>
                                )}

                                {visibleResults.length === 0 || searching ? (
                                    <p className="admin-search-note" role="status">
                                        {searching ? "Търсене..." : "Няма намерени потребители."}
                                    </p>
                                ) : null}

                                {searchResults.length > MAX_SEARCH_RESULTS && (
                                    <p className="admin-search-note">
                                        Показани {MAX_SEARCH_RESULTS} от {searchResults.length} резултата.
                                        Уточнете търсенето.
                                    </p>
                                )}
                            </div>
                        )}
                    </div>
                )}

                {/* User list */}
                <section className="admin-list-container" ref={listTopRef}>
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
                        <>
                            <ol className="admin-employee-list" start={startIndex + 1}>
                                {pageUsers.map(u => (
                                    <li
                                        className="admin-employee-item"
                                        key={u.id}
                                    >
                                        <div className="admin-employee-info">
                                            <span className="admin-employee-name">
                                                {u.email}
                                            </span>

                                            <span className="admin-employee-id">
                                                ID: {u.id}
                                            </span>
                                        </div>

                                        <span className="admin-role">
                                            {u.role}
                                        </span>

                                        <button
                                            type="button"
                                            className="admin-change-role"
                                            onClick={() => openModal(u)}
                                        >
                                            Промени роля
                                        </button>
                                    </li>
                                ))}
                            </ol>

                            {/* Pagination */}
                            <nav
                                className="admin-pagination"
                                aria-label="Страници с потребители"
                            >
                                <p className="admin-pagination-info">
                                    Показани {startIndex + 1}–{startIndex + pageUsers.length} от {users.length}
                                </p>

                                <div className="admin-pagination-controls">
                                    <button
                                        type="button"
                                        className="admin-page-btn"
                                        onClick={() => changePage(currentPage - 1)}
                                        disabled={currentPage === 1}
                                    >
                                        ‹ Назад
                                    </button>

                                    <span className="admin-page-numbers">
                                        {getPageItems(currentPage, totalPages).map(item => {
                                            if (typeof item !== "number") {
                                                return (
                                                    <span key={item} className="admin-page-dots">
                                                        …
                                                    </span>
                                                );
                                            }

                                            return (
                                                <button
                                                    key={item}
                                                    type="button"
                                                    className={
                                                        "admin-page-btn" +
                                                        (item === currentPage ? " is-active" : "")
                                                    }
                                                    aria-current={item === currentPage ? "page" : undefined}
                                                    onClick={() => changePage(item)}
                                                >
                                                    {item}
                                                </button>
                                            );
                                        })}
                                    </span>

                                    <span className="admin-page-status">
                                        {currentPage} / {totalPages}
                                    </span>

                                    <button
                                        type="button"
                                        className="admin-page-btn"
                                        onClick={() => changePage(currentPage + 1)}
                                        disabled={currentPage === totalPages}
                                    >
                                        Напред ›
                                    </button>
                                </div>

                                <label className="admin-page-size">
                                    На страница

                                    <select value={pageSize} onChange={changePageSize}>
                                        {PAGE_SIZE_OPTIONS.map(size => (
                                            <option key={size} value={size}>
                                                {size}
                                            </option>
                                        ))}
                                    </select>
                                </label>
                            </nav>
                        </>
                    )}
                </section>
            </main>

            <Footer />

            {/* Change role modal */}
            {selectedUser && (
                <div className="admin-modal-overlay" onClick={closeModal}>
                    <form
                        className="admin-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="role-modal-title"
                        onClick={e => e.stopPropagation()}
                        onSubmit={handleSaveRole}
                    >
                        <h2 id="role-modal-title">Промяна на роля</h2>

                        <p className="admin-modal-user">
                            {selectedUser.email}
                        </p>

                        <label htmlFor="newRole">
                            Нова роля
                        </label>

                        <select
                            id="newRole"
                            value={newRole}
                            onChange={e => setNewRole(e.target.value)}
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
