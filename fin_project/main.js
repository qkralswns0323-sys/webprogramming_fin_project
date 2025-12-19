// Sample movies data
const MOVIES = [
    { id: 1, title: '어벤져스', emoji: '🦸' },
    { id: 2, title: '겨울왕국', emoji: '❄️' },
    { id: 3, title: '라이온킹', emoji: '🦁' },
    { id: 4, title: '주토피아', emoji: '🐰' },
    { id: 5, title: '코코', emoji: '💀' },
    { id: 6, title: '인사이드 아웃', emoji: '😊' }
];

// Application state
const appState = {
    selectedMovie: null,
    selectedPeople: 1,
    selectedSeats: new Set(),
    currentScreen: 'movie',
    reservedSeats: {} // { movieId: ['1-01', '1-02', ...] }
};

// DOM Elements Cache
const elements = {
    homeBtn: null,
    movieScreen: null,
    bookingScreen: null,
    movieGrid: null,
    seatGrid: null,
    selectedMovieTitle: null,
    peopleMinus: null,
    peoplePlus: null,
    peopleCount: null,
    selectedSeatsCount: null,
    selectedSeatsList: null,
    requiredCount: null,
    confirmBtn: null,
    completeMessage: null
};

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
});

// Initialize application
function initializeApp() {
    // Cache DOM elements
    elements.homeBtn = document.getElementById('homeBtn');
    elements.movieScreen = document.getElementById('movieScreen');
    elements.bookingScreen = document.getElementById('bookingScreen');
    elements.movieGrid = document.getElementById('movieGrid');
    elements.seatGrid = document.getElementById('seatGrid');
    elements.selectedMovieTitle = document.getElementById('selectedMovieTitle');
    elements.peopleMinus = document.getElementById('peopleMinus');
    elements.peoplePlus = document.getElementById('peoplePlus');
    elements.peopleCount = document.getElementById('peopleCount');
    elements.selectedSeatsCount = document.getElementById('selectedSeatsCount');
    elements.selectedSeatsList = document.getElementById('selectedSeatsList');
    elements.requiredCount = document.getElementById('requiredCount');
    elements.confirmBtn = document.getElementById('confirmBtn');
    elements.completeMessage = document.getElementById('completeMessage');

    // Load reserved seats from localStorage
    loadReservedSeats();

    // Render initial movie grid
    renderMovieGrid();

    // Attach event listeners
    attachEventListeners();
}

// Render movie selection grid
function renderMovieGrid() {
    elements.movieGrid.innerHTML = '';

    MOVIES.forEach(movie => {
        const movieCard = document.createElement('div');
        movieCard.className = 'movie-card';
        movieCard.innerHTML = `
            <div class="movie-poster">${movie.emoji}</div>
            <div class="movie-title">${movie.title}</div>
        `;

        movieCard.addEventListener('click', () => selectMovie(movie));
        elements.movieGrid.appendChild(movieCard);
    });
}

// Select a movie and go to booking screen
function selectMovie(movie) {
    appState.selectedMovie = movie;
    appState.selectedPeople = 1;
    appState.selectedSeats.clear();
    appState.currentScreen = 'booking';

    // Update booking screen title
    elements.selectedMovieTitle.textContent = movie.title;

    // Render seat grid
    renderSeatGrid();

    // Update people count display
    elements.peopleCount.textContent = appState.selectedPeople;
    elements.requiredCount.textContent = appState.selectedPeople;

    // Reset selected seats info
    updateSelectedSeatsInfo();
    updatePeopleButtons();
    updateConfirmButton();

    // Switch to booking screen
    switchScreen('booking');
}

// Load reserved seats from localStorage
function loadReservedSeats() {
    try {
        const saved = localStorage.getItem('movieReservations');
        if (saved) {
            appState.reservedSeats = JSON.parse(saved);
        }
    } catch (e) {
        console.error('Failed to load reserved seats:', e);
        appState.reservedSeats = {};
    }
}

// Save reserved seats to localStorage
function saveReservedSeats() {
    try {
        localStorage.setItem('movieReservations', JSON.stringify(appState.reservedSeats));
    } catch (e) {
        console.error('Failed to save reserved seats:', e);
    }
}

// Render seat grid (10x10)
function renderSeatGrid() {
    elements.seatGrid.innerHTML = '';

    const movieId = appState.selectedMovie.id.toString();
    const reservedSeats = appState.reservedSeats[movieId] || [];

    for (let row = 1; row <= 10; row++) {
        for (let col = 1; col <= 10; col++) {
            const seatId = `${row}-${String(col).padStart(2, '0')}`;
            const seat = document.createElement('div');
            seat.className = 'seat';
            seat.textContent = seatId;
            seat.dataset.seatId = seatId;

            // Check if this seat is already reserved
            const isReserved = reservedSeats.includes(seatId);
            if (isReserved) {
                seat.classList.add('reserved');
                seat.style.cursor = 'not-allowed';
            } else if (appState.selectedSeats.has(seatId)) {
                // Check if this seat is currently selected
                seat.classList.add('selected');
            }

            // Only allow clicking non-reserved seats
            if (!isReserved) {
                seat.addEventListener('click', () => toggleSeat(seatId, seat));
            }
            
            elements.seatGrid.appendChild(seat);
        }
    }
}

