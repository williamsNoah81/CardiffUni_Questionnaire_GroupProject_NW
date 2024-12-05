document.addEventListener("DOMContentLoaded", () => {
    //taken from bootstrap docs
    //selects all forms that have been given needs-validattion in the class
    const forms = document.querySelectorAll(".needs-validation")

    //loops through all forms needing validation and makes sure that they do not
    //submit so that the bootstrap styling for validation shows
    Array.from(forms).forEach(form => {
        form.addEventListener('submit', event => {
          if (!form.checkValidity()) {
            event.preventDefault()
            event.stopPropagation()
          }
          form.classList.add('was-validated')
        }, false)
    })
})

function changeForm(){
    //gets the required elements as well as the value of the selected form
    const LogIn = document.getElementById("LogInHide");
    const SignUp = document.getElementById("SignUpHide");
    const Input = document.forms["Select"]["selectForm"].value;

    //changes which form is shown based on which one was selected from the drop down 
    if (Input == 0) {
        SignUp.setAttribute("hidden", "True");
        LogIn.removeAttribute("hidden");
    }
    else if (Input == 1) {
        LogIn.setAttribute("hidden", "True");
        SignUp.removeAttribute("hidden")
    }
}

// function getSignUp(){
//     const Username = document.forms["SignUp"]["companyNameSignUp"];
//     const Password = document.forms["SignUp"]["passwordSignUp"];
//     const PasswordConfirm = document.forms["SignUp"]["passwordConfirm"];

//     return Username, Password, PasswordConfirm;
// }

function validCheck(){
    // const Username = document.forms["SignUp"]["companyNameSignUp"];
    const Password = document.forms["SignUp"]["passwordSignUp"];
    const PasswordConfirm = document.forms["SignUp"]["passwordConfirm"];
    if (Password.value === PasswordConfirm.value){
        PasswordConfirm.setCustomValidity("");
    }
    else {
        PasswordConfirm.setCustomValidity("Passwords do not match");
        const Msg = document.getElementById("confirmInvalid");
        Msg.innerHTML = PasswordConfirm.validationMessage;
    }
}

function wrongLogin(){
    const Username = document.forms["LogIn"]["companyNameLogin"];
    const Password = document.forms["LogIn"]["passwordLogin"];

    Username.setCustomValidity("Username or password incorrect");
    Password.setCustomValidity("Username or password incorrect");
    const Msg = document.getElementById("passwordInvalid");
    Msg.innerHTML = Password.validationMessage;
}