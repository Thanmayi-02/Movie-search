// API Configuration - TMDb API (The Movie Database)
// Free API with better data and images
const API_KEY = 'api_key=1cf50e6248dc270629e802686245c2c8';
const BASE_URL = 'https://api.themoviedb.org/3';
const IMG_URL = 'https://image.tmdb.org/t/p/w500';
const SEARCH_URL = BASE_URL + '/search/movie?' + API_KEY;
const POPULAR_URL = BASE_URL + '/movie/popular?' + API_KEY;

// DOM Elements
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const yearFilter = document.getElementById('yearFilter');
const typeFilter = document.getElementById('typeFilter');
const moviesGrid = document.getElementById('moviesGrid');
const loading = document.getElementById('loading');
const error = document.getElementById('error');
const noResults = document.getElementById('noResults');
const modal = document.getElementById('modal');
const closeModal = document.getElementById('closeModal');
const modalBody = document.getElementById('modalBody');
const themeToggle = document.getElementById('themeToggle');

// State
let searchTimeout;
let favorites = JSON.parse(localStorage.getItem('favorites')) || [];

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    setupEventListeners();
    loadTheme();
    getPopularMovies(); // Load popular movies on page load
});

// Get Popular Movies (Default Display)
async function getPopularMovies() {
    loading.classList.add('show');
    
    try {
        const response = await fetch(POPULAR_URL);
        const data = await response.json();
        displayMovies(data.results);
    } catch (err) {
        showError('Failed to load movies');
    } finally {
        loading.classList.remove('show');
    }
}

// Event Listeners
function setupEventListeners() {
    searchBtn.addEventListener('click', handleSearch);
    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleSearch();
    });
    
    // Debounced search on input
    searchInput.addEventListener('input', () => {
        clearTimeout(searchTimeout);
        const query = searchInput.value.trim();
        
        if (query.length === 0) {
            getPopularMovies(); // Show popular movies when search is cleared
            return;
        }
        
        if (query.length > 2) {
            searchTimeout = setTimeout(handleSearch, 500);
        }
    });
    
    yearFilter.addEventListener('change', () => {
        if (searchInput.value.trim()) {
            handleSearch();
        } else {
            getPopularMovies();
        }
    });
    
    typeFilter.addEventListener('change', () => {
        if (searchInput.value.trim()) {
            handleSearch();
        } else {
            getPopularMovies();
        }
    });
    
    closeModal.addEventListener('click', () => modal.classList.remove('show'));
    modal.addEventListener('click', (e) => {
        if (e.target === modal) modal.classList.remove('show');
    });
    
    themeToggle.addEventListener('click', toggleTheme);
}

// Search Handler
async function handleSearch() {
    const query = searchInput.value.trim();
    
    if (!query) {
        getPopularMovies(); // Show popular movies if search is empty
        return;
    }
    
    hideAll();
    loading.classList.add('show');
    
    try {
        const response = await fetch(SEARCH_URL + '&query=' + encodeURIComponent(query));
        const data = await response.json();
        displayMovies(data.results);
    } catch (err) {
        showError('Failed to fetch movies. Please try again.');
    } finally {
        loading.classList.remove('show');
    }
}

// Display Movies
function displayMovies(movies) {
    hideAll();
    
    if (!movies || movies.length === 0) {
        noResults.classList.add('show');
        return;
    }
    
    // Apply filters
    let filtered = movies;
    const year = yearFilter.value;
    const type = typeFilter.value;
    
    if (year) {
        filtered = filtered.filter(m => m.release_date && m.release_date.startsWith(year));
    }
    
    if (filtered.length === 0) {
        noResults.classList.add('show');
        return;
    }
    
    moviesGrid.innerHTML = filtered.map(movie => createMovieCard(movie)).join('');
    
    // Add click listeners
    document.querySelectorAll('.movie-card').forEach(card => {
        card.addEventListener('click', () => showMovieDetails(card.dataset.id));
    });
}

// Create Movie Card
function createMovieCard(movie) {
    const poster = movie.poster_path ? IMG_URL + movie.poster_path : 'https://via.placeholder.com/300x450?text=No+Poster';
    const year = movie.release_date ? movie.release_date.split('-')[0] : 'N/A';
    const rating = movie.vote_average ? movie.vote_average.toFixed(1) : 'N/A';
    
    return `
        <div class="movie-card" data-id="${movie.id}">
            <img src="${poster}" alt="${movie.title}" class="movie-poster" loading="lazy">
            <div class="movie-info">
                <h3 class="movie-title">${movie.title}</h3>
                <div class="movie-meta">
                    <span class="movie-year">📅 ${year}</span>
                    <span class="movie-rating">⭐ ${rating}</span>
                </div>
            </div>
        </div>
    `;
}

