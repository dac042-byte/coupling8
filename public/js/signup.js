// Sign up functionality
document.addEventListener('DOMContentLoaded', () => {
  const signupForm = document.getElementById('signupForm');
  const userTypeSelect = document.getElementById('userType');
  const technicalFields = document.getElementById('technicalFields');
  const nontechnicalFields = document.getElementById('nontechnicalFields');
  const errorMessage = document.getElementById('errorMessage');

  // Show/hide fields based on user type
  userTypeSelect.addEventListener('change', () => {
    const userType = userTypeSelect.value;

    if (userType === 'technical') {
      technicalFields.style.display = 'block';
      nontechnicalFields.style.display = 'none';
      // Make technical fields required
      document.getElementById('skills').required = false;
      document.getElementById('previousProjects').required = false;
      // Remove non-technical requirements
      document.getElementById('projectIdea').required = false;
      document.getElementById('projectTimeline').required = false;
    } else if (userType === 'non-technical') {
      technicalFields.style.display = 'none';
      nontechnicalFields.style.display = 'block';
      // Make non-technical fields required
      document.getElementById('projectIdea').required = false;
      document.getElementById('projectTimeline').required = false;
      // Remove technical requirements
      document.getElementById('skills').required = false;
      document.getElementById('previousProjects').required = false;
    } else {
      technicalFields.style.display = 'none';
      nontechnicalFields.style.display = 'none';
    }
  });

  signupForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const formData = {
      email: document.getElementById('email').value,
      password: document.getElementById('password').value,
      name: document.getElementById('name').value,
      country: document.getElementById('country').value,
      university: document.getElementById('university').value,
      userType: document.getElementById('userType').value,
      bio: document.getElementById('bio').value
    };

    // Add user-type specific fields
    if (formData.userType === 'technical') {
      formData.skills = document.getElementById('skills').value;
      formData.previousProjects = document.getElementById('previousProjects').value;
    } else if (formData.userType === 'non-technical') {
      formData.projectIdea = document.getElementById('projectIdea').value;
      formData.projectTimeline = document.getElementById('projectTimeline').value;
      formData.equityOffered = document.getElementById('equityOffered').value;
      formData.paymentOffered = document.getElementById('paymentOffered').value;
    }

    try {
      const response = await fetch('/api/signup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      const data = await response.json();

      if (response.ok) {
        // Redirect to app
        window.location.href = '/app';
      } else {
        showError(data.error || 'Error creating account');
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
