// js/supabase.js - ПОЛНАЯ ВЕРСИЯ
const SUPABASE_URL = 'https://pzlpyaqfpmdjkjwecmbh.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_qach888-3KNnf0Ig6gdh_w_rYH_0hiA';

// ========== АВТОРИЗАЦИЯ ==========

export async function signUp(email, password, fullName, phone = null, role = 'client', position = null) {
    try {
        const response = await fetch(`${SUPABASE_URL}/auth/v1/signup`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'apikey': SUPABASE_ANON_KEY
            },
            body: JSON.stringify({
                email: email,
                password: password,
                data: { 
                    full_name: fullName,
                    phone: phone,
                    role: role,
                    position: position
                }
            })
        });
        const data = await response.json();
        console.log('Регистрация:', response.ok ? '✅' : '❌', data);
        return { data, error: response.ok ? null : data };
    } catch (error) {
        console.error('Ошибка регистрации:', error);
        return { data: null, error };
    }
}

export async function signIn(email, password) {
    try {
        const response = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'apikey': SUPABASE_ANON_KEY
            },
            body: JSON.stringify({ email, password })
        });
        const data = await response.json();
        
        if (response.ok && data.access_token) {
            localStorage.setItem('supabase_session', JSON.stringify({
                user: data.user,
                access_token: data.access_token,
                refresh_token: data.refresh_token
            }));
            console.log('✅ Вход выполнен, токен сохранён');
        } else {
            console.error('❌ Ошибка входа:', data);
        }
        
        return { data, error: response.ok ? null : data };
    } catch (error) {
        console.error('Ошибка входа:', error);
        return { data: null, error };
    }
}

export async function signOut() {
    localStorage.removeItem('supabase_session');
    return { error: null };
}

export async function getCurrentUser() {
    const session = localStorage.getItem('supabase_session');
    if (session) {
        try {
            const { user } = JSON.parse(session);
            return { user, error: null };
        } catch (e) {
            return { user: null, error: e };
        }
    }
    return { user: null, error: null };
}

// ========== ПРОФИЛЬ ==========

export async function getUserProfile(userId) {
    const session = localStorage.getItem('supabase_session');
    if (!session) return { data: null, error: 'Не авторизован' };
    
    try {
        const { access_token } = JSON.parse(session);
        const response = await fetch(`${SUPABASE_URL}/rest/v1/profiles?id=eq.${userId}&select=*`, {
            headers: {
                'apikey': SUPABASE_ANON_KEY,
                'Authorization': `Bearer ${access_token}`
            }
        });
        
        if (response.status === 401) {
            return { data: null, error: '401' };
        }
        
        const data = await response.json();
        return { data: data[0], error: null };
    } catch (error) {
        return { data: null, error: error.message };
    }
}

// ========== ЗАКАЗЫ ==========

export async function getUserOrders(userId) {
    const session = localStorage.getItem('supabase_session');
    if (!session) return { data: [], error: 'Не авторизован' };
    
    try {
        const { access_token } = JSON.parse(session);
        const response = await fetch(`${SUPABASE_URL}/rest/v1/orders?user_id=eq.${userId}&order=created_at.desc`, {
            headers: {
                'apikey': SUPABASE_ANON_KEY,
                'Authorization': `Bearer ${access_token}`
            }
        });
        
        if (response.status === 401) {
            return { data: [], error: '401' };
        }
        
        const data = await response.json();
        return { data, error: null };
    } catch (error) {
        return { data: [], error: error.message };
    }
}

// Создание заказа (с сохранением данных клиента)
export async function createOrder(userId, productName, quantity, totalPrice, clientName, clientEmail, clientPhone) {
    const session = localStorage.getItem('supabase_session');
    if (!session) {
        console.error('Нет сессии');
        return { data: null, error: 'Не авторизован' };
    }
    
    try {
        const { access_token } = JSON.parse(session);
        
        const response = await fetch(`${SUPABASE_URL}/rest/v1/orders`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'apikey': SUPABASE_ANON_KEY,
                'Authorization': `Bearer ${access_token}`,
                'Prefer': 'return=representation'
            },
            body: JSON.stringify({
                user_id: userId,
                product_name: productName,
                quantity: quantity,
                total_price: totalPrice,
                status: 'новый',
                client_name: clientName,
                client_email: clientEmail,
                client_phone: clientPhone
            })
        });
        
        if (response.status === 204) {
            console.log('✅ Заказ создан (204)');
            return { data: { success: true }, error: null };
        }
        
        if (response.ok) {
            const contentType = response.headers.get('content-type');
            if (contentType && contentType.includes('application/json')) {
                const data = await response.json();
                console.log('✅ Заказ создан:', data);
                return { data, error: null };
            }
            return { data: { success: true }, error: null };
        }
        
        const errorText = await response.text();
        console.error('❌ Ошибка HTTP:', response.status, errorText);
        return { data: null, error: `HTTP ${response.status}` };
        
    } catch (error) {
        console.error('❌ Ошибка при создании заказа:', error);
        return { data: null, error: error.message };
    }
}

// ========== ЗАЯВКИ НА ВАКАНСИИ ==========

export async function getUserApplications(userId) {
    const session = localStorage.getItem('supabase_session');
    if (!session) return { data: [], error: 'Не авторизован' };
    
    try {
        const { access_token } = JSON.parse(session);
        const response = await fetch(`${SUPABASE_URL}/rest/v1/applications?user_id=eq.${userId}&order=created_at.desc`, {
            headers: {
                'apikey': SUPABASE_ANON_KEY,
                'Authorization': `Bearer ${access_token}`
            }
        });
        
        if (response.status === 401) {
            return { data: [], error: '401' };
        }
        
        const data = await response.json();
        return { data, error: null };
    } catch (error) {
        return { data: [], error: error.message };
    }
}

