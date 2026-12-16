import "../css/register.css";
import "../css/registerMobile.css";
import "../css/registerTablet.css";

import { register } from "../services/api";
import { Link, useNavigate } from 'react-router';
import { useState } from 'react';
import Icon from '../components/Icon.jsx';

function Register() {
    const navigate = useNavigate();
    const [error, setError] = useState('');
    const [showPassword, setShowPassword] = useState(false);

    async function handleSubmit(e) {
        e.preventDefault();
        const data = Object.fromEntries(new FormData(e.target));

        if (data.firstName.trim().length <= 1) {
            setError("Името трябва да е поне 2 символа");
            return;
        }

        if (data.password.length < 6) {
            setError("Паролата трябва да е поне 6 символа");
            return;
        }

        try {
            setError('');
            await register(data);
            navigate('/login');
        } catch (err) {
            setError(err.message);
        }
    }

    return (
        <div className="registration-shell">
            <div className="register-links">
                <Link to="/">← Към началото</Link>
            </div>
            <div className="register-page">
                <form className="register-form" onSubmit={handleSubmit}>
                    <h2>Регистрация</h2>

                    <label htmlFor="firstName">Име</label>
                    <div className="register-input-wrapper">
                        <Icon name="user" size={19} />
                        <input id="firstName" type="text" name="firstName" autoComplete="given-name" required />
                    </div>

                    <label htmlFor="lastName">Фамилия</label>
                    <div className="register-input-wrapper">
                        <Icon name="user" size={19} />
                        <input id="lastName" type="text" name="lastName" autoComplete="family-name" required />
                    </div>

                    <label htmlFor="email">Имейл</label>
                    <div className="register-input-wrapper">
                        <Icon name="mail" size={19} />
                        <input id="email" type="email" name="email" autoComplete="email" placeholder="name@example.com" required />
                    </div>

                    <label htmlFor="phone">Телефон</label>
                    <div className="register-input-wrapper">
                        <Icon name="phone" size={19} />
                        <input id="phone" type="tel" name="phone" autoComplete="tel" required />
                    </div>

                    <label htmlFor="password">Парола</label>
                    <div className="register-input-wrapper">
                        <Icon name="lock" size={19} />
                        <input
                            id="password"
                            type={showPassword ? 'text' : 'password'}
                            name="password"
                            autoComplete="new-password"
                            minLength={6}
                            required
                        />
                        <button
                            className="toggle-password"
                            type="button"
                            aria-label={showPassword ? 'Скрий паролата' : 'Покажи паролата'}
                            aria-pressed={showPassword}
                            onClick={() => setShowPassword(value => !value)}
                        >
                            <Icon name={showPassword ? 'eyeOff' : 'eye'} size={19} />
                        </button>
                    </div>

                    <button type="submit">
                        Регистрация <Icon name="arrowRight" size={18} />
                    </button>
                    {error && <div className="register-error" role="alert">{error}</div>}
                    <p className="register-login-link">
                        Вече имаш профил? <Link to="/login">Вход</Link>
                    </p>
                </form>
            </div>
        </div>
    );
}

export default Register;