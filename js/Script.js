var contacts = [];
var elements = {
    contactsGrid: document.getElementById('contactsGrid'),
    favoritesGrid: document.getElementById('favoritesGrid'),
    emergencyGrid: document.getElementById('emergencyGrid'),
    totalCount: document.getElementById('totalCount'),
    favCount: document.getElementById('favCount'),
    emergencyCount: document.getElementById('emergencyCount'),
    searchInput: document.getElementById('searchInput'),
    contactForm: document.getElementById('contactForm'),
    avatarPreview: document.getElementById('avatarPreview'),
    avatarInput: document.getElementById('avatarInput'),
};
function initApp() {
    contacts = loadContacts();
    renderAll();
    bindEvents();
    updateStats();
}
function loadContacts() {
    var data = localStorage.getItem('contacts_data');
    return data ? JSON.parse(data) : [];
}
function saveContacts() {
    localStorage.setItem('contacts_data', JSON.stringify(contacts));
}
function addContact(contact) {
    contact.id = 'contact_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    contact.createdAt = new Date().toISOString();
    contacts.push(contact);
    saveContacts();
    renderAll();
    updateStats();
    showNotification('success', 'Contact Added!', `${contact.name} has been added to your contacts.`);
}
function updateContact(id, updatedData) {
    var index = contacts.findIndex(c => c.id === id);
    if (index !== -1) {
        contacts[index] = { ...contacts[index], ...updatedData };
        saveContacts();
        renderAll();
        updateStats();
        showNotification('success', 'Contact Updated!', `${updatedData.name} has been updated successfully.`);
    }
}
function deleteContact(id) {
    var contact = contacts.find(c => c.id === id);
    if (!contact) return;
    Swal.fire({
        title: 'Delete Contact?',
        html: `Are you sure you want to delete <strong>${contact.name}</strong>?`,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#f43f5e',
        cancelButtonColor: '#6b7280',
        confirmButtonText: 'Yes, delete it!',
        cancelButtonText: 'Cancel'
    }).then((result) => {
        if (result.isConfirmed) {
            contacts = contacts.filter(c => c.id !== id);
            saveContacts();
            renderAll();
            updateStats();
            showNotification('success', 'Deleted!', `${contact.name} has been removed.`);
        }
    });
}
function toggleFavorite(id) {
    var contact = contacts.find(c => c.id === id);
    if (contact) {
        contact.favorite = !contact.favorite;
        saveContacts();
        renderAll();
        updateStats();
        showToast(contact.favorite ? 'success' : 'info',
            contact.favorite ? `${contact.name} added to favorites` : `${contact.name} removed from favorites`);
    }
}
function toggleEmergency(id) {
    var contact = contacts.find(c => c.id === id);
    if (contact) {
        contact.emergency = !contact.emergency;
        saveContacts();
        renderAll();
        updateStats();
        showToast(contact.emergency ? 'warning' : 'info',
            contact.emergency ? `${contact.name} marked as emergency` : `${contact.name} removed from emergency`);
    }
}
function renderAll() {
    renderContacts(contacts, elements.contactsGrid);
    renderContacts(contacts.filter(c => c.favorite), elements.favoritesGrid);
    renderContacts(contacts.filter(c => c.emergency), elements.emergencyGrid);
}
function renderContacts(contactList, container) {
    if (contactList.length === 0) {
        container.innerHTML = '<div class="col-12"><div class="empty-state"><i class="fas fa-address-book fa-3x mb-3 opacity-25"></i><p class="mb-0">No contacts found</p></div></div>';
        return;
    }
    container.innerHTML = contactList.map(createContactCard).join('');
}
function createContactCard(contact) {
    var initial = contact.name.charAt(0).toUpperCase();
    var avatarHtml = contact.avatar ? `<img src="${contact.avatar}" alt="${contact.name}">` : initial;
    return `
                <div class="col-lg-3 col-md-4 col-sm-6 mb-4">
                    <div class="card h-100">
                        <div class="card-body p-4">
                            <div class="d-flex align-items-start mb-3">
                                <div class="contact-avatar me-3 position-relative flex-shrink-0">
                                    ${avatarHtml}
                                    ${contact.favorite ? '<span class="star-badge"><i class="fas fa-star" style="font-size: 8px;"></i></span>' : ''}
                                </div>
                                <div class="flex-grow-1 min-w-0 pt-1">
                                    <h6 class="mb-1 fw-semibold text-truncate">${contact.name}</h6>
                                    <div class="d-flex align-items-center gap-2 mt-1">
                                        <div class="d-flex align-items-center justify-content-center flex-shrink-0" style="width: 24px; height: 24px; border-radius: 6px; background: #dbeafe;">
                                            <i class="fas fa-phone text-primary" style="font-size: 9px;"></i>
                                        </div>
                                        <small class="text-muted text-truncate">${contact.phone}</small>
                                    </div>
                                </div>
                            </div>
                            <div class="mb-3" style="min-height: 60px;">
                                ${contact.email ? `
                                    <div class="d-flex align-items-center gap-2 mb-2">
                                        <div class="d-flex align-items-center justify-content-center flex-shrink-0" style="width: 28px; height: 28px; border-radius: 8px; background: #ede9fe;">
                                            <i class="fas fa-envelope" style="color: #7c3aed; font-size: 10px;"></i>
                                        </div>
                                        <small class="text-muted text-truncate flex-grow-1">${contact.email}</small>
                                    </div>
                                ` : ''}
                                ${contact.address ? `
                                    <div class="d-flex align-items-center gap-2 mb-2">
                                        <div class="d-flex align-items-center justify-content-center flex-shrink-0" style="width: 28px; height: 28px; border-radius: 8px; background: #d1fae5;">
                                            <i class="fas fa-location-dot" style="color: #10b981; font-size: 10px;"></i>
                                        </div>
                                        <small class="text-muted text-truncate flex-grow-1">${contact.address}</small>
                                    </div>
                                ` : ''}
                            </div>
                            ${contact.group ? `<span class="badge badge-custom" style="background: #22c55e; color: white;">${contact.group}</span>` : ''}
                        </div>
                        <div class="card-footer bg-light border-0 p-2">
                            <div class="d-flex justify-content-between align-items-center">
                                <div class="d-flex gap-1">
                                    <a href="tel:${contact.phone}" class="action-btn text-white" style="background: #10b981;" title="Call">
                                        <i class="fas fa-phone"></i>
                                    </a>
                                    ${contact.email ? `<a href="mailto:${contact.email}" class="action-btn text-white" style="background: #7c3aed;" title="Email"><i class="fas fa-envelope"></i></a>` : ''}
                                </div>
                                <div class="d-flex gap-1">
                                    <button onclick="toggleFavorite('${contact.id}')" class="action-btn ${contact.favorite ? 'text-white' : 'bg-light text-muted'}" style="${contact.favorite ? 'background: #fbbf24;' : ''}" title="Favorite">
                                        <i class="fas fa-star"></i>
                                    </button>
                                    <button onclick="toggleEmergency('${contact.id}')" class="action-btn ${contact.emergency ? 'text-white' : 'bg-light text-muted'}" style="${contact.emergency ? 'background: #f43f5e;' : ''}" title="Emergency">
                                        <i class="fas fa-heart"></i>
                                    </button>
                                    <button onclick="showEditModal('${contact.id}')" class="action-btn bg-light text-muted" title="Edit">
                                        <i class="fas fa-pen"></i>
                                    </button>
                                    <button onclick="deleteContact('${contact.id}')" class="action-btn bg-light text-muted" title="Delete">
                                        <i class="fas fa-trash"></i>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            `;
}
function showAddModal() {
    editingId = null;
    resetForm();
    new bootstrap.Modal(document.getElementById('contactModal')).show();
}
function showEditModal(id) {
    var contact = contacts.find(c => c.id === id);
    if (!contact) return;
    editingId = id;
    document.getElementById('contactName').value = contact.name;
    document.getElementById('contactPhone').value = contact.phone;
    document.getElementById('contactEmail').value = contact.email;
    document.getElementById('contactAddress').value = contact.address;
    document.getElementById('contactGroup').value = contact.group;
    document.getElementById('contactNotes').value = contact.notes;
    document.getElementById('contactFavorite').checked = contact.favorite;
    document.getElementById('contactEmergency').checked = contact.emergency;
    var preview = elements.avatarPreview;
    if (contact.avatar) {
        preview.innerHTML = `<img src="${contact.avatar}" alt="Avatar">`;
        preview.dataset.avatar = contact.avatar;
    } else {
        preview.innerHTML = contact.name.charAt(0).toUpperCase();
        preview.dataset.avatar = '';
    }
    new bootstrap.Modal(document.getElementById('contactModal')).show();
}
function resetForm() {
    elements.contactForm.reset();
    elements.avatarPreview.innerHTML = '<i class="fas fa-user"></i>';
    elements.avatarPreview.dataset.avatar = '';
}
function saveContact() {
    var formData = {
        name: document.getElementById('contactName').value,
        phone: document.getElementById('contactPhone').value,
        email: document.getElementById('contactEmail').value,
        address: document.getElementById('contactAddress').value,
        group: document.getElementById('contactGroup').value,
        notes: document.getElementById('contactNotes').value,
        favorite: document.getElementById('contactFavorite').checked,
        emergency: document.getElementById('contactEmergency').checked,
        avatar: elements.avatarPreview.dataset.avatar,
    };
    if (!formData.name || !formData.phone) {
        showNotification('error', 'Validation Error', 'Name and Phone are required fields!');
        return;
    }
    var phoneRegex = /^01[0-9]{9}$/;
    if (!phoneRegex.test(formData.phone)) {
        showNotification('error', 'Invalid Phone Number', 'Please enter a valid Egyptian phone number (e.g., 01012345678)');
        return;
    }
    if (formData.email) {
        var emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(formData.email)) {
            showNotification('error', 'Invalid Email', 'Please enter a valid email address');
            return;
        }
    }
    if (editingId) {
        updateContact(editingId, formData);
    } else {
        addContact(formData);
    }
    bootstrap.Modal.getInstance(document.getElementById('contactModal')).hide();
    resetForm();
}
function updateStats() {
    elements.totalCount.textContent = contacts.length;
    elements.favCount.textContent = contacts.filter(c => c.favorite).length;
    elements.emergencyCount.textContent = contacts.filter(c => c.emergency).length;
}
function showNotification(icon, title, text) {
    Swal.fire({
        icon: icon,
        title: title,
        text: text,
        timer: 2000,
        showConfirmButton: false,
        toast: true,
        position: 'top-end'
    });
}
function showToast(icon, title) {
    var Toast = Swal.mixin({
        toast: true,
        position: 'bottom-end',
        showConfirmButton: false,
        timer: 1500,
        timerProgressBar: true
    });
    Toast.fire({
        icon: icon,
        title: title
    });
}
function searchContacts() {
    var t = elements.searchInput.value.toLowerCase();
    var fil = contacts.filter(c =>
        c.name.toLowerCase().includes(t) 
    );

    elements.contactsGrid.innerHTML = fil.map(createContactCard).join('');
}
function handleAvatarUpload(e) {
    var file = e.target.files[0];
    if (file) {
        var reader = new FileReader(); reader.onload = (event) => {
            elements.avatarPreview.innerHTML = `<img src="${event.target.result}" alt="Avatar">`;
            elements.avatarPreview.dataset.avatar = event.target.result;
        };
        reader.readAsDataURL(file);
    }
}
function bindEvents() {
    elements.searchInput.addEventListener('input', searchContacts);
    elements.avatarInput.addEventListener('change', handleAvatarUpload);
    elements.contactForm.addEventListener('submit', function (e) {
        e.preventDefault();
        saveContact();
    });
}
document.addEventListener('DOMContentLoaded', initApp);