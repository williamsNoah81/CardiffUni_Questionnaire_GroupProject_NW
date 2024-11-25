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

/// Should theoretically function.
function websiteOverview(homepage) {
    let sHead = homepage.Heading;
    let sBody = homepage.Body;

    ///Sets the image icon by the Section Head.
    const holdingImage = document.createElement("img")
    holdingImage.setAttribute("src", "/static/img/background2.jpg")
    holdingImage.setAttribute("alt", "Icon")

    /// Sets the Section Head along with the image
    /// icon beside it.
    const sectionHead = document.createElement("p");
    sectionHead.setAttribute("class", "Section_Heading");
    sectionHead.textContent = sHead;
    sectionHead.appendChild(holdingImage)

    ///Sets the Section Body below the Section head.
    const sectionBody = document.createElement("p");
    sectionBody.setAttribute("class", "Section_Body");
    sectionBody.textContent = sBody;

    ///Classifies the Section Head and Section Body
    ///in a div class "Section". Mainly to connect
    ///with CSS stylesheet
    const section = document.createElement("div");
    section.setAttribute("class", "Section");
    section.appendChild(sectionHead);
    section.appendChild(sectionBody);

    ///Classifies the Section class under Homepage
    ///div class, using for CSS stylesheet.
    const home = document.createElement("div")
    home.setAttribute("class", "Homepage")
    home.appendChild(section)
}
