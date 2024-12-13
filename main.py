from flask import Flask, render_template, redirect, request, jsonify
from flask_assets import Environment, Bundle
import json
import sqlite3
import random
import string

# Global variables
currentID = 0
currentAdmin = False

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
                           output='css/quiz_results.css')

login_scss = Bundle('scss/login_styles.scss',
                    filters='libsass',
                    output='css/login.css')

# Register assets
assets.register('company_scss', company_scss)
assets.register('dashboard_scss', dashboard_scss)
assets.register('quiz_scss', quiz_scss)
assets.register('quiz_results_scss', quiz_results_scss)
assets.register('login_scss', login_scss)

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

def calculate_question_weight(option_value):
    return get_option_weights().get(option_value, 0)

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

def get_maturity_level(score, max_possible_score):
    #Docstring here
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

# New Statistics Functions
def get_statistics_by_type(view_type):
    try:
        conn = sqlite3.connect('questions.db')
        cursor = conn.cursor()

        is_company = 1 if view_type == 'business' else 0

        # Get monthly scores for each pillar
        cursor.execute("""
            WITH LatestScores AS (
                SELECT 
                    user_id,
                    pillar_id,
                    score,
                    submission_date,
                    ROW_NUMBER() OVER (PARTITION BY user_id, pillar_id ORDER BY submission_date DESC) as rn
                FROM maturity_scores
                WHERE is_company = ?
            )
            SELECT 
                p.pillar_id,
                p.pillar_name,
                AVG(ls.score) as average_score,
                COUNT(DISTINCT ls.user_id) as total_users,
                COUNT(ls.score) as total_responses,
                (COUNT(ls.score) * 100.0 / 
                    (SELECT COUNT(DISTINCT user_id) FROM maturity_scores WHERE is_company = ?)) as completion_rate,
                MAX(ls.submission_date) as last_updated,
                strftime('%Y-%m', ls.submission_date) as month
            FROM pillars p
            LEFT JOIN LatestScores ls ON p.pillar_id = ls.pillar_id AND ls.rn = 1
            GROUP BY p.pillar_id, p.pillar_name, month
            ORDER BY p.pillar_id, month
        """, (is_company, is_company))

        stats = cursor.fetchall()

        # Process data for charts and tables
        chart_data = {}
        table_data = []

        for row in stats:
            pillar_id, pillar_name, avg_score, total_users, total_responses, completion_rate, last_updated, month = row

            # Add to chart data
            if month not in chart_data:
                chart_data[month] = {'month': month}
            chart_data[month][f'pillar{pillar_id}'] = round(float(avg_score), 2) if avg_score else 0

            # Add to table data (only most recent month)
            if not any(d['pillar'] == pillar_name for d in table_data):
                table_data.append({
                    'pillar': pillar_name,
                    'type': 'Organisation' if is_company else 'Individual',
                    'avgScore': round(float(avg_score), 2) if avg_score else 0,
                    'completionRate': round(float(completion_rate), 2) if completion_rate else 0,
                    'responses': total_responses,
                    'lastUpdated': last_updated
                })

        return {
            'chartData': list(chart_data.values()),
            'tableData': table_data
        }

    except Exception as e:
        print(f"Error fetching statistics: {e}")
        return None
    finally:
        if conn:
            conn.close()

#Helper functions for quiz results
def get_pillar_name(pillar_id):
    """Get pillar name from pillar ID"""
    pillar_names = {
        1: 'Leadership',
        2: 'Data Governance',
        3: 'AI',
        4: 'Data Management'
    }
    return pillar_names.get(pillar_id, f'Pillar {pillar_id}')

def get_maturity_level_name(score):
    """Get maturity level name based on score"""
    if score >= 3:
        return "Advanced"
    elif score >= 2:
        return "Intermediate"
    elif score >= 1:
        return "Basic"
    return "Initial"


app.jinja_env.globals.update(
    get_pillar_name=get_pillar_name,
    get_maturity_level_name=get_maturity_level_name
)

