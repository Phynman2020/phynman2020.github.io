const button = document.querySelector("#theme-toggle");

if (localStorage.getItem("theme") === "dark") {
    document.body.classList.add("dark");
    button.textContent = "Switch to Light Mode";
}

button.addEventListener("click", function () {
    document.body.classList.toggle("dark");

    if (document.body.classList.contains("dark")) {
        button.textContent = "Switch to Light Mode";
        localStorage.setItem("theme", "dark");
    } else {
        button.textContent = "Switch to Dark Mode";
        localStorage.setItem("theme", "light");
    }
});