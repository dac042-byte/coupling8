// Sign in functionality
document.addEventListener('DOMContentLoaded', () => {
  const signinForm = document.getElementById('signinForm');
  const errorMessage = document.getElementById('errorMessage');

  signinForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    try {
      const response = await fetch('/api/signin', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email, password })
      });

      const data = await response.json();

      if (response.ok) {
        // Redirect to app
        window.location.href = '/app';
      } else {
        showError(data.error || 'Invalid credentials');
      }
    } catch (error) {
      showError('Connection error. Please try again.');
    }
  });

  function showError(message) {
    errorMessage.textContent = message;
    errorMessage.classList.add('show');
    setTimeout(() => {
      errorMessage.classList.remove('show');
    }, 5000);
  }
});
