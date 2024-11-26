from flask import Flask, render_template, request, jsonify
import json
import os
from datetime import datetime

app = Flask(__name__,
            static_url_path='/static',
            static_folder='static',
            template_folder='Templates'
            )

@app.route('/')
def hello():
    return 'Wrong Page, try again.'

@app.route('/Homepage')
def Homepage():
    return render_template('Homepage.html')

@app.route('/FAQ')
def FAQ():
    return render_template('FAQ.html')

if __name__ == '__main__':
    app.run(debug=True)