export async function createApplication(userId, vacancyTitle, fullName, email, phone, resumeLink) {
    const session = localStorage.getItem('supabase_session');
    if (!session) {
        console.error('Нет сессии');
        return { data: null, error: 'Не авторизован' };
    }
    
    try {
        const { access_token } = JSON.parse(session);
        
        const response = await fetch(`${SUPABASE_URL}/rest/v1/applications`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'apikey': SUPABASE_ANON_KEY,
                'Authorization': `Bearer ${access_token}`,
                'Prefer': 'return=representation'
            },
            body: JSON.stringify({
                user_id: userId,
                vacancy_title: vacancyTitle,
                full_name: fullName,
                email: email,
                phone: phone,
                resume_link: resumeLink || null,
                status: 'новая'
            })
        });
        
        if (response.status === 204) {
            console.log('✅ Заявка создана (204)');
            return { data: { success: true }, error: null };
        }
        
        if (response.ok) {
            const contentType = response.headers.get('content-type');
            if (contentType && contentType.includes('application/json')) {
                const data = await response.json();
                console.log('✅ Заявка создана:', data);
                return { data, error: null };
            }
            return { data: { success: true }, error: null };
        }
        
        const errorText = await response.text();
        console.error('❌ Ошибка HTTP:', response.status, errorText);
        return { data: null, error: `HTTP ${response.status}` };
        
    } catch (error) {
        console.error('❌ Ошибка при создании заявки:', error);
        return { data: null, error: error.message };
    }
}

// ========== ФУНКЦИИ ДЛЯ МЕНЕДЖЕРА ==========

export async function getAllOrders() {
    const session = localStorage.getItem('supabase_session');
    if (!session) return { data: [], error: 'Не авторизован' };
    
    try {
        const { access_token } = JSON.parse(session);
        const response = await fetch(`${SUPABASE_URL}/rest/v1/orders?order=created_at.desc`, {
            headers: {
                'apikey': SUPABASE_ANON_KEY,
                'Authorization': `Bearer ${access_token}`
            }
        });
        
        if (response.status === 401) {
            return { data: [], error: '401' };
        }
        
        const data = await response.json();
        return { data, error: null };
    } catch (error) {
        return { data: [], error: error.message };
    }
}

export async function updateOrderStatus(orderId, status) {
    const session = localStorage.getItem('supabase_session');
    if (!session) return { error: 'Не авторизован' };
    
    try {
        const { access_token } = JSON.parse(session);
        const response = await fetch(`${SUPABASE_URL}/rest/v1/orders?id=eq.${orderId}`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                'apikey': SUPABASE_ANON_KEY,
                'Authorization': `Bearer ${access_token}`
            },
            body: JSON.stringify({ status: status })
        });
        
        if (response.ok) {
            console.log('✅ Статус заказа обновлён');
            return { error: null };
        }
        return { error: 'Ошибка обновления' };
    } catch (error) {
        return { error: error.message };
    }
}

export async function getAllApplications() {
    const session = localStorage.getItem('supabase_session');
    if (!session) return { data: [], error: 'Не авторизован' };
    
    try {
        const { access_token } = JSON.parse(session);
        const response = await fetch(`${SUPABASE_URL}/rest/v1/applications?order=created_at.desc`, {
            headers: {
                'apikey': SUPABASE_ANON_KEY,
                'Authorization': `Bearer ${access_token}`
            }
        });
        
        if (response.status === 401) {
            return { data: [], error: '401' };
        }
        
        const data = await response.json();
        return { data, error: null };
    } catch (error) {
        return { data: [], error: error.message };
    }
}

export async function updateApplicationStatus(applicationId, status) {
    const session = localStorage.getItem('supabase_session');
    if (!session) return { error: 'Не авторизован' };
    
    try {
        const { access_token } = JSON.parse(session);
        const response = await fetch(`${SUPABASE_URL}/rest/v1/applications?id=eq.${applicationId}`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                'apikey': SUPABASE_ANON_KEY,
                'Authorization': `Bearer ${access_token}`
            },
            body: JSON.stringify({ status: status })
        });
        
        if (response.ok) {
            console.log('✅ Статус отклика обновлён');
            return { error: null };
        }
        return { error: 'Ошибка обновления' };
    } catch (error) {
        return { error: error.message };
    }
}

// Обновление профиля пользователя
export async function updateUserProfile(userId, fullName, phone, company) {
    const session = localStorage.getItem('supabase_session');
    if (!session) return { error: 'Не авторизован' };
    
    try {
        const { access_token } = JSON.parse(session);
        
        const response = await fetch(`${SUPABASE_URL}/rest/v1/profiles?id=eq.${userId}`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                'apikey': SUPABASE_ANON_KEY,
                'Authorization': `Bearer ${access_token}`
            },
            body: JSON.stringify({
                full_name: fullName,
                phone: phone,
                company: company,
                updated_at: new Date().toISOString()
            })
        });
        
        if (response.ok) {
            console.log('✅ Профиль обновлён');
            return { error: null };
        }
        
        const errorText = await response.text();
        console.error('Ошибка обновления профиля:', errorText);
        return { error: `HTTP ${response.status}` };
    } catch (error) {
        console.error('Ошибка:', error);
        return { error: error.message };
    }
}