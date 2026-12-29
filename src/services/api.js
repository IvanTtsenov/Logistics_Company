import { readAuthSession } from "./authService";

export const API_URL = "";

// Регистрация на нов потребител
export async function register(data) {
    const response = await fetch(`${API_URL}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
    });

    if (!response.ok) {
        throw new Error(await readError(response, "Регистрацията не беше успешна."));
    }

    return await response.json();
}

// Вход и получаване на JWT
export async function login(credentials) {
    const response = await fetch(`${API_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(credentials),
    });

    if (!response.ok) {
        throw new Error(await readError(response, "Входът не беше успешен."));
    }

    const data = await response.json();

    if (!data.token || !data.role || !Number.isFinite(data.expiresIn)) {
        throw new Error("Сървърът върна невалиден отговор за вход.");
    }

    return data;
}

// Получаване на информация за текущия потребител
export async function getCurrentUser(token) {
    const response = await fetch(`${API_URL}/api/auth/me`, {
        headers: { Authorization: `Bearer ${token}` },
    });

    if (!response.ok) {
        throw new Error(await readError(response, "Сесията е изтекла. Влезте отново."));
    }

    return response.json();
}

//Създаване на пратка до офис или адрес
export async function createShipment(data) {
    const session = readAuthSession();

    if (!session?.token) {
        throw new Error("Трябва да влезете в профила си.");
    }

    const response = await fetch(`${API_URL}/api/shipments`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session.token}`,
        },
        body: JSON.stringify(data),
    });

    if (!response.ok) {
        throw new Error(
            await readError(response, "Регистрацията на пратката беше неуспешна.")
        );
    }
    return await response.json();
}

// Получаване на пратките на текущия потребител
export async function getShipments() {
    const session = readAuthSession();

    if (!session?.token) {
        throw new Error("Трябва да влезете в профила си.");
    }

    const response = await fetch(`${API_URL}/api/shipments`, {
        method: "GET",
        headers: {
            Authorization: `Bearer ${session.token}`,
        },
    });

    if (!response.ok) {
        throw new Error(
            await readError(response, "Пратките не могат да бъдат заредени.")
        );
    }

    return await response.json();
}

// Получаване на всички потребители
export async function getUsers() {
    const session = readAuthSession();

    if (!session?.token) {
        throw new Error("Трябва да влезете в профила си.");
    }

    const response = await fetch(`${API_URL}/api/users`, {
        method: "GET",
        headers: {
            Authorization: `Bearer ${session.token}`,
        },
    });

    if (!response.ok) {
        throw new Error(
            await readError(response, "Неуспешно зареждане на потребителите.")
        );
    }

    return await response.json();
}


// Промяна на роля на потребител
export async function changeUserRole(id, role) {
    const session = readAuthSession();

    if (!session?.token) {
        throw new Error("Трябва да влезете в профила си.");
    }

    const response = await fetch(`${API_URL}/api/users/${id}/role`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session.token}`,
        },
        body: JSON.stringify({ role }),
    });

    if (!response.ok) {
        throw new Error(
            await readError(response, "Промяната на ролята беше неуспешна.")
        );
    }

    return await response.json();
}

// Прочитане на съобщенията за грешка от backend
async function readError(response, fallback) {
    try {
        const data = await response.json();
        return data.message || data.detail || data.error || fallback;
    } catch {
        return response.status === 502 || response.status === 503
            ? "Сървърът не е достъпен. Проверете дали Spring Boot работи."
            : fallback;
    }
}
