
const moviesContainer = document.getElementById("movies");
const searchInput = document.getElementById("searchInput");
const searchButton = document.getElementById("searchButton");
const statusText = document.getElementById("status");
const sectionTitle = document.getElementById("sectionTitle");

// Функція створення картки
function createMovieCard(show) {
    const card = document.createElement("div");
    card.className = "movie-card";

    const link = document.createElement("a");
    link.className = "movie-link";
    link.href = show.url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";

    // Постер
    if (show.image && show.image.medium) {
        const image = document.createElement("img");

        image.src = show.image.medium;
        image.alt = show.name;
        image.loading = "lazy";

        image.onerror = function() {
            const placeholder = document.createElement("div");
            placeholder.className = "no-poster";
            placeholder.textContent = "Немає постера";
            image.replaceWith(placeholder);
        };

        link.appendChild(image);
    } else {
        const placeholder = document.createElement("div");
        placeholder.className = "no-poster";
        placeholder.textContent = "Немає постера";
        link.appendChild(placeholder);
    }

    // Інформація
    const info = document.createElement("div");
    info.className = "movie-info";

    const title = document.createElement("h3");
    title.textContent = show.name;

    const details = document.createElement("div");
    details.className = "movie-details";

    const year = document.createElement("span");

    if (show.premiered) {
        year.textContent = show.premiered.substring(0, 4);
    } else {
        year.textContent = "Рік невідомий";
    }

    const rating = document.createElement("span");
    rating.className = "rating";

    if (show.rating && show.rating.average) {
        rating.textContent = show.rating.average + " / 10";
    } else {
        rating.textContent = "Без рейтингу";
    }

    details.appendChild(year);
    details.appendChild(rating);

    info.appendChild(title);
    info.appendChild(details);

    link.appendChild(info);
    card.appendChild(link);

    return card;
}


// Функція показу фільмів
function displayMovies(shows) {
    moviesContainer.innerHTML = "";

    if (!shows || shows.length === 0) {
        statusText.textContent = "Нічого не знайдено!";
        return;
    }

    statusText.textContent = "Знайдено: " + shows.length;

    shows.forEach(function(show) {
        const card = createMovieCard(show);
        moviesContainer.appendChild(card);
    });
}


// Завантаження початкового списку
async function loadMovies() {
    statusText.textContent = "Завантаження фільмів...";

    try {
        const response = await fetch(
            "https://api.tvmaze.com/shows?page=0"
        );

        if (!response.ok) {
            throw new Error("Помилка завантаження");
        }

        const data = await response.json();

        displayMovies(data.slice(0, 24));

    } catch (error) {
        statusText.textContent =
            "Не вдалося завантажити дані. Перевір інтернет.";
        console.error(error);
    }
}


// Пошук фільмів
async function searchMovies() {
    const query = searchInput.value.trim();

    if (query === "") {
        loadMovies();
        sectionTitle.textContent = "Популярні фільми та серіали";
        return;
    }

    statusText.textContent = "Шукаємо...";
    moviesContainer.innerHTML = "";

    sectionTitle.textContent = "Результати пошуку: " + query;

    try {
        const response = await fetch(
            "https://api.tvmaze.com/search/shows?q=" +
            encodeURIComponent(query)
        );

        if (!response.ok) {
            throw new Error("Помилка пошуку");
        }

        const data = await response.json();

        const shows = data.map(function(item) {
            return item.show;
        });

        displayMovies(shows);

    } catch (error) {
        statusText.textContent =
            "Помилка! Не вдалося виконати пошук.";
        console.error(error);
    }
}


// Кнопка пошуку
searchButton.addEventListener("click", searchMovies);


// Пошук клавішею Enter
searchInput.addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
        searchMovies();
    }
});


// Запуск сайту
loadMovies();
