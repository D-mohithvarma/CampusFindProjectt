
// Check whether the student is logged in
const token = sessionStorage.getItem('campusToken');
const userData = sessionStorage.getItem('campusUser');

const loginNav = document.getElementById('loginNav');
const registerNav = document.getElementById('registerNav');
const welcomeUser = document.getElementById('welcomeUser');
const logoutNav = document.getElementById('logoutNav');

if (token && userData) {
    try {
        const user = JSON.parse(userData);

        if (loginNav) loginNav.style.display = 'none';
        if (registerNav) registerNav.style.display = 'none';

        if (welcomeUser) {
            welcomeUser.textContent = `Welcome, ${user.name}`;
            welcomeUser.style.display = 'inline';
        }

        if (logoutNav) {
            logoutNav.style.display = 'inline';
        }

    } catch (error) {
        sessionStorage.removeItem('campusToken');
        sessionStorage.removeItem('campusUser');
    }
}

// Logout
if (logoutNav) {
    logoutNav.addEventListener('click', (event) => {
        event.preventDefault();

        sessionStorage.removeItem('campusToken');
        sessionStorage.removeItem('campusUser');

        alert('Logged out successfully!');

        window.location.reload();
    });
}
