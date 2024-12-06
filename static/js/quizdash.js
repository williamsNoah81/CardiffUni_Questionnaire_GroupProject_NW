var errorbox = document.querySelector('.messagebox');
var exitbutton = document.querySelector('.exitwindow');
var translayer = document.querySelector('.translayer');

var quizBoxOne = document.querySelector('.boxThreeBtn');
var quizBoxTwo = document.querySelector('.boxFourBtn');

quizBoxOne.addEventListener('click', function() {
    errorbox.style.display = 'block';
    translayer.style.display = 'block';
});

quizBoxTwo.addEventListener('click', function() {
    errorbox.style.display = 'block';
    translayer.style.display = 'block';
});

exitbutton.addEventListener('click', function() {
    errorbox.style.display = 'none';
    translayer.style.display = 'none';
});
