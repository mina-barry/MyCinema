const API_URL = '../backend/index.php?action';
let allMovies = [];

let currentPage = 1;
const moviesPerPage = 2; 

async function loadMovies() {
    const response = await fetch(`${API_URL}=list_movies`);
    allMovies = await response.json();

    const startIndex = (currentPage - 1) * moviesPerPage;
    const endIndex = startIndex + moviesPerPage;
    const moviesToShow = allMovies.slice(startIndex, endIndex);

    const tbody = document.getElementById('movie-table-body');
    tbody.innerHTML = '';

    moviesToShow.forEach(movie => {
        tbody.innerHTML += `
            <tr class="border-b hover:bg-gray-50 transition">
                <td class="p-4 font-semibold">${movie.title}</td>
                <td class="p-4 text-sm text-gray-600 hidden lg:table-cell truncate-cell">${movie.description}</td>
                <td class=" p-4">${movie.duration} min</td>
                <td class="p-4 hidden md:table-cell">${movie.director}</td>
                <td class="p-4 hidden sm:table-cell">${movie.release_year}</td>
                <td class="p-4">${movie.genre}</td>
                <td class="p-4 flex gap-3 w-px whitespace-nowrap">
                <div class="relative group">
                    <button onclick="viewMovie(${movie.id})" 
                            class="cursor-pointer p-2 text-purple-600 bg-purple-50 rounded-lg hover:bg-purple-600 hover:text-white transition-colors">
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
                    </button>
                    <span class="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block bg-gray-800 text-white text-xs rounded py-1 px-2 whitespace-nowrap z-10">
                        Voir détails
                    </span>
                </div>
                    <div class="relative group ">
                        <button onclick="editMovie(${movie.id})" 
                                class="cursor-pointer p-2 text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-600 hover:text-white transition-colors">
                            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                        </button>
                        <span class="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block bg-gray-800 text-white text-xs rounded py-1 px-2 whitespace-nowrap">
                            Modifier
                        </span>
                    </div>

                    <div class="relative group">
                        <button onclick="deleteMovie(${movie.id}, '${movie.title.replace(/'/g, "\\'")}')" 
                                class="cursor-pointer p-2 text-red-600 bg-red-50 rounded-lg hover:bg-red-600 hover:text-white transition-colors">
                            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                        </button>
                        <span class="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block bg-gray-800 text-white text-xs rounded py-1 px-2 whitespace-nowrap">
                            Supprimer
                        </span>
                    </div>
                </td>
            </tr>
        `;
    });

    updatePaginationControls();
}

function updatePaginationControls() {
    const totalPages = Math.ceil(allMovies.length / moviesPerPage);
    document.getElementById('page-info').textContent = `Page ${currentPage} sur ${totalPages || 1}`;

    document.getElementById('prev-page').disabled = (currentPage === 1);
    document.getElementById('next-page').disabled = (currentPage >= totalPages);
}

document.getElementById('prev-page').addEventListener('click', () => {
    if (currentPage > 1) {
        currentPage--;
        loadMovies();
    }
});

document.getElementById('next-page').addEventListener('click', () => {
    const totalPages = Math.ceil(allMovies.length / moviesPerPage);
    if (currentPage < totalPages) {
        currentPage++;
        loadMovies();
    }
});
loadMovies();


async function addMovieModal() {
    closeMovieModal();
    document.body.insertAdjacentHTML('beforeend', movieModalHTML);

    const form = document.getElementById("add-movie-form");

    form.onsubmit = function (e) {
        e.preventDefault();
        const newMovie = {
            title: document.getElementById("new-title").value,
            description: document.getElementById("new-desc").value,
            duration: Number(document.getElementById("new-duration").value),
            director: document.getElementById("new-director").value,
            release_year: document.getElementById("new-release_year").value,
            genre: document.getElementById("new-genre").value,
            poster: document.getElementById("new-poster").value
        };
        addMovie(newMovie);
    };
    document.getElementById("cancel-modal").onclick = closeMovieModal;

}

async function addMovie(movie) {
    const response = await fetch(`${API_URL}=add_movie`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(movie)
    })

    const data = await response.json();
    console.log('data', data)

    loadMovies();
    closeMovieModal();
   

}