# Routes
@app.route('/')
def OpenPage():
    return redirect("/Login")

@app.route('/Home')
def Homepage():
    try:
        conn = sqlite3.connect("database.db")
        cur = conn.cursor()
        cur.execute("SELECT CompanyName FROM CompanyLogin WHERE CompanyID = ?;", [currentID])
        c_name = cur.fetchall()
    except:
        print('There was an error', c_name)
    finally:
        conn.close()
     
    return render_template('Homepage.html', info = c_name)

@app.route('/company_info')
def company_info():
    return render_template("company_info.html")

@app.route('/dashboard')
def dashboard():
    try:
        conn = sqlite3.connect("database.db")
        cur = conn.cursor()
        cur.execute("SELECT DepartmentName FROM Department WHERE CompanyID = ?;", [currentID])
        d_list = cur.fetchall()
    except:
        print('There was an error', d_list)
    finally:
        conn.close()
    return render_template("user_dashboard.html", data = d_list)

@app.route('/FAQ')
def FAQ():
    return render_template('FAQ.html')

@app.route('/Login', methods=["GET"])
def login():
    return render_template("log_in.html")

@app.route('/Dashboard')
def Dashboard():
    return render_template("Dashboard.html")

@app.route('/Code')
def enterCode():
    return render_template('enter_code.html')

# New Statistics Route
@app.route('/api/statistics/<view_type>')
def get_statistics_route(view_type):
    try:
        stats = get_statistics_by_type(view_type)
        if stats is None:
            return jsonify({'error': 'Failed to fetch statistics'}), 500
        return jsonify(stats)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/Payment')
def OpenPayment():
    return render_template('payment.html')

@app.route('/Login/Signup', methods = ["POST", "GET"] )
def saveLogin():
    """
    After being validated in javascript, this function saves the inputted
    login info for a company, and also generates a six character code for
    employees to use.
    :return: homepage url, error message
    """
    if request.method == "GET":
        return render_template("log_in.html")
    else:
        # gathers the inputs of the name and password from the submitted form
        compName = request.form.get("companyNameSignup", default = "Error")
        password = request.form.get("passwordSignup", default = "Error")

        # collects all codes in the database to check later on that the randomly generated 
        # code is not the same as a preiously generated code 
        try:
            conn = sqlite3.connect("database.db")
            cur = conn.cursor()
            cur.execute("SELECT CompanyCode FROM CompanyLogin")
            codes = cur.fetchall()
        except:
            print("there was an error")
        finally:
            conn.close()

        # loops until the code is unique, this usually loops once,
        # due to the small number of records created.
        # This would not be very efficient in a larger database.
        validCode = False
        while not validCode:
            # creates a six character string consisting of
            # numbers and uppercase or lowercase letters
            code = ""
            currentChar = 0
            for i in range(0,6):
                if random.randint(0,1) == 0:
                    currentChar = random.choice(string.ascii_letters)
                else:
                    currentChar = str(random.randint(0,9))
                code = code + currentChar

            # checks if the code is unique and if it is, the loop ends
            validCode = True
            for value in codes:
                if value == code:
                    validCode = False

        # inserts a new record for the company in the company login table
        # this then redirects the user to the home page
        # as well as storing the companyID and whether or not the user is an admin
        try:
            conn = sqlite3.connect("database.db")
            cur = conn.cursor()
            cur.execute(
                "INSERT INTO CompanyLogin ('CompanyName', 'Password', 'CompanyCode') VALUES(?,?,?)",
                (compName, password, code)
            )
            conn.commit()
            msg = "Details saved"
            return redirect("/Home")
        except Exception as e:
            conn.rollback()
            msg = "Error in creating account"
            return msg
        finally:
            try:
                ID = cur.execute("SELECT CompanyID FROM CompanyLogin WHERE CompanyName = ?;", [compName])
                global currentID
                currentID = ID.fetchone()[0]
            except Exception as e:
                conn.rollback()
                return "Error"
            finally:
                global currentAdmin
                currentAdmin = True
                # checks if the company has paid, and if not, takes the suer to the payment page
                paid = toPayment()
                if paid == False:
                    return redirect("/Payment")
                conn.close()



