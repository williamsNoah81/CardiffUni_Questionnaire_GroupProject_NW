/// Should theoretically run JSON File
document.addEventListener("DOMContentLoaded", () => {
    fetch("/static/Homepage.json")
    .then((response) => response.json())
    .then(homepage => {
            for (let i in homepage) {
                websiteOverview(homepage[i]);
            }
        }
    );
})

function websiteOverview(homepage) {
    let sHead = homepage.Heading;
    let sBody = homepage.Body;

    const holdingImage = document.createElement("img")
    holdingImage.setAttribute("src", "/static/img/background2.jpg")
    holdingImage.setAttribute("alt", "Icon")

    const sectionHead = document.createElement("p");
    sectionHead.setAttribute("class", "Section_Heading");
    sectionHead.textContent = sHead;
    sectionHead.appendChild(holdingImage)

    const sectionBody = document.createElement("p");
    sectionBody.setAttribute("class", "Section_Body");
    sectionBody.textContent = sBody;

    const section = document.createElement("div");
    section.setAttribute("class", "Section");
    section.appendChild(sectionHead);
    section.appendChild(sectionBody);

    const home = document.createElement("div")
    home.setAttribute("class", "Homepage")
    home.appendChild(section)
}
