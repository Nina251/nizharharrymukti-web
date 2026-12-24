/* ============================================================
   FORMULIR KONTAK → EMAIL (Web3Forms)
   ------------------------------------------------------------
   1. Buka https://web3forms.com, masukkan email penerima,
      lalu klik "Create Access Key". Key dikirim ke email itu.
   2. Tempel key tersebut di WEB3FORMS_KEY di bawah.
   Key ini memang aman dipasang di halaman publik: email kamu
   tidak ikut terlihat di kode website.
   Selama key masih kosong, formulir tidak mengirim apa pun dan
   hanya menampilkan pesan bahwa formulir belum tersambung.
   ============================================================ */
const WEB3FORMS_KEY = 'b12375a2-0097-493b-b6ee-96ad5b3ca11d';

(() => {
  const form = document.getElementById('contactForm');
  if (!form) return;
  const note = form.querySelector('.form-note');
  const btn = form.querySelector('button[type="submit"]');
  const btnHTML = btn.innerHTML;
  const defaultNote = note.textContent;

  const setNote = (text, state) => {
    note.textContent = text;
    note.dataset.state = state || '';
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    // Validasi bawaan browser; fokus ke kolom pertama yang belum benar.
    if (!form.checkValidity()) {
      const bad = form.querySelector(':invalid');
      setNote(bad && bad.type === 'email' && bad.value
        ? 'Please enter a valid email address.'
        : 'Please fill in your name, email and message.', 'error');
      if (bad) bad.focus();
      return;
    }

    // Jebakan bot: kolom tersembunyi ini hanya diisi oleh bot spam.
    if (form.botcheck.checked) return;

    if (!WEB3FORMS_KEY) {
      setNote('The form is not connected yet. Please reach me on LinkedIn or Instagram for now.', 'error');
      return;
    }

    const data = {
      access_key: WEB3FORMS_KEY,
      from_name: 'Portfolio — ' + form.name.value.trim(),
      name: form.name.value.trim(),
      email: form.email.value.trim(),
      replyto: form.email.value.trim(),
      subject: 'Portfolio message: ' + (form.subject.value.trim() || 'New message'),
      message: form.message.value.trim(),
      botcheck: false
    };

    btn.disabled = true;
    btn.setAttribute('aria-busy', 'true');
    btn.textContent = 'Sending…';
    setNote('Sending your message…', 'pending');

    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(data)
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.success) {
        form.reset();
        setNote('Thanks! Your message has been sent. I will get back to you soon.', 'success');
      } else {
        setNote('Sorry, the message could not be sent. Please try again in a moment.', 'error');
      }
    } catch {
      setNote('Sorry, the message could not be sent. Check your connection and try again.', 'error');
    } finally {
      btn.disabled = false;
      btn.removeAttribute('aria-busy');
      btn.innerHTML = btnHTML;
    }
  });

  // Kembalikan catatan awal saat pengunjung mulai mengetik lagi setelah error.
  form.addEventListener('input', () => {
    if (note.dataset.state === 'error') setNote(defaultNote);
  });
})();