@app.route('/Login/Check', methods = ["POST"] )
def checkLogin():
    """
    Checks the inputted log in details against the login table of the database
    This either takes the user to the home page or to the login page with
    an alert for invalid details.
    :return: invalid login page, homepage url
    """

    # gathers the inputs of the name and password from the submitted form
    compName = request.form.get("companyNameLogin", default = "Error")
    password = request.form.get("passwordLogin", default = "Error")
    loggedIn = False

    # gathers the ID and names and IDs of all companies to be compared to
    # again, this would be very inefficient with a larger database
    try:
        conn = sqlite3.connect("database.db")
        cur = conn.cursor()
        cur.execute("SELECT CompanyID, CompanyName FROM CompanyLogin")
        Names = cur.fetchall()
    except:
        print("there was an error in fetching")
    finally:
        conn.close()

    namePresent = False
    msg = "Username or password incorrect"

    # checks if the inputted company name is present
    for name in Names:
        if name[1] == compName:
            namePresent = True
            ID = name[0]
            break

    # if the name is present, then the password is found
    # and compared against the password from the form.
    # if the password is coprrect, the ID and admin status of the suer is stored
    # and the user is taken to the home page.
    if namePresent:
        try:
            conn = sqlite3.connect("database.db")
            cur = conn.cursor()
            pwd = cur.execute("SELECT Password FROM CompanyLogin WHERE CompanyID = ?;", [str(ID)])
            dbPassword = pwd.fetchone()[0]
            if dbPassword == password:
                loggedIn = True
                msg = "Successfully logged in"
                global currentID
                currentID = ID
                global currentAdmin
                currentAdmin = True
                return redirect('/Home')
            else:
                return render_template("login_invalid.html")
        except:
            msg = "there was an error in verifying login"
        finally:
            paid = toPayment()
            if paid == False:
                return redirect("/Payment")
            conn.close()
    else:
        return render_template("login_invalid.html")


@app.route('/Code/Check', methods = ["POST"] )
def checkCode():
    """
    Checks the inputted code against the codes in the database, if not found, shows the invalid page
    companyID is stored for the login.
    :return: invalid login page, homepage url
    """
    # getting the inputted code from the form
    codeInput = request.form.get("codeInput", default = "Error")
    loggedIn = False

    # gets the IDs and code for all companies to compare
    try:
        conn = sqlite3.connect("database.db")
        cur = conn.cursor()
        cur.execute("SELECT CompanyID, CompanyCode FROM CompanyLogin")
        Codes = cur.fetchall()
    except:
        return "there was an error in fetching"
    finally:
        conn.close()

    #checks whether the code is present, and if it is, 
    # logs the user in with the corresponding company ID and admin status
    codePresent = False
    for code in Codes:
        if code[1] == codeInput:
            global currentID
            currentID = code[0]
            codePresent = True
            global currentAdmin
            currentAdmin = False
            paid = toPayment()
            if paid == False:
                return render_template("code_invalid.html")
            else:
                return redirect('/Home')
            break
    if codePresent == False:
        return render_template("code_invalid.html")

def toPayment():
    """
    Checks if a company has paid and if not, takes an admin to payment page
    and a user to a message.
    :return: paid boolean
    """
    # uses the currentID to find the value of its paid field
    try:
        conn = sqlite3.connect("database.db")
        cur = conn.cursor()
        cur.execute("SELECT Paid FROM CompanyLogin WHERE CompanyID = ?;", [currentID])
        paid = cur.fetchone()[0]
    except:
        print("there was an error in fetching")
    finally:
        conn.close()
    
    # returns true or false for whether the company has paid 
    if paid == "No":
        return False
    else:
        return True

