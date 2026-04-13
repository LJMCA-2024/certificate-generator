// Set today's date as default
document.addEventListener('DOMContentLoaded', () => {
  const today = new Date().toISOString().split('T')[0];
  document.getElementById('certDate').value = today;
});

// Format date nicely
function formatDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
}

// Validate inputs and return values
function getFormValues() {
  const name = document.getElementById('recipientName').value.trim();
  const event = document.getElementById('eventName').value.trim();
  const achievement = document.getElementById('achievement').value;
  const issuedBy = document.getElementById('issuedBy').value.trim();
  const date = document.getElementById('certDate').value;

  if (!name)      { showToast('Please enter the recipient name.', 'error'); return null; }
  if (!event)     { showToast('Please enter the event name.', 'error'); return null; }
  if (!issuedBy)  { showToast('Please enter the issuer name.', 'error'); return null; }
  if (!date)      { showToast('Please select a date.', 'error'); return null; }

  return { name, event, achievement, issuedBy, date };
}

// Update certificate DOM
function populateCertificate(values) {
  document.getElementById('displayName').textContent = values.name;
  document.getElementById('displayEvent').textContent = values.event;
  document.getElementById('displayAchievement').textContent = values.achievement;
  document.getElementById('displayIssuedBy').textContent = values.issuedBy;
  document.getElementById('displayDate').textContent = formatDate(values.date);
}

// Preview
function generateCertificate() {
  const values = getFormValues();
  if (!values) return;

  populateCertificate(values);

  const section = document.getElementById('previewSection');
  section.classList.add('visible');
  section.scrollIntoView({ behavior: 'smooth', block: 'start' });

  showToast('Certificate generated!', 'success');
}

// Download PDF
async function downloadPDF() {
  const values = getFormValues();
  if (!values) return;

  populateCertificate(values);

  // Show preview section so element is rendered
  const section = document.getElementById('previewSection');
  section.classList.add('visible');

  showToast('Preparing PDF...', 'info');

  const cert = document.getElementById('certificate');

  try {
    const canvas = await html2canvas(cert, {
      scale: 2,
      useCORS: true,
      backgroundColor: '#fffdf5',
      logging: false,
    });

    const imgData = canvas.toDataURL('image/jpeg', 1.0);
    const { jsPDF } = window.jspdf;

    // A4 landscape
    const pdf = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: 'a4',
    });

    const pageW = pdf.internal.pageSize.getWidth();
    const pageH = pdf.internal.pageSize.getHeight();

    // Keep aspect ratio
    const imgW = canvas.width;
    const imgH = canvas.height;
    const ratio = Math.min(pageW / imgW, pageH / imgH);
    const drawW = imgW * ratio;
    const drawH = imgH * ratio;
    const offsetX = (pageW - drawW) / 2;
    const offsetY = (pageH - drawH) / 2;

    pdf.addImage(imgData, 'JPEG', offsetX, offsetY, drawW, drawH);

    const safeName = values.name.replace(/\s+/g, '_');
    const safeEvent = values.event.replace(/\s+/g, '_').slice(0, 30);
    pdf.save(`Certificate_${safeEvent}_${safeName}.pdf`);

    showToast('PDF downloaded!', 'success');
  } catch (err) {
    console.error(err);
    showToast('Failed to generate PDF. Try again.', 'error');
  }
}

// Toast helper
function showToast(message, type = 'success') {
  // Remove existing toast
  const existing = document.querySelector('.toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;

  const colors = {
    success: '#2ecc71',
    error:   '#e74c3c',
    info:    '#3498db',
  };
  toast.style.background = colors[type] || colors.success;

  document.body.appendChild(toast);
  requestAnimationFrame(() => toast.classList.add('show'));

  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 300);
  }, 2800);
}
