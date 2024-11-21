// loading JSON file 
document.addEventListener("DOMContentLoaded", () => {
    fetch("/static/FAQ_JSON.json")
    .then((response) => response.json())
    .then(questions => {
            for (let i in questions) {
                loadedQuestions(questions[i]);
            }
        }
    );
})

//document.addEventListener("click", openedQuestion)

function loadedQuestions(question) {
    let qNum = question.Number;
    qNum = qNum.toString()
    let qText = question.Question;
    let qAns = question.Answer;

    const questBody = document.createElement("p");
    questBody.setAttribute("class", "FAQ_Qst");
    questBody.textContent = qNum + " " +qText;

    const ddArrow = document.createElement("img");
    ddArrow.setAttribute("src", "/static/img/dropDownArrow.webp");
    ddArrow.setAttribute("alt", "Dropdown Arrow");

    const questAns = document.createElement("p");
    questAns.setAttribute("class", "FAQ_Ans");
    questAns.textContent = qAns;

    const QA = document.createElement("div");
    QA.setAttribute("class", "QA");
    QA.appendChild(questBody);
    QA.appendChild(ddArrow);
    QA.appendChild(questAns);

    const FAQ = document.getElementById("FAQ");
    FAQ.appendChild(QA);


}
