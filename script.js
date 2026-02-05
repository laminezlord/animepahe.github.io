// Detect touch devices and toggle hover effect on tap
if ('ontouchstart' in window || navigator.maxTouchPoints) {
  const cards = document.querySelectorAll('.card');

  cards.forEach(card => {
    card.addEventListener('click', e => {
      // Remove "hovered" class from other cards
      cards.forEach(c => {
        if (c !== card) c.classList.remove('hovered');
      });
      // Toggle this card's hover state
      card.classList.toggle('hovered');
    });
  });

  // Optional: tap outside to remove hover
  document.addEventListener('click', e => {
    if (!e.target.closest('.card')) {
      cards.forEach(c => c.classList.remove('hovered'));
    }
  });
}

buttons.forEach(btn => {
  btn.addEventListener("click", e => {
    e.preventDefault();
    const action = btn.dataset.action;

    if (action === "first") currentPage = 1;
    if (action === "prev" && currentPage > 1) currentPage--;
    if (action === "next" && currentPage < totalPages) currentPage++;
    if (action === "last") currentPage = totalPages;

    pageDisplay.textContent = currentPage;

    // Disable prev/first when on page 1
    buttons.forEach(b => b.classList.remove("disabled"));
    if (currentPage === 1) {
      buttons.forEach(b => { if(b.dataset.action==="first"||b.dataset.action==="prev") b.classList.add("disabled") });
    }
    // Disable next/last when on last page
    if (currentPage === totalPages) {
      buttons.forEach(b => { if(b.dataset.action==="next"||b.dataset.action==="last") b.classList.add("disabled") });
    }

    console.log("Current page:", currentPage);
  });
});
  let currentPage = 1;
const totalPages = 5; // total number of pages

// Sample page links — change these to your actual HTML pages later
const pages = [
  "page1.html", // page 1
  "page2.html", // page 2
  "page3.html", // page 3
  "page4.html", // page 4
  "page5.html"  // page 5
];

const pageDisplay = document.querySelector(".pagination .page");
const buttons = document.querySelectorAll(".pagination a");

buttons.forEach(btn => {
  btn.addEventListener("click", e => {
    e.preventDefault();
    const action = btn.dataset.action;

    if (action === "first") currentPage = 1;
    if (action === "prev" && currentPage > 1) currentPage--;
    if (action === "next" && currentPage < totalPages) currentPage++;
    if (action === "last") currentPage = totalPages;

    pageDisplay.textContent = currentPage;

    // Navigate to the page
    window.location.href = pages[currentPage - 1];
  });
});
