from flask import Flask, render_template
from flask_assets import Environment, Bundle
import sqlite3

app = Flask(__name__,
            static_url_path='/static',
            static_folder='static',
            template_folder='Templates'
            )
#Building the environment for flask assets
assets = Environment(app)

company_scss = Bundle('scss/company_info_styles.scss',
              filters='libsass',
              output='css/company_info_styles.css') #Only .css files

dashboard_scss = Bundle('scss/dashboard.scss',
                      filters='libsass',
                      output='css/dashboard.css') #Only .css files

Login_scss = Bundle('scss/login_styles.scss',
                      filters='libsass',
                      output='css/login.css')

#Company Scss
assets.register('company_scss', company_scss)
#User Dashboard Scss
assets.register('dashboard_scss', dashboard_scss)
#Login Scss
assets.register('Login_scss', Login_scss)


#App routes
@app.route('/')
def company_info():
    return render_template("company_info.html")

@app.route('/dashboard')
def about():
    return render_template("user_dashboard.html")
    
@app.route('/Homepage')
def Homepage():
    return render_template('Homepage.html')

@app.route('/FAQ')
def FAQ():
    return render_template('FAQ.html')

@app.route('/Login')
def Login():
    return render_template("log_in.html")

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
    

if __name__ == '__main__':
    app.run(debug=True)
