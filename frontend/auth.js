
// REGISTRATION
const registerForm = document.getElementById('registerForm');

if (registerForm) {
    registerForm.addEventListener('submit', async (event) => {
        event.preventDefault();

        const name = document.getElementById('name').value.trim();
        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;
        const confirmPassword = document.getElementById('confirmPassword').value;

        const message = document.getElementById('registerMessage');
        const button = document.getElementById('registerButton');

        if (password !== confirmPassword) {
            message.textContent = 'Passwords do not match.';
            return;
        }

        if (password.length < 8) {
            message.textContent = 'Password must contain at least 8 characters.';
            return;
        }

        button.disabled = true;
        message.textContent = 'Creating your account...';

        try {
            const response = await fetch('/api/auth/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ name, email, password })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Registration failed.');
            }

            message.textContent = 'Registration successful! You can now login.';
            registerForm.reset();

        } catch (error) {
            message.textContent = error.message;
        } finally {
            button.disabled = false;
        }
    });
}


// LOGIN
const loginForm = document.getElementById('loginForm');

if (loginForm) {
    loginForm.addEventListener('submit', async (event) => {
        event.preventDefault();

        const email = document.getElementById('loginEmail').value.trim().toLowerCase();
        const password = document.getElementById('loginPassword').value;

        const message = document.getElementById('loginMessage');
        const button = document.getElementById('loginButton');

        button.disabled = true;
        message.textContent = 'Logging in...';

        try {
            const response = await fetch('/api/auth/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ email, password })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Login failed.');
            }

            sessionStorage.setItem('campusToken', data.token);
            sessionStorage.setItem('campusUser', JSON.stringify(data.user));

            message.textContent = 'Login successful!';

            if (data.user.role === 'admin') {
                window.location.href = 'admin.html';
            } else {
                window.location.href = 'index.html';
            }

        } catch (error) {
            message.textContent = error.message;
        } finally {
            button.disabled = false;
        }
    });
}
