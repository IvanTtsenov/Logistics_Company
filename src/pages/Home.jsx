import Header from '../components/Header.jsx';
import Footer from '../components/Footer.jsx';
import Icon from '../components/Icon.jsx';
import '../css/home.css';

function Home({ user, onNavigate, onLogout }) {
    return (
        <div className="public-site">
            <Header user={user} onLogout={onLogout} />

            <main>
                {/* Hero Section */}
                <section className="hero-section">
                    <div className="hero-inner">
                        <div className="hero-copy">
                            <div className="section-eyebrow">
                                <span className="eyebrow-line" />
                                ВАШИТЕ ПРАТКИ, НА ЕДНО МЯСТО
                            </div>

                            <h1>
                                Доставките са<br />
                                <span>по-лесни с LOGIS.</span>
                            </h1>

                            <p className="hero-description">
                                Изпращайте и получавайте пратки до офис или до адрес.
                                Следете всичко от един удобен профил — бързо, ясно и организирано.
                            </p>

                            <div className="hero-buttons">
                                <button
                                    className="button-primary"
                                    type="button"
                                    onClick={() => onNavigate(user ? '/dashboard' : '/register')}
                                >
                                    {user ? 'Към моя профил' : 'Създай профил'}
                                    <Icon name="arrowRight" size={19} />
                                </button>

                                <button
                                    className="button-outline"
                                    type="button"
                                    onClick={() => onNavigate(user ? '/dashboard' : '/login')}
                                >
                                    {user ? 'Моите данни' : 'Вече имаш профил?'}
                                    <Icon name="chevron" size={18} />
                                </button>
                            </div>

                            <div className="hero-trust">
                                <span>
                                    <Icon name="checkCircle" size={17} />
                                    Доставка до офис
                                </span>
                                <span>
                                    <Icon name="checkCircle" size={17} />
                                    Доставка до адрес
                                </span>
                            </div>
                        </div>

                        <div
                            className="hero-art"
                            aria-label="Илюстрация на етапите при доставка на пратка"
                        >
                            <div className="art-orbit art-orbit-one" />
                            <div className="art-orbit art-orbit-two" />

                            <div className="floating-corner floating-corner-top">
                                <Icon name="pin" size={16} />
                                Офис или адрес
                            </div>

                            <div className="parcel-illustration">
                                <div className="parcel-illustration-inner">
                                    <Icon name="package" size={82} />
                                </div>
                            </div>

                            <div className="art-status-card">
                                <div className="art-status-top">
                                    <span className="status-live-dot" />
                                    ПРОЦЕС НА ДОСТАВКА
                                </div>

                                <div className="art-route-steps">
                                    <span className="art-step finished">
                                        <Icon name="check" size={15} />
                                    </span>
                                    <i className="art-connector finished" />
                                    <span className="art-step current">
                                        <Icon name="truck" size={20} />
                                    </span>
                                    <i className="art-connector" />
                                    <span className="art-step">
                                        <Icon name="package" size={18} />
                                    </span>
                                </div>

                                <div className="art-route-labels">
                                    <span>Регистрирана</span>
                                    <span>В доставка</span>
                                    <span>Получена</span>
                                </div>
                            </div>

                            <div className="floating-corner floating-corner-bottom">
                                <Icon name="shield" size={16} />
                                Сигурно проследяване
                            </div>
                        </div>
                    </div>
                </section>

                {/* Bottom Section */}
                <section className="bottom-cta">
                    <div>
                        <span>ГОТОВИ ЛИ СТЕ?</span>
                        <h2>Всичко започва с един профил.</h2>
                        <p>Създайте акаунт или влезте, ако вече имате такъв.</p>
                    </div>

                    <button
                        type="button"
                        className="button-primary button-primary-light"
                        onClick={() => onNavigate(user ? '/dashboard' : '/register')}
                    >
                        {user ? 'Моят профил' : 'Регистрация'}
                        <Icon name="arrowRight" size={18} />
                    </button>
                </section>
            </main>

            <Footer />
        </div>
    );
}

export default Home;
