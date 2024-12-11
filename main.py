from flask import Flask, render_template, redirect, request
from flask_assets import Environment, Bundle
import json
import sqlite3
import random
import string

currentID = 0
currentAdmin = False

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

@app.route('/')
def OpenPage():
    return redirect("/Login")

@app.route('/company_info')
def company_info():
    return render_template("company_info.html")

@app.route('/dashboard')
def dashboard():
    return render_template("user_dashboard.html")
    
@app.route('/Home')
def Homepage():
    return render_template('Homepage.html')
    
@app.route('/FAQ')
def FAQ():
    return render_template('FAQ.html')

@app.route('/Login', methods = ["GET"] )
def login():
    return render_template("log_in.html")

@app.route('/Code')
def enterCode():
    return render_template('enter_code.html')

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