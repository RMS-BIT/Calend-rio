const monthYear = document.getElementById("monthYear");
const daysOfWeek = document.getElementById("daysOfWeek");
const days = document.getElementById("days");
const prev = document.getElementById("prev");
const next = document.getElementById("next");

let currentDate = new Date();

function renderCalendar() {
    currentDate.setDate(1);

    const monthNames = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];
    const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
    
    monthYear.innerText = `${monthNames[currentDate.getMonth()]} ${currentDate.getFullYear()}`;
    days.innerHTML = "";
    
    // Renderiza dias da semana
    const weekDays = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sab"];
    daysOfWeek.innerHTML = weekDays.map(day => `<div>${day}</div>`).join("");

    // Adiciona espaços para o primeiro dia do mês
    const firstDayIndex = currentDate.getDay();
    for (let i = 0; i < firstDayIndex; i++) {
        days.innerHTML += `<div></div>`; 
    }
    
    // Adiciona dias do mês
    for (let day = 1; day <= daysInMonth; day++) {
        days.innerHTML += `<div class="day">${day}</div>`;
    }

    document.querySelectorAll('.day').forEach(dayEl => {
        dayEl.addEventListener('click', () => alert(`Você clicou no dia ${dayEl.innerText}`));
    });
}

prev.addEventListener('click', () => {
    currentDate.setMonth(currentDate.getMonth() - 1);
    renderCalendar();
});

next.addEventListener('click', () => {
    currentDate.setMonth(currentDate.getMonth() + 1);
    renderCalendar();
});

renderCalendar();
