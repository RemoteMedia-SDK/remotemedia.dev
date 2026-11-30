// Request-access form.
// If the form has a data-endpoint (e.g. a Formspree or Web3Forms URL), the request is
// posted there. Otherwise the visitor's email app opens with the request filled in.
(function () {
  const form = document.getElementById('access-form');
  if (!form) return;
  const status = document.getElementById('form-status');
  const button = form.querySelector('button[type="submit"]');

  function setStatus(text, state) {
    status.textContent = text;
    if (state) status.dataset.state = state; else delete status.dataset.state;
  }

  function validate() {
    let firstInvalid = null;
    for (const field of form.querySelectorAll('[required]')) {
      const ok = field.checkValidity();
      field.setAttribute('aria-invalid', ok ? 'false' : 'true');
      if (!ok && !firstInvalid) firstInvalid = field;
    }
    if (firstInvalid) {
      const label = form.querySelector(`label[for="${firstInvalid.id}"]`);
      const name = label ? label.textContent.toLowerCase() : 'this field';
      const msg = firstInvalid.type === 'email' && firstInvalid.value
        ? 'Enter an email address like name@company.com.'
        : `Fill in ${name} to send your request.`;
      setStatus(msg, 'error');
      firstInvalid.focus();
      return false;
    }
    return true;
  }

  form.addEventListener('input', (e) => {
    if (e.target.getAttribute('aria-invalid') === 'true' && e.target.checkValidity()) {
      e.target.setAttribute('aria-invalid', 'false');
    }
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!validate()) return;
    const data = new FormData(form);
    if (data.get('website')) return; // filled-in hidden field: likely a bot

    const endpoint = form.dataset.endpoint;
    if (!endpoint) {
      const body = [
        `Name: ${data.get('name')}`,
        `Email: ${data.get('email')}`,
        `Company: ${data.get('company') || ''}`,
        `Interested in: ${data.get('interest')}`,
        '',
        'What we are building:',
        data.get('building'),
      ].join('\n');
      const subject = `RemoteMedia access request: ${data.get('company') || data.get('name')}`;
      window.location.href = `mailto:${form.dataset.mailto}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      setStatus('Your email app should open with the request filled in. Send it from there.');
      return;
    }

    button.disabled = true;
    setStatus('Sending your request…');
    try {
      data.delete('website');
      const res = await fetch(endpoint, { method: 'POST', body: data, headers: { Accept: 'application/json' } });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        setStatus(body.error || `The request didn’t send. Try again, or email ${form.dataset.mailto}.`, 'error');
        return;
      }
      form.reset();
      setStatus('Request sent. You’ll get a reply by email.');
    } catch (err) {
      setStatus(`The request didn’t send. Check your connection and try again, or email ${form.dataset.mailto}.`, 'error');
    } finally {
      button.disabled = false;
    }
  });
})();
