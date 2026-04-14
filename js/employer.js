import { supabase, showToast } from './supabase.js';

const form = document.getElementById('employerForm');
const submitBtn = document.getElementById('employer-submit-btn');

form.addEventListener('submit', async (e) => {
  e.preventDefault();

  const hotel_name = form.hotel_name.value.trim();
  const contact_person = form.contact_person.value.trim();
  const phone = form.phone.value.trim();
  const location = form.location.value.trim();
  const role_required = form.role_required.value;
  const staff_count = form.staff_count.value;
  const urgency = form.querySelector('input[name="urgency"]:checked')?.value || '';

  if (!hotel_name) return showToast('Please enter hotel/restaurant name', 'error');
  if (!contact_person) return showToast('Please enter contact person name', 'error');
  if (!phone || !/^[6-9][0-9]{9}$/.test(phone)) return showToast('Enter a valid 10-digit phone number', 'error');
  if (!location) return showToast('Please enter location', 'error');
  if (!role_required) return showToast('Please select the role required', 'error');
  if (!staff_count) return showToast('Please select number of staff needed', 'error');
  if (!urgency) return showToast('Please select urgency', 'error');

  const accommodation = form.querySelector('input[name="accommodation"]:checked')?.value || '';

  const payload = {
    hotel_name,
    contact_person,
    phone,
    location,
    role_required,
    staff_count,
    experience_required: form.experience_required.value,
    salary_range: form.salary_range.value,
    urgency,
    accommodation,
    notes: form.notes.value.trim(),
  };

  submitBtn.disabled = true;
  submitBtn.textContent = 'Submitting...';

  try {
    const { error } = await supabase.from('employers').insert([payload]);
    if (error) throw error;

    document.getElementById('successOverlay').classList.add('active');
    form.reset();
  } catch (err) {
    console.error(err);
    showToast('Error submitting. Please try again.', 'error');
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Submit Requirement →';
  }
});
