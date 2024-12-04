// loading JSON file
document.addEventListener('DOMContentLoaded', () => {
    try {
        fetch('/static/staff_list.json')
            .then(response => {
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                return response.json();
            })
            .then(data => {
                console.log('Loaded', data);
                CompanyInfoGridCreate(data.staff);
            })
            .catch(error => {
                console.error('Error loading JSON:', error);
                document.getElementById('staffGrid').innerHTML =
                    '<div class="col-12 text-center text-danger">Error loading staff information</div>';
            });
    } catch (error) {
        console.error('Error in fetch:', error);
    }
});

function CompanyInfoGridCreate(staffList) {
    const staffGrid = document.getElementById('staffGrid');

    // Clear existing content
    staffGrid.innerHTML = '';

    // Create staff cards
    staffList.forEach(staff => {
        const staffCard = document.createElement('div');
        staffCard.className = 'col';

        staffCard.innerHTML = `
            <div class="card h-100" id="cardContainer">
                <img src="${staff.image}" 
                     class="card-img-top mx-auto d-block mt-3" 
                     alt="${staff.name}"
                     style="width: 150px; height: 150px; object-fit: cover;">
                <div class="card-body">
                    <h5 class="card-title">${staff.name}</h5>
                    <h6 class="card-subtitle mb-2 text-muted">${staff.position}</h6>
                    <p class="card-text">${staff.bio}</p>
                </div>
            </div>
        `;

        staffGrid.appendChild(staffCard);
    });

    // If no staff members found
    if (staffList.length === 0) {
        staffGrid.innerHTML = '<div class="col-12 text-center">No staff members found</div>';
    }
}