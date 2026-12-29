import { useState } from 'react';
import { Link, NavLink } from 'react-router';
import Icon from './Icon.jsx';
import '../css/header.css';

function Header({ user, onLogout, dashboard = false }) {
    const [menuOpen, setMenuOpen] = useState(false);

    function closeMenu() {
        setMenuOpen(false);
    }

    return (
        <header className="site-header">
            <div className="site-header-inner">
                <Link
                    to="/"
                    className="site-brand"
                    onClick={closeMenu}
                    aria-label="LOGIS — начало"
                >
                    <span className="logo-mark">
                        <Icon name="package" size={23} />
                    </span>

                    <span className="logo-text">
                        <strong>LOGIS.<span></span></strong>
                        <small>ЛОГИСТИЧНА СИСТЕМА</small>
                    </span>
                </Link>

                <button
                    type="button"
                    className="mobile-nav-toggle"
                    aria-label="Отвори или затвори менюто"
                    aria-expanded={menuOpen}
                    onClick={() => setMenuOpen(!menuOpen)}
                >
                    <Icon name={menuOpen ? 'x' : 'menu'} size={23} />
                </button>

                <nav
                    className={`site-navigation ${menuOpen ? 'site-navigation-open' : ''}`}
                    aria-label="Основна навигация"
                >
                    <NavLink
                        to="/"
                        end
                        className={({ isActive }) => isActive ? 'nav-selected' : ''}
                        onClick={closeMenu}
                    >
                        Начало
                    </NavLink>

                    {(user?.role === 'EMPLOYEE' || user?.role === 'ADMIN') && (
                        <NavLink
                            to="/shipments"
                            className={({ isActive }) => isActive ? 'nav-selected' : ''}
                            onClick={closeMenu}
                        >
                            Пратки
                        </NavLink>
                    )}

                    {!dashboard && (
                        <NavLink
                            to="/about"
                            className={({ isActive }) => isActive ? 'nav-selected' : ''}
                            onClick={closeMenu}
                        >
                            За нас
                        </NavLink>
                    )}

                    {user ? (
                        <div className="nav-actions">
                            <Link
                                to="/dashboard"
                                className="nav-profile"
                                onClick={closeMenu}
                            >
                                <Icon name="user" size={17} />
                                Моят профил
                            </Link>

                            <button
                                type="button"
                                className="nav-signup"
                                onClick={() => {
                                    closeMenu();
                                    onLogout();
                                }}
                            >
                                Изход
                                <Icon name="logout" size={16} />
                            </button>
                        </div>
                    ) : (
                        <div className="nav-actions">
                            <Link
                                to="/login"
                                className="nav-login"
                                onClick={closeMenu}
                            >
                                Вход
                            </Link>

                            <Link
                                to="/register"
                                className="nav-signup"
                                onClick={closeMenu}
                            >
                                Регистрация
                                <Icon name="arrowRight" size={16} />
                            </Link>
                        </div>
                    )}
                </nav>
            </div>
        </header>
    );
}

export default Header;