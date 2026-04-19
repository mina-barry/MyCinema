
const API_URL = '../backend/index.php?action';
let allSeances = [];
let allMovies = [];
let allRooms = [];
let currentPage = 1;
const seancesPerPage = 1;

async function init() {
    await Promise.all([loadMovies(), loadRooms()]);
    await loadSeances();
}

async function loadMovies() {
    const res = await fetch(`${API_URL}=list_movies`);
    allMovies = await res.json();
}

async function loadRooms() {
    const res = await fetch(`${API_URL}=list_rooms`);
    allRooms = await res.json();
}

async function loadSeances() {
    try {
        const response = await fetch(`${API_URL}=list_screening`);
        allSeances = await response.json();
    } catch (error) {
        console.error("Erreur de chargement :", error);
        allSeances = [];
    }

    const startIndex = (currentPage - 1) * seancesPerPage;
    const endIndex = startIndex + seancesPerPage;
    const seancesToShow = allSeances.slice(startIndex, endIndex);

    const tbody = document.getElementById('seance-table-body');
    if (!tbody) return;
    tbody.innerHTML = '';

    seancesToShow.forEach(seance => {
        tbody.innerHTML += `
            <tr class="border-b hover:bg-gray-50 transition">
                <td class="p-4 font-semibold text-slate-700">${seance.movie_title}</td>
                <td class="p-4 text-gray-600">${seance.room_name}</td>
                <td class="p-4 text-blue-600 text-center font-medium">${formatDate(seance.start_time)}</td>
                <td class="p-4 text-gray-600 text-center">${seance.room_capacity}</td>

                <td class="p-4 flex gap-3 w-px whitespace-nowrap">
                    <div class="relative group">
                        <button onclick="editSeance(${seance.id})" 
                                class="cursor-pointer p-2 text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-600 hover:text-white transition-colors">
                            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                        </button>
                    </div>

                    <div class="relative group">
                        <button onclick="deleteSeance(${seance.id}, '${seance.movie_title.replace(/'/g, "\\'")}')" 
                                class="cursor-pointer p-2 text-red-600 bg-red-50 rounded-lg hover:bg-red-600 hover:text-white transition-colors">
                            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                        </button>
                    </div>
                </td>
            </tr>
        `;
    });

    updatePaginationUI();
}


function updatePaginationUI() {
    const totalPages = Math.ceil(allSeances.length / seancesPerPage);
    const infoSpan = document.getElementById('page-info');
    const prevBtn = document.getElementById('prev-page');
    const nextBtn = document.getElementById('next-page');

    if (infoSpan) infoSpan.textContent = `Page ${currentPage} sur ${totalPages || 1}`;
    if (prevBtn) prevBtn.disabled = (currentPage === 1);
    if (nextBtn) nextBtn.disabled = (currentPage >= totalPages || totalPages === 0);
}

document.getElementById('prev-page')?.addEventListener('click', () => {
    if (currentPage > 1) {
        currentPage--;
        loadSeances();
    }
});

document.getElementById('next-page')?.addEventListener('click', () => {
    const totalPages = Math.ceil(allSeances.length / seancesPerPage);
    if (currentPage < totalPages) {
        currentPage++;
        loadSeances();
    }
});

async function deleteSeance(id) {
    const seance = allSeances.find(s => s.id == id);
    const movieTitle = seance ? seance.movie_title : "cette séance";

    if (confirm(`Voulez-vous vraiment supprimer la séance du film "${movieTitle}" ?`)) {
        try {
            const response = await fetch(`${API_URL}=delete_screening&id=${id}`, {
                method: "DELETE"
            });
            const data = await response.json();

            if (data.success) {
                loadSeances();
            } else {
                alert("Erreur lors de la suppression : " + (data.message || "Action impossible"));
            }
        } catch (error) {
            console.error("Erreur réseau :", error);
            alert("Impossible de joindre le serveur.");
        }
    }
}
function openModal(seance = null) {
    closeModal();
    document.body.insertAdjacentHTML('beforeend', seanceModalHTML);

    const movieSelect = document.getElementById("seance-movie");
    const roomSelect = document.getElementById("seance-room");
    const dateInput = document.getElementById("seance-date");
    const form = document.getElementById("seance-form");
    const titleModal = document.querySelector("#seance-modal h2");

    movieSelect.innerHTML = allMovies
        .map(m => `<option value="${m.id}">${m.title}</option>`)
        .join('');

    roomSelect.innerHTML = allRooms
        .map(r => `<option value="${r.id}">${r.name}</option>`)
        .join('');

    if (seance) {
        titleModal.textContent = "Modifier la séance";
        movieSelect.value = seance.movie_id;
        roomSelect.value = seance.room_id;

        if (seance.start_time) {
            dateInput.value = seance.start_time.substring(0, 16).replace(" ", "T");
        }

        form.dataset.editId = seance.id;
    } else {
        titleModal.textContent = "Nouvelle séance";
        delete form.dataset.editId;
    }

    form.onsubmit = async (e) => {
        e.preventDefault();

        const isUpdate = !!form.dataset.editId;

        const data = {
            id: isUpdate ? form.dataset.editId : null,
            movie_id: movieSelect.value,
            room_id: roomSelect.value,
            start_time: dateInput.value.replace("T", " ")
        };

        const action = isUpdate ? "update_screening" : "add_screening";
        const method = isUpdate ? "PUT" : "POST";

        console.log("Envoi des données :", data);

        try {
            const response = await fetch(`${API_URL}=${action}`, {
                method: method,
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(data)
            });

            const result = await response.json();
            console.log("Réponse serveur :", result);

            closeModal();
            loadSeances();
        } catch (error) {
            console.error("Erreur fetch :", error); alert(result.message || "Une erreur est survenue");
        }
    };
}

function formatDate(dateStr) {
    const d = new Date(dateStr);
    return d.toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' });
}

function closeModal() {
    const m = document.getElementById("seance-modal");
    if (m) m.remove();
}

const seanceModalHTML = `
    <div id="seance-modal" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
        <div class="bg-white p-6 rounded-lg shadow-2xl w-full max-w-md">
            <h2 class="text-2xl font-bold mb-6 text-slate-800">Programmer une séance</h2>
            <form id="seance-form" class="space-y-4">
                <div>
                    <label class="block text-sm font-medium text-gray-700">Film</label>
                    <select id="seance-movie" class="w-full p-3 border rounded-lg bg-gray-50" required></select>
                </div>
                <div>
                    <label class="block text-sm font-medium text-gray-700">Salle</label>
                    <select id="seance-room" class="w-full p-3 border rounded-lg bg-gray-50" required></select>
                </div>
                <div>
                    <label class="block text-sm font-medium text-gray-700">Date et Heure</label>
                    <input type="datetime-local" id="seance-date" class="w-full p-3 border rounded-lg" required>
                </div>
                <div class="flex justify-end space-x-3 mt-6">
                    <button type="button" onclick="closeModal()" class="px-5 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">Annuler</button>
                    <button type="submit" class="px-5 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">Enregistrer</button>
                </div>
            </form>
        </div>
    </div>`;

function addSeanceModal() { openModal(); }
function editSeance(id) { const s = allSeances.find(x => x.id == id); openModal(s); }

init();