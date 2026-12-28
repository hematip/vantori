'use strict';

const topics = new Map(Object.entries({
  general: 'General enquiry', product: 'Product information', distribution: 'Distribution & retail',
  community: 'Community & meet-ups', sport: 'Sport & events', culture: 'Music & creative projects',
  goods: 'Vantori Goods', other: 'Something else'
}));

async function readBody(request) {
  if (request.body !== undefined) {
    return typeof request.body === 'string' ? JSON.parse(request.body) : request.body;
  }
  const chunks = [];
  let length = 0;
  for await (const chunk of request) {
    length += chunk.length;
    if (length > 24000) throw new Error('Body too large');
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}

module.exports = async function contact(request, response) {
  const reply = (code, data) => {
    response.writeHead(code, {'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});
    response.end(JSON.stringify(data));
  };
  if (request.method !== 'POST') {
    response.setHeader('Allow', 'POST');
    return reply(405, {error:'Please use the contact form.'});
  }
  if (request.headers['content-type']?.split(';')[0] !== 'application/json') {
    return reply(415, {error:'Please enable JavaScript and use the contact form.'});
  }
  let data;
  try { data = await readBody(request); } catch { return reply(400, {error:'Please check your message.'}); }
  const field = name => typeof data?.[name] === 'string' ? data[name].trim() : '';
  const name = field('name'), company = field('company'), email = field('email');
  const phone = field('phone'), message = field('message'), topic = topics.get(field('topic'));
  if (!name || name.length > 100 || !company || company.length > 140 || !topic || !message ||
      message.length > 3000 || field('website') || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return reply(422, {error:'Please check your name, company, email, topic and message.'});
  }
  if (!/^[+\d\s().-]{5,40}$/.test(phone) || phone.replace(/\D/g,'').length < 5) {
    return reply(422, {error:'Please include a valid phone number with its area or country code.'});
  }
  // Existing Vantori Elementor form. Its field named "email" stores the phone.
  const body = new FormData();
  const values = {
    action:'elementor_pro_forms_send_form', post_id:'172', form_id:'5355395a', queried_id:'172',
    referer_title:'Contact Us | Vantori', 'form_fields[name]':name, 'form_fields[field_80dba61]':company,
    'form_fields[email]':phone.replace(/\s/g,''), 'form_fields[field_3efeb4b]':email,
    'form_fields[message]':topic + '\n\n' + message
  };
  for (const [key,value] of Object.entries(values)) body.set(key,value);
  try {
    const upstream = await fetch(process.env.VANTORI_CONTACT_ENDPOINT || 'https://vantori.com/wp-admin/admin-ajax.php', {
      method:'POST', body, redirect:'error', signal:AbortSignal.timeout(12000)
    });
    const result = await upstream.json();
    if (upstream.ok && result?.success === true) return reply(200,{sent:true});
  } catch {
    // Delivery can be uncertain after a timeout. Keep the visitor's message intact.
  }
  return reply(502,{error:'We couldn’t confirm delivery. Your message is still here. You can also email info@vantori.com.'});
};
