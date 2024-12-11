// Grabs all elements used and assigns them to a variable
var errorbox = document.querySelector('.messagebox');
var exitbutton = document.querySelector('.exitwindow');
var translayer = document.querySelector('.translayer');

var quizBoxThree = document.querySelector('.boxThreeBtn');
var quizBoxFour = document.querySelector('.boxFourBtn');

// On button click, change display of the message box to appear.
quizBoxThree.addEventListener('click', function() {
    errorbox.style.display = 'block';
    translayer.style.display = 'block';
});

quizBoxFour.addEventListener('click', function() {
    errorbox.style.display = 'block';
    translayer.style.display = 'block';
});

// On button click, change display of message box to disappear.
exitbutton.addEventListener('click', function() {
    errorbox.style.display = 'none';
    translayer.style.display = 'none';
});
