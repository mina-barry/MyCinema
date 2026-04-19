const API_URL = '../backend/index.php?action';

let allRooms = [];
let currentPage = 1;
const roomsPerPage = 2; 

async function loadRooms() {
    const response = await fetch(`${API_URL}=list_rooms`);
    allRooms = await response.json();

    const startIndex = (currentPage - 1) * roomsPerPage;
    const endIndex = startIndex + roomsPerPage;
    const roomsToShow = allRooms.slice(startIndex, endIndex);

    const tbody = document.getElementById('room-table-body');
    tbody.innerHTML = '';

    roomsToShow.forEach(room => {
        tbody.innerHTML += `
            <tr class="border-b hover:bg-gray-50 transition">
                <td class="p-4 font-semibold text-slate-700">${room.name}</td>
                <td class="p-4">${room.capacity} places</td>
                <td class="p-4"><span class="px-2 py-1 bg-blue-50 text-blue-700 rounded text-xs font-bold uppercase">${room.type}</span></td>

                <td class="p-4 flex gap-3 w-px whitespace-nowrap">
                    <div class="relative group">
                        <button onclick="editRoom(${room.id})" 
                                class="cursor-pointer p-2 text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-600 hover:text-white transition-colors">
                            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                        </button>
                        <span class="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block bg-gray-800 text-white text-xs rounded py-1 px-2 whitespace-nowrap">
                            Modifier la salle
                        </span>
                    </div>

                    <div class="relative group">
                        <button onclick="deleteRoom(${room.id}, '${room.name.replace(/'/g, "\\'")}')" 
                                class="cursor-pointer p-2 text-red-600 bg-red-50 rounded-lg hover:bg-red-600 hover:text-white transition-colors">
                            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                        </button>
                        <span class="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block bg-gray-800 text-white text-xs rounded py-1 px-2 whitespace-nowrap">
                            Supprimer la salle
                        </span>
                    </div>
                </td>
            </tr>
        `;
    });

    updatePaginationUI();
}
loadRooms();

function updatePaginationUI() {
    const totalPages = Math.ceil(allRooms.length / roomsPerPage);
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
        loadRooms();
    }
});

document.getElementById('next-page')?.addEventListener('click', () => {
    const totalPages = Math.ceil(allRooms.length / roomsPerPage);
    if (currentPage < totalPages) {
        currentPage++;
        loadRooms();
    }
});

async function deleteRoom(id, roomName) {
    const confirmation = confirm(`Voulez-vous vraiment supprimer la salle "${roomName}" ?`);

    if (confirmation) {
        const response = await fetch(`${API_URL}=delete_room&id=${id}`, {
            method: "DELETE"
        })
        const data = await response.json();

        if (data.success) {
            loadRooms();
            alert(`La salle "${roomName}" a été supprimé avec succès`);
        } else {
            alert(`Impossible de supprimer la salle "${roomName}", Elle est peut être réservée pour une séance`);
        }
    }
}


async function addRoomModal() {
    closeRoomModal();
    document.body.insertAdjacentHTML('beforeend', roomModalHTML);

    const form = document.getElementById("add-room-form");

    form.onsubmit = function (e) {
        e.preventDefault();

        const newRoom = {
            name: document.getElementById("new-name").value,
            capacity: Number(document.getElementById("new-capacity").value),
            type: document.getElementById("new-type").value
        };

        addRoom(newRoom);
    };

    document.getElementById("cancel-modal").onclick = closeRoomModal;
}

async function addRoom(room) {
    const response = await fetch(`${API_URL}=add_room`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(room)
    });

    await response.json();
    loadRooms();
    closeRoomModal();
}

function editRoom(roomId) {
    const room = allRooms.find(r => r.id === roomId);
    console.log("Modifier la salle:", room);

    if (room && room.id) {
        closeRoomModal();
        document.body.insertAdjacentHTML('beforeend', roomModalHTML);

        document.querySelector("#room-modal h2").textContent = "Modifier la salle";

        document.getElementById("new-name").value = room.name || "";
        document.getElementById("new-capacity").value = room.capacity || "";
        document.getElementById("new-type").value = room.type || "";

        const form = document.getElementById("add-room-form");
        form.dataset.editId = room.id;

        form.onsubmit = function (e) {
            e.preventDefault();

            const updatedRoom = {
                id: form.dataset.editId,
                name: document.getElementById("new-name").value,
                capacity: Number(document.getElementById("new-capacity").value),
                type: document.getElementById("new-type").value
            };

            updateRoom(updatedRoom);
        };

        document.getElementById("cancel-modal").onclick = closeRoomModal;
    }
}

async function updateRoom(room) {
    try {
        await fetch(`${API_URL}=update_room`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(room)

        });
        loadRooms();
        closeRoomModal();
    } catch (error) {
        alert("Impossible de modifier la salle : " + (room?.name || ""))
    }
}

async function deleteRoom(id, roomName) {
    const confirmation = confirm(`Voulez-vous vraiment supprimer la salle "${roomName}" ?`);

    if (confirmation) {
        const response = await fetch(`${API_URL}=delete_room&id=${id}`, {
            method: "DELETE"
        });

        const data = await response.json();

        if (data.success) {
            loadRooms();
            alert(`La salle "${roomName}" a été supprimée avec succès`);
        } else {
            alert(`Impossible de supprimer la salle "${roomName}"`);
        }
    }
}

function closeRoomModal() {
    const modal = document.getElementById("room-modal");
    if (modal) modal.remove();
}

const roomModalHTML = `
<div id="room-modal" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
    <div class="bg-white p-4 rounded-lg shadow-2xl w-full max-w-xl mx-4">
        <h2 class="text-2xl font-bold mb-6 text-slate-800">Nouvelle salle</h2>

        <form id="add-room-form" class="space-y-4">
            <input type="text" id="new-name" placeholder="Nom de la salle" class="w-full p-3 border rounded-lg" required>

            <div class="grid grid-cols-2 gap-4">
                <input type="number" id="new-capacity" placeholder="Capacité" class="p-3 border rounded-lg" required>
                <input type="text" id="new-type" placeholder="Type" class="p-3 border rounded-lg" required>
            </div>

            <div class="flex justify-end space-x-3 mt-6">
                <button type="button" id="cancel-modal" class="px-5 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">
                    Annuler
                </button>
                <button type="submit" class="px-5 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">
                    Enregistrer
                </button>
            </div>
        </form>
    </div>
</div>
`;
