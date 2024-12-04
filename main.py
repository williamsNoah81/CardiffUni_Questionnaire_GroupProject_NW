from flask import Flask, render_template
from flask_assets import Environment, Bundle
import json
import sqlite3

app = Flask(__name__,
            static_url_path='/static',
            static_folder='static',
            template_folder='Templates'
            )
#Building the environment for flask assets
assets = Environment(app)

#Company and info Scss
company_scss = Bundle('scss/company_info_styles.scss',
              filters='libsass',
              output='css/company_info_styles.css') #Only .css files

#User Dashboard Scss
dashboard_scss = Bundle('scss/dashboard.scss',
                      filters='libsass',
                      output='css/dashboard.css') #Only .css files

Login_scss = Bundle('scss/login_styles.scss',
                      filters='libsass',
                      output='css/login.css')

#Quiz Scss
quiz_scss = Bundle('scss/quiz.scss',
                        filters='libsass',
                        output='css/quiz.css') #Only .css files



#Company Scss
assets.register('company_scss', company_scss)
#User Dashboard Scss
assets.register('dashboard_scss', dashboard_scss)

#Login Scss
assets.register('Login_scss', Login_scss)

#Quiz Scss
assets.register('quiz_scss', quiz_scss)



#App routes
@app.route('/company_info')
def company_info():
    return render_template("company_info.html")

@app.route('/dashboard')
def dashboard():
    return render_template("user_dashboard.html")
    
@app.route('/')
def Homepage():
    return render_template('Homepage.html')

@app.route('/FAQ')
def FAQ():
    return render_template('FAQ.html')

@app.route('/Login')
def Login():
    return render_template("log_in.html")

@app.route('/Dashboard')
def Dashboard():
    return render_template("Dashboard.html")

# @app.route('/SaveLogin' methods = ["POST"])
# def SaveLogin():
#     compName = request.form.get("companyNameSignUp", default = "Error")
#     password = request.form.get("PasswordSignUp", default = "Error")
    
#     conn = sqlite3.connect("database.db")
#     cur = conn.cursor()
# 	cur.execute(
#         "INSERT INTO __ ('companyName', 'password', 'companyCode')"
#         (compName, password, code)
#     )
#     conn.commit()
#     conn.close()


@app.route('/Quiz')
def quiz_redirect():
    """
    This function is used for redirecting the user to the quiz html file, makes the values for the jinja template
    question section to load such as title, quiz title, etc.
    :return: Quiz html page
    """
    # Using with statement for proper file handling
    with open('static/quiz_questions.json') as f:
        data = json.load(f)

    # Pass all the necessary data to the template
    return render_template('quiz.html',
                           title=data['title'],
                           quiz_title=data['quiz_title'],
                           quiz_description=data['quiz_description'],
                           # To add Questions for a quiz, refer to corresponding JSON file
                           questions=data['questions']
                           )
if __name__ == '__main__':
    app.run(debug=True)

