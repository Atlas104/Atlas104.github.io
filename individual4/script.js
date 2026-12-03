/* ========================================
   DIGITAL TRAILS
   Main JavaScript File
======================================== */


/* Wait for the webpage to finish loading */

document.addEventListener("DOMContentLoaded", function () {


    /* ========================================
       1. LOCAL STORAGE HELPERS
    ======================================== */

    function readStorage(key, fallback) {

        try {

            const value = localStorage.getItem(key);

            return value === null ? fallback : value;

        } catch (error) {

            return fallback;

        }

    }


    function saveStorage(key, value) {

        try {

            localStorage.setItem(key, value);

        } catch (error) {

            // The website still works if storage is unavailable.

        }

    }


    /* ========================================
       2. MOBILE NAVIGATION
    ======================================== */

    const menuButton = document.querySelector(".menu-toggle");

    const navLinks = document.querySelector(".nav-links");


    if (menuButton && navLinks) {

        menuButton.addEventListener("click", function () {

            const isOpen = navLinks.classList.toggle("open");

            menuButton.setAttribute("aria-expanded", isOpen);

            if (isOpen) {

                menuButton.innerHTML = "&#10005;";

            } else {

                menuButton.innerHTML = "&#9776;";

            }

        });


        // Close the menu after a navigation link is selected.

        const links = navLinks.querySelectorAll("a");

        links.forEach(function (link) {

            link.addEventListener("click", function () {

                navLinks.classList.remove("open");

                menuButton.setAttribute("aria-expanded", "false");

                menuButton.innerHTML = "&#9776;";

            });

        });


        // Close the menu when the Escape key is pressed.

        document.addEventListener("keydown", function (event) {

            if (event.key === "Escape" &&
                navLinks.classList.contains("open")) {

                navLinks.classList.remove("open");

                menuButton.setAttribute("aria-expanded", "false");

                menuButton.innerHTML = "&#9776;";

                menuButton.focus();

            }

        });

    }


    /* Mark the current page for screen readers. */

    const currentPage = document.querySelector(".nav-links .active");

    if (currentPage) {

        currentPage.setAttribute("aria-current", "page");

    }


    /* ========================================
       3. LIGHT AND DARK MODE
    ======================================== */

    const themeButton = document.querySelector(".theme-toggle");


    function updateThemeButton() {

        if (!themeButton) {

            return;

        }

        const darkMode = document.body.classList.contains("dark-mode");

        if (darkMode) {

            themeButton.textContent = "Light Mode";

        } else {

            themeButton.textContent = "Dark Mode";

        }

        themeButton.setAttribute("aria-pressed", darkMode);

    }


    // Load the previously saved theme.

    const savedTheme = readStorage("digitalTrailsTheme", "light");

    if (savedTheme === "dark") {

        document.body.classList.add("dark-mode");

    }

    updateThemeButton();


    // Change the theme when the button is clicked.

    if (themeButton) {

        themeButton.addEventListener("click", function () {

            document.body.classList.toggle("dark-mode");

            if (document.body.classList.contains("dark-mode")) {

                saveStorage("digitalTrailsTheme", "dark");

            } else {

                saveStorage("digitalTrailsTheme", "light");

            }

            updateThemeButton();

        });

    }


    /* ========================================
       4. TRAIL SEARCH AND FILTERS
    ======================================== */

    const searchInput = document.getElementById("trail-search");

    const filterButtons = document.querySelectorAll(".filter-btn");

    const trailCards = document.querySelectorAll(".trail-card");

    const trailCount = document.getElementById("trail-count");

    const noResults = document.getElementById("no-results");

    let currentFilter = "all";


    function filterTrails() {

        if (!searchInput) {

            return;

        }

        const searchText = searchInput.value.toLowerCase().trim();

        let visibleTrails = 0;


        trailCards.forEach(function (card) {

            const difficulty = card.dataset.level;

            const cardText = card.textContent.toLowerCase();

            const matchesDifficulty =
                currentFilter === "all" ||
                difficulty === currentFilter;

            const matchesSearch = cardText.includes(searchText);


            if (matchesDifficulty && matchesSearch) {

                card.hidden = false;

                visibleTrails++;

            } else {

                card.hidden = true;

            }

        });


        // Update the number of displayed trails.

        if (trailCount) {

            const trailWord = visibleTrails === 1 ? "trail" : "trails";

            trailCount.textContent =
                "Showing " + visibleTrails + " " + trailWord;

        }


        // Display a message if no trails match.

        if (noResults) {

            noResults.hidden = visibleTrails !== 0;

        }

    }


    // Filter trails as the user types.

    if (searchInput) {

        searchInput.addEventListener("input", filterTrails);

    }


    // Filter trails when a difficulty button is selected.

    filterButtons.forEach(function (button) {

        button.addEventListener("click", function () {

            filterButtons.forEach(function (otherButton) {

                otherButton.classList.remove("selected");

                otherButton.setAttribute("aria-pressed", "false");

            });

            button.classList.add("selected");

            button.setAttribute("aria-pressed", "true");

            currentFilter = button.dataset.filter;

            filterTrails();

        });

    });


    /* ========================================
       5. PACKING CHECKLIST
    ======================================== */

    const gearChecks = document.querySelectorAll(".gear-check");

    const packingProgress = document.getElementById("packing-progress");

    const packingPercent = document.getElementById("packing-percent");

    const packingStatus = document.getElementById("packing-status");

    const packingMessage = document.getElementById("packing-message");

    const resetButton = document.getElementById("reset-checklist");


    function updatePackingProgress() {

        if (gearChecks.length === 0) {

            return;

        }

        const packedItems = [];

        gearChecks.forEach(function (checkbox) {

            if (checkbox.checked) {

                packedItems.push(checkbox.value);

            }

        });


        const totalItems = gearChecks.length;

        const completedItems = packedItems.length;

        const percent = Math.round(
            completedItems / totalItems * 100
        );


        // Update the progress bar.

        packingProgress.max = totalItems;

        packingProgress.value = completedItems;

        packingPercent.textContent = percent + "%";

        packingStatus.textContent =
            completedItems + " of " + totalItems + " items packed";


        // Display a message based on the user's progress.

        if (completedItems === totalItems) {

            packingMessage.textContent =
                "Checklist complete! Review any additional gear " +
                "needed for your specific route.";

        } else if (completedItems >= totalItems / 2) {

            packingMessage.textContent =
                "Great progress! Keep preparing your equipment.";

        } else if (completedItems > 0) {

            packingMessage.textContent =
                "You are off to a good start.";

        } else {

            packingMessage.textContent =
                "Start checking off your equipment.";

        }


        // Save the completed checklist.

        saveStorage(
            "digitalTrailsPacking",
            JSON.stringify(packedItems)
        );

    }


    // Restore previously saved checklist items.

    if (gearChecks.length > 0) {

        let savedItems = [];

        try {

            const storedItems = JSON.parse(
                readStorage("digitalTrailsPacking", "[]")
            );

            if (Array.isArray(storedItems)) {

                savedItems = storedItems;

            }

        } catch (error) {

            savedItems = [];

        }


        gearChecks.forEach(function (checkbox) {

            checkbox.checked = savedItems.includes(checkbox.value);

            checkbox.addEventListener(
                "change",
                updatePackingProgress
            );

        });

        updatePackingProgress();

    }


    // Reset the entire packing checklist.

    if (resetButton) {

        resetButton.addEventListener("click", function () {

            gearChecks.forEach(function (checkbox) {

                checkbox.checked = false;

            });

            updatePackingProgress();

        });

    }


    /* ========================================
       6. CONTACT FORM CHARACTER COUNTER
    ======================================== */

    const messageInput = document.getElementById("message");

    const characterCount = document.getElementById("character-count");


    function updateCharacterCount() {

        if (messageInput && characterCount) {

            characterCount.textContent =
                messageInput.value.length + " / 500 characters";

        }

    }


    if (messageInput) {

        messageInput.addEventListener(
            "input",
            updateCharacterCount
        );

        updateCharacterCount();

    }


    /* ========================================
       7. CONTACT FORM SUBMISSION
    ======================================== */

    const contactForm = document.getElementById("contact-form");

    const formResponse = document.getElementById("form-response");


    if (contactForm && formResponse) {

        contactForm.addEventListener("submit", function (event) {

            // Prevent the browser from refreshing the webpage.

            event.preventDefault();


            const firstName =
                document.getElementById("first-name").value.trim();

            const lastName =
                document.getElementById("last-name").value.trim();

            const message =
                document.getElementById("message").value.trim();


            // Prevent empty spaces from counting as valid input.

            if (!firstName || !lastName || !message) {

                formResponse.classList.remove("alert-success");

                formResponse.classList.add("alert-danger");

                formResponse.textContent =
                    "Please enter your name and a valid message.";

                formResponse.hidden = false;

                return;

            }


            // Display a personalized confirmation message.

            formResponse.classList.remove("alert-danger");

            formResponse.classList.add("alert-success");

            formResponse.textContent =
                "Thank you, " + firstName + "! " +
                "Your demonstration form was submitted successfully. " +
                "No email was sent.";


            formResponse.hidden = false;


            // Clear the form and reset the character counter.

            contactForm.reset();

            updateCharacterCount();

            formResponse.scrollIntoView({
                block: "nearest"
            });

        });

    }

});