@app.route('/Payment/Pay', methods = ["POST"] )
def madePayment():
    """
    Changes the status of the paid value for the chosen company.
    :return: Home url
    """
    # uses the currentID to change the status of paid
    # for the specific company, so that they do not need to pay again
    try:
        conn = sqlite3.connect("database.db")
        cur = conn.cursor()
        cur.execute("""
        UPDATE CompanyLogin
        SET Paid = 'Yes'
        WHERE CompanyID = ?;
        """
        ,[currentID])
        conn.commit()
    except:
        cur.rollback()
        print("there was an error in updating")
    finally:
        conn.close()
        return redirect("/Home")

@app.route('/Payment/Code', methods = ["POST"] )
def skipPayment():
    """
    Changes the status of the paid value for the chosen company if the code is correct.
    :return: Home url
    """
    # gets the input from the code form
    codeFree = request.form.get("codeFree", default = "Error")

    # checks if the code is the corresponfing code to bypass payment,
    # "free" should be replaced by a code from a table of codes in a database,
    # which would then delete the code from the table, making it one time use.
    if codeFree == "free":
        try:
            conn = sqlite3.connect("database.db")
            cur = conn.cursor()
            cur.execute("""
            UPDATE CompanyLogin
            SET Paid = 'Yes'
            WHERE CompanyID = ?;
            """
            ,[currentID])
            conn.commit()
        except:
            cur.rollback()
            print("there was an error in updating")
        finally:
            conn.close()
            return redirect("/Home")
    else:
        return redirect("/Payment")

@app.route('/SignOut')
def signOut():
    global currentID, currentAdmin
    currentID = 0
    currentAdmin = False
    return redirect("/Login")

@app.route('/Quiz')
def quiz_redirect():
    try:
        data = get_quiz_data()
        return render_template('quiz.html', **data)
    except Exception as e:
        print(f"Error loading quiz: {e}")
        with open('static/quiz_questions.json') as f:
            data = json.load(f)
        return render_template('quiz.html', **data)

@app.route('/submit_quiz', methods=['POST'])
def submit_quiz():
    #Docstring here
    try:
        # Initialize variables
        total_score = 0
        user_id = currentID
        is_company = currentAdmin
        answers = request.form

        conn = sqlite3.connect('questions.db')
        cursor = conn.cursor()

        # Calculate total score for overall quiz
        for question_id, selected_option in answers.items():
            if question_id.startswith('question'):
                q_id = question_id.replace('question', '')
                cursor.execute("""
                    SELECT weight 
                    FROM question_options 
                    WHERE question_id = ? AND option_value = ?
                """, (q_id, selected_option))
                result = cursor.fetchone()
                if result:
                    total_score += result[0]

        # Calculate maximum possible score
        cursor.execute("SELECT COUNT(DISTINCT question_id) FROM question_options")
        num_questions = cursor.fetchone()[0]
        max_possible_score = num_questions * 4

        # Get all pillars for detailed scoring
        cursor.execute("SELECT pillar_id FROM pillars")
        pillar_ids = [row[0] for row in cursor.fetchall()]

        pillar_scores = {}

        # Calculate and store scores for each pillar
        for pillar_id in pillar_ids:
            cursor.execute("""
                SELECT q.question_id 
                FROM questions q 
                WHERE q.pillar_id = ?
            """, (pillar_id,))
            questions = cursor.fetchall()

            total_questions = len(questions)
            completed_questions = 0
            pillar_score = 0

            for (question_id,) in questions:
                answer_key = f'question{question_id}'
                if answer_key in answers:
                    completed_questions += 1
                    selected_option = answers[answer_key]

                    cursor.execute("""
                        SELECT weight 
                        FROM question_options 
                        WHERE question_id = ? AND option_value = ?
                    """, (question_id, selected_option))
                    weight = cursor.fetchone()
                    if weight:
                        pillar_score += weight[0]

            if completed_questions > 0:
                average_score = pillar_score / completed_questions
            else:
                average_score = 0

            # Store the score in the database
            cursor.execute("""
                INSERT INTO maturity_scores 
                (user_id, is_company, pillar_id, score, total_questions, completed_questions)
                VALUES (?, ?, ?, ?, ?, ?)
            """, (user_id, is_company, pillar_id, average_score, total_questions, completed_questions))

            pillar_scores[pillar_id] = {
                'average_score': average_score,
                'completion_rate': (completed_questions / total_questions * 100) if total_questions > 0 else 0
            }

        # Calculate maturity level
        maturity_data = get_maturity_level(total_score, max_possible_score)

        # Prepare data for template
        quiz_data = get_quiz_data()
        quiz_data.update({
            'total_score': total_score,
            'max_possible_score': max_possible_score,
            'maturity_percentage': maturity_data['percentage'],
            'maturity_level': maturity_data['level'],
            'pillar_scores': pillar_scores
        })

        conn.commit()
        return render_template('quiz_results.html', **quiz_data)

    except Exception as e:
        print(f"Error processing quiz submission: {e}")
        return render_template('quiz_results.html',
                               error="An error occurred while processing your submission. Please try again.",
                               **get_quiz_data())
    finally:
        if conn:
            conn.close()