function editMovie(movieId) {
    const movie = allMovies.find(movie => movie.id === movieId);
    console.log("Modifier le film:", movie);


    if (movie.id) {
        closeMovieModal();
        document.body.insertAdjacentHTML('beforeend', movieModalHTML);

        document.querySelector("#movie-modal h2").textContent = "Modifier le film";

        document.getElementById("new-title").value = movie.title || "";
        document.getElementById("new-desc").value = movie.description || "";
        document.getElementById("new-duration").value = movie.duration || "";
        document.getElementById("new-director").value = movie.director || "";
        document.getElementById("new-release_year").value = movie.release_year || "";
        document.getElementById("new-genre").value = movie.genre || "";
        document.getElementById("new-poster").value = movie.poster || "";

        const form = document.getElementById("add-movie-form");
        form.dataset.editId = movie.id;

        form.onsubmit = function (e) {
            e.preventDefault();
            const updatedMovie = {
                id: form.dataset.editId,
                title: document.getElementById("new-title").value,
                description: document.getElementById("new-desc").value,
                duration: Number(document.getElementById("new-duration").value),
                director: document.getElementById("new-director").value,
                release_year: document.getElementById("new-release_year").value,
                genre: document.getElementById("new-genre").value,
                poster: document.getElementById("new-poster").value
            };
            updateMovie(updatedMovie);
        };
        document.getElementById("cancel-modal").onclick = closeMovieModal;
    }


}

async function updateMovie(movie) {
    try {
        await fetch(`${API_URL}=update_movie`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(movie) 
        });
        loadMovies();       
        closeMovieModal();  
    } catch (error) {
        alert("Impossible de modifier le film : " + (movie?.title || ""));
    }
}



async function deleteMovie(id, movieTitle) {
    const confirmation = confirm(`Voulez-vous vraiment supprimer le film "${movieTitle}" ?`);

    if (confirmation) {
        const response = await fetch(`${API_URL}=delete_movie&id=${id}`, {
            method: "DELETE"
        })
        const data = await response.json();

        if (data.success) {
            loadMovies();
            alert(`Le film "${movieTitle}" a été supprimé avec succès`);
        } else {
            alert(`Impossible de supprimer le film "${movieTitle}", Il est peut être programmé pour une séance`);
        }
    }
}

function closeViewModal() {
    document.getElementById('view-modal').classList.add('hidden');
}

function viewMovie(id) {
    const movie = allMovies.find(m => m.id == id);
    if (!movie) return;

    document.getElementById('modal-title').textContent = movie.title;
    document.getElementById('modal-director').textContent = movie.director || 'Non renseigné';
    document.getElementById('modal-year').textContent = movie.release_year || 'N/A';
    document.getElementById('modal-duration').textContent = movie.duration + ' min';
    document.getElementById('modal-description').textContent = movie.description || 'Aucune description disponible.';

    const posterContainer = document.getElementById('modal-poster-container');
    if (movie.poster && movie.poster.trim() !== "") {
        posterContainer.innerHTML = `<img src="${movie.poster}" class="w-full h-full object-cover" alt="Poster">`;
    } else {
        posterContainer.innerHTML = `<div class="text-center p-4"><span class="text-4xl">🎬</span><p class="text-[10px] text-slate-400 mt-2">Aucun Poster</p></div>`;
    }

    document.getElementById('view-modal').classList.remove('hidden');
}

function closeMovieModal() {
    const modal = document.getElementById("movie-modal");
    if (modal) modal.remove();
}

const movieModalHTML = `
            <div id="movie-modal" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                <div class="bg-white p-4 rounded-lg shadow-2xl w-full max-w-xl mx-4">
                    <h2 class="text-2xl font-bold mb-6 text-slate-800">Nouveau Film</h2>

                    <form id="add-movie-form" class="space-y-4">
                        <input type="text" id="new-title" placeholder="Titre" class="w-full p-3 border rounded-lg" required>

                        <div class="grid grid-cols-2 gap-4">
                            <input type="number" id="new-duration" placeholder="Durée (min)" class="p-3 border rounded-lg" required>
                            <input type="text" id="new-director" placeholder="Réalisateur" class="p-3 border rounded-lg" required>
                        </div>

                        <div class="grid grid-cols-2 gap-4">
                            <input type="number" id="new-release_year" placeholder="Année" class="p-3 border rounded-lg bg-gray-50 focus:ring-2 focus:ring-blue-500 outline-none" required>
                            <input type="text" id="new-genre" placeholder="Genre" class="p-3 border rounded-lg bg-gray-50 focus:ring-2 focus:ring-blue-500 outline-none" required>
                        </div>


                        <input type="text" id="new-poster" placeholder="URL de l'affiche" class="w-full p-3 border rounded-lg">

                        <textarea id="new-desc" placeholder="Description" class="w-full p-3 border rounded-lg h-24" required></textarea>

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





