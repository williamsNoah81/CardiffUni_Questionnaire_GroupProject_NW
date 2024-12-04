from flask import Flask, render_template, request, jsonify
import json
import os
from datetime import datetime

app = Flask(__name__,
            static_url_path='/static',
            static_folder='static',
            template_folder='Templates'
            )


@app.route('/Dashboard')
def Dashboard():
    return render_template("Dashboard.html")


if __name__ == '__main__':
    app.run(debug=True)
