/// Sets the JSON file to be fetched and sent to the 
/// website function.
function fetchJSON() {
    fetch("/static/js/Homepage.json")
        .then((res) => {
            if (!res.ok) {
                throw new Error
                    (`HTTP error! Status: ${res.status}`);
            }
            return res.json();
        })
        .then(homepage => {
            for (let i in homepage) {
                websiteOverview(homepage[i]) 
            }
        })
        .catch((error) =>
            console.error("Unable to fetch data:", error));
}

/// Should theoretically function.
function websiteOverview(homepage) {

    let sHead = homepage["Heading"];
    let sBody = homepage["Body"];
    let sURL = homepage["URL"]


    ///Sets the image icon by the Section Head.
    const holdingImage = document.createElement("img");
    holdingImage.setAttribute("src", "static/img/Media.png");
    holdingImage.setAttribute("alt", "Icon");
 
    ///Code used to debug.
    console.log("This works now.")

    /// Sets the Section Head along with the image
    /// icon beside it.
    const sectionHead = document.createElement("p");
    sectionHead.setAttribute("class", "Section_Heading");
    sectionHead.textContent = sHead;
    sectionHead.appendChild(holdingImage);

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

    ///Sets each Section as a URL to more exposition of
    ///each short description.
    const sectionURL = document.createElement("a");
    sectionURL.setAttribute("href", sURL);
    sectionURL.appendChild(section);

    ///Classifies the Section class under Homepage
    ///div class, using for CSS stylesheet.
    const main = document.getElementById("Homepage");
    main.appendChild(sectionURL);
}

///Calls the function.
fetchJSON()