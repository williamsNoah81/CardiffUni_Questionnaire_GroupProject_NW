// loading JSON file 
document.addEventListener("DOMContentLoaded", () => {
    fetch("/static/FAQ_JSON.json")
    .then((response) => response.json())
    .then(questions => {
            // Creates IDs and loads the DOM elements for each question
            // when calling loadedQuestions
            let ID = 1;
            for (let i in questions) {
                loadedQuestions(questions[i], ID);
                ID = ID + 1;
            }
            
            // gets the list of arrows
            let arrows = document.getElementsByClassName(".img-fluid")
            // creates a click event listener for every arrow and
            // calls openedQuestion using the clicked arrow's ID
            for (let i in arrows) {
                arrows[i].addEventListener("click", function() {openedQuestion(this.id)} )
            }

        }
    );
})


function loadedQuestions(question, ID) {

    // creating variables for the attributes of a question in the JSON files
    // this means that the value associated can be used in the DOM
    let qNum = question.Number;
    qNum = qNum.toString()
    let qText = question.Question;
    let qAns = question.Answer;
    IDstr = ID.toString();

    // creates the image element for the arrow, and sets attributes to neccessaey values
    const ddArrow = document.createElement("img");
    ddArrow.setAttribute("src", "/static/img/dropDownArrow.webp");
    ddArrow.setAttribute("alt", "Dropdown Arrow");
    let arrowID = "arrow" + IDstr
    ddArrow.setAttribute("id", arrowID);
    ddArrow.setAttribute("class", ".img-fluid");

    // creates paragraph element for the question, sets class and text
    // also appends the image onto it, so that the image is within the paragraph
    const questBody = document.createElement("p");
    questBody.setAttribute("class", "FAQ_Qst");
    let qstID = "question" + IDstr
    questBody.setAttribute("id", qstID);
    questBody.textContent = qNum + ". " + qText;
    questBody.appendChild(ddArrow)

    // creates paragraph element for the answer, sets class and text
    const questAns = document.createElement("p");
    questAns.setAttribute("class", "FAQ_Ans");
    let ansID = "answer" + IDstr
    questAns.setAttribute("id", ansID);
    questAns.textContent = qAns;

    // creates the div element that contains the question
    // appends the question and answer to the div
    const QA = document.createElement("div");
    QA.setAttribute("class", "QA");
    QA.setAttribute("id", IDstr);
    QA.appendChild(questBody);
    QA.appendChild(questAns);

    // gets the body element with the class FAQ
    // appends the question and answer div to it
    const FAQ = document.getElementById("FAQ");
    FAQ.appendChild(QA);

}

function openedQuestion(ID){
    // getting the arrow clicked by ID and checking whether the image is the up or down arrow
    // it will then change the src attribute of the image to the other arrow
    const arrow =  document.getElementById(ID)
    if (arrow.src == "http://127.0.0.1:5000/static/img/upArrow.jpg"){
        arrow.setAttribute("src", "/static/img/dropDownArrow.webp");
    }
    else if (arrow.src == "http://127.0.0.1:5000/static/img/dropDownArrow.webp") {
        arrow.setAttribute("src", "/static/img/upArrow.jpg");
    }

    // getting the answer of the same question as the arrow
    // changing the style attribute of display to block
    let IDnum = arrow.id.substring(5, 6);
    let answerID = "answer" + IDnum;
    const answer = document.getElementById(answerID);

    // changes the display of the answer paragraph so that
    // it shows when clicked and disappears when clicked again
    if (answer.style.display == "block") {
        answer.style.display = "none";
    }
    else {
        answer.style.display = "block";
    }
    
}