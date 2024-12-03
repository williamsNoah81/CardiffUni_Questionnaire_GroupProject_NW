from flask import Flask, render_template, request
from flask_assets import Environment, Bundle
import json
import sqlite3

app = Flask(__name__,
            static_url_path='/static',
            static_folder='static',
            template_folder='Templates'
            )

# Building the environment for flask assets
assets = Environment(app)

# SCSS Bundles
company_scss = Bundle('scss/company_info_styles.scss',
                      filters='libsass',
                      output='css/company_info_styles.css')

dashboard_scss = Bundle('scss/dashboard.scss',
                        filters='libsass',
                        output='css/dashboard.css')

quiz_scss = Bundle('scss/quiz.scss',
                   filters='libsass',
                   output='css/quiz.css')

quiz_results_scss = Bundle('scss/quiz_results.scss',
                   filters='libsass',
                   output='css/quiz_results.css',
                           )

# Register assets
assets.register('company_scss', company_scss)
assets.register('dashboard_scss', dashboard_scss)
assets.register('quiz_scss', quiz_scss)
assets.register('quiz_results_scss', quiz_results_scss)

# Quiz related functions
def get_option_weights():
    try:
        conn = sqlite3.connect('questions.db')
        cursor = conn.cursor()
        cursor.execute("SELECT option_value, weight FROM option_weights")
        weights = dict(cursor.fetchall())
        conn.close()
        return weights
    except sqlite3.Error as e:
        print(f"Database error: {e}")
        return {'a': 1, 'b': 2, 'c': 3, 'd': 4}  # Default weights if DB fails

OPTION_WEIGHTS = get_option_weights()

def calculate_question_weight(option_value):
    return OPTION_WEIGHTS.get(option_value, 0)

def get_quiz_data():
    try:
        conn = sqlite3.connect('questions.db')
        conn.row_factory = sqlite3.Row
        cursor = conn.cursor()

        cursor.execute("SELECT * FROM quizzes WHERE quiz_id = 1")
        quiz = dict(cursor.fetchone())

        cursor.execute("""
            SELECT q.*, p.pillar_name, GROUP_CONCAT(qo.option_text) as options
            FROM questions q
            JOIN pillars p ON q.pillar_id = p.pillar_id
            JOIN question_options qo ON q.question_id = qo.question_id
            GROUP BY q.question_id
            ORDER BY q.question_order
        """)
        questions = [dict(row) for row in cursor.fetchall()]
        conn.close()

        return {
            'title': quiz['title'],
            'quiz_title': quiz['quiz_title'],
            'quiz_description': quiz['quiz_description'],
            'questions': questions
        }
    except sqlite3.Error as e:
        print(f"Database error: {e}")
        return {'title': 'Error', 'quiz_title': 'Error loading quiz', 'quiz_description': 'Please try again later', 'questions': []}

def calculate_pillar_score(pillar_id, answers):
    try:
        pillar_score = 0
        conn = sqlite3.connect('questions.db')
        cursor = conn.cursor()
        cursor.execute("""
            SELECT question_id 
            FROM questions 
            WHERE pillar_id = ?
        """, (pillar_id,))
        pillar_questions = cursor.fetchall()

        for question in pillar_questions:
            question_id = str(question[0])
            if question_id in answers:
                pillar_score += calculate_question_weight(answers[question_id])

        conn.close()
        return pillar_score
    except sqlite3.Error as e:
        print(f"Database error: {e}")
        return 0

# Routes
@app.route('/')
def Homepage():
    return render_template('Homepage.html')

@app.route('/company_info')
def company_info():
    return render_template("company_info.html")

@app.route('/dashboard')
def dashboard():
    return render_template("user_dashboard.html")

@app.route('/FAQ')
def FAQ():
    return render_template('FAQ.html')

@app.route('/Quiz')
def quiz_redirect():
    data = get_quiz_data()
    return render_template('quiz.html', **data)

@app.route('/submit_quiz', methods=['POST'])
def submit_quiz():
    try:
        total_score = 0
        answers = request.form

        # Connect to database to get weights
        conn = sqlite3.connect('questions.db')
        cursor = conn.cursor()

        for question_id, selected_option in answers.items():
            if question_id.startswith('question'):
                # Extract the numeric question_id from the form field name
                q_id = question_id.replace('question', '')

                # Get weight for the selected option
                cursor.execute("""
                    SELECT weight 
                    FROM question_options 
                    WHERE question_id = ? AND option_value = ?
                """, (q_id, selected_option))

                result = cursor.fetchone()
                if result:
                    total_score += result[0]

        # Get total number of questions for max score calculation
        cursor.execute("SELECT COUNT(DISTINCT question_id) FROM question_options")
        num_questions = cursor.fetchone()[0]

        # Maximum weight is 4 per question based on your data
        max_possible_score = num_questions * 4

        conn.close()

        # Get quiz data
        quiz_data = get_quiz_data()


        # Calculate maturity data
        maturity_data = get_maturity_level(total_score, max_possible_score)

        # Add score data
        quiz_data.update({
            'total_score': total_score,
            'max_possible_score': max_possible_score,
            'maturity_percentage': maturity_data['percentage'],
            'maturity_level': maturity_data['level']
        })

        return render_template('quiz_results.html', **quiz_data)

    except Exception as e:
        print(f"Error processing quiz submission: {e}")
        return render_template('quiz_results.html',
                               error="An error occurred while processing your submission. Please try again.",
                               **get_quiz_data())

def get_maturity_level(score, max_possible_score):
    try:
        percentage = (score / max_possible_score) * 100
        maturity_data = {
            'percentage': percentage,
            'level': 'Initial'
        }

        if percentage >= 75:
            maturity_data['level'] = "Advanced"
        elif percentage >= 50:
            maturity_data['level'] = "Intermediate"
        elif percentage >= 25:
            maturity_data['level'] = "Basic"
        elif percentage == 0:
            maturity_data['level'] = "No maturity score"

        return maturity_data
    except ZeroDivisionError:
        return {'percentage': 0, 'level': "Unable to calculate"}

if __name__ == '__main__':
    app.run(debug=True)