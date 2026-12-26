import Header from '../components/Header.jsx';
import Footer from '../components/Footer.jsx';
import Icon from '../components/Icon.jsx';
import '../css/home.css';
import '../css/about.css';

function About({ user, onNavigate, onLogout }) {
    return (
        <div className="public-site">
            <Header user={user} onLogout={onLogout} />

            <main>
                {/* About Section */}
                <section className="about-section">
                    <div className="about-intro">
                        <div className="section-eyebrow">
                            <span className="eyebrow-line" />
                            ЗА НАС
                        </div>

                        <h1>
                            Запознайте се с <span>LOGIS.</span>
                        </h1>

                        <p>
                            Свързваме хора и бизнеси чрез удобни,
                            надеждни и достъпни логистични решения.
                        </p>
                    </div>

                    {/* Company Information */}
                    <div className="about-content">
                        <div className="about-information">
                            <div className="section-kicker">
                                НАШАТА КОМПАНИЯ
                            </div>

                            <h2>Кои сме ние?</h2>

                            <p>
                                LOGIS е логистична компания, която предлага
                                услуги за изпращане и получаване на пратки
                                до офис или личен адрес.
                            </p>

                            <p>
                                Чрез нашата онлайн платформа предоставяме
                                на клиентите възможност да управляват своите
                                пратки и да следят техния статус на едно място.
                            </p>

                            <h2>Нашата мисия</h2>

                            <p>
                                Нашата мисия е да направим изпращането и
                                получаването на пратки лесно, удобно и
                                достъпно за всеки.
                            </p>
                        </div>

                        <div className="about-illustration">
                            <div className="about-icon">
                                <Icon name="truck" size={90} />
                            </div>

                            <h2>LOGIS.</h2>

                            <p>Вашият партньор в доставките.</p>
                        </div>
                    </div>
                </section>

                {/* Values Section */}
                <section className="about-values">
                    <div className="section-head">
                        <div>
                            <div className="section-kicker">
                                НАШИТЕ ЦЕННОСТИ
                            </div>

                            <h2>Какво е важно за нас?</h2>

                            <p>
                                Принципите, които следваме в нашата работа.
                            </p>
                        </div>
                    </div>

                    <div className="service-grid">
                        <article className="service-card">
                            <div className="service-icon office-icon">
                                <Icon name="shield" size={27} />
                            </div>

                            <h3>Сигурност</h3>

                            <p>
                                Подхождаме с внимание и отговорност към
                                всяка поверена на нас пратка.
                            </p>
                        </article>

                        <article className="service-card">
                            <div className="service-icon address-icon">
                                <Icon name="truck" size={27} />
                            </div>

                            <h3>Надеждност</h3>

                            <p>
                                Стремим се към точни доставки и коректно
                                отношение към всеки клиент.
                            </p>
                        </article>

                        <article className="service-card">
                            <div className="service-icon tracking-icon">
                                <Icon name="checkCircle" size={27} />
                            </div>

                            <h3>Прозрачност</h3>

                            <p>
                                Предоставяме ясна информация за състоянието
                                и движението на всяка пратка.
                            </p>
                        </article>
                    </div>
                </section>

                {/* Bottom Section */}
                <section className="bottom-cta">
                    <div>
                        <span>LOGIS.</span>

                        <h2>Готови ли сте да започнете?</h2>

                        <p>
                            Управлявайте своите пратки лесно и удобно.
                        </p>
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

export default About;