// Show Movie Details Modal
async function showMovieDetails(movieId) {
    modal.classList.add('show');
    modalBody.innerHTML = '<div class="loading show"><div class="spinner"></div></div>';
    
    try {
        const response = await fetch(`${BASE_URL}/movie/${movieId}?${API_KEY}`);
        const movie = await response.json();
        displayMovieDetails(movie);
    } catch (err) {
        modalBody.innerHTML = '<p style="padding: 30px; text-align: center;">Failed to load movie details.</p>';
    }
}

// Display Movie Details
function displayMovieDetails(movie) {
    const poster = movie.poster_path ? IMG_URL + movie.poster_path : 'https://via.placeholder.com/800x400?text=No+Poster';
    const backdrop = movie.backdrop_path ? `https://image.tmdb.org/t/p/original${movie.backdrop_path}` : poster;
    const isFavorite = favorites.includes(movie.id);
    const genres = movie.genres ? movie.genres.map(g => g.name).join(', ') : 'N/A';
    const year = movie.release_date ? movie.release_date.split('-')[0] : 'N/A';
    const runtime = movie.runtime ? `${movie.runtime} min` : 'N/A';
    
    modalBody.innerHTML = `
        <div class="modal-header" style="background-image: url('${backdrop}')"></div>
        <div class="modal-details">
            <h2 class="modal-title">${movie.title}</h2>
            
            <div class="modal-meta">
                <div class="meta-item">
                    <span>⭐</span>
                    <strong>${movie.vote_average ? movie.vote_average.toFixed(1) : 'N/A'}/10</strong>
                </div>
                <div class="meta-item">
                    <span>📅</span>
                    <span>${year}</span>
                </div>
                <div class="meta-item">
                    <span>⏱️</span>
                    <span>${runtime}</span>
                </div>
                <div class="meta-item">
                    <span>🎭</span>
                    <span>${genres}</span>
                </div>
            </div>
            
            <div class="modal-plot">
                <strong>Overview:</strong><br>
                ${movie.overview || 'No overview available.'}
            </div>
            
            <div class="modal-info-grid">
                <div class="info-item">
                    <div class="info-label">Release Date</div>
                    <div class="info-value">${movie.release_date || 'N/A'}</div>
                </div>
                <div class="info-item">
                    <div class="info-label">Original Language</div>
                    <div class="info-value">${movie.original_language ? movie.original_language.toUpperCase() : 'N/A'}</div>
                </div>
                <div class="info-item">
                    <div class="info-label">Budget</div>
                    <div class="info-value">$${movie.budget ? movie.budget.toLocaleString() : 'N/A'}</div>
                </div>
                <div class="info-item">
                    <div class="info-label">Revenue</div>
                    <div class="info-value">$${movie.revenue ? movie.revenue.toLocaleString() : 'N/A'}</div>
                </div>
                <div class="info-item">
                    <div class="info-label">Status</div>
                    <div class="info-value">${movie.status || 'N/A'}</div>
                </div>
                <div class="info-item">
                    <div class="info-label">Popularity</div>
                    <div class="info-value">${movie.popularity ? movie.popularity.toFixed(0) : 'N/A'}</div>
                </div>
            </div>
            
            <button onclick="toggleFavorite(${movie.id})" 
                    style="margin-top: 20px; padding: 12px 30px; background: ${isFavorite ? '#e74c3c' : '#3498db'}; 
                           color: white; border: none; border-radius: 25px; cursor: pointer; font-size: 1rem;">
                ${isFavorite ? '❤️ Remove from Favorites' : '🤍 Add to Favorites'}
            </button>
        </div>
    `;
}

// Toggle Favorite
function toggleFavorite(movieId) {
    if (favorites.includes(movieId)) {
        favorites = favorites.filter(id => id !== movieId);
    } else {
        favorites.push(movieId);
    }
    
    localStorage.setItem('favorites', JSON.stringify(favorites));
    showMovieDetails(movieId); // Refresh modal
}

// Theme Toggle
function toggleTheme() {
    document.body.classList.toggle('dark-mode');
    const isDark = document.body.classList.contains('dark-mode');
    themeToggle.textContent = isDark ? '☀️' : '🌙';
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
}

function loadTheme() {
    const theme = localStorage.getItem('theme');
    if (theme === 'dark') {
        document.body.classList.add('dark-mode');
        themeToggle.textContent = '☀️';
    }
}

// Utility Functions
function hideAll() {
    loading.classList.remove('show');
    error.classList.remove('show');
    noResults.classList.remove('show');
    moviesGrid.innerHTML = '';
}

function showError(message) {
    hideAll();
    error.textContent = message;
    error.classList.add('show');
}