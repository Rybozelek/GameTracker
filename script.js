class Game {
    constructor(id, title, status, rating, cover) {
        this.id = id;
        this.title = title;
        this.status = status;
        this.rating = rating || 0;
        this.cover = cover || "https://via.placeholder.com/150x200?text=No+Cover";
    }
}

const gameForm = document.getElementById('game-form');
const gamesUl = document.querySelector('#games-list');
const avgDisplay = document.getElementById('avg-rating');

let myGames = [];

window.onload = () => {
    const data = localStorage.getItem('myGamesDataFinal');
    if (data) {
        myGames = JSON.parse(data);
        renderGames();
    }
};

gameForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const title = document.getElementById('game-title').value;
    const status = document.getElementById('game-status').value;
    const rating = document.getElementById('game-rating').value;
    const coverUrl = document.getElementById('game-cover-url').value;

    const newGame = new Game(Date.now(), title, status, rating, coverUrl);

    myGames.push(newGame);
    saveAndRefresh();
    gameForm.reset();
});

function renderGames(filter = 'Wszystkie') {
    gamesUl.innerHTML = '';

    myGames.forEach(game => {
        if (filter !== 'Wszystkie' && game.status !== filter) return;

        const li = document.createElement('li');
        li.className = 'game-card';
        
        if(game.status === 'Porzucono') li.style.borderLeftColor = '#95a5a6';
        if(game.status === 'Gram') li.style.borderLeftColor = '#f1c40f';
        if(game.status === 'W kolejce') li.style.borderLeftColor = '#3498db';

        li.innerHTML = `
            <img src="${game.cover}" alt="Okładka" class="game-cover" onerror="this.src='https://via.placeholder.com/150x200?text=Błąd+linku'">
            <div class="game-info" id="info-${game.id}">
                <h3>${game.title}</h3>
                <span>Status: <strong>${game.status}</strong> | Ocena: <strong>${game.rating}/10</strong></span>
            </div>
            <div class="game-actions" id="actions-${game.id}">
                <button class="edit-btn" onclick="prepareEdit(${game.id})">Edytuj</button>
                <button class="delete-btn" onclick="deleteGame(${game.id})">Usuń</button>
            </div>
        `;
        gamesUl.appendChild(li);
    });

    calculateAverage();
}

function prepareEdit(id) {
    const game = myGames.find(g => g.id === id);
    const infoDiv = document.getElementById(`info-${id}`);
    const actionsDiv = document.getElementById(`actions-${id}`);

    infoDiv.innerHTML = `
        <div style="display:flex; flex-direction:column; gap:8px; margin: 10px 0;">
            <input type="text" id="edit-title-${id}" value="${game.title}">
            <select id="edit-status-${id}">
                <option value="W kolejce" ${game.status === 'W kolejce' ? 'selected' : ''}>W kolejce</option>
                <option value="Gram" ${game.status === 'Gram' ? 'selected' : ''}>Gram teraz</option>
                <option value="Ukończona" ${game.status === 'Ukończona' ? 'selected' : ''}>Ukończona</option>
                <option value="Porzucono" ${game.status === 'Porzucono' ? 'selected' : ''}>Porzucono</option>
            </select>
            <input type="number" id="edit-rating-${id}" value="${game.rating}" min="0" max="10">
            <input type="text" id="edit-cover-${id}" value="${game.cover}" placeholder="Nowy link do okładki">
        </div>
    `;

    actionsDiv.innerHTML = `
        <button class="save-btn" onclick="saveEdit(${id})">Zapisz</button>
        <button onclick="renderGames()" style="background:#7f8c8d;">Anuluj</button>
    `;
}

function saveEdit(id) {
    const index = myGames.findIndex(g => g.id === id);
    myGames[index].title = document.getElementById(`edit-title-${id}`).value;
    myGames[index].status = document.getElementById(`edit-status-${id}`).value;
    myGames[index].rating = document.getElementById(`edit-rating-${id}`).value;
    myGames[index].cover = document.getElementById(`edit-cover-${id}`).value;

    saveAndRefresh();
}

function deleteGame(id) {
    if(confirm("Czy na pewno chcesz usunąć tę grę z listy?")) {
        myGames = myGames.filter(g => g.id !== id);
        saveAndRefresh();
    }
}

function saveAndRefresh() {
    localStorage.setItem('myGamesDataFinal', JSON.stringify(myGames));
    renderGames();
}

function calculateAverage() {
    const rated = myGames.filter(g => g.rating > 0 && g.status !== 'Porzucono');
    const avg = rated.length ? rated.reduce((a, b) => a + parseFloat(b.rating), 0) / rated.length : 0;
    avgDisplay.textContent = avg.toFixed(1);
}

function filterGames(status) {
    renderGames(status);
}