// loading JSON file 
document.addEventListener("DOMContentLoaded", () => {
    fetch("/static/FAQ_JSON.json")
    .then((response) => response.json())
    .then(questions => {
            let ID = 1;
            for (let i in questions) {
                loadedQuestions(questions[i], ID);
                ID = ID + 1;
            }

            document.getElementsByClassName("arrow").addEventListener("click", openedQuestion())
            
        }
    );
})


function loadedQuestions(question, ID) {
    let qNum = question.Number;
    qNum = qNum.toString()
    let qText = question.Question;
    let qAns = question.Answer;

    const ddArrow = document.createElement("img");
    ddArrow.setAttribute("src", "/static/img/dropDownArrow.webp");
    ddArrow.setAttribute("alt", "Dropdown Arrow");
    IDstr = ID.toString();
    arrowID = "arrow" + IDstr
    ddArrow.setAttribute("ID", arrowID);
    ddArrow.setAttribute("class", "arrow");

    const questBody = document.createElement("p");
    questBody.setAttribute("class", "FAQ_Qst");
    questBody.textContent = qNum + " " + qText;
    questBody.appendChild(ddArrow)

    const questAns = document.createElement("p");
    questAns.setAttribute("class", "FAQ_Ans");
    questAns.textContent = qAns;

    const QA = document.createElement("div");
    QA.setAttribute("class", "QA");
    QA.appendChild(questBody);
    QA.appendChild(questAns);

    const FAQ = document.getElementById("FAQ");
    FAQ.appendChild(QA);

}

function openedQuestion(ID){
    const arrow =  document.getElementById(ID)
    arrow.setAttribute("src", "/static/img/upArrow.jpg");
}