@app.route('/addQuestion', methods=['GET', 'POST'])
def addQuestion():
    if request.method == 'POST':
        try:
            conn = sqlite3.connect('questions.db')
            cursor = conn.cursor()

            # Get the maximum question order
            cursor.execute("SELECT COALESCE(MAX(question_order), 0) FROM questions")
            max_order = cursor.fetchone()[0]

            # Insert the new question
            question_sql = '''
            INSERT INTO questions (pillar_id, question_type, question_text, question_order, quiz_id) 
            VALUES (?, ?, ?, ?, 1)
            '''

            pillar_id = request.form['Pillar']
            question_type = request.form['questionType']
            question_text = request.form['questionText']
            new_order = max_order + 1

            cursor.execute(question_sql, (pillar_id, question_type, question_text, new_order))
            question_id = cursor.lastrowid

            # Insert the options with predefined weights
            option_sql = '''
            INSERT INTO question_options (question_id, option_value, option_text, weight)
            VALUES (?, ?, ?, ?)
            '''

            # Define weights mapping
            weights = {'a': 1, 'b': 2, 'c': 3, 'd': 4}

            # Insert options with their corresponding weights
            for letter in ['a', 'b', 'c', 'd']:
                cursor.execute(option_sql, (
                    question_id,
                    letter,
                    request.form[f'option_{letter}'],
                    weights[letter]  # Use predefined weight instead of form data
                ))

            conn.commit()
            return redirect('/dashboard')

        except sqlite3.Error as e:
            print(f"Database error: {e}")
            if conn:
                conn.rollback()
            return "Error adding question", 500
        finally:
            if conn:
                conn.close()

    return redirect('/dashboard')

@app.route('/addDepartment', methods=['GET', 'POST'])
def addDepartment():
    if request.method == 'POST':
        try:
            conn = sqlite3.connect('database.db')
            cursor = conn.cursor()

            department_name = request.form.get("i_department")
            
            # Checks Company ID that is currently signed in.
            global currentID
            company_id = currentID

            cursor.execute(
                "INSERT INTO Department ('CompanyID', 'DepartmentName') VALUES(?,?)",
                (company_id, department_name)
                )
#Comment
            conn.commit()
            return redirect('/dashboard')

        except sqlite3.Error as e:
            print(f"Database error: {e}")
            if conn:
                conn.rollback()
            return "Error adding question", 500
        finally:
            if conn:
                conn.close()

    return redirect('/dashboard')

@app.route("/delete", methods = ["GET"])
def deleteDepartment():
    Department_name = request.args.get("dname", default = "Error")
    
    try:
        conn = sqlite3.connect("database.db")
        cursor = conn.cursor()
        cursor.execute("DELETE FROM Department WHERE CompanyID = ? AND DepartmentName = ?;", [currentID, str(Department_name)])
        conn.commit()
    except:
        print('Could not delete.', Department_name)
    finally:
        conn.close()
        return redirect("/dashboard")

if __name__ == '__main__':
    app.run(debug=True)