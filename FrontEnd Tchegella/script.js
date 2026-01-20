// TMDB API კონფიგურაცია
const API_KEY = '0bbf0ec937425a70bccc2d378aa31833'; // ეს წამოღებულია TMDB საიტიდან.
const BASE_URL = 'https://api.themoviedb.org/3';
const IMG_URL = 'https://image.tmdb.org/t/p/w500';

// DOM ელემენტები
const header = document.getElementById('mainHeader');
const burgerBtn = document.getElementById('burgerBtn');
const navLinks = document.getElementById('navLinks');
const searchForm = document.getElementById('searchForm');
const searchInput = document.getElementById('searchInput');
const moviesGrid = document.getElementById('moviesGrid');
const loader = document.getElementById('loader');

// ბურგერ მენიუს ფუნქციონალი
burgerBtn.addEventListener('click', () => {
    burgerBtn.classList.toggle('active');
    navLinks.classList.toggle('open');
});

// მენიუს დახურვა ლინკზე დაჭერისას
navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
        burgerBtn.classList.remove('active');
        navLinks.classList.remove('open');
    });
});

// ჰედერის დაფიქსირება სქროლზე
let lastScroll = 0;

window.addEventListener('scroll', () => {
    const currentScroll = window.pageYOffset;
    
    if (currentScroll > 100) {
        header.classList.add('fixed');
    } else {
        header.classList.remove('fixed');
    }
    
    lastScroll = currentScroll;
});

// ლოადერის ჩვენება/დამალვა
function showLoader() {
    loader.classList.add('show');
}

function hideLoader() {
    loader.classList.remove('show');
}

// ფილმების გამოტანა გვერდზე
function displayMovies(movies) {
    moviesGrid.innerHTML = '';
    
    if (movies.length === 0) {
        moviesGrid.innerHTML = '<p class="msg">ფილმები ვერ მოიძებნა</p>';
        return;
    }
    
    movies.forEach(movie => {
        const card = createMovieCard(movie);
        moviesGrid.appendChild(card);
    });
}

// ფილმის ბარათის შექმნა
function createMovieCard(movie) {
    const card = document.createElement('article');
    card.className = 'film-card';
    
    const posterPath = movie.poster_path 
        ? `${IMG_URL}${movie.poster_path}` 
        : 'https://via.placeholder.com/500x750?text=No+Image';
    
    const year = movie.release_date 
        ? movie.release_date.split('-')[0] 
        : 'N/A';
    
    const rating = movie.vote_average 
        ? movie.vote_average.toFixed(1) 
        : 'N/A';
    
    card.innerHTML = `
        <img src="${posterPath}" alt="${movie.title}" class="film-poster" loading="lazy">
        <div class="film-info">
            <h3 class="film-name" title="${movie.title}">${movie.title}</h3>
            <p class="film-year">${year}</p>
            <span class="film-rating">★ ${rating}</span>
        </div>
    `;
    
    return card;
}

// პოპულარული ფილმების ჩატვირთვა
async function loadPopularMovies() {
    showLoader();
    
    try {
        const response = await fetch(
            `${BASE_URL}/movie/popular?api_key=${API_KEY}&language=ka-GE&page=1`
        );
        
        if (!response.ok) {
            throw new Error('მონაცემები ვერ ჩაიტვირთა');
        }
        
        const data = await response.json();
        displayMovies(data.results);
    } catch (error) {
        console.error('შეცდომა:', error);
        moviesGrid.innerHTML = '<p class="msg">შეცდომა მონაცემების ჩატვირთვისას...</p>';
    } finally {
        hideLoader();
    }
}

// ფილმების ძიება
async function searchMovies(query) {
    if (!query.trim()) {
        loadPopularMovies();
        return;
    }
    
    showLoader();
    
    try {
        const response = await fetch(
            `${BASE_URL}/search/movie?api_key=${API_KEY}&language=ka-GE&query=${encodeURIComponent(query)}&page=1`
        );
        
        if (!response.ok) {
            throw new Error('ძიება ვერ შესრულდა');
        }
        
        const data = await response.json();
        displayMovies(data.results);
        
// სათაურის განახლება
        const filmsTitle = document.querySelector('.films-title');
        filmsTitle.textContent = data.results.length > 0 
            ? `ძიების შედეგები: "${query}"` 
            : 'შედეგები ვერ მოიძებნა';
            
    } catch (error) {
        console.error('შეცდომა:', error);
        moviesGrid.innerHTML = '<p class="msg">შეცდომა ძიებისას</p>';
    } finally {
        hideLoader();
    }
}

// ძიების ფორმის დამუშავება
searchForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const query = searchInput.value;
    searchMovies(query);
    
    // ფილმების სექციაზე გადასვლა
    document.getElementById('movies').scrollIntoView({ behavior: 'smooth' });
});

// საწყისი ჩატვირთვა
document.addEventListener('DOMContentLoaded', () => {
    loadPopularMovies();
});