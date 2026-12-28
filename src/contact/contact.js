const form = document.getElementById('enquiry');
const fields = form.elements;
const params = new URLSearchParams(location.search);
const topic = params.get('topic');
if ([...fields.topic.options].some(option => option.value === topic)) fields.topic.value = topic;
const item = params.get('item')?.trim().slice(0, 100);
if (item && ['goods', 'product'].includes(topic)) fields.message.value = 'I have a question about ' + item + '.\n';
form.addEventListener('submit', async event => {
  event.preventDefault();
  const submit = form.querySelector('button');
  if (submit.disabled) return;
  const status = form.querySelector('[role=status]');
  submit.disabled = true;
  status.textContent = 'Sending…';
  try {
    const response = await fetch(form.action, {
      method: 'POST', headers: {'Content-Type':'application/json'},
      body: JSON.stringify(Object.fromEntries(new FormData(form)))
    });
    const data = await response.json();
    if (response.ok && data.sent === true) {
      form.reset();
      status.textContent = 'Thanks for getting in touch. Your message has been sent.';
    } else {
      status.textContent = data.error || 'We couldn’t confirm delivery. Please email info@vantori.com.';
    }
  } catch {
    status.textContent = 'We couldn’t confirm delivery. Please email info@vantori.com.';
  } finally {
    submit.disabled = false;
  }
});
