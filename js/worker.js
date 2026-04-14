// ============================================
// Work Connect — Worker Registration
// ============================================

// Initialise Supabase
var db = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Render skill chips
var SKILLS = [
  'Idli', 'Dosa', 'Tandoor', 'Chinese', 'Meals',
  'Biryani', 'Chapati', 'North Indian', 'South Indian',
  'Continental', 'Bakery', 'Cleaning', 'Serving', 'Billing'
];

var grid = document.getElementById('skills-grid');
SKILLS.forEach(function(skill) {
  var id = 'skill-' + skill.toLowerCase().replace(/\s+/g, '-');
  grid.innerHTML +=
    '<input type="checkbox" class="skill-chip" id="' + id + '" value="' + skill + '" />' +
    '<label class="skill-label" for="' + id + '">' + skill + '</label>';
});

// Toast helper
function showToast(msg, type) {
  var t = document.getElementById('toast');
  t.textContent = msg;
  t.className = 'toast ' + (type || 'success') + ' show';
  setTimeout(function() { t.classList.remove('show'); }, 3500);
}

// Form submit
document.getElementById('workerForm').addEventListener('submit', async function(e) {
  e.preventDefault();

  var name     = document.getElementById('w-name').value.trim();
  var phone    = document.getElementById('w-phone').value.trim();
  var location = document.getElementById('w-location').value.trim();
  var role     = document.getElementById('w-role').value;
  var exp      = document.getElementById('w-exp').value;
  var avail    = document.querySelector('input[name="availability"]:checked');

  // Validation
  if (!name)           return showToast('Please enter your full name', 'error');
  if (!phone || !/^[6-9]\d{9}$/.test(phone)) return showToast('Enter a valid 10-digit phone number', 'error');
  if (!location)       return showToast('Please enter your location', 'error');
  if (!role)           return showToast('Please select your role', 'error');
  if (!exp)            return showToast('Please select your experience', 'error');
  if (!avail)          return showToast('Please select your availability', 'error');

  var skills = Array.from(document.querySelectorAll('.skill-chip:checked'))
    .map(function(el) { return el.value; }).join(', ');
  var shift = document.querySelector('input[name="shift"]:checked');

  var btn = document.getElementById('worker-submit');
  btn.disabled = true;
  btn.textContent = 'Submitting...';

  try {
    var result = await db.from('workers').insert([{
      name:               name,
      phone:              phone,
      location:           location,
      role:               role,
      experience:         exp,
      skills:             skills,
      previous_workplace: document.getElementById('w-prev').value.trim(),
      reason_for_leaving: document.getElementById('w-reason').value.trim(),
      availability:       avail.value,
      preferred_shift:    shift ? shift.value : '',
      reference_name:     document.getElementById('w-ref-name').value.trim(),
      reference_phone:    document.getElementById('w-ref-phone').value.trim()
    }]);

    if (result.error) throw result.error;

    document.getElementById('workerForm').reset();
    // Uncheck skill chips
    document.querySelectorAll('.skill-chip').forEach(function(c) { c.checked = false; });
    document.getElementById('successOverlay').classList.add('active');

  } catch (err) {
    console.error(err);
    showToast('Error submitting. Check your Supabase config.', 'error');
  } finally {
    btn.disabled = false;
    btn.textContent = 'Submit My Profile →';
  }
});
