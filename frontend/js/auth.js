document.addEventListener('DOMContentLoaded', () => {
  const login = document.querySelector('#loginForm');
  const register = document.querySelector('#registerForm');

  login?.addEventListener('submit', async (event) => {
    event.preventDefault();
    const form = new FormData(login);
    try {
      const data = await API.request('/auth/login', {
        method: 'POST',
        body: { email: form.get('email'), password: form.get('password'), remember: form.get('remember') === 'on' }
      });
      API.setSession(data);
      location.href = data.user.role === 'admin' ? '/admin.html' : '/dashboard.html';
    } catch (error) {
      toast(error.message);
    }
  });

  register?.addEventListener('submit', async (event) => {
    event.preventDefault();
    const form = new FormData(register);
    if (form.get('password') !== form.get('confirmPassword')) return toast('Passwords do not match');
    try {
      const data = await API.request('/auth/register', {
        method: 'POST',
        body: { name: form.get('name'), email: form.get('email'), phone: form.get('phone'), password: form.get('password') }
      });
      API.setSession(data);
      location.href = '/dashboard.html';
    } catch (error) {
      toast(error.message);
    }
  });
});
