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
    return 'Hello, World!'

@app.route('/FAQ')
def FAQ():
    return render_template('FAQ.html')

@app.route('/FAQ_template')
def FAQtemplate():
    return render_template('FAQ_template.html')

if __name__ == '__main__':
    app.run(debug=True)