// Toggle seat selection
function toggleSeat(seatId, element) {
    if (appState.selectedSeats.has(seatId)) {
        appState.selectedSeats.delete(seatId);
        element.classList.remove('selected');
    } else {
        appState.selectedSeats.add(seatId);
        element.classList.add('selected');
    }

    updateSelectedSeatsInfo();
    updatePeopleButtons();
    updateConfirmButton();
}

// Update selected seats information display
function updateSelectedSeatsInfo() {
    const count = appState.selectedSeats.size;
    elements.selectedSeatsCount.textContent = count;
    elements.requiredCount.textContent = appState.selectedPeople;

    if (count > 0) {
        const seatsList = Array.from(appState.selectedSeats).sort().join(', ');
        elements.selectedSeatsList.textContent = seatsList;
    } else {
        elements.selectedSeatsList.textContent = '';
    }
}

// Update people control buttons state
function updatePeopleButtons() {
    const hasSeatsSelected = appState.selectedSeats.size > 0;

    // Disable people controls if seats are selected
    elements.peopleMinus.disabled = hasSeatsSelected || appState.selectedPeople <= 1;
    elements.peoplePlus.disabled = hasSeatsSelected || appState.selectedPeople >= 9;
}

// Update confirm button state
function updateConfirmButton() {
    const seatsSelected = appState.selectedSeats.size;
    const peopleCount = appState.selectedPeople;
    
    // Disable if no seats selected OR if seat count doesn't match people count
    elements.confirmBtn.disabled = seatsSelected === 0 || seatsSelected !== peopleCount;
}

// Increase people count
function increasePeople() {
    if (appState.selectedPeople < 9 && appState.selectedSeats.size === 0) {
        appState.selectedPeople++;
        elements.peopleCount.textContent = appState.selectedPeople;
        updatePeopleButtons();
        updateConfirmButton();
    }
}

// Decrease people count
function decreasePeople() {
    if (appState.selectedPeople > 1 && appState.selectedSeats.size === 0) {
        appState.selectedPeople--;
        elements.peopleCount.textContent = appState.selectedPeople;
        updatePeopleButtons();
        updateConfirmButton();
    }
}

// Confirm booking
function confirmBooking() {
    // Save reserved seats to localStorage
    const movieId = appState.selectedMovie.id.toString();
    if (!appState.reservedSeats[movieId]) {
        appState.reservedSeats[movieId] = [];
    }
    
    // Add selected seats to reserved seats
    const selectedSeatsArray = Array.from(appState.selectedSeats);
    appState.reservedSeats[movieId] = [
        ...new Set([...appState.reservedSeats[movieId], ...selectedSeatsArray])
    ];
    
    // Save to localStorage
    saveReservedSeats();

    // Show complete message
    elements.completeMessage.classList.remove('hidden');

    // Auto-return to movie screen after 2 seconds
    setTimeout(() => {
        goToMovieScreen();
    }, 2000);
}

// Go back to movie selection screen
function goToMovieScreen() {
    elements.completeMessage.classList.add('hidden');

    // Reset state
    appState.selectedMovie = null;
    appState.selectedPeople = 1;
    appState.selectedSeats.clear();
    appState.currentScreen = 'movie';

    // Switch screen
    switchScreen('movie');
}

// Switch between screens
function switchScreen(screenName) {
    if (screenName === 'movie') {
        elements.movieScreen.classList.add('active');
        elements.movieScreen.classList.remove('hidden');
        elements.bookingScreen.classList.remove('active');
        elements.bookingScreen.classList.add('hidden');
    } else if (screenName === 'booking') {
        elements.movieScreen.classList.remove('active');
        elements.movieScreen.classList.add('hidden');
        elements.bookingScreen.classList.add('active');
        elements.bookingScreen.classList.remove('hidden');
    }
}

// Attach event listeners
function attachEventListeners() {
    // Home button - go back to movie selection
    elements.homeBtn.addEventListener('click', goToMovieScreen);

    // People control buttons
    elements.peopleMinus.addEventListener('click', decreasePeople);
    elements.peoplePlus.addEventListener('click', increasePeople);

    // Confirm button
    elements.confirmBtn.addEventListener('click', confirmBooking);
}
