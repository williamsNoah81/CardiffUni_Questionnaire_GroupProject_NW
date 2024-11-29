// Global variables to track quiz state
let currentQuestionIndex = 1;
const totalQuestions = document.querySelectorAll('.question-slide').length;

/**
 * Shows the question at the specified index and updates UI elements
 * @param {number} index - The index of the question to show
 */
function showQuestion(index) {
    // Hide all questions
    document.querySelectorAll('.question-slide').forEach(slide => {
        slide.style.display = 'none';
    });

    // Show current question
    document.getElementById(`question${index}`).style.display = 'block';
    document.getElementById('currentQuestion').textContent = index;

    // Update button states
    document.getElementById('prevBtn').disabled = index === 1;
    document.getElementById('nextBtn').style.display = index === totalQuestions ? 'none' : 'inline-block';
    document.getElementById('skipBtn').style.display = index === totalQuestions ? 'none' : 'inline-block';
    document.getElementById('submitBtn').style.display = index === totalQuestions ? 'inline-block' : 'none';

    // Update progress bar
    updateProgress(index);
}

/**
 * Updates the visual progress indicator
 * @param {number} currentIndex - The current question number
 */
function updateProgress(currentIndex) {
    const progressPercentage = (currentIndex / totalQuestions) * 100;
    const progressBar = document.querySelector('.progress-indicator');
    if (progressBar) {
        progressBar.style.width = `${progressPercentage}%`;
    }
}

/**
 * Handles navigation to the next question
 */
function nextQuestion() {
    if (currentQuestionIndex < totalQuestions) {
        // Check if current question is answered
        const currentQuestion = document.getElementById(`question${currentQuestionIndex}`);
        const selectedOption = currentQuestion.querySelector('input[type="radio"]:checked');

        // Validate if question is answered
        if (!selectedOption) {
            alert('Please select an answer before proceeding.');
            return;
        }

        currentQuestionIndex++;
        showQuestion(currentQuestionIndex);
    }
}
/**
 * Handles navigation to the skip question
 */
function skipQuestion() {
    if (currentQuestionIndex < totalQuestions) {

        currentQuestionIndex++;
        showQuestion(currentQuestionIndex);
    }
}

/**
 * Handles navigation to the previous question
 */
function previousQuestion() {
    if (currentQuestionIndex > 1) {
        currentQuestionIndex--;
        showQuestion(currentQuestionIndex);
    }
}

/**
 * Handles quiz submission
 * @param {Event} event - The submit event
 */
function handleSubmit(event) {
    // Optional: Prevent submission if not all questions are answered
    const unansweredQuestions = [];

    document.querySelectorAll('.question-slide').forEach((slide, index) => {
        const answered = slide.querySelector('input[type="radio"]:checked');
        if (!answered) {
            unansweredQuestions.push(index + 1);
        }
    });

    if (unansweredQuestions.length > 0) {
        if (!confirm(`Questions ${unansweredQuestions.join(', ')} are unanswered. Do you want to submit anyway?`)) {
            event.preventDefault();
            // Go to first unanswered question
            currentQuestionIndex = unansweredQuestions[0];
            showQuestion(currentQuestionIndex);
        }
    }

    // Clear localStorage after submission
    localStorage.clear();
}

/**
 * Saves the current question's answer to localStorage
 * @param {Event} event - The change event from the input
 */
function saveAnswer(event) {
    const input = event.target;
    const questionId = input.name;
    const answer = input.value;
    localStorage.setItem(questionId, answer);
}

/**
 * Loads any previously saved answers from localStorage
 */
function loadSavedAnswers() {
    document.querySelectorAll('input[type="radio"]').forEach(input => {
        const savedAnswer = localStorage.getItem(input.name);
        if (savedAnswer === input.value) {
            input.checked = true;
        }
    });
}

// Event Listeners
document.addEventListener('DOMContentLoaded', () => {
    // Add change event listeners to all radio inputs
    document.querySelectorAll('input[type="radio"]').forEach(input => {
        input.addEventListener('change', saveAnswer);
    });

    // Add submit event listener to the form
    const quizForm = document.getElementById('quizForm');
    if (quizForm) {
        quizForm.addEventListener('submit', handleSubmit);
    }

    // Load any saved answers
    loadSavedAnswers();

    // Initialize the first question
    showQuestion(1);
});