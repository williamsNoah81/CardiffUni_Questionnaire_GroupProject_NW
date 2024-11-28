// document.addEventListener("DOMContentLoaded", () => {
//     const sel = document.getElementById("selectForm")
//     sel.addEventListener("click", function() {changeForm()})
//         }
//     );

function changeForm(){
    console.log("yes")
    const selectForm = document.getElementById("selectForm")
    const LogIn = document.getElementById("LogIn")
    const SignUp = document.getElementById("SignUp")

    if (selectForm.ariaSelected == "Log in") {
        LogIn.style.display = "block"
        SignUp.style.display = "none"
    }
    else if (selectForm.ariaSelected == "Sign Up") {
        LogIn.style.display = "none"
        SignUp.style.display = "block"
    